# CI 運行耗時與費用紀錄

更新：2026-12-05 00:24 America/Los_Angeles（PST，UTC−08:00）。共 1689 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前估算 **14.62 美元**，是每月內含 18.00 美元的 81%。近 7 天平均每天 3.77 美元，照這個速度本月約 115.00 美元；內含額度約在 2026-12-05 21:55 America/Los_Angeles（PST，UTC−08:00）用完。

估算＝每個工作的計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062；自架機器與 Dependabot 不計），只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 202 | 3,014 | 186.87 美元 | 71% |
| Linux | 2459 | 6,727 | 40.36 美元 | 15% |
| Windows | 228 | 3,445 | 34.45 美元 | 13% |
| Linux arm64 | 45 | 69 | 0.34 美元 | 0% |
| Dependabot（不計費） | 14 | 19 | 0.00 美元 | 0% |
| 合計 | 2948 | 13,274 | 262.02 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 174 | 4,442 | 123.72 美元 | 47% |
| 一鍵安裝腳本 | 排程 | 183 | 2,322 | 63.40 美元 | 24% |
| 每晚完整測試 | PR | 33 | 998 | 13.14 美元 | 5% |
| 桌面端建置 | PR | 187 | 451 | 11.59 美元 | 4% |
| CI | PR | 557 | 1,541 | 10.53 美元 | 4% |
| 發布 | 推送 | 99 | 309 | 9.62 美元 | 4% |
| CI | 推送 | 195 | 875 | 5.48 美元 | 2% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| RPA Python 運行環境 | PR | 238 | 294 | 3.86 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 540 | 540 | 3.24 美元 | 1% |
| 一鍵安裝腳本 | PR | 168 | 223 | 2.67 美元 | 1% |
| 伺服器分發包 | PR | 232 | 424 | 2.52 美元 | 1% |
| 每晚完整測試 | 手動 | 7 | 59 | 2.29 美元 | 1% |
| 桌面端建置 | 推送 | 56 | 75 | 1.33 美元 | 1% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 63 | 76 | 0.76 美元 | 0% |
| CI | 手動 | 20 | 90 | 0.64 美元 | 0% |
| RPA Python 運行環境 | 推送 | 60 | 63 | 0.56 美元 | 0% |
| bootstrap | 推送 | 18 | 87 | 0.52 美元 | 0% |
| 伺服器分發包 | 推送 | 57 | 69 | 0.41 美元 | 0% |
| 運行耗時紀錄 | 手動 | 5 | 30 | 0.18 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| bootstrap | 手動 | 2 | 11 | 0.07 美元 | 0% |
| 運行耗時紀錄 | PR | 2 | 4 | 0.02 美元 | 0% |
| 運行耗時紀錄 | 排程 | 2 | 4 | 0.02 美元 | 0% |
| uv 依賴更新 | 排程 | 2 | 2 | 0.01 美元 | 0% |
| Dependabot | Dependabot | 14 | 19 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 22 | 68.8 | 93.87 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 30 | 23.0 | 42.84 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 28 | 62.5 | 17.50 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 21 | 9.8 | 12.77 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 22 | 6.2 | 8.43 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 27 | 49.8 | 8.06 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 34 | 21.0 | 7.13 美元 |
| 桌面端建置 | RPA 錄製端（macOS） | macOS | 21 | 5.4 | 7.07 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA Worker（macOS） | macOS | 22 | 4.3 | 5.89 美元 |
| CI | 測試（Python 3.12） | Linux | 177 | 4.9 | 5.24 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-05 00:24 America/Los_Angeles（PST，UTC−08:00）：產物 1.88 GB（729 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 10.57 GB（76 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-05 00:24 | 1.88 GB | 10.57 GB |
| 12-03 17:28 | 4.13 GB | 10.57 GB |
| 12-02 14:01 | 5.01 GB | 10.79 GB |
| 12-01 06:03 | 3.31 GB | 10.74 GB |
| 12-01 04:51 | 3.31 GB | 10.74 GB |
| 12-01 03:40 | 3.31 GB | 10.74 GB |
| 12-01 02:32 | 3.31 GB | 10.74 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `server-linux-x64` | 598 MB |
| `server-linux-arm64` | 557 MB |
| `worker-windows-latest` | 275 MB |
| `python-runtime-linux-x86_64` | 167 MB |
| `python-runtime-linux-aarch64` | 152 MB |
| `python-runtime-windows-x86_64` | 117 MB |
| `pytest-report-3.13` | 4 MB |
| `pytest-report-3.12` | 4 MB |
| `test-results-windows-latest-3.13` | 1 MB |
| `test-results-ubuntu-latest-3.13` | 1 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| 每晚完整測試 | 8（14） | 0（12） | 18.8 分（73.0 分） | 87.9 分（80.4 分） | 0.0 分（0.1 分） | 300／291／79 分（751／673／724 分） | 9.75 美元（57.14 美元） |
| CI | 45（41） | 18（26） | 9.1 分（5.4 分） | 21.8 分（9.1 分） | 0.1 分（0.1 分） | 618／172／0 分（337／64／0 分） | 6.01 美元（3.27 美元） |
| 一鍵安裝腳本 | 45（47） | 37（44） | 0.2 分（0.2 分） | 2.8 分（32.5 分） | 0.1 分（0.1 分） | 92／101／41 分（260／340／345 分） | 4.45 美元（27.43 美元） |
| 發布 | 4（2） | 4（2） | 8.4 分（7.6 分） | 9.1 分（8.2 分） | 0.1 分（0.1 分） | 25／24／46 分（11／10／22 分） | 3.59 美元（1.71 美元） |
| 桌面端建置 | 42（39） | 35（38） | 0.2 分（0.2 分） | 6.0 分（3.4 分） | 0.1 分（0.1 分） | 11／40／0 分（6／33／39 分） | 0.70 美元（3.33 美元） |
| RPA Python 運行環境 | 42（40） | 35（39） | 0.2 分（0.2 分） | 1.9 分（1.4 分） | 0.1 分（0.1 分） | 23／11／2 分（21／10／5 分） | 0.66 美元（1.08 美元） |
| 運行耗時紀錄 | 81（148） | 71（148） | 0.2 分（0.2 分） | 1.5 分（0.3 分） | 0.1 分（0.0 分） | 44／0／0 分（24／0／0 分） | 0.60 美元（0.89 美元） |
| 伺服器分發包 | 42（41） | 35（39） | 0.2 分（0.2 分） | 3.1 分（2.8 分） | 0.1 分（0.1 分） | 61／0／0 分（77／0／0 分） | 0.60 美元（0.80 美元） |
| Dependabot | 9（1） | 9（1） | 1.1 分（0.9 分） | 1.5 分（0.9 分） | 0.1 分（0.1 分） | 10／0／0 分（1／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 31（34） | 0（0） | -0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |
| uv 依賴更新 | 1（1） | 0（1） | 0.0 分（0.4 分） | 0.0 分（0.4 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.01 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-04 | 6 | 33 | 0 | 0 | 33 | 0.23 美元 |
| 2026-12-03 | 2 | 2 | 0 | 0 | 2 | 0.01 美元 |
| 2026-12-02 | 82 | 313 | 68 | 24 | 405 | 4.66 美元 |
| 2026-12-01 | 47 | 181 | 81 | 0 | 261 | 2.20 美元 |
| 2026-11-30 | 114 | 450 | 348 | 11 | 809 | 7.52 美元 |
| 2026-11-29 | 7 | 2 | 0 | 0 | 2 | 0.00 美元 |
| 2026-11-28 | 92 | 203 | 144 | 132 | 479 | 11.74 美元 |
| 2026-11-27 | 277 | 460 | 190 | 254 | 904 | 22.90 美元 |
| 2026-11-26 | 59 | 205 | 164 | 140 | 509 | 12.58 美元 |
| 2026-11-25 | 39 | 300 | 257 | 127 | 685 | 12.70 美元 |
| 2026-11-24 | 4 | 96 | 104 | 123 | 323 | 9.36 美元 |
| 2026-11-23 | 17 | 202 | 182 | 232 | 615 | 17.83 美元 |
| 2026-11-22 | 6 | 115 | 115 | 127 | 357 | 9.92 美元 |
| 2026-11-21 | 6 | 109 | 119 | 133 | 361 | 10.37 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-04 06:54 America/Los_Angeles（PST，UTC−08:00），合計 4761 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 421.4（385.9） | 17 | `apps/server/tests/test_portal.py` |
| 309.7（272.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 289.0（273.1） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 272.4（255.0） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 210.7（195.7） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 206.6（190.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 200.9（188.4） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 197.4（183.6） | 9 | `apps/server/tests/test_production_flow.py` |
| 148.4（135.8） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 120.6（110.6） | 20 | `packages/rpa_runner/tests/test_run.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-04 06:54 America/Los_Angeles（PST，UTC−08:00），合計 1850 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 201.6（194.0） | 14 | `apps/server/tests/test_portal.py` |
| 71.7（67.3） | 4 | `apps/server/tests/test_replay_flow.py` |
| 71.0（71.0） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 66.3（61.6） | 30 | `apps/server/tests/test_production_api.py` |
| 65.4（51.6） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 64.0（59.2） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 61.5（55.1） | 5 | `apps/server/tests/test_production_flow.py` |
| 60.7（55.6） | 21 | `apps/server/tests/test_workflow_api.py` |
| 58.8（58.8） | 12 | `apps/server/tests/test_gitsync.py` |
| 57.3（53.0） | 29 | `apps/server/tests/test_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-02 20:30 America/Los_Angeles（PST，UTC−08:00），合計 1617 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 326.8（399.6） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 278.7（414.2） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 277.6（293.3） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 243.3（256.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 135.3（141.7） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 93.7（121.8） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 87.6（96.7） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 83.7（86.7） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 49.9（57.0） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 23.1（30.8） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1202 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 118.9（106.2） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 114.6（113.8） | 17 | `apps/server/tests/test_portal.py` |
| 73.3（73.0） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 64.3（64.9） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 63.3（61.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 57.9（58.0） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 49.2（48.5） | 9 | `apps/server/tests/test_production_flow.py` |
| 44.0（44.0） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 42.3（44.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 39.4（39.0） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1487 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 139.6（121.5） | 17 | `apps/server/tests/test_portal.py` |
| 129.1（107.3） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 91.2（82.7） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 82.4（75.6） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 69.2（66.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 68.5（63.5） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 62.1（55.0） | 9 | `apps/server/tests/test_production_flow.py` |
| 59.2（49.3） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 53.1（48.4） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 46.4（43.3） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1051 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 135.3（120.2） | 17 | `apps/server/tests/test_portal.py` |
| 129.2（95.6） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 92.6（82.2） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 85.7（75.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 70.4（66.5） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 69.7（62.1） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 58.3（54.8） | 9 | `apps/server/tests/test_production_flow.py` |
| 57.6（52.2） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 46.9（43.1） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 42.1（37.7） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1034 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 134.8（119.9） | 17 | `apps/server/tests/test_portal.py` |
| 128.2（95.6） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 90.5（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 81.7（75.0） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 69.4（66.2） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 68.2（63.2） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 59.2（54.6） | 9 | `apps/server/tests/test_production_flow.py` |
| 57.0（51.5） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 45.4（43.2） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 41.3（37.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 2196 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 187.4（136.5） | 17 | `apps\server\tests\test_portal.py` |
| 164.8（104.4） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 148.9（101.9） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 131.4（95.1） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 101.3（79.1） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 95.7（83.5） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 91.8（70.9） | 9 | `apps\server\tests\test_production_flow.py` |
| 91.0（63.9） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 81.9（76.0） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 64.2（64.2） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1547 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 190.8（138.5） | 17 | `apps\server\tests\test_portal.py` |
| 150.9（99.7） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 146.3（67.1） | 9 | `apps\server\tests\test_production_flow.py` |
| 138.3（95.8） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 126.4（110.7） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 97.1（78.0） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 96.1（81.9） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 86.5（60.8） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 67.1（48.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 63.8（53.7） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 1489 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 186.8（137.7） | 17 | `apps\server\tests\test_portal.py` |
| 149.5（101.1） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 134.7（95.6） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 132.9（109.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 99.0（75.6） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 96.3（74.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 91.1（68.3） | 9 | `apps\server\tests\test_production_flow.py` |
| 85.2（61.7） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 66.8（49.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 64.2（55.4） | 20 | `packages\rpa_runner\tests\test_run.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
| 12-04 18:25 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#47467423032](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47467423032/attempts/1) |
| 12-04 06:54 | CI | 推送 | main | failure | 21.9 分 | 0.0 分 | [#47358948166](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47358948166/attempts/1) |
| 12-04 06:54 | RPA Python 運行環境 | 推送 | main | success | 0.3 分 | 0.0 分 | [#47358948077](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47358948077/attempts/1) |
| 12-04 06:54 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.0 分 | [#47358948065](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47358948065/attempts/1) |
| 12-04 06:54 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.0 分 | [#47358948071](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47358948071/attempts/1) |
| 12-04 06:54 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#47358948110](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47358948110/attempts/1) |
| 12-03 17:27 | 運行耗時紀錄 | 排程 | main | success | 1.7 分 | 0.1 分 | [#47243607388](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47243607388/attempts/1) |
| 12-03 12:32 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#47197087896](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47197087896/attempts/1) |
| 12-02 23:35 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47059177229](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059177229/attempts/1) |
| 12-02 23:35 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47059177259](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059177259/attempts/1) |
| 12-02 23:35 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 0.3 分 | 0.1 分 | [#47059177200](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059177200/attempts/1) |
| 12-02 23:35 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47059177397](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059177397/attempts/1) |
| 12-02 23:35 | CI | PR | claude/project-thread-70yx5u | success | 6.7 分 | 0.1 分 | [#47059177274](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059177274/attempts/1) |
| 12-02 23:35 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | 0.0 分 | 0.0 分 | [#47059171508](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47059171508/attempts/1) |
| 12-02 22:38 | 發布 | 推送 | v0.12.4 | success | 8.9 分 | 0.1 分 | [#47051569197](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47051569197/attempts/1) |
| 12-02 22:18 | Dependabot | Dependabot | main | success | 1.5 分 | 0.1 分 | [#47048975672](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048975672/attempts/1) |
| 12-02 22:18 | Dependabot | Dependabot | main | success | 1.0 分 | 0.1 分 | [#47048975857](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048975857/attempts/1) |
| 12-02 22:17 | CI | 推送 | main | failure | 20.1 分 | 0.1 分 | [#47048964247](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048964247/attempts/1) |
| 12-02 22:17 | 桌面端建置 | 推送 | main | success | 0.3 分 | 0.1 分 | [#47048964201](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048964201/attempts/1) |
| 12-02 22:17 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#47048964093](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048964093/attempts/1) |
| 12-02 22:17 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#47048964187](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048964187/attempts/1) |
| 12-02 22:17 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.1 分 | [#47048964208](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47048964208/attempts/1) |
| 12-02 22:05 | CI | PR | claude/project-thread-70yx5u | success | 9.9 分 | 0.1 分 | [#47047369369](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047369369/attempts/1) |
| 12-02 22:05 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.0 分 | [#47047369424](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047369424/attempts/1) |
| 12-02 22:05 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47047369479](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047369479/attempts/1) |
| 12-02 22:05 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47047369272](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047369272/attempts/1) |
| 12-02 22:05 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47047369563](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047369563/attempts/1) |
| 12-02 22:05 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | 0.0 分 | 0.0 分 | [#47047364246](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47047364246/attempts/1) |
| 12-02 20:30 | CI | PR | claude/project-thread-70yx5u | success | 8.6 分 | 0.1 分 | [#47035720335](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035720335/attempts/1) |
| 12-02 20:30 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47035718997](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035718997/attempts/1) |
| 12-02 20:30 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 1.9 分 | 0.1 分 | [#47035719204](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035719204/attempts/1) |
| 12-02 20:30 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 3.3 分 | 0.1 分 | [#47035719109](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035719109/attempts/1) |
| 12-02 20:30 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 6.7 分 | 0.1 分 | [#47035719042](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035719042/attempts/1) |
| 12-02 20:30 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | 0.0 分 | 0.0 分 | [#47035712951](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47035712951/attempts/1) |
| 12-02 19:10 | Dependabot | Dependabot | main | success | 1.3 分 | 0.1 分 | [#47025569236](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47025569236/attempts/1) |
| 12-02 19:10 | Dependabot | Dependabot | main | success | 1.1 分 | 0.1 分 | [#47025567439](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47025567439/attempts/1) |
| 12-02 18:36 | CI | PR | claude/project-thread-70yx5u | success | 9.1 分 | 0.1 分 | [#47021025829](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47021025829/attempts/1) |
| 12-02 18:36 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47021025716](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47021025716/attempts/1) |
| 12-02 18:36 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47021025835](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47021025835/attempts/1) |
| 12-02 18:36 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#47021025809](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47021025809/attempts/1) |

