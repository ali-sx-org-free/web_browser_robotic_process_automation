"""CI 運行耗時與費用紀錄：每天把前幾天結束的運行追加到倉庫的 ci-metrics 分支，並估算 Actions
的費用，方便回顧、復盤與控制成本。

由 .github/workflows/ci-metrics.yml 每天執行一次（2026-11-30 起；之前是每個流程結束後各跑一次，
每次至少計 1 分鐘，光這個流程一個月就約 700 分鐘）。資料放在 ci-metrics 分支（不碰 main，
不觸發其他流程）：

- ``data/runs.jsonl``：每次運行（每次重跑各一行）：觸發方式、分支、結果、耗時、最長排隊、
  各系統的機器時間。全部流程都記（之前只記 :data:`TRACKED_BEFORE` 那幾個）。
- ``data/jobs.jsonl``：每個工作的排隊與執行時間，以及機器規格 ``sku``（決定單價，
  見 :data:`PRICES`）。
- ``data/test-files.jsonl``：JUnit 報告裡每個測試檔案的時間（CI 與每晚完整測試上傳的報告）。
- ``data/storage.jsonl``：每天一筆產物與快取的用量。
- ``data/billing.jsonl``：GitHub 官方帳單的每日用量；要有組織的唯讀帳單 token
  （Secret ``ACTIONS_BILLING_TOKEN``，見 docs/develop/ci.html#metrics），沒有就只有估算。
- ``data/alerts.jsonl``：已經發過的額度預警（每個帳單月每個門檻一次）。
- ``README.md``：由上面這些產生的總覽。

費用是估算：每個工作的執行時間無條件進位到分鐘（GitHub 的計費規則）乘上 :data:`PRICES` 的單價，
只算這個倉庫、不含儲存。內含額度以分鐘計（:data:`INCLUDED_MINUTES`，Windows 與 macOS 照
:data:`MULTIPLIERS` 加倍），是整個組織共用的。

用法::

    python3 tools/ci_metrics.py backfill --since 2026-11-28 --data metrics/data
    python3 tools/ci_metrics.py storage --data metrics/data
    python3 tools/ci_metrics.py billing --org ali-sx-org-free --days 3 --data metrics/data
    python3 tools/ci_metrics.py alert --data metrics/data --out alert.md
    python3 tools/ci_metrics.py report --data metrics/data --out metrics/README.md

只用標準函式庫；GitHub 的資料用 ``gh``（GH_TOKEN 要能讀 Actions）。時間依專案規則以
America/Los_Angeles 顯示並標示 PDT／PST；這裡自己算夏令時間，Windows 上沒有時區資料庫也能用。
帳單月以 UTC 計（GitHub 的規則）。
"""

import argparse
import json
import math
import os
import re
import statistics
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from collections import defaultdict
from collections.abc import Callable, Iterable, Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from typing import Final, cast

TRACKED_BEFORE: Final = ("CI", "桌面端建置", "伺服器分發包", "一鍵安裝腳本", "每晚完整測試", "發布")
"""2026-11-30 以前只記這幾個流程；之後全部都記（補記時其他流程的舊運行也會補上）。"""

REPORTS: Final = ("pytest-report-", "test-results-")
"""含 JUnit 報告的 artifact 名稱前綴。"""

RUNS: Final = "runs.jsonl"
JOBS: Final = "jobs.jsonl"
FILES: Final = "test-files.jsonl"
STORAGE: Final = "storage.jsonl"
BILLING: Final = "billing.jsonl"
ALERTS: Final = "alerts.jsonl"

EVENTS: Final[Mapping[str, str]] = {
    "pull_request": "PR",
    "push": "推送",
    "schedule": "排程",
    "workflow_dispatch": "手動",
    "workflow_call": "呼叫",
    "workflow_run": "流程結束",
    "dynamic": "Dependabot",
}

PRICES: Final[Mapping[str, float]] = {
    "linux": 0.006,
    "linux_arm": 0.005,
    "linux_slim": 0.002,
    "windows": 0.010,
    "windows_arm": 0.010,
    "macos": 0.062,
    "self_hosted": 0.0,
    "free": 0.0,
}
"""每分鐘的美元單價：GitHub 代管的標準機器（2026-11-30 查證
https://docs.github.com/en/billing/reference/actions-runner-pricing ）。自架機器（``self_hosted``）
與 Dependabot（``free``）不收這筆費用。價目表改了只要改這裡，資料不必重算。"""

SKU_NAMES: Final[Mapping[str, str]] = {
    "linux": "Linux",
    "linux_arm": "Linux arm64",
    "linux_slim": "Linux 1 核",
    "windows": "Windows",
    "windows_arm": "Windows arm64",
    "macos": "macOS",
    "self_hosted": "自架（不計費）",
    "free": "Dependabot（不計費）",
}

MULTIPLIERS: Final[Mapping[str, int]] = {
    "linux": 1,
    "linux_arm": 1,
    "linux_slim": 1,
    "windows": 2,
    "windows_arm": 2,
    "macos": 10,
    "self_hosted": 0,
    "free": 0,
}
"""內含分鐘的倍率：方案內含的分鐘以 Linux 計，Windows 一分鐘算 2 分、macOS 算 10 分。

2026-12-07 07:25 UTC 起工作因額度用完被擋（「spending limit needs to be increased」），
那時估算只有 17.29 美元，照這個倍率算的分鐘數約 3,100：額度是以分鐘計的 3,000 分鐘，不是
2026-11-30 以為的 18 美元（handoff/tasks/20261130-actions-cost.html）。Windows 用掉額度的速度
比它的價錢快，所以預警以分鐘計。"""

INCLUDED_MINUTES: Final = 3000.0
"""方案每月內含的分鐘（GitHub Team，以 :data:`MULTIPLIERS` 換算）。workflow 用倉庫變數
``ACTIONS_INCLUDED_MINUTES`` 覆寫。"""

ALERT_LEVELS: Final = (0.5, 0.8, 0.9, 1.0)
"""本月用量第一次到達內含額度的這些比例時發預警。"""

