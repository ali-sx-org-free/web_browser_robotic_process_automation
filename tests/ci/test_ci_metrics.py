"""tools/ci_metrics.py：運行耗時整理成 jsonl、估算費用，並產生總覽。"""

import json
from collections.abc import Callable, Sequence
from datetime import UTC, date, datetime
from pathlib import Path

import pytest

from tools.ci_metrics import (
    ALERTS,
    BILLING,
    FILES,
    JOBS,
    RUNS,
    STORAGE,
    Json,
    Recorder,
    alert,
    artifact_group,
    billed_minutes,
    billing_multiplier,
    charges,
    fetch_billing,
    file_times,
    la_text,
    month_status,
    read_jsonl,
    report,
    runner_sku,
    summarize,
    write_jsonl,
)

JUNIT = """\
<testsuites><testsuite>
  <testcase classname="a.test_x" name="t1" file="apps/a/test_x.py" time="2.0"/>
  <testcase classname="a.test_x" name="t2" file="apps/a/test_x.py" time="3.0"/>
  <testcase classname="b.test_y" name="t3" file="apps/b/test_y.py" time="1.5"/>
</testsuite></testsuites>
"""

type Runner = Callable[[Sequence[str]], str | None]


@pytest.mark.parametrize(
    ("utc", "expected"),
    [
        ("2026-10-20T03:00:00Z", "2026-10-19 20:00 America/Los_Angeles（PDT，UTC−07:00）"),
        # 11 月第一個週日 02:00 PDT 換成 01:00 PST
        ("2026-11-01T08:59:00Z", "2026-11-01 01:59 America/Los_Angeles（PDT，UTC−07:00）"),
        ("2026-11-01T09:00:00Z", "2026-11-01 01:00 America/Los_Angeles（PST，UTC−08:00）"),
        # 3 月第二個週日 02:00 PST 換成 03:00 PDT
        ("2027-03-14T09:59:00Z", "2027-03-14 01:59 America/Los_Angeles（PST，UTC−08:00）"),
        ("2027-03-14T10:00:00Z", "2027-03-14 03:00 America/Los_Angeles（PDT，UTC−07:00）"),
    ],
)
def test_los_angeles_time(utc: str, expected: str) -> None:
    assert la_text(datetime.fromisoformat(utc.replace("Z", "+00:00"))) == expected


def job(attempt: int, name: str, label: str, times: Sequence[str], result: str = "success") -> Json:
    created, started, completed = (f"2026-10-20T01:{value}Z" for value in times)
    return {
        "run_attempt": attempt,
        "name": name,
        "labels": [label],
        "runner_name": "GitHub Actions 1",
        "created_at": created,
        "started_at": started,
        "completed_at": completed,
        "conclusion": result,
    }


RUN: Json = {
    "id": 7,
    "name": "CI",
    "status": "completed",
    "conclusion": "success",
    "event": "pull_request",
    "head_branch": "feature",
    "head_sha": "abc",
    "run_attempt": 2,
    "html_url": "https://github.com/o/r/actions/runs/7",
}
JOBS_OF_RUN = [
    job(1, "測試", "ubuntu-latest", ["00:00", "00:10", "04:10"], "failure"),
    job(2, "測試", "ubuntu-latest", ["10:00", "10:05", "13:05"]),
    job(2, "Worker", "windows-latest", ["10:00", "11:00", "14:00"]),
]


def test_summarize_one_row_per_attempt() -> None:
    runs, jobs = summarize(RUN, JOBS_OF_RUN)

    first, second = runs
    assert (first["attempt"], first["conclusion"], first["wall_s"]) == (1, "failure", 250.0)
    assert (second["attempt"], second["conclusion"], second["wall_s"]) == (2, "success", 240.0)
    assert second["queue_max_s"] == 60.0
    assert second["runner_s"] == {"linux": 180.0, "windows": 180.0, "macos": 0.0}
    assert str(second["url"]).endswith("/attempts/2")
    assert [(row["attempt"], row["os"], row["sku"]) for row in jobs] == [
        (1, "linux", "linux"),
        (2, "linux", "linux"),
        (2, "windows", "windows"),
    ]


@pytest.mark.parametrize(
    ("labels", "group", "sku"),
    [
        (["ubuntu-latest"], "GitHub Actions", "linux"),
        (["ubuntu-24.04-arm"], "GitHub Actions", "linux_arm"),
        (["ubuntu-slim"], "GitHub Actions", "linux_slim"),
        (["windows-latest"], "GitHub Actions", "windows"),
        (["windows-11-arm"], "GitHub Actions", "windows_arm"),
        (["macos-15"], "GitHub Actions", "macos"),
        (["macos-latest"], None, "macos"),  # 沒有執行的工作沒有群組
        # 自架：標籤有 self-hosted，或只用自訂標籤、由「GitHub Actions」以外的群組接手
        (["self-hosted", "macOS", "ARM64"], "Default", "self_hosted"),
        (["rpa-macos"], "Default", "self_hosted"),
    ],
)
def test_runner_sku(labels: list[str], group: str | None, sku: str) -> None:
    assert runner_sku(labels, group) == sku


