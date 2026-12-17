# CI 運行耗時與費用紀錄

更新：2026-12-16 22:34 America/Los_Angeles（PST，UTC−08:00）。共 1884 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前用了內含分鐘 **4,285 分**，是每月 3,000 分的 143%；估算 23.95 美元。近 7 天平均每天 164 分，照這個速度本月約 6,694 分；內含額度已在 2026-12-05 19:32 America/Los_Angeles（PST，UTC−08:00）前後用完，之後的工作估算 7.21 美元（預算不夠時它們排不到機器）。

內含分鐘＝每個工作的計費分鐘 × 倍率（Linux 1、Windows 2、macOS 10）；估算＝計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062）。自架機器與 Dependabot 都不計。只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 109 | 1,898 | 117.68 美元 | 68% |
| Linux | 1490 | 4,791 | 28.75 美元 | 17% |
| Windows | 159 | 2,662 | 26.62 美元 | 15% |
| Linux arm64 | 43 | 84 | 0.42 美元 | 0% |
| Dependabot（不計費） | 20 | 28 | 0.00 美元 | 0% |
| 合計 | 1821 | 9,463 | 173.46 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 110 | 2,952 | 79.02 美元 | 46% |
| 一鍵安裝腳本 | 排程 | 116 | 1,544 | 40.42 美元 | 23% |
| 每晚完整測試 | PR | 37 | 1,151 | 14.35 美元 | 8% |
| CI | PR | 329 | 1,062 | 7.37 美元 | 4% |
| 發布 | 推送 | 72 | 226 | 7.03 美元 | 4% |
| CI | 推送 | 149 | 756 | 4.77 美元 | 3% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| 桌面端建置 | PR | 98 | 207 | 3.27 美元 | 2% |
| 每晚完整測試 | 手動 | 5 | 35 | 2.06 美元 | 1% |
| 伺服器分發包 | PR | 134 | 251 | 1.47 美元 | 1% |
| RPA Python 運行環境 | PR | 132 | 169 | 1.47 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 242 | 242 | 1.45 美元 | 1% |
| 一鍵安裝腳本 | PR | 111 | 158 | 1.34 美元 | 1% |
| 桌面端建置 | 推送 | 44 | 69 | 1.33 美元 | 1% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 1% |
| CI | 手動 | 20 | 109 | 0.78 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 49 | 62 | 0.68 美元 | 0% |
| RPA Python 運行環境 | 推送 | 49 | 54 | 0.52 美元 | 0% |
| 伺服器分發包 | 推送 | 49 | 70 | 0.41 美元 | 0% |
| 運行耗時紀錄 | 手動 | 6 | 32 | 0.19 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| 運行耗時紀錄 | 排程 | 7 | 10 | 0.06 美元 | 0% |
| 運行耗時紀錄 | PR | 5 | 7 | 0.04 美元 | 0% |
| uv 依賴更新 | 排程 | 3 | 3 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 20 | 28 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 14 | 71.6 | 62.19 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 17 | 26.0 | 27.40 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 21 | 66.6 | 13.98 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 13 | 10.0 | 8.06 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 21 | 50.9 | 6.41 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 14 | 6.1 | 5.33 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 27 | 19.3 | 5.21 美元 |
| CI | 測試（Python 3.12） | Linux | 113 | 6.1 | 4.15 美元 |
| CI | 測試（Python 3.13） | Linux | 114 | 5.8 | 3.97 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA Worker（macOS） | macOS | 14 | 4.2 | 3.66 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-16 22:34 America/Los_Angeles（PST，UTC−08:00）：產物 5.46 GB（461 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 7.53 GB（53 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-16 22:34 | 5.46 GB | 7.53 GB |
| 12-16 03:56 | 5.35 GB | 6.57 GB |
| 12-15 11:51 | 877 MB | 3.41 GB |
| 12-15 09:04 | 877 MB | 3.31 GB |
| 12-14 06:52 | 879 MB | 4.04 GB |
| 12-06 00:08 | 286 MB | 10.71 GB |
| 12-05 00:24 | 1.88 GB | 10.57 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `server-linux-x64` | 1.57 GB |
| `server-linux-arm64` | 1.47 GB |
| `worker-windows-latest` | 1.10 GB |
| `python-runtime-linux-x86_64` | 501 MB |
| `python-runtime-linux-aarch64` | 457 MB |
| `python-runtime-windows-x86_64` | 352 MB |
| `pytest-report-3.12` | 2 MB |
| `pytest-report-3.13` | 2 MB |
| `test-results-windows-latest-3.13` | 0 MB |
| `test-results-ubuntu-latest-3.13` | 0 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| CI | 23（9） | 12（2） | 6.0 分（6.7 分） | 10.2 分（15.1 分） | 0.1 分（0.1 分） | 240／75／0 分（111／10／0 分） | 2.56 美元（0.86 美元） |
| 每晚完整測試 | 10（8） | 0（1） | 0.0 分（0.0 分） | 0.1 分（7.2 分） | 0.0 分（0.0 分） | 77／74／0 分（78／97／0 分） | 1.21 美元（1.46 美元） |
| 發布 | 1（1） | 1（1） | 8.7 分（8.9 分） | 8.7 分（8.9 分） | 0.1 分（0.1 分） | 6／6／12 分（7／6／13 分） | 0.86 美元（0.99 美元） |
| 桌面端建置 | 21（7） | 20（4） | 0.2 分（0.2 分） | 5.9 分（0.2 分） | 0.1 分（0.0 分） | 3／33／0 分（1／0／0 分） | 0.51 美元（0.03 美元） |
| 一鍵安裝腳本 | 22（8） | 21（6） | 0.2 分（0.2 分） | 2.5 分（0.3 分） | 0.1 分（0.0 分） | 22／12／0 分（41／44／0 分） | 0.47 美元（0.75 美元） |
| 伺服器分發包 | 21（7） | 20（4） | 0.3 分（0.2 分） | 2.8 分（3.1 分） | 0.1 分（0.1 分） | 40／0／0 分（12／0／0 分） | 0.40 美元（0.10 美元） |
| RPA Python 運行環境 | 21（7） | 20（5） | 0.2 分（0.2 分） | 1.6 分（0.3 分） | 0.1 分（0.1 分） | 15／8／0 分（1／0／0 分） | 0.34 美元（0.03 美元） |
| 運行耗時紀錄 | 11（6） | 7（3） | 0.4 分（0.2 分） | 1.4 分（0.5 分） | 0.1 分（0.0 分） | 5／0／0 分（2／0／0 分） | 0.05 美元（0.02 美元） |
| uv 依賴更新 | 1（1） | 1（1） | 0.3 分（0.4 分） | 0.3 分（0.4 分） | 0.1 分（0.1 分） | 0／0／0 分（0／0／0 分） | 0.01 美元（0.01 美元） |
| Dependabot | 9（1） | 9（1） | 0.8 分（1.1 分） | 1.1 分（1.1 分） | 0.1 分（0.1 分） | 7／0／0 分（1／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 10（5） | 0（0） | -0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-16 | 45 | 107 | 41 | 0 | 148 | 1.34 美元 |
| 2026-12-15 | 63 | 229 | 137 | 0 | 366 | 3.36 美元 |
| 2026-12-14 | 25 | 59 | 12 | 12 | 83 | 1.36 美元 |
| 2026-12-13 | 11 | 20 | 17 | 0 | 37 | 0.36 美元 |
| 2026-12-12 | 2 | 0 | 0 | 0 | 0 | 0.00 美元 |
| 2026-12-11 | 2 | 0 | 0 | 0 | 0 | 0.00 美元 |
| 2026-12-10 | 2 | 0 | 0 | 0 | 0 | 0.00 美元 |
| 2026-12-09 | 1 | 0 | 0 | 0 | 0 | 0.00 美元 |
| 2026-12-08 | 2 | 0 | 0 | 0 | 0 | 0.00 美元 |
| 2026-12-07 | 10 | 1 | 0 | 0 | 1 | 0.00 美元 |
| 2026-12-06 | 28 | 82 | 10 | 0 | 92 | 0.73 美元 |
| 2026-12-05 | 4 | 119 | 141 | 0 | 259 | 2.19 美元 |
| 2026-12-04 | 6 | 33 | 0 | 0 | 33 | 0.23 美元 |
| 2026-12-03 | 2 | 2 | 0 | 0 | 2 | 0.01 美元 |
| 2026-12-02 | 7 | 18 | 6 | 13 | 37 | 4.66 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-16 20:49 America/Los_Angeles（PST，UTC−08:00），合計 1907 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 178.1（178.1） | 17 | `apps/server/tests/test_portal.py` |
| 144.2（144.6） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 115.2（115.5） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 104.2（104.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 91.5（94.2） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 89.0（94.0） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 80.5（80.5） | 9 | `apps/server/tests/test_production_flow.py` |
| 68.5（73.7） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 55.8（60.1） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 47.5（51.1） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-16 20:49 America/Los_Angeles（PST，UTC−08:00），合計 787 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 92.2（95.2） | 14 | `apps/server/tests/test_portal.py` |
| 39.7（39.8） | 4 | `apps/server/tests/test_replay_flow.py` |
| 36.1（36.8） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 29.4（30.5） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 24.2（25.6） | 5 | `apps/server/tests/test_production_flow.py` |
| 23.0（23.0） | 21 | `apps/server/tests/test_workflow_api.py` |
| 22.4（24.5） | 30 | `apps/server/tests/test_production_api.py` |
| 22.1（25.1） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 20.1（20.3） | 20 | `apps/cli/tests/test_serve.py` |
| 20.1（20.5） | 22 | `apps/server/tests/test_remote_worker_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-16 07:13 America/Los_Angeles（PST，UTC−08:00），合計 1101 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 228.9（224.9） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 186.0（192.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 176.0（176.0） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 159.1（159.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 99.3（97.0） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 82.6（70.9） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 52.6（52.6） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 48.8（48.8） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 31.3（31.3） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 24.1（22.8） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

### 每晚完整測試 · test-results-macos-latest-3.13/pass-1.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1631 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 143.8（179.5） | 16 | `apps/server/tests/test_portal.py` |
| 137.9（119.0） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 125.9（118.1） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 101.3（92.2） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 90.4（90.4） | 18 | `apps/cli/tests/test_serve.py` |
| 88.8（100.5） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 84.6（85.6） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 81.8（122.4） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 62.6（80.1） | 9 | `apps/server/tests/test_production_flow.py` |
| 61.0（69.7） | 5 | `apps/server/tests/test_remote_worker_flow.py` |

### 每晚完整測試 · test-results-macos-latest-3.13/pass-2.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1148 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 146.2（162.8） | 16 | `apps/server/tests/test_portal.py` |
| 133.3（117.4） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 126.8（116.6） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 79.7（96.9） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 73.5（82.6） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 68.6（92.2） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.4（81.0） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 58.0（78.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 56.9（55.2） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 55.3（73.3） | 5 | `apps/server/tests/test_remote_worker_flow.py` |

### 每晚完整測試 · test-results-macos-latest-3.13/pass-3.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1250 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 149.0（169.1） | 16 | `apps/server/tests/test_portal.py` |
| 142.8（119.5） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 109.7（105.5） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 101.2（126.4） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 79.8（79.8） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 79.4（86.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 79.3（79.3） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 79.3（84.1） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 66.4（88.4） | 9 | `apps/server/tests/test_production_flow.py` |
| 57.8（57.8） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.12/pass-1.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 1449 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 127.4（116.8） | 17 | `apps/server/tests/test_portal.py` |
| 124.5（122.1） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 83.4（76.9） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 77.8（70.1） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 67.6（63.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 66.3（62.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 56.8（53.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 50.9（45.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 49.5（46.5） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 43.9（41.0） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 1292 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 118.6（121.2） | 17 | `apps/server/tests/test_portal.py` |
| 117.5（123.9） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 74.9（83.0） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 65.6（74.9） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 60.4（66.1） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 57.6（64.6） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 49.9（53.9） | 9 | `apps/server/tests/test_production_flow.py` |
| 42.8（49.0） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 42.7（51.4） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 39.1（43.3） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 862 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 116.7（119.1） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 115.4（119.8） | 17 | `apps/server/tests/test_portal.py` |
| 71.0（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 65.5（74.9） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 59.9（66.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 58.2（62.9） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 49.2（54.4） | 9 | `apps/server/tests/test_production_flow.py` |
| 44.0（49.8） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 39.2（43.0） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 34.1（36.1） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 866 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 117.2（121.5） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 114.5（120.4） | 17 | `apps/server/tests/test_portal.py` |
| 73.0（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 67.0（74.7） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 60.8（66.1） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 58.1（62.3） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 47.8（54.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 43.9（48.2） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 38.6（42.9） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 34.5（36.5） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 1934 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 145.3（156.8） | 17 | `apps\server\tests\test_portal.py` |
| 138.6（140.9） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 122.3（132.5） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 96.0（112.9） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 87.4（92.0） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 78.1（91.7） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 69.0（76.0） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 67.5（83.9） | 9 | `apps\server\tests\test_production_flow.py` |
| 62.8（73.1） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 59.9（62.3） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 1155 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 141.4（152.3） | 17 | `apps\server\tests\test_portal.py` |
| 131.6（138.1） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 100.6（112.9） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 94.4（120.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 76.1（89.7） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 74.6（85.6） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 74.2（80.8） | 9 | `apps\server\tests\test_production_flow.py` |
| 63.3（70.2） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 53.5（59.8） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 52.2（58.0） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 1230 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 142.9（153.3） | 17 | `apps\server\tests\test_portal.py` |
| 130.2（138.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 109.8（112.5） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 102.3（121.3） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 76.8（93.4） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 75.8（90.8） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 73.0（81.5） | 9 | `apps\server\tests\test_production_flow.py` |
| 68.2（64.2） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 65.6（68.6） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 55.1（61.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
| 12-16 20:49 | Dependabot | Dependabot | main | success | 1.2 分 | 0.1 分 | [#49978668360](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978668360/attempts/1) |
| 12-16 20:49 | Dependabot | Dependabot | main | success | 0.6 分 | 0.0 分 | [#49978667513](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978667513/attempts/1) |
| 12-16 20:49 | CI | 推送 | main | success | 9.4 分 | 0.1 分 | [#49978657926](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978657926/attempts/1) |
| 12-16 20:49 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49978658054](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978658054/attempts/1) |
| 12-16 20:49 | RPA Python 運行環境 | 推送 | main | success | 0.3 分 | 0.1 分 | [#49978657948](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978657948/attempts/1) |
| 12-16 20:49 | 桌面端建置 | 推送 | main | success | 0.3 分 | 0.1 分 | [#49978657999](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978657999/attempts/1) |
| 12-16 20:49 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49978657959](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49978657959/attempts/1) |
| 12-16 20:42 | bootstrap | 推送 | claude/project-thread-vww46d | skipped | -0.1 分 | 0.0 分 | [#49977762585](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977762585/attempts/1) |
| 12-16 20:42 | 桌面端建置 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.0 分 | [#49977767906](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977767906/attempts/1) |
| 12-16 20:42 | 一鍵安裝腳本 | PR | claude/project-thread-vww46d | success | 0.6 分 | 0.4 分 | [#49977767873](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977767873/attempts/1) |
| 12-16 20:42 | 伺服器分發包 | PR | claude/project-thread-vww46d | success | 2.5 分 | 0.1 分 | [#49977767843](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977767843/attempts/1) |
| 12-16 20:42 | CI | PR | claude/project-thread-vww46d | success | 4.7 分 | 0.1 分 | [#49977767961](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977767961/attempts/1) |
| 12-16 20:42 | RPA Python 運行環境 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#49977767795](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49977767795/attempts/1) |
| 12-16 20:31 | 一鍵安裝腳本 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.0 分 | [#49976351307](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976351307/attempts/1) |
| 12-16 20:31 | 伺服器分發包 | PR | claude/project-thread-vww46d | success | 0.3 分 | 0.1 分 | [#49976349469](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976349469/attempts/1) |
| 12-16 20:31 | RPA Python 運行環境 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#49976349604](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976349604/attempts/1) |
| 12-16 20:31 | 桌面端建置 | PR | claude/project-thread-vww46d | success | 0.1 分 | 0.0 分 | [#49976349520](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976349520/attempts/1) |
| 12-16 20:31 | CI | PR | claude/project-thread-vww46d | failure | 5.3 分 | 0.1 分 | [#49976349578](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976349578/attempts/1) |
| 12-16 20:31 | bootstrap | 推送 | claude/project-thread-vww46d | skipped | 0.0 分 | 0.0 分 | [#49976316018](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49976316018/attempts/1) |
| 12-16 17:24 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#49950259191](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49950259191/attempts/1) |
| 12-16 07:25 | RPA Python 運行環境 | PR | claude/project-thread-hdol62 | success | 0.2 分 | 0.0 分 | [#49832375434](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832375434/attempts/1) |
| 12-16 07:25 | 一鍵安裝腳本 | PR | claude/project-thread-hdol62 | success | 0.3 分 | 0.1 分 | [#49832375382](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832375382/attempts/1) |
| 12-16 07:25 | 桌面端建置 | PR | claude/project-thread-hdol62 | success | 0.2 分 | 0.1 分 | [#49832375389](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832375389/attempts/1) |
| 12-16 07:25 | 伺服器分發包 | PR | claude/project-thread-hdol62 | success | 0.3 分 | 0.1 分 | [#49832375582](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832375582/attempts/1) |
| 12-16 07:25 | CI | PR | claude/project-thread-hdol62 | success | 5.5 分 | 0.1 分 | [#49832375473](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832375473/attempts/1) |
| 12-16 07:25 | bootstrap | 推送 | claude/project-thread-hdol62 | skipped | 0.0 分 | 0.0 分 | [#49832316306](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832316306/attempts/1) |
| 12-16 07:23 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49832036883](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832036883/attempts/1) |
| 12-16 07:23 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49832036856](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832036856/attempts/1) |
| 12-16 07:23 | CI | 推送 | main | success | 9.6 分 | 0.1 分 | [#49832036851](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832036851/attempts/1) |
| 12-16 07:23 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49832036821](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832036821/attempts/1) |
| 12-16 07:23 | 伺服器分發包 | 推送 | main | success | 0.3 分 | 0.1 分 | [#49832036699](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49832036699/attempts/1) |
| 12-16 07:13 | CI | PR | claude/project-thread-hdol62 | success | 6.0 分 | 0.1 分 | [#49822692619 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822692619/attempts/2) |
| 12-16 06:41 | CI | PR | claude/project-thread-hdol62 | cancelled | 30.4 分 | 0.3 分 | [#49822692619](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822692619/attempts/1) |
| 12-16 06:41 | 一鍵安裝腳本 | PR | claude/project-thread-hdol62 | success | 0.2 分 | 0.1 分 | [#49822692753](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822692753/attempts/1) |
| 12-16 06:41 | RPA Python 運行環境 | PR | claude/project-thread-hdol62 | success | 1.6 分 | 0.1 分 | [#49822692777](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822692777/attempts/1) |
| 12-16 06:41 | 伺服器分發包 | PR | claude/project-thread-hdol62 | success | 2.6 分 | 0.1 分 | [#49822693091](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822693091/attempts/1) |
| 12-16 06:41 | 桌面端建置 | PR | claude/project-thread-hdol62 | success | 3.4 分 | 0.1 分 | [#49822692718](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822692718/attempts/1) |
| 12-16 06:40 | bootstrap | 推送 | claude/project-thread-hdol62 | skipped | 0.0 分 | 0.0 分 | [#49822586675](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49822586675/attempts/1) |
| 12-16 03:55 | 運行耗時紀錄 | 排程 | main | success | 1.4 分 | 0.1 分 | [#49790703608](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49790703608/attempts/1) |
| 12-16 02:11 | CI | 推送 | main | failure | 12.2 分 | 0.1 分 | [#49771998937](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771998937/attempts/1) |