ARTIFACTS_INCLUDED_GB: Final = 2.0
"""產物儲存的內含量（Team；和 Packages 共用，按每小時的用量累計）。"""
CACHE_INCLUDED_GB: Final = 10.0
"""每個倉庫的快取上限（超過時 GitHub 清掉最舊的；沒調高上限就不計費）。"""

type Json = dict[str, object]
type Runner = Callable[[Sequence[str]], str | None]


# ------------------------------------------------------------------ 時間


def parse_time(text: object) -> datetime | None:
    if not isinstance(text, str) or not text:
        return None
    return datetime.fromisoformat(text.replace("Z", "+00:00"))


def la_offset(moment: datetime) -> int:
    """America/Los_Angeles 的 UTC 偏移（小時）：3 月第二個週日到 11 月第一個週日是 −7，其他 −8。"""
    year = moment.year
    march = datetime(year, 3, 8, tzinfo=UTC)
    start = march + timedelta(days=(6 - march.weekday()) % 7, hours=10)  # 02:00 PST
    november = datetime(year, 11, 1, tzinfo=UTC)
    end = november + timedelta(days=(6 - november.weekday()) % 7, hours=9)  # 02:00 PDT
    return -7 if start <= moment.astimezone(UTC) < end else -8


def la_time(moment: datetime) -> tuple[datetime, str]:
    """換算成洛杉磯時間，回傳（時間，「PDT，UTC−07:00」這樣的標示）。"""
    offset = la_offset(moment)
    local = moment.astimezone(UTC) + timedelta(hours=offset)
    name = "PDT" if offset == -7 else "PST"
    return local.replace(tzinfo=None), f"{name}，UTC−0{-offset}:00"


def la_text(moment: datetime) -> str:
    local, zone = la_time(moment)
    return f"{local:%Y-%m-%d %H:%M} America/Los_Angeles（{zone}）"


def seconds_between(start: object, end: object) -> float:
    a, b = parse_time(start), parse_time(end)
    return max(0.0, (b - a).total_seconds()) if a and b else 0.0


def month_start(moment: datetime) -> datetime:
    """帳單月（UTC）的開始。"""
    return moment.astimezone(UTC).replace(day=1, hour=0, minute=0, second=0, microsecond=0)


def next_month(start: datetime) -> datetime:
    return (start + timedelta(days=32)).replace(day=1)


# ------------------------------------------------------------------ 機器與單價


def _labels(labels: object) -> list[str]:
    return [str(label).lower() for label in cast("list[object]", labels or [])]


def runner_os(labels: object) -> str:
    text = " ".join(_labels(labels))
    if "macos" in text:
        return "macos"
    if "windows" in text:
        return "windows"
    return "linux"


def runner_sku(labels: object, group: object = None) -> str:
    """工作的機器規格（:data:`PRICES` 的鍵）。

    自架機器：標籤有 ``self-hosted``，或實際接手的 runner 不在「GitHub Actions」群組（只用一個
    自訂標籤，例如 ``runs-on: rpa-macos`` 時，工作的標籤裡沒有 ``self-hosted``）。
    """
    names = _labels(labels)
    if "self-hosted" in names or (isinstance(group, str) and group not in ("", "GitHub Actions")):
        return "self_hosted"
    text = " ".join(names)
    if "macos" in text:
        return "macos"
    if "windows" in text:
        return "windows_arm" if "arm" in text else "windows"
    if "slim" in text:
        return "linux_slim"
    return "linux_arm" if "arm" in text else "linux"


def workflow_name(run: Mapping[str, object]) -> str:
    """Dependabot 的運行每次名稱都不同（「github_actions in /. - Update #…」），合成一個。"""
    if str(run.get("path", "")).startswith("dynamic/"):
        return "Dependabot"
    return str(run.get("name"))


# ------------------------------------------------------------------ 讀寫資料


def read_jsonl(path: Path) -> list[Json]:
    if not path.exists():
        return []
    lines = path.read_text(encoding="utf-8").splitlines()
    return [cast("Json", json.loads(line)) for line in lines if line.strip()]


def _line(row: Mapping[str, object]) -> str:
    return json.dumps(row, ensure_ascii=False, sort_keys=True) + "\n"


def append_jsonl(path: Path, rows: Iterable[Json]) -> int:
    rows = list(rows)
    if rows:
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("a", encoding="utf-8") as file:
            for row in rows:
                file.write(_line(row))
    return len(rows)


def write_jsonl(path: Path, rows: Iterable[Json]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(_line(row) for row in rows), encoding="utf-8")


# ------------------------------------------------------------------ 整理一次運行


def summarize(run: Json, jobs: Sequence[Json]) -> tuple[list[Json], list[Json]]:
    """一次運行的工作（含重跑）整理成每次嘗試一行的 runs 與每個工作一行的 jobs。"""
    by_attempt: dict[int, list[Json]] = defaultdict(list)
    latest = int(cast("int", run.get("run_attempt") or 1))
    workflow = workflow_name(run)
    free = workflow == "Dependabot"
    for job in jobs:
        by_attempt[int(cast("int", job.get("run_attempt") or latest))].append(job)
    runs: list[Json] = []
    job_rows: list[Json] = []
    for attempt, items in sorted(by_attempt.items()):
        runner_s = {"linux": 0.0, "windows": 0.0, "macos": 0.0}
        queue_max = 0.0
        starts = [t for job in items if (t := parse_time(job.get("created_at")))]
        ends = [t for job in items if (t := parse_time(job.get("completed_at")))]
        for job in items:
            queue = seconds_between(job.get("created_at"), job.get("started_at"))
            ran = bool(job.get("runner_name"))
            duration = seconds_between(job.get("started_at"), job.get("completed_at")) if ran else 0
            system = runner_os(job.get("labels"))
            if ran:
                runner_s[system] += duration
                queue_max = max(queue_max, queue)
            sku = "free" if free else runner_sku(job.get("labels"), job.get("runner_group_name"))
            job_rows.append(
                {
                    "run_id": run["id"],
                    "attempt": attempt,
                    "workflow": workflow,
                    "job": job.get("name"),
                    "os": system,
                    "sku": sku,
                    "conclusion": job.get("conclusion"),
                    "queue_s": round(queue if ran else 0.0, 1),
                    "duration_s": round(duration, 1),
                }
            )
        is_latest = attempt == latest
        runs.append(
            {
                "run_id": run["id"],
                "attempt": attempt,
                "workflow": workflow,
                "event": run.get("event"),
                "branch": run.get("head_branch"),
                "sha": run.get("head_sha"),
                "started_at": min(starts).isoformat() if starts else run.get("run_started_at"),
                "completed_at": max(ends).isoformat() if ends else run.get("updated_at"),
                "conclusion": run.get("conclusion") if is_latest else _worst(items),
                "wall_s": round((max(ends) - min(starts)).total_seconds(), 1)
                if starts and ends
                else 0.0,
                "queue_max_s": round(queue_max, 1),
                "runner_s": {key: round(value, 1) for key, value in runner_s.items()},
                "url": f"{run.get('html_url')}/attempts/{attempt}",
            }
        )
    return runs, job_rows


