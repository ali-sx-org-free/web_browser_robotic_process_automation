"""私有倉庫的一鍵安裝：RPA_GIT_TOKEN 只經 credential helper 交給 git。

token 不出現在 git 的命令列、腳本輸出或 .git/config；沒有設定時照舊匿名 clone。
真實的私有倉庫下載由 CI 的「從零開始」驗證（.github/workflows/setup-scripts.yml）。
"""

import base64
import os
import re
import shutil
import subprocess
import threading
from collections.abc import Iterable, Iterator
from pathlib import Path
from wsgiref.simple_server import WSGIRequestHandler, make_server
from wsgiref.types import StartResponse, WSGIEnvironment

import pytest

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / "scripts"
BASH = shutil.which("bash")
GIT = shutil.which("git")
TOKEN = "github_pat_test-token-123"
URL = "https://github.com/example/private.git"
HELPER = re.compile(r"^\s*(?:TOKEN_HELPER=|\$TokenHelper = )'([^']*)'\s*$", re.MULTILINE)
# 載入函式但不進入主流程：去掉檔案最後呼叫 main 的那一行
MAIN = {
    "setup.sh": '\nmain ${1+"$@"}',
    "setup-linux.sh": '\nif [ -z "${BASH_SOURCE[0]:-}" ]',
}
posix = pytest.mark.skipif(
    os.name == "nt" or BASH is None or GIT is None, reason="需要 POSIX Bash 與 Git"
)


def helper(name: str) -> str:
    text = (SCRIPTS / name).read_text(encoding="utf-8-sig")
    found = HELPER.findall(text)
    assert len(found) == 1, name
    return found[0]


def test_the_three_scripts_share_one_helper_without_double_quotes() -> None:
    values = {name: helper(name) for name in ("setup.sh", "setup-linux.sh", "setup.ps1")}
    assert len(set(values.values())) == 1, values
    # PowerShell 5.1 把含雙引號的參數傳給原生命令時會弄壞
    assert '"' not in values["setup.ps1"]
    assert values["setup.ps1"].startswith("!")