def test_dependabot_runs_are_one_free_workflow() -> None:
    run = {**RUN, "name": "github_actions in /. - Update #1", "path": "dynamic/dependabot/x"}
    runs, jobs = summarize(run, JOBS_OF_RUN)
    assert {row["workflow"] for row in [*runs, *jobs]} == {"Dependabot"}
    assert {row["sku"] for row in jobs} == {"free"}
    assert sum(item.usd for item in charges(runs, jobs)) == 0


def test_billed_minutes_round_each_job_up() -> None:
    assert [billed_minutes({"duration_s": s}) for s in (0, 0.1, 60, 60.1, 3599)] == [0, 1, 1, 2, 60]
    runs, jobs = summarize(RUN, JOBS_OF_RUN)
    items = charges(runs, jobs)
    # Linux 4＋3 分、Windows 3 分
    assert [(item.sku, item.minutes) for item in items] == [
        ("linux", 4),
        ("linux", 3),
        ("windows", 3),
    ]
    assert round(sum(item.usd for item in items), 3) == 0.072
    # 2026-11-30 以前的紀錄沒有 sku：依系統推算
    old = [{**row, "sku": None} for row in jobs]
    assert [item.sku for item in charges(runs, old)] == ["linux", "linux", "windows"]


def test_month_status_projects_when_the_included_amount_runs_out() -> None:
    def job(day: int, minutes: int, sku: str = "macos") -> tuple[Json, Json]:
        run: Json = {"run_id": day, "attempt": 1, "started_at": f"2026-12-{day:02d}T01:00:00+00:00"}
        return run, {"run_id": day, "attempt": 1, "duration_s": minutes * 60.0, "sku": sku}

    pairs = [job(day, 50) for day in (1, 2, 3)]  # 每天 macOS 50 分＝內含 500 分、3.1 美元
    pairs.append(job(30, 10, "linux"))  # 上個月（11-30）也算進近 7 天
    pairs[-1][0]["started_at"] = "2026-11-30T12:00:00+00:00"
    runs = [run for run, _ in pairs]
    jobs = [item for _, item in pairs]
    now = datetime(2026, 12, 4, 0, 0, tzinfo=UTC)

    month = month_status(charges(runs, jobs), [], now, 3000)
    assert round(month.spent, 2) == 9.3
    assert month.quota == 1500
    assert round(month.rate, 4) == round((1500 + 10) / 7, 4)
    assert month.ratio == 0.5
    assert month.exhausted_at is not None
    assert month.exhausted_at.date().isoformat() == "2026-12-10"
    assert month.over == 0
    # 官方帳單比估算高時以官方為準；項目名稱決定倍率
    official: Json = {
        "date": "2026-12-03",
        "product": "actions",
        "sku": "Actions macOS 3-core",
        "unit": "Minutes",
        "quantity": 400,
        "gross": 24.8,
    }
    over = month_status(charges(runs, jobs), [official], now, 3000)
    assert over.used == 4000
    assert over.official == 24.8
    assert over.exhausted_at == now
    # 估算已經超過：用完的時間是累計第一次超過的那個工作，之後的工作算超出的金額
    burned = month_status(charges(runs, jobs), [], now, 1000)
    assert burned.exhausted_at == datetime(2026, 12, 2, 1, 0, tzinfo=UTC)
    assert round(burned.over, 2) == 3.1
    # 跨過門檻的那個工作只算超出的部分
    partial = month_status(charges(runs, jobs), [], now, 1200)
    assert partial.exhausted_at == datetime(2026, 12, 3, 1, 0, tzinfo=UTC)
    assert round(partial.over, 2) == round(3.1 * 300 / 500, 2)


def test_quota_minutes_follow_the_multipliers() -> None:
    """2026-12-07 被擋時估算 17.29 美元：額度是 3,000 分鐘，Windows ×2、macOS ×10。"""
    runs: list[Json] = [{"run_id": 1, "attempt": 1, "started_at": "2026-12-01T01:00:00+00:00"}]
    jobs: list[Json] = [
        {"run_id": 1, "attempt": 1, "duration_s": 60.0 * minutes, "sku": sku}
        for sku, minutes in (("linux", 1385), ("windows", 666), ("macos", 38), ("free", 5))
    ]
    items = charges(runs, jobs)
    assert sum(item.quota for item in items) == 1385 + 666 * 2 + 38 * 10
    assert billing_multiplier("Actions Windows") == 2
    assert billing_multiplier("actions_linux") == 1