def _worst(jobs: Sequence[Json]) -> str:
    results = {str(job.get("conclusion")) for job in jobs}
    for result in ("failure", "cancelled", "timed_out"):
        if result in results:
            return result
    return "success"


def file_times(report: Path) -> list[tuple[str, float, int]]:
    """JUnit 報告裡每個測試檔案的（檔案，秒數，測試數），按秒數由大到小。"""
    seconds: dict[str, float] = defaultdict(float)
    counts: dict[str, int] = defaultdict(int)
    for case in ET.parse(report).getroot().iter("testcase"):
        file = case.get("file") or (case.get("classname") or "?").replace(".", "/")
        try:
            seconds[file] += float(case.get("time") or 0)
        except ValueError:
            continue
        counts[file] += 1
    ranked = sorted(seconds.items(), key=lambda item: item[1], reverse=True)
    return [(file, round(total, 1), counts[file]) for file, total in ranked]


def artifact_group(name: str) -> str:
    """產物名稱去掉結尾的指紋（``pass-<工作>-<指紋>``），同一種產物合在一起統計。"""
    return re.sub(r"-[0-9a-f]{12,}$", "", name)


# ------------------------------------------------------------------ 從 GitHub 取得


def gh(command: Sequence[str]) -> str | None:
    done = subprocess.run(["gh", *command], capture_output=True, text=True, check=False)
    if done.returncode != 0:
        print(f"::warning title=ci_metrics::gh {' '.join(command)} 失敗：{done.stderr.strip()}")
        return None
    return done.stdout


class Recorder:
    def __init__(self, data: Path, repo: str, runner: Runner = gh) -> None:
        self.data = data
        self.repo = repo
        self.runner = runner
        self.seen = {(row["run_id"], row["attempt"]) for row in read_jsonl(data / RUNS)}

    def api(self, path: str) -> Json | None:
        out = self.runner(["api", f"repos/{self.repo}/{path}"])
        return cast("Json", json.loads(out)) if out else None

    def record(self, run: Json) -> int:
        """記錄一次運行還沒記過的嘗試；回傳新增的 runs 行數。還沒結束的運行下次再記。"""
        if run.get("status") != "completed":
            return 0
        latest = int(cast("int", run.get("run_attempt") or 1))
        if all((run["id"], attempt) in self.seen for attempt in range(1, latest + 1)):
            return 0
        listing = self.api(f"actions/runs/{run['id']}/jobs?filter=all&per_page=100") or {}
        jobs = cast("list[Json]", listing.get("jobs", []))
        runs, job_rows = summarize(run, jobs)
        new = [row for row in runs if (row["run_id"], row["attempt"]) not in self.seen]
        new_keys = {(row["run_id"], row["attempt"]) for row in new}
        append_jsonl(self.data / RUNS, new)
        fresh = [row for row in job_rows if (row["run_id"], row["attempt"]) in new_keys]
        append_jsonl(self.data / JOBS, fresh)
        if (run["id"], latest) in new_keys:
            append_jsonl(self.data / FILES, self.reports(run, latest))
        self.seen |= new_keys
        return len(new)

    def reports(self, run: Json, attempt: int) -> list[Json]:
        listing = self.api(f"actions/runs/{run['id']}/artifacts?per_page=100") or {}
        rows: list[Json] = []
        for artifact in cast("list[Json]", listing.get("artifacts", [])):
            name = str(artifact.get("name", ""))
            if artifact.get("expired") or not name.startswith(REPORTS):
                continue
            with tempfile.TemporaryDirectory() as folder:
                command = ["run", "download", str(run["id"]), "-R", self.repo]
                if self.runner([*command, "-n", name, "-D", folder]) is None:
                    continue
                for report in sorted(Path(folder).rglob("*.xml")):
                    try:
                        files = file_times(report)
                    except ET.ParseError:
                        continue
                    label = f"{name}/{report.name}"
                    rows += [
                        {
                            "run_id": run["id"],
                            "attempt": attempt,
                            "workflow": workflow_name(run),
                            "report": label,
                            "file": file,
                            "seconds": seconds,
                            "tests": count,
                        }
                        for file, seconds, count in files
                    ]
        return rows

    def backfill(self, since: str, until: date | None = None) -> int:
        """補記 ``since``（UTC 日期）到 ``until``（預設今天）建立的運行。

        逐日查詢：GitHub 的運行清單一次查詢最多回 1,000 筆，一個月的運行會超過。
        """
        day = date.fromisoformat(since)
        last = until or datetime.now(UTC).date()
        added = 0
        while day <= last:
            page = 1
            while True:
                query = f"actions/runs?per_page=100&page={page}&created={day.isoformat()}"
                listing = self.api(query) or {}
                runs = cast("list[Json]", listing.get("workflow_runs", []))
                for run in runs:
                    added += self.record(run)
                if len(runs) < 100:
                    break
                page += 1
            day += timedelta(days=1)
        return added

    def storage(self, now: datetime) -> Json:
        """記一筆產物與快取的用量（data/storage.jsonl）；查不到的欄位是 None。"""
        total = count = 0
        groups: dict[str, int] = defaultdict(int)
        complete = True
        page = 1
        while True:
            listing = self.api(f"actions/artifacts?per_page=100&page={page}")
            if listing is None:
                complete = False
                break
            artifacts = cast("list[Json]", listing.get("artifacts", []))
            for artifact in artifacts:
                if artifact.get("expired"):
                    continue
                size = int(cast("int", artifact.get("size_in_bytes") or 0))
                total += size
                count += 1
                groups[artifact_group(str(artifact.get("name", "")))] += size
            if len(artifacts) < 100:
                break
            page += 1
        cache = self.api("actions/cache/usage") or {}
        top = dict(sorted(groups.items(), key=lambda item: item[1], reverse=True)[:10])
        row: Json = {
            "at": now.astimezone(UTC).isoformat(),
            "artifacts_bytes": total if complete else None,
            "artifacts": count if complete else None,
            "groups": top if complete else {},
            "cache_bytes": cache.get("active_caches_size_in_bytes"),
            "caches": cache.get("active_caches_count"),
        }
        append_jsonl(self.data / STORAGE, [row])
        return row