@posix
def test_the_helper_gives_git_the_token_from_the_environment(tmp_path: Path) -> None:
    env = {
        "PATH": os.environ.get("PATH", ""),
        "HOME": str(tmp_path),
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_TERMINAL_PROMPT": "0",
        "RPA_GIT_TOKEN": TOKEN,
    }
    result = subprocess.run(
        [
            GIT or "git",
            "-c",
            "credential.helper=",
            "-c",
            "credential.helper=" + helper("setup.sh"),
            "credential",
            "fill",
        ],
        input="protocol=https\nhost=github.com\n\n",
        env=env,
        capture_output=True,
        text=True,
        timeout=10,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    lines = result.stdout.splitlines()
    assert "username=x-access-token" in lines
    assert f"password={TOKEN}" in lines
    # git 存、刪憑證時（store、erase）helper 什麼都不做
    command = helper("setup.sh").removeprefix("!")
    for action in ("store", "erase"):
        quiet = subprocess.run(
            [BASH or "bash", "-c", f"{command} {action}"],
            env=env,
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        assert quiet.stdout == ""


def harness(tmp_path: Path, script: str, code: str) -> Path:
    source = (SCRIPTS / script).read_text(encoding="utf-8").rsplit(MAIN[script], 1)[0]
    path = tmp_path / "harness.sh"
    path.write_text(source + "\n" + code + "\n", encoding="utf-8")
    return path


class Quiet(WSGIRequestHandler):
    def log_message(self, format: str, *args: object) -> None:
        pass


@pytest.fixture
def private_repo(tmp_path: Path) -> Iterator[str]:
    """只接受 x-access-token:TOKEN 的 Git HTTP 伺服器（git http-backend），回傳倉庫網址。"""
    work = tmp_path / "work"
    git = GIT or "git"
    env = {**os.environ, "HOME": str(tmp_path), "GIT_CONFIG_NOSYSTEM": "1"}
    subprocess.run([git, "init", "-q", "-b", "main", str(work)], check=True, env=env)
    (work / "README.md").write_text("private\n", encoding="utf-8")
    subprocess.run([git, "-C", str(work), "add", "README.md"], check=True, env=env)
    subprocess.run(
        [
            git,
            "-C",
            str(work),
            "-c",
            "user.name=t",
            "-c",
            "user.email=t@example.com",
            "commit",
            "-q",
            "-m",
            "init",
        ],
        check=True,
        env=env,
    )
    served = tmp_path / "served"
    served.mkdir()
    subprocess.run(
        [git, "clone", "-q", "--bare", str(work), str(served / "repo.git")], check=True, env=env
    )
    expected = "Basic " + base64.b64encode(f"x-access-token:{TOKEN}".encode()).decode()

    def app(environ: WSGIEnvironment, start_response: StartResponse) -> Iterable[bytes]:
        if environ.get("HTTP_AUTHORIZATION") != expected:
            start_response("401 Unauthorized", [("WWW-Authenticate", 'Basic realm="test"')])
            return [b""]
        body: bytes = environ["wsgi.input"].read(int(environ.get("CONTENT_LENGTH") or 0))
        cgi = {
            "PATH": os.environ.get("PATH", ""),
            "GIT_PROJECT_ROOT": str(served),
            "GIT_HTTP_EXPORT_ALL": "1",
            "REMOTE_USER": "x-access-token",
        }
        for key in ("PATH_INFO", "QUERY_STRING", "REQUEST_METHOD", "CONTENT_TYPE"):
            cgi[key] = str(environ.get(key) or "")
        cgi["HTTP_CONTENT_ENCODING"] = str(environ.get("HTTP_CONTENT_ENCODING") or "")
        out = subprocess.run(
            [git, "http-backend"], input=body, env=cgi, capture_output=True, check=True
        ).stdout
        head, _, payload = out.partition(b"\r\n\r\n")
        status, headers = "200 OK", list[tuple[str, str]]()
        for line in head.decode().split("\r\n"):
            key, _, value = line.partition(": ")
            if key.lower() == "status":
                status = value
            else:
                headers.append((key, value))
        start_response(status, headers)
        return [payload]

    server = make_server("127.0.0.1", 0, app, handler_class=Quiet)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/repo.git"
    finally:
        server.shutdown()
        server.server_close()


@posix
@pytest.mark.parametrize("script", sorted(MAIN))
def test_a_private_repo_clones_with_the_token_and_keeps_no_credentials(
    tmp_path: Path, private_repo: str, script: str
) -> None:
    target = tmp_path / "clone"
    env = {
        "PATH": os.environ.get("PATH", ""),
        "HOME": str(tmp_path),
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_TERMINAL_PROMPT": "0",
        "URL": private_repo,
        "TARGET": str(target),
    }
    path = harness(tmp_path, script, 'git_download clone "$URL" "$TARGET"')
    run = [BASH or "bash", str(path)]
    denied = subprocess.run(run, env=env, capture_output=True, text=True, timeout=60, check=False)
    assert denied.returncode != 0
    shutil.rmtree(target, ignore_errors=True)
    result = subprocess.run(
        run,
        env={**env, "RPA_GIT_TOKEN": TOKEN},
        capture_output=True,
        text=True,
        timeout=60,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
    assert (target / "README.md").read_text(encoding="utf-8") == "private\n"
    config = (target / ".git/config").read_text(encoding="utf-8")
    assert TOKEN not in config
    assert "credential" not in config
    assert "extraheader" not in config
    assert TOKEN not in result.stdout + result.stderr


@posix
@pytest.mark.parametrize("script", sorted(MAIN))
@pytest.mark.parametrize("token", ["", TOKEN])
def test_git_download_passes_the_token_only_through_the_helper(
    tmp_path: Path, script: str, token: str
) -> None:
    fake = tmp_path / "bin"
    fake.mkdir()
    (fake / "git").write_text(
        '#!/bin/sh\nfor arg in "$@"; do printf \'%s\\n\' "$arg"; done > "$CALLS"\n',
        encoding="utf-8",
    )
    (fake / "git").chmod(0o755)
    path = harness(tmp_path, script, 'git_download clone "$URL" "$TARGET"')
    calls = tmp_path / "calls"
    result = subprocess.run(
        [BASH or "bash", str(path)],
        env={
            "PATH": f"{fake}{os.pathsep}{os.environ.get('PATH', '')}",
            "HOME": str(tmp_path),
            "CALLS": str(calls),
            "URL": URL,
            "TARGET": str(tmp_path / "repo"),
            "RPA_GIT_TOKEN": token,
        },
        capture_output=True,
        text=True,
        timeout=10,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
    args = calls.read_text(encoding="utf-8").splitlines()
    clone = ["clone", URL, str(tmp_path / "repo")]
    if not token:
        assert args == clone
        return
    assert args == ["-c", "credential.helper=", "-c", "credential.helper=" + helper(script), *clone]
    assert all(TOKEN not in arg for arg in args)
    assert TOKEN not in result.stdout + result.stderr
    assert "用 RPA_GIT_TOKEN 登入" in result.stdout


def test_setup_ps1_downloads_through_the_token_aware_helper() -> None:
    text = (SCRIPTS / "setup.ps1").read_text(encoding="utf-8-sig")
    assert "Invoke-Native git @('clone'" not in text
    assert "Invoke-GitDownload @('clone', $RepoUrl, $Dir)" in text
    assert "Invoke-GitDownload @('-C', $Dir, 'fetch', 'origin', $env:RPA_GIT_REF)" in text
    assert "@('-c', 'credential.helper=', '-c', ('credential.helper=' + $TokenHelper))" in text


def test_from_scratch_ci_uses_the_private_repo_commands_only_when_anonymous_fails() -> None:
    text = (ROOT / ".github/workflows/setup-scripts.yml").read_text(encoding="utf-8")
    # 下載不到才帶 token；token 用 API 下載同一個提交的腳本
    assert 'if curl -fsSL -o /dev/null "$SCRIPT_BASE/setup.sh"; then' in text
    assert '"$SCRIPT_API/setup.sh?ref=$RPA_GIT_REF"' in text
    assert '"$env:SCRIPT_API/setup.ps1?ref=$env:RPA_GIT_REF"' in text
    assert "-e RPA_GIT_REF -e RPA_GIT_TOKEN" in text
    assert 'RPA_GIT_TOKEN="$RPA_GIT_TOKEN" bash -c' in text
