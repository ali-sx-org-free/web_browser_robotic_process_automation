# CI 運行耗時與費用紀錄

更新：2026-12-17 21:54 America/Los_Angeles（PST，UTC−08:00）。共 1926 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前用了內含分鐘 **4,774 分**，是每月 3,000 分的 159%；估算 26.84 美元。近 7 天平均每天 233 分，照這個速度本月約 7,985 分；內含額度已在 2026-12-05 19:32 America/Los_Angeles（PST，UTC−08:00）前後用完，之後的工作估算 10.09 美元（預算不夠時它們排不到機器）。

內含分鐘＝每個工作的計費分鐘 × 倍率（Linux 1、Windows 2、macOS 10）；估算＝計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062）。自架機器與 Dependabot 都不計。只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 108 | 1,787 | 110.79 美元 | 67% |
| Linux | 1546 | 4,803 | 28.82 美元 | 17% |
| Windows | 166 | 2,596 | 25.96 美元 | 16% |
| Linux arm64 | 47 | 92 | 0.46 美元 | 0% |
| Dependabot（不計費） | 22 | 31 | 0.00 美元 | 0% |
| 合計 | 1889 | 9,309 | 166.03 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 102 | 2,707 | 72.08 美元 | 43% |
| 一鍵安裝腳本 | 排程 | 107 | 1,417 | 37.06 美元 | 22% |
| 每晚完整測試 | PR | 37 | 1,151 | 14.35 美元 | 9% |
| 發布 | 推送 | 90 | 281 | 8.81 美元 | 5% |
| CI | PR | 356 | 1,146 | 7.97 美元 | 5% |
| CI | 推送 | 158 | 796 | 5.04 美元 | 3% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 3% |
| 桌面端建置 | PR | 103 | 214 | 3.32 美元 | 2% |
| 每晚完整測試 | 手動 | 5 | 35 | 2.06 美元 | 1% |
| 伺服器分發包 | PR | 140 | 261 | 1.52 美元 | 1% |
| RPA Python 運行環境 | PR | 139 | 177 | 1.52 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 240 | 240 | 1.44 美元 | 1% |
| 一鍵安裝腳本 | PR | 115 | 162 | 1.36 美元 | 1% |
| 桌面端建置 | 推送 | 46 | 71 | 1.34 美元 | 1% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 1% |
| CI | 手動 | 20 | 109 | 0.78 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 51 | 64 | 0.69 美元 | 0% |
| RPA Python 運行環境 | 推送 | 51 | 56 | 0.53 美元 | 0% |
| 伺服器分發包 | 推送 | 51 | 72 | 0.43 美元 | 0% |
| 運行耗時紀錄 | 手動 | 6 | 32 | 0.19 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| 運行耗時紀錄 | 排程 | 8 | 11 | 0.07 美元 | 0% |
| 運行耗時紀錄 | PR | 5 | 7 | 0.04 美元 | 0% |
| uv 依賴更新 | 排程 | 3 | 3 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 22 | 31 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 13 | 70.8 | 57.04 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 16 | 25.6 | 25.42 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 20 | 66.7 | 13.33 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 12 | 9.9 | 7.38 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 20 | 50.2 | 6.03 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 13 | 6.2 | 4.96 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 26 | 18.7 | 4.86 美元 |
| CI | 測試（Python 3.12） | Linux | 120 | 6.1 | 4.38 美元 |
| 發布 | 建置與測試 / RPA 錄製端（macOS） | macOS | 10 | 6.9 | 4.28 美元 |
| CI | 測試（Python 3.13） | Linux | 121 | 5.8 | 4.20 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-17 21:53 America/Los_Angeles（PST，UTC−08:00）：產物 6.06 GB（479 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 8.43 GB（62 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-17 21:53 | 6.06 GB | 8.43 GB |
| 12-16 22:34 | 5.46 GB | 7.53 GB |
| 12-16 03:56 | 5.35 GB | 6.57 GB |
| 12-15 11:51 | 877 MB | 3.41 GB |
| 12-15 09:04 | 877 MB | 3.31 GB |
| 12-14 06:52 | 879 MB | 4.04 GB |
| 12-06 00:08 | 286 MB | 10.71 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `server-linux-x64` | 1.77 GB |
| `server-linux-arm64` | 1.66 GB |
| `worker-windows-latest` | 1.10 GB |
| `python-runtime-linux-x86_64` | 584 MB |
| `python-runtime-linux-aarch64` | 533 MB |
| `python-runtime-windows-x86_64` | 411 MB |
| `pytest-report-3.12` | 2 MB |
| `pytest-report-3.13` | 2 MB |
| `test-results-windows-latest-3.13` | 0 MB |
| `test-results-ubuntu-latest-3.13` | 0 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| CI | 31（8） | 16（1） | 6.0 分（5.1 分） | 9.9 分（15.1 分） | 0.1 分（0.0 分） | 315／103／0 分（100／10／0 分） | 3.43 美元（0.78 美元） |
| 發布 | 3（0） | 3（0） | 7.9 分（0.0 分） | 8.7 分（0.0 分） | 0.1 分（0.0 分） | 16／16／34 分（0／0／0 分） | 2.64 美元（0.00 美元） |
| 每晚完整測試 | 10（8） | 0（1） | 0.0 分（0.0 分） | 0.1 分（7.2 分） | 0.0 分（0.0 分） | 77／74／0 分（78／97／0 分） | 1.21 美元（1.46 美元） |
| 桌面端建置 | 27（6） | 25（3） | 0.3 分（0.2 分） | 5.5 分（0.2 分） | 0.1 分（0.0 分） | 4／35／0 分（1／0／0 分） | 0.57 美元（0.02 美元） |
| 一鍵安裝腳本 | 28（7） | 26（5） | 0.3 分（0.2 分） | 2.4 分（0.3 分） | 0.1 分（0.0 分） | 23／12／0 分（41／44／0 分） | 0.50 美元（0.74 美元） |
| 伺服器分發包 | 27（6） | 25（3） | 0.3 分（0.2 分） | 2.8 分（3.1 分） | 0.1 分（0.0 分） | 46／0／0 分（12／0／0 分） | 0.47 美元（0.10 美元） |
| RPA Python 運行環境 | 27（6） | 25（4） | 0.3 分（0.2 分） | 1.6 分（0.2 分） | 0.1 分（0.0 分） | 18／9／0 分（1／0／0 分） | 0.41 美元（0.02 美元） |
| 運行耗時紀錄 | 11（6） | 8（2） | 0.4 分（0.1 分） | 1.4 分（0.4 分） | 0.1 分（0.0 分） | 6／0／0 分（1／0／0 分） | 0.06 美元（0.01 美元） |
| uv 依賴更新 | 1（1） | 1（1） | 0.3 分（0.4 分） | 0.3 分（0.4 分） | 0.1 分（0.1 分） | 0／0／0 分（0／0／0 分） | 0.01 美元（0.01 美元） |
| Dependabot | 11（1） | 11（1） | 0.8 分（1.1 分） | 1.1 分（1.1 分） | 0.1 分（0.1 分） | 9／0／0 分（1／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 14（4） | 0（0） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-17 | 41 | 98 | 42 | 23 | 162 | 2.88 美元 |
| 2026-12-16 | 46 | 108 | 41 | 0 | 149 | 1.34 美元 |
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

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-17 20:23 America/Los_Angeles（PST，UTC−08:00），合計 1919 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 174.9（174.9） | 17 | `apps/server/tests/test_portal.py` |
| 143.2（143.2） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 114.4（114.4） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 106.0（104.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 100.2（91.5） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 87.4（87.4） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 76.7（76.7） | 9 | `apps/server/tests/test_production_flow.py` |
| 72.2（68.5） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 51.8（51.8） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 49.9（47.5） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-17 20:23 America/Los_Angeles（PST，UTC−08:00），合計 837 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 94.3（94.3） | 14 | `apps/server/tests/test_portal.py` |
| 40.7（41.2） | 4 | `apps/server/tests/test_replay_flow.py` |
| 38.7（38.7） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 29.1（29.5） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 25.6（25.6） | 5 | `apps/server/tests/test_production_flow.py` |
| 24.5（25.7） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 23.4（23.6） | 30 | `apps/server/tests/test_production_api.py` |
| 23.0（23.2） | 21 | `apps/server/tests/test_workflow_api.py` |
| 20.6（20.3） | 20 | `apps/cli/tests/test_serve.py` |
| 20.0（20.1） | 22 | `apps/server/tests/test_remote_worker_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-17 20:13 America/Los_Angeles（PST，UTC−08:00），合計 1936 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 184.0（152.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 184.0（152.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 177.9（197.8） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 177.9（197.8） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 162.4（162.4） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 162.4（162.4） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 152.5（163.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 152.5（163.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 87.2（96.9） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 87.2（96.9） | 20 | `packages\rpa_runner\tests\test_run.py` |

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
| 12-17 20:38 | 發布 | 推送 | v0.14.1 | success | 7.9 分 | 0.3 分 | [#50226194520](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50226194520/attempts/1) |
| 12-17 20:23 | Dependabot | Dependabot | main | success | 0.7 分 | 0.1 分 | [#50224312236](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224312236/attempts/1) |
| 12-17 20:23 | Dependabot | Dependabot | main | success | 1.1 分 | 0.1 分 | [#50224311756](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224311756/attempts/1) |
| 12-17 20:23 | CI | 推送 | main | success | 9.7 分 | 0.4 分 | [#50224300859](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224300859/attempts/1) |
| 12-17 20:23 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#50224300818](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224300818/attempts/1) |
| 12-17 20:23 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.0 分 | [#50224300776](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224300776/attempts/1) |
| 12-17 20:23 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.1 分 | [#50224300770](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224300770/attempts/1) |
| 12-17 20:23 | RPA Python 運行環境 | 推送 | main | success | 0.3 分 | 0.1 分 | [#50224300684](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50224300684/attempts/1) |
| 12-17 20:16 | CI | PR | claude/project-thread-vww46d | success | 6.0 分 | 0.3 分 | [#50223450255](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223450255/attempts/1) |
| 12-17 20:16 | RPA Python 運行環境 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#50223450284](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223450284/attempts/1) |
| 12-17 20:16 | 桌面端建置 | PR | claude/project-thread-vww46d | success | 0.3 分 | 0.1 分 | [#50223450202](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223450202/attempts/1) |
| 12-17 20:16 | 一鍵安裝腳本 | PR | claude/project-thread-vww46d | success | 0.3 分 | 0.1 分 | [#50223450188](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223450188/attempts/1) |
| 12-17 20:16 | 伺服器分發包 | PR | claude/project-thread-vww46d | success | 0.3 分 | 0.1 分 | [#50223450210](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223450210/attempts/1) |
| 12-17 20:16 | bootstrap | 推送 | claude/project-thread-vww46d | skipped | 0.0 分 | 0.0 分 | [#50223413122](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50223413122/attempts/1) |
| 12-17 20:13 | CI | PR | claude/project-thread-g2u8my | success | 4.8 分 | 0.1 分 | [#50222280507 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280507/attempts/2) |
| 12-17 20:07 | CI | PR | claude/project-thread-g2u8my | failure | 5.5 分 | 0.1 分 | [#50222280507](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280507/attempts/1) |
| 12-17 20:07 | RPA Python 運行環境 | PR | claude/project-thread-g2u8my | success | 0.2 分 | 0.1 分 | [#50222280503](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280503/attempts/1) |
| 12-17 20:07 | 桌面端建置 | PR | claude/project-thread-g2u8my | success | 0.2 分 | 0.1 分 | [#50222280513](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280513/attempts/1) |
| 12-17 20:07 | 伺服器分發包 | PR | claude/project-thread-g2u8my | success | 0.3 分 | 0.1 分 | [#50222280467](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280467/attempts/1) |
| 12-17 20:07 | 一鍵安裝腳本 | PR | claude/project-thread-g2u8my | success | 0.4 分 | 0.2 分 | [#50222280512](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222280512/attempts/1) |
| 12-17 20:07 | bootstrap | 推送 | claude/project-thread-g2u8my | skipped | 0.0 分 | 0.0 分 | [#50222255766](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222255766/attempts/1) |
| 12-17 20:06 | 伺服器分發包 | 推送 | main | success | 0.1 分 | 0.1 分 | [#50222091516](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222091516/attempts/1) |
| 12-17 20:06 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.1 分 | [#50222091556](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222091556/attempts/1) |
| 12-17 20:06 | 桌面端建置 | 推送 | main | success | 0.3 分 | 0.1 分 | [#50222091615](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222091615/attempts/1) |
| 12-17 20:06 | RPA Python 運行環境 | 推送 | main | success | 0.3 分 | 0.1 分 | [#50222091518](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222091518/attempts/1) |
| 12-17 20:06 | CI | 推送 | main | success | 9.2 分 | 0.2 分 | [#50222091539](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50222091539/attempts/1) |
| 12-17 19:22 | CI | PR | claude/project-thread-g2u8my | failure | 5.8 分 | 0.1 分 | [#50215712386 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712386/attempts/2) |
| 12-17 19:15 | CI | PR | claude/project-thread-g2u8my | failure | 6.2 分 | 0.3 分 | [#50215712386](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712386/attempts/1) |
| 12-17 19:15 | 桌面端建置 | PR | claude/project-thread-g2u8my | success | 3.0 分 | 0.1 分 | [#50215712331](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712331/attempts/1) |
| 12-17 19:15 | 一鍵安裝腳本 | PR | claude/project-thread-g2u8my | success | 0.3 分 | 0.1 分 | [#50215712304](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712304/attempts/1) |
| 12-17 19:15 | RPA Python 運行環境 | PR | claude/project-thread-g2u8my | success | 1.4 分 | 0.1 分 | [#50215712313](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712313/attempts/1) |
| 12-17 19:15 | 伺服器分發包 | PR | claude/project-thread-g2u8my | success | 3.0 分 | 0.1 分 | [#50215712452](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215712452/attempts/1) |
| 12-17 19:15 | bootstrap | 推送 | claude/project-thread-g2u8my | skipped | 0.0 分 | 0.0 分 | [#50215706041](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215706041/attempts/1) |
| 12-17 19:14 | CI | PR | claude/project-thread-g2u8my | cancelled | 0.5 分 | 0.1 分 | [#50215672607](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215672607/attempts/1) |
| 12-17 19:14 | 桌面端建置 | PR | claude/project-thread-g2u8my | cancelled | 0.3 分 | 0.1 分 | [#50215672588](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215672588/attempts/1) |
| 12-17 19:14 | 一鍵安裝腳本 | PR | claude/project-thread-g2u8my | cancelled | 0.3 分 | 0.1 分 | [#50215672687](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215672687/attempts/1) |
| 12-17 19:14 | 伺服器分發包 | PR | claude/project-thread-g2u8my | cancelled | 0.3 分 | 0.1 分 | [#50215672632](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215672632/attempts/1) |
| 12-17 19:14 | RPA Python 運行環境 | PR | claude/project-thread-g2u8my | cancelled | 0.3 分 | 0.1 分 | [#50215672587](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215672587/attempts/1) |
| 12-17 19:14 | bootstrap | 推送 | claude/project-thread-g2u8my | skipped | 0.0 分 | 0.0 分 | [#50215612881](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50215612881/attempts/1) |
| 12-17 15:35 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#50184541599](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50184541599/attempts/1) |