def billing_row(item: Mapping[str, object], day: date) -> Json:
    when = str(item.get("date") or day.isoformat())[:10]
    return {
        "date": when,
        "product": item.get("product"),
        "sku": item.get("sku"),
        "quantity": item.get("quantity"),
        "unit": item.get("unitType"),
        "price": item.get("pricePerUnit"),
        "gross": item.get("grossAmount"),
        "discount": item.get("discountAmount"),
        "net": item.get("netAmount"),
        "repo": item.get("repositoryName"),
        "org": item.get("organizationName"),
    }


def fetch_billing(data: Path, org: str, days: int, now: datetime, runner: Runner = gh) -> int:
    """取最近 ``days`` 天（UTC，含今天）的官方帳單，取代 data/billing.jsonl 裡那幾天的資料。

    GitHub 的帳單會晚幾小時才完整，所以每天重取前幾天。回傳取到的筆數；全部失敗時回傳 -1。
    """
    queried: set[str] = set()
    rows: list[Json] = []
    for offset in range(days):
        day = (now.astimezone(UTC) - timedelta(days=offset)).date()
        path = (
            f"organizations/{org}/settings/billing/usage"
            f"?year={day.year}&month={day.month}&day={day.day}"
        )
        out = runner(["api", path])
        if out is None:
            continue
        queried.add(day.isoformat())
        items = cast("list[Json]", cast("Json", json.loads(out)).get("usageItems") or [])
        rows += [billing_row(item, day) for item in items]
    if not queried:
        return -1
    target = data / BILLING
    kept = [row for row in read_jsonl(target) if str(row.get("date"))[:10] not in queried]
    merged = sorted(
        [*kept, *rows],
        key=lambda row: (str(row.get("date")), str(row.get("repo")), str(row.get("sku"))),
    )
    write_jsonl(target, merged)
    return len(rows)


# ------------------------------------------------------------------ 費用


def _number(row: Mapping[str, object], key: str) -> float:
    value = row.get(key)
    return float(value) if isinstance(value, int | float) else 0.0


def billed_minutes(job: Mapping[str, object]) -> int:
    """GitHub 的計費：每個工作的執行時間無條件進位到分鐘。"""
    seconds = _number(job, "duration_s")
    return math.ceil(seconds / 60) if seconds > 0 else 0


def job_sku(job: Mapping[str, object]) -> str:
    sku = job.get("sku")
    if isinstance(sku, str) and sku in PRICES:
        return sku
    # 2026-11-30 以前的紀錄沒有 sku：依系統推算（分不出 arm64，以 x64 計）
    return {"windows": "windows", "macos": "macos"}.get(str(job.get("os")), "linux")


@dataclass(frozen=True, slots=True)
class Charge:
    """一個工作的估算費用。"""

    when: datetime
    workflow: str
    event: str
    job: str
    sku: str
    minutes: int

    @property
    def usd(self) -> float:
        return self.minutes * PRICES[self.sku]

    @property
    def quota(self) -> int:
        """用掉的內含分鐘（:data:`MULTIPLIERS`）。"""
        return self.minutes * MULTIPLIERS[self.sku]


def charges(runs: Sequence[Json], jobs: Sequence[Json]) -> list[Charge]:
    """每個實際執行過的工作一筆，時間用那次嘗試的開始時間。"""
    index = {(row.get("run_id"), row.get("attempt")): row for row in runs}
    items: list[Charge] = []
    for job in jobs:
        run = index.get((job.get("run_id"), job.get("attempt")))
        minutes = billed_minutes(job)
        if run is None or not minutes:
            continue
        items.append(
            Charge(
                when=_when(run),
                workflow=str(job.get("workflow")),
                event=str(run.get("event")),
                job=str(job.get("job")),
                sku=job_sku(job),
                minutes=minutes,
            )
        )
    return items


def _official_rows(rows: Sequence[Json], start: datetime) -> list[Json]:
    """官方帳單裡本月 Actions 運算（分鐘計價）的那幾筆。"""
    month = f"{start:%Y-%m}"
    return [
        row
        for row in rows
        if str(row.get("date"))[:7] == month
        and str(row.get("product")).lower() == "actions"
        and "minute" in str(row.get("unit")).lower()
    ]


def official_compute(rows: Sequence[Json], start: datetime) -> float | None:
    """官方帳單裡本月 Actions 運算（分鐘計價）的原價合計；本月沒有資料時是 None。"""
    found = _official_rows(rows, start)
    return sum(_number(row, "gross") for row in found) if found else None