def test_file_times(tmp_path: Path) -> None:
    report_file = tmp_path / "r.xml"
    report_file.write_text(JUNIT, encoding="utf-8")
    assert file_times(report_file) == [("apps/a/test_x.py", 5.0, 2), ("apps/b/test_y.py", 1.5, 1)]


def fake_github() -> tuple[list[list[str]], Runner]:
    calls: list[list[str]] = []

    def runner(command: Sequence[str]) -> str | None:
        calls.append(list(command))
        match list(command):
            case ["api", url] if "/jobs" in url:
                return json.dumps({"jobs": JOBS_OF_RUN})
            case ["api", url] if "/artifacts" in url:
                artifacts = [
                    {"name": "pytest-report-3.13", "expired": False},
                    {"name": "portal-traces", "expired": False},
                ]
                return json.dumps({"artifacts": artifacts})
            case ["run", "download", *rest]:
                folder = Path(rest[rest.index("-D") + 1])
                (folder / "pytest-report.xml").write_text(JUNIT, encoding="utf-8")
                return ""
            case _:
                return None

    return calls, runner


def test_record_appends_new_attempts_once(tmp_path: Path) -> None:
    calls, runner = fake_github()
    data = tmp_path / "data"

    assert Recorder(data, "o/r", runner).record(RUN) == 2
    assert Recorder(data, "o/r", runner).record(RUN) == 0  # 已經記過，不再呼叫 API

    assert [row["attempt"] for row in read_jsonl(data / RUNS)] == [1, 2]
    assert len(read_jsonl(data / JOBS)) == 3
    files = read_jsonl(data / FILES)
    assert {(row["report"], row["file"], row["seconds"]) for row in files} == {
        ("pytest-report-3.13/pytest-report.xml", "apps/a/test_x.py", 5.0),
        ("pytest-report-3.13/pytest-report.xml", "apps/b/test_y.py", 1.5),
    }
    downloads = [call for call in calls if call[:2] == ["run", "download"]]
    assert len(downloads) == 1  # 只下載含 JUnit 報告的 artifact


def test_every_workflow_is_recorded_but_not_unfinished_runs(tmp_path: Path) -> None:
    _, runner = fake_github()
    recorder = Recorder(tmp_path / "data", "o/r", runner)
    assert recorder.record({**RUN, "status": "in_progress"}) == 0
    assert recorder.record({**RUN, "name": "bootstrap"}) == 2  # 2026-11-30 起全部流程都記


def test_backfill_queries_one_day_at_a_time(tmp_path: Path) -> None:
    calls, runner = fake_github()

    def listing(command: Sequence[str]) -> str | None:
        if "actions/runs?" in command[-1]:
            calls.append(list(command))
            return json.dumps({"workflow_runs": [RUN] if "2026-11-29" in command[-1] else []})
        return runner(command)

    recorder = Recorder(tmp_path / "data", "o/r", listing)
    assert recorder.backfill("2026-11-28", until=date(2026, 11, 30)) == 2
    days = [call[-1].rsplit("created=", 1)[1] for call in calls if "actions/runs?" in call[-1]]
    assert days == ["2026-11-28", "2026-11-29", "2026-11-30"]


def test_storage_snapshot(tmp_path: Path) -> None:
    def runner(command: Sequence[str]) -> str | None:
        url = command[-1]
        if "actions/artifacts" in url:
            artifacts = [
                {"name": "worker-windows-latest", "size_in_bytes": 300, "expired": False},
                {"name": "pass-desktop-abcdef0123456789", "size_in_bytes": 1, "expired": False},
                {"name": "pass-desktop-0123456789abcdef", "size_in_bytes": 2, "expired": False},
                {"name": "old", "size_in_bytes": 999, "expired": True},
            ]
            return json.dumps({"artifacts": artifacts})
        if "actions/cache/usage" in url:
            return None  # 查不到：記成不明
        return None

    now = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)
    row = Recorder(tmp_path / "data", "o/r", runner).storage(now)
    assert row["artifacts_bytes"] == 303
    assert row["artifacts"] == 3
    assert row["groups"] == {"worker-windows-latest": 300, "pass-desktop": 3}
    assert row["cache_bytes"] is None
    assert read_jsonl(tmp_path / "data" / STORAGE) == [row]
    assert artifact_group("test-results-ubuntu-latest-3.13") == "test-results-ubuntu-latest-3.13"


def test_fetch_billing_replaces_the_days_it_fetched(tmp_path: Path) -> None:
    data = tmp_path / "data"
    write_jsonl(
        data / BILLING,
        [
            {"date": "2026-11-29", "product": "actions", "gross": 1.0},
            {"date": "2026-11-30", "product": "actions", "gross": 2.0},  # 會被新的取代
        ],
    )
    asked: list[str] = []

    def runner(command: Sequence[str]) -> str | None:
        asked.append(command[-1])
        if "day=30" in command[-1]:
            item = {
                "date": "2026-11-30T00:00:00Z",
                "product": "actions",
                "sku": "actions_macos",
                "quantity": 10,
                "unitType": "Minutes",
                "pricePerUnit": 0.062,
                "grossAmount": 0.62,
                "discountAmount": 0.62,
                "netAmount": 0,
                "repositoryName": "o/r",
                "organizationName": "o",
            }
            return json.dumps({"usageItems": [item]})
        return json.dumps({"usageItems": []})

    now = datetime(2026, 12, 1, 1, 0, tzinfo=UTC)
    assert fetch_billing(data, "o", 2, now, runner) == 1
    assert asked == [
        "organizations/o/settings/billing/usage?year=2026&month=12&day=1",
        "organizations/o/settings/billing/usage?year=2026&month=11&day=30",
    ]
    rows = read_jsonl(data / BILLING)
    assert [(row["date"], row["gross"]) for row in rows] == [
        ("2026-11-29", 1.0),
        ("2026-11-30", 0.62),
    ]
    assert fetch_billing(data, "o", 2, now, lambda _: None) == -1  # 沒有權限：資料不動
    assert len(read_jsonl(data / BILLING)) == 2


def test_alert_once_per_level_per_month(tmp_path: Path) -> None:
    data = tmp_path / "data"
    run: Json = {
        "run_id": 1,
        "attempt": 1,
        "event": "schedule",
        "started_at": "2026-12-01T01:00:00+00:00",
    }
    job_row: Json = {"run_id": 1, "attempt": 1, "duration_s": 150 * 60.0, "sku": "macos"}
    write_jsonl(data / RUNS, [run])
    write_jsonl(data / JOBS, [{**job_row, "workflow": "每晚完整測試", "job": "完整測試"}])
    now = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)

    # macOS 150 分＝內含 1,500 分＝3,000 分的 50%
    text = alert(data, now, 3000, "https://example.test/tree/ci-metrics")
    assert text is not None
    assert "每月內含 3,000 分的 **50%**（1,500 分，估算 9.30 美元；" in text
    assert "- 每晚完整測試（排程）：1,500 分（9.30 美元）" in text
    assert "https://example.test/tree/ci-metrics" in text
    assert alert(data, now, 3000) is None  # 同一個門檻不再發
    assert [row["level"] for row in read_jsonl(data / ALERTS)] == [0.5]
    assert alert(data, now, 1800) is not None  # 83%：到了下一個門檻
    assert alert(data, now, 1600) is not None  # 94%：90% 的門檻
    assert [row["level"] for row in read_jsonl(data / ALERTS)] == [0.5, 0.8, 0.9]


def test_report_lists_workflows_files_and_recent_runs(tmp_path: Path) -> None:
    _, runner = fake_github()
    data = tmp_path / "data"
    Recorder(data, "o/r", runner).record(RUN)

    text = report(data, datetime(2026, 10, 20, 2, 0, tzinfo=UTC))

    assert text.startswith("# CI 運行耗時與費用紀錄\n")
    assert "更新：2026-10-19 19:00 America/Los_Angeles（PDT，UTC−07:00）。共 2 次運行。" in text
    assert (
        "帳單月 2026-10（UTC，從 2026-09-30 17:00 America/Los_Angeles（PDT，UTC−07:00）起）" in text
    )
    # Linux 7 分＋Windows 3 分 ×2
    assert "到目前用了內含分鐘 **13 分**，是每月 3,000 分的 0%；估算 0.07 美元。" in text
    assert "| Linux | 2 | 7 | 0.04 美元 | 58% |" in text
    assert "| Windows | 1 | 3 | 0.03 美元 | 42% |" in text
    assert "| CI | PR | 3 | 10 | 0.07 美元 | 100% |" in text
    assert "| CI | Worker | Windows | 1 | 3.0 | 0.03 美元 |" in text
    assert "沒有設定 `ACTIONS_BILLING_TOKEN`" in text
    assert "## 儲存（產物與快取）\n\n還沒有資料。" in text
    assert "| CI | 2（0） | 1（0） | 4.1 分（0.0 分）" in text
    assert "| 0.07 美元（0.00 美元） |" in text
    assert "| 2026-10-19 | 2 | 7 | 3 | 0 | 10 | 0.07 美元 |" in text
    assert "### CI · pytest-report-3.13/pytest-report.xml" in text
    assert "| 5.0（5.0） | 2 | `apps/a/test_x.py` |" in text
    assert "[#7 第 2 次](https://github.com/o/r/actions/runs/7/attempts/2)" in text