def billing_multiplier(sku: object) -> int:
    """官方帳單的項目名稱（例如 ``Actions Windows``）對應的 :data:`MULTIPLIERS`。"""
    name = str(sku).lower()
    if "macos" in name:
        return MULTIPLIERS["macos"]
    if "windows" in name:
        return MULTIPLIERS["windows"]
    return MULTIPLIERS["linux"]


def official_minutes(rows: Sequence[Json], start: datetime) -> float | None:
    """官方帳單換算的本月內含分鐘用量；本月沒有資料時是 None。"""
    found = _official_rows(rows, start)
    if not found:
        return None
    return sum(_number(row, "quantity") * billing_multiplier(row.get("sku")) for row in found)


@dataclass(frozen=True, slots=True)
class Month:
    """本帳單月（UTC）到目前的用量與預估。用量以內含分鐘計（:data:`MULTIPLIERS`），
    金額只是參考。"""

    start: datetime
    end: datetime
    spent: float
    """估算的美元（每個工作照單價，不扣內含）。"""
    quota: int
    """估算用掉的內含分鐘。"""
    official: float | None
    """官方帳單的美元原價；沒有 token 時是 None。"""
    official_quota: float | None
    """官方帳單換算的內含分鐘。"""
    rate: float
    """近 7 天平均每天用掉的內含分鐘。"""
    included: float
    exhausted_at: datetime | None
    over: float
    """估算超出內含之後那些工作的美元（預算不夠時它們會排不到機器）。"""

    @property
    def used(self) -> float:
        return max(float(self.quota), self.official_quota or 0.0)

    @property
    def ratio(self) -> float:
        return self.used / self.included if self.included > 0 else 0.0

    def projected(self, now: datetime) -> float:
        return self.used + self.rate * max(0.0, (self.end - now).total_seconds() / 86400)


def month_status(
    items: Sequence[Charge], billing: Sequence[Json], now: datetime, included: float
) -> Month:
    start = month_start(now)
    end = next_month(start)
    this_month = sorted((c for c in items if start <= c.when < end), key=lambda c: c.when)
    spent = sum(c.usd for c in this_month)
    quota = sum(c.quota for c in this_month)
    official = official_compute(billing, start)
    official_quota = official_minutes(billing, start)
    week = now - timedelta(days=7)
    rate = sum(c.quota for c in items if week <= c.when < now) / 7
    exhausted: datetime | None = None
    over = 0.0
    if included > 0:
        total = 0
        for item in this_month:
            before, total = total, total + item.quota
            if exhausted is None and total >= included:
                exhausted = item.when
            if total > included and item.quota:
                over += item.usd * (total - max(before, included)) / item.quota
        used = max(float(quota), official_quota or 0.0)
        if exhausted is None and used < included and rate > 0:
            at = now + timedelta(days=(included - used) / rate)
            exhausted = at if at < end else None
        elif exhausted is None and used >= included:
            exhausted = now
    return Month(
        start, end, spent, quota, official, official_quota, rate, included, exhausted, over
    )


def quota_text(value: float) -> str:
    return f"{value:,.0f} 分"


def usd(value: float) -> str:
    return f"{value:,.2f} 美元"


def share(part: float, total: float) -> str:
    return f"{part / total:.0%}" if total else "—"


def gigabytes(value: object) -> str:
    """位元組數的文字：1 GB 以上用 GB，以下用 MB；不是數字（查不到）時是「不明」。"""
    if not isinstance(value, int | float):
        return "不明"
    return f"{value / 1e9:.2f} GB" if value >= 1e9 else f"{value / 1e6:.0f} MB"


# ------------------------------------------------------------------ 總覽


def minutes(seconds: float) -> str:
    return f"{seconds / 60:.1f} 分"


def median(values: Sequence[float]) -> float:
    return statistics.median(values) if values else 0.0


def p90(values: Sequence[float]) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    return ordered[min(len(ordered) - 1, round(0.9 * (len(ordered) - 1)))]


SYSTEMS: Final = ("linux", "windows", "macos")


def _runner(row: Json) -> Mapping[str, float]:
    return cast("Mapping[str, float]", row.get("runner_s") or {})


def _when(row: Mapping[str, object]) -> datetime:
    return parse_time(row.get("started_at")) or datetime.min.replace(tzinfo=UTC)


def report(data: Path, now: datetime, included: float = INCLUDED_MINUTES) -> str:
    runs = read_jsonl(data / RUNS)
    jobs = read_jsonl(data / JOBS)
    files = read_jsonl(data / FILES)
    billing = read_jsonl(data / BILLING)
    items = charges(runs, jobs)
    lines = [
        "# CI 運行耗時與費用紀錄",
        "",
        f"更新：{la_text(now)}。共 {len(runs)} 次運行。",
        "",
        "每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；"
        "本頁由 `tools/ci_metrics.py report` 產生，不要手改。"
        "耗時＝第一個工作建立到最後一個工作結束（含排隊）；"
        "機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。",
        "規則與背景見 main 的 `docs/develop/ci.html`。",
        "",
    ]
    lines += _costs(items, billing, now, included)
    lines += _billing(billing, now)
    lines += _storage(read_jsonl(data / STORAGE))
    lines += _compare(runs, items, now)
    lines += _daily(runs, items, now)
    lines += _slowest(files, runs)
    lines += _recent(runs)
    return "\n".join(lines) + "\n"


def _costs(
    items: Sequence[Charge], billing: Sequence[Json], now: datetime, included: float
) -> list[str]:
    month = month_status(items, billing, now, included)
    summary = (
        f"帳單月 {month.start:%Y-%m}（UTC，從 {la_text(month.start)}起）到目前用了內含分鐘 "
        f"**{quota_text(month.used)}**，是每月 {quota_text(included)}的 "
        f"{share(month.used, included)}；估算 {usd(month.spent)}"
    )
    if month.official is not None:
        summary += f"，官方帳單 {usd(month.official)}"
    summary += "。"
    summary += (
        f"近 7 天平均每天 {quota_text(month.rate)}，照這個速度本月約 "
        f"{quota_text(month.projected(now))}"
    )
    if month.used >= included and month.exhausted_at:
        summary += f"；內含額度已在 {la_text(month.exhausted_at)}前後用完"
        if month.over > 0:
            summary += f"，之後的工作估算 {usd(month.over)}（預算不夠時它們排不到機器）"
        summary += "。"
    elif month.exhausted_at:
        summary += f"；內含額度約在 {la_text(month.exhausted_at)}用完。"
    else:
        summary += "；本月內用不完內含額度。"
    prices = "、".join(
        f"{SKU_NAMES[key]} {PRICES[key]:.3f}" for key in ("linux", "linux_arm", "windows", "macos")
    )
    weights = "、".join(
        f"{SKU_NAMES[key]} {MULTIPLIERS[key]}" for key in ("linux", "windows", "macos")
    )
    lines = [
        "## 費用估算",
        "",
        summary,
        "",
        f"內含分鐘＝每個工作的計費分鐘 × 倍率（{weights}）；估算＝計費分鐘 × 單價"
        f"（每分鐘美元：{prices}）。自架機器與 Dependabot 都不計。只算這個倉庫、不含儲存；"
        "以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，"
        "工作會排不到機器，CI 與發布都會停。",
        "",
    ]
    window = now - timedelta(days=30)
    recent = [c for c in items if window <= c.when < now]
    total = sum(c.usd for c in recent)

    by_sku: dict[str, list[Charge]] = defaultdict(list)
    for item in recent:
        by_sku[item.sku].append(item)
    lines += [
        "### 近 30 天：各機器",
        "",
        "| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |",
        "|---|---|---|---|---|",
    ]
    for sku, group in sorted(by_sku.items(), key=lambda kv: -sum(c.usd for c in kv[1])):
        cost = sum(c.usd for c in group)
        lines.append(
            f"| {SKU_NAMES.get(sku, sku)} | {len(group)} | {sum(c.minutes for c in group):,} "
            f"| {usd(cost)} | {share(cost, total)} |"
        )
    lines.append(f"| 合計 | {len(recent)} | {sum(c.minutes for c in recent):,} | {usd(total)} | |")
    lines.append("")

    by_trigger: dict[tuple[str, str], list[Charge]] = defaultdict(list)
    for item in recent:
        by_trigger[(item.workflow, EVENTS.get(item.event, item.event))].append(item)
    lines += [
        "### 近 30 天：各流程與觸發",
        "",
        "| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |",
        "|---|---|---|---|---|---|",
    ]
    for (workflow, event), group in sorted(
        by_trigger.items(), key=lambda kv: -sum(c.usd for c in kv[1])
    ):
        cost = sum(c.usd for c in group)
        lines.append(
            f"| {workflow} | {event} | {len(group)} | {sum(c.minutes for c in group):,} "
            f"| {usd(cost)} | {share(cost, total)} |"
        )
    lines.append("")

    by_job: dict[tuple[str, str, str], list[Charge]] = defaultdict(list)
    for item in recent:
        by_job[(item.workflow, item.job, item.sku)].append(item)
    lines += [
        "### 近 30 天：最貴的工作（前 10）",
        "",
        "| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |",
        "|---|---|---|---|---|---|",
    ]
    ranked = sorted(by_job.items(), key=lambda kv: -sum(c.usd for c in kv[1]))[:10]
    for (workflow, job, sku), group in ranked:
        average = sum(c.minutes for c in group) / len(group)
        lines.append(
            f"| {workflow} | {job} | {SKU_NAMES.get(sku, sku)} | {len(group)} "
            f"| {average:.1f} | {usd(sum(c.usd for c in group))} |"
        )
    return [*lines, ""]


def _billing(rows: Sequence[Json], now: datetime) -> list[str]:
    lines = ["## 官方帳單（本月）", ""]
    if not rows:
        return [
            *lines,
            "沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），"
            "上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。",
            "",
        ]
    month = f"{month_start(now):%Y-%m}"
    current = [row for row in rows if str(row.get("date"))[:7] == month]
    if not current:
        return [*lines, f"{month}（UTC）還沒有資料；GitHub 的帳單通常晚幾小時。", ""]
    latest = max(str(row.get("date")) for row in current)
    groups: dict[tuple[str, str, str, str], list[Json]] = defaultdict(list)
    for row in current:
        key = (str(row.get("product")), str(row.get("repo") or "—"), str(row.get("sku")))
        groups[(*key, str(row.get("unit")))].append(row)
    gross = sum(_number(row, "gross") for row in current)
    discount = sum(_number(row, "discount") for row in current)
    net = sum(_number(row, "net") for row in current)
    lines += [
        f"{month}（UTC）到 {latest}：原價 {usd(gross)}，內含額度折抵 {usd(discount)}，"
        f"實付 **{usd(net)}**。整個組織的用量，含其他倉庫與儲存。",
        "",
        "| 產品 | 倉庫 | 項目 | 用量 | 原價 | 折抵 | 實付 |",
        "|---|---|---|---|---|---|---|",
    ]
    for (product, repo, sku, unit), group in sorted(
        groups.items(), key=lambda kv: -sum(_number(row, "gross") for row in kv[1])
    ):
        quantity = sum(_number(row, "quantity") for row in group)
        lines.append(
            f"| {product} | {repo} | {sku} | {quantity:,.1f} {unit} "
            f"| {usd(sum(_number(row, 'gross') for row in group))} "
            f"| {usd(sum(_number(row, 'discount') for row in group))} "
            f"| {usd(sum(_number(row, 'net') for row in group))} |"
        )
    return [*lines, ""]


def _storage(rows: Sequence[Json]) -> list[str]:
    lines = ["## 儲存（產物與快取）", ""]
    if not rows:
        return [*lines, "還沒有資料。", ""]
    latest = rows[-1]
    when = parse_time(latest.get("at"))

    def amount(size: str, count: str) -> str:
        value = latest.get(size)
        return (
            f"{gigabytes(value)}（{latest.get(count)} 個" if value is not None else "不明（查不到"
        )

    lines += [
        f"{la_text(when) if when else '時間不明'}：產物 {amount('artifacts_bytes', 'artifacts')}；"
        f"方案內含 {ARTIFACTS_INCLUDED_GB:g} GB，和 Packages 共用、按每小時的用量累計，"
        "超過的部分每 GB 每月 0.25 美元），"
        f"快取 {amount('cache_bytes', 'caches')}；"
        f"每個倉庫 {CACHE_INCLUDED_GB:g} GB，超過時 GitHub 清掉最舊的）。",
        "",
        "| 時間（洛杉磯） | 產物 | 快取 |",
        "|---|---|---|",
    ]
    for row in rows[-7:][::-1]:
        moment = parse_time(row.get("at"))
        label = f"{la_time(moment)[0]:%m-%d %H:%M}" if moment else "?"
        artifacts = gigabytes(row.get("artifacts_bytes"))
        lines.append(f"| {label} | {artifacts} | {gigabytes(row.get('cache_bytes'))} |")
    groups = cast("Mapping[str, int]", latest.get("groups") or {})
    if groups:
        ranked = sorted(groups.items(), key=lambda item: item[1], reverse=True)
        lines += ["", "最大的產物（最近一次）：", "", "| 產物 | 大小 |", "|---|---|"]
        lines += [f"| `{name}` | {gigabytes(size)} |" for name, size in ranked]
    return [*lines, ""]


def _compare(runs: Sequence[Json], items: Sequence[Charge], now: datetime) -> list[str]:
    week = timedelta(days=7)
    lines = [
        "## 各流程：近 7 天（前 7 天）",
        "",
        "| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 "
        "| 機器時間（Linux／Windows／macOS） | 估算費用 |",
        "|---|---|---|---|---|---|---|---|",
    ]
    recent_cost: dict[str, float] = defaultdict(float)
    for item in items:
        if now - week <= item.when < now:
            recent_cost[item.workflow] += item.usd
    names = {str(r.get("workflow")) for r in runs if now - 2 * week <= _when(r) < now}
    for name in sorted(names, key=lambda n: (-recent_cost.get(n, 0.0), n)):
        cells: list[list[str]] = []
        for start, end in ((now - week, now), (now - 2 * week, now - week)):
            rows = [r for r in runs if r.get("workflow") == name and start <= _when(r) < end]
            walls = [_number(r, "wall_s") for r in rows]
            queues = [_number(r, "queue_max_s") for r in rows]
            passed = sum(1 for r in rows if r.get("conclusion") == "success")
            used = {key: sum(_runner(r).get(key, 0.0) for r in rows) for key in SYSTEMS}
            cost = sum(c.usd for c in items if c.workflow == name and start <= c.when < end)
            cells.append(
                [
                    str(len(rows)),
                    str(passed),
                    minutes(median(walls)),
                    minutes(p90(walls)),
                    minutes(median(queues)),
                    "／".join(f"{used[key] / 60:.0f}" for key in SYSTEMS) + " 分",
                    usd(cost),
                ]
            )
        merged = [f"{now_cell}（{before}）" for now_cell, before in zip(*cells, strict=True)]
        lines.append(f"| {name} | " + " | ".join(merged) + " |")
    return [*lines, ""]


def _daily(runs: Sequence[Json], items: Sequence[Charge], now: datetime) -> list[str]:
    lines = [
        "## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）",
        "",
        "| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |",
        "|---|---|---|---|---|---|---|",
    ]
    days: dict[str, list[Json]] = defaultdict(list)
    for row in runs:
        when = _when(row)
        if now - when <= timedelta(days=14):
            days[f"{la_time(when)[0]:%Y-%m-%d}"].append(row)
    cost: dict[str, float] = defaultdict(float)
    for item in items:
        cost[f"{la_time(item.when)[0]:%Y-%m-%d}"] += item.usd
    for day in sorted(days, reverse=True):
        used = [sum(_runner(r).get(key, 0.0) for r in days[day]) / 60 for key in SYSTEMS]
        cells = [f"{value:.0f}" for value in used]
        lines.append(
            f"| {day} | {len(days[day])} | "
            + " | ".join(cells)
            + f" | {sum(used):.0f} | {usd(cost.get(day, 0.0))} |"
        )
    return [*lines, ""]


def _slowest(files: Sequence[Json], runs: Sequence[Json], top: int = 10) -> list[str]:
    started = {row["run_id"]: _when(row) for row in runs}
    groups: dict[str, list[Json]] = defaultdict(list)
    for row in files:
        groups[f"{row.get('workflow')} · {row.get('report')}"].append(row)
    lines = ["## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）", ""]
    if not groups:
        return [*lines, "還沒有測試報告的資料。", ""]
    epoch = datetime.min.replace(tzinfo=UTC)
    for name in sorted(groups):
        rows = groups[name]
        order = sorted({r["run_id"] for r in rows}, key=lambda run: started.get(run, epoch))
        latest = order[-1]
        recent = set(order[-7:])
        history: dict[str, list[float]] = defaultdict(list)
        for row in rows:
            if row["run_id"] in recent:
                history[str(row.get("file"))].append(_number(row, "seconds"))
        current = sorted(
            (r for r in rows if r["run_id"] == latest),
            key=lambda r: _number(r, "seconds"),
            reverse=True,
        )
        total = sum(_number(r, "seconds") for r in current)
        when = started.get(latest)
        latest_text = la_text(when) if when else "時間不明"
        lines += [f"### {name}", "", f"最近一次：{latest_text}，合計 {total:.0f} 秒。", ""]
        lines += ["| 秒 | 測試數 | 檔案 |", "|---|---|---|"]
        for row in current[:top]:
            file = str(row.get("file"))
            seconds = _number(row, "seconds")
            lines.append(
                f"| {seconds:.1f}（{median(history[file]):.1f}） | {row.get('tests')} | `{file}` |"
            )
        lines.append("")
    return lines


def _recent(runs: Sequence[Json], count: int = 40) -> list[str]:
    lines = [
        f"## 最近 {count} 次運行",
        "",
        "| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for row in sorted(runs, key=_when, reverse=True)[:count]:
        local = f"{la_time(_when(row))[0]:%m-%d %H:%M}"
        event = EVENTS.get(str(row.get("event")), str(row.get("event")))
        attempt = int(cast("int", row.get("attempt") or 1))
        label = f"#{row.get('run_id')}" + (f" 第 {attempt} 次" if attempt > 1 else "")
        cells = [
            local,
            str(row.get("workflow")),
            event,
            str(row.get("branch")),
            str(row.get("conclusion")),
            minutes(_number(row, "wall_s")),
            minutes(_number(row, "queue_max_s")),
            f"[{label}]({row.get('url')})",
        ]
        lines.append("| " + " | ".join(cells) + " |")
    return [*lines, ""]


# ------------------------------------------------------------------ 額度預警


def alert(
    data: Path, now: datetime, included: float = INCLUDED_MINUTES, link: str = ""
) -> str | None:
    """本月用量第一次到達 :data:`ALERT_LEVELS` 的某個門檻時，回傳預警內容並記下來；否則 None。

    用量取估算與官方帳單（有的話）較大的一個。同一個月同一個門檻只發一次。
    """
    items = charges(read_jsonl(data / RUNS), read_jsonl(data / JOBS))
    month = month_status(items, read_jsonl(data / BILLING), now, included)
    level = max((value for value in ALERT_LEVELS if month.ratio >= value), default=0.0)
    key = f"{month.start:%Y-%m}"
    sent = max(
        (_number(row, "level") for row in read_jsonl(data / ALERTS) if row.get("month") == key),
        default=0.0,
    )
    if level <= sent:
        return None
    append_jsonl(
        data / ALERTS,
        [{"month": key, "level": level, "ratio": round(month.ratio, 3), "at": now.isoformat()}],
    )
    source = f"{quota_text(month.used)}，估算 {usd(month.spent)}"
    if month.official is not None:
        source += f"、官方帳單 {usd(month.official)}"
    lines = [
        f"本月（{key}，UTC）的 Actions 用量已到每月內含 {quota_text(included)}的 "
        f"**{share(month.used, included)}**（{source}；{la_text(now)}）。"
        "Windows 一分鐘算 2 分、macOS 算 10 分。",
        "",
        f"近 7 天平均每天 {quota_text(month.rate)}，照這個速度本月約 "
        f"{quota_text(month.projected(now))}。",
    ]
    if month.used < included and month.exhausted_at:
        lines.append(f"內含額度約在 {la_text(month.exhausted_at)}用完。")
    lines += [
        "內含額度用完後，預算是 0 時工作會排不到機器，CI 與發布都會停到下個月。",
        "",
        "本月用掉最多內含分鐘的流程：",
        "",
    ]
    this_month = [c for c in items if month.start <= c.when < month.end]
    usage: dict[tuple[str, str], list[float]] = defaultdict(lambda: [0.0, 0.0])
    for item in this_month:
        row = usage[(item.workflow, EVENTS.get(item.event, item.event))]
        row[0] += item.quota
        row[1] += item.usd
    for (workflow, event), (quota, cost) in sorted(usage.items(), key=lambda kv: -kv[1][0])[:5]:
        lines.append(f"- {workflow}（{event}）：{quota_text(quota)}（{usd(cost)}）")
    lines += [
        "",
        "可以做的事：把 CI 與每週完整測試交給自架機器"
        "（倉庫變數 `LINUX_RUNNER`、`WINDOWS_RUNNER`）、"
        "暫停 macOS（`ENABLE_MACOS_CI`）、減少排程、在組織的帳單設定調高預算；"
        "見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」與「自架機器跑測試」。",
    ]
    if link:
        lines.append(f"總覽：{link}")
    return "\n".join(lines) + "\n"


# ------------------------------------------------------------------ 命令列


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="CI 運行耗時與費用紀錄")
    sub = parser.add_subparsers(dest="command", required=True)
    backfill = sub.add_parser("backfill", help="補記某天（UTC）之後的運行")
    backfill.add_argument("--since", required=True)
    storage = sub.add_parser("storage", help="記一筆產物與快取的用量")
    billing = sub.add_parser("billing", help="取官方帳單（GH_TOKEN 要是組織的唯讀帳單 token）")
    billing.add_argument("--org", required=True)
    billing.add_argument("--days", type=int, default=3)
    warn = sub.add_parser("alert", help="用量到達門檻時寫出預警內容")
    warn.add_argument("--out", required=True, type=Path)
    warn.add_argument("--link", default="")
    summary = sub.add_parser("report", help="重新產生總覽")
    summary.add_argument("--out", required=True, type=Path)
    for item in (warn, summary):
        item.add_argument("--included", type=float, default=INCLUDED_MINUTES, help="每月內含的分鐘")
    for item in (backfill, storage, billing, warn, summary):
        item.add_argument("--data", required=True, type=Path)
    args = parser.parse_args(argv)
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    now = datetime.now(UTC)

    if args.command == "backfill":
        added = Recorder(args.data, repo).backfill(args.since)
        print(f"補記 {added} 次運行")
    elif args.command == "storage":
        row = Recorder(args.data, repo).storage(now)
        print(f"產物 {gigabytes(row['artifacts_bytes'])}，快取 {gigabytes(row['cache_bytes'])}")
    elif args.command == "billing":
        count = fetch_billing(args.data, args.org, args.days, now)
        if count < 0:
            print("::warning title=官方帳單::取不到帳單（token 的權限或組織的設定），只有估算")
        else:
            print(f"官方帳單：{count} 筆")
    elif args.command == "alert":
        text = alert(args.data, now, args.included, args.link)
        if text:
            Path(args.out).write_text(text, encoding="utf-8")
            print(f"已寫出預警 {args.out}")
        else:
            print("沒有新的預警")
    else:
        text = report(args.data, now, args.included)
        Path(args.out).write_text(text, encoding="utf-8")
        print(f"已產生 {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
