# CI 運行耗時與費用紀錄

更新：2026-12-01 02:32 America/Los_Angeles（PST，UTC−08:00）。共 921 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前估算 **8.51 美元**，是每月內含 18.00 美元的 47%。近 7 天平均每天 11.09 美元，照這個速度本月約 347.37 美元；內含額度約在 2026-12-01 23:05 America/Los_Angeles（PST，UTC−08:00）用完。

估算＝每個工作的計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062；自架機器與 Dependabot 不計），只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 174 | 2,937 | 182.09 美元 | 74% |
| Windows | 184 | 3,273 | 32.73 美元 | 13% |
| Linux | 1657 | 5,424 | 32.54 美元 | 13% |
| Linux arm64 | 14 | 19 | 0.10 美元 | 0% |
| Dependabot（不計費） | 5 | 7 | 0.00 美元 | 0% |
| 合計 | 2034 | 11,660 | 247.46 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 174 | 4,442 | 123.72 美元 | 50% |
| 一鍵安裝腳本 | 排程 | 183 | 2,322 | 63.40 美元 | 26% |
| 每晚完整測試 | PR | 33 | 998 | 13.14 美元 | 5% |
| 桌面端建置 | PR | 142 | 365 | 9.90 美元 | 4% |
| CI | PR | 480 | 1,263 | 8.61 美元 | 3% |
| 發布 | 推送 | 81 | 250 | 7.77 美元 | 3% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| CI | 推送 | 162 | 638 | 4.02 美元 | 2% |
| 每晚完整測試 | 手動 | 7 | 59 | 2.29 美元 | 1% |
| 一鍵安裝腳本 | PR | 130 | 178 | 2.22 美元 | 1% |
| 伺服器分發包 | PR | 194 | 360 | 2.16 美元 | 1% |
| 桌面端建置 | 推送 | 39 | 58 | 1.23 美元 | 0% |
| 運行耗時紀錄 | 流程結束 | 181 | 181 | 1.09 美元 | 0% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 0% |
| RPA Python 運行環境 | PR | 66 | 82 | 0.82 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 45 | 58 | 0.66 美元 | 0% |
| RPA Python 運行環境 | 推送 | 27 | 30 | 0.36 美元 | 0% |
| CI | 手動 | 10 | 44 | 0.30 美元 | 0% |
| 伺服器分發包 | 推送 | 38 | 50 | 0.30 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| 運行耗時紀錄 | 手動 | 1 | 5 | 0.03 美元 | 0% |
| 運行耗時紀錄 | PR | 2 | 4 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 5 | 7 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 22 | 68.8 | 93.87 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 29 | 23.7 | 42.66 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 28 | 62.5 | 17.50 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 21 | 9.8 | 12.77 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 22 | 6.2 | 8.43 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 27 | 49.8 | 8.06 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 33 | 21.5 | 7.10 美元 |
| 桌面端建置 | RPA 錄製端（macOS） | macOS | 18 | 5.7 | 6.32 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA Worker（macOS） | macOS | 22 | 4.3 | 5.89 美元 |
| CI | 測試（Python 3.13） | Linux | 151 | 4.4 | 4.01 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-01 02:32 America/Los_Angeles（PST，UTC−08:00）：產物 3.31 GB（703 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 10.74 GB（74 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-01 02:32 | 3.31 GB | 10.74 GB |
| 12-01 01:24 | 3.31 GB | 10.74 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `server-linux-x64` | 996 MB |
| `server-linux-arm64` | 928 MB |
| `worker-windows-latest` | 550 MB |
| `python-runtime-linux-x86_64` | 250 MB |
| `python-runtime-linux-aarch64` | 228 MB |
| `python-runtime-windows-x86_64` | 176 MB |
| `worker-macos-15` | 171 MB |
| `pytest-report-3.13` | 3 MB |
| `pytest-report-3.12` | 3 MB |
| `test-results-windows-latest-3.13` | 1 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| 每晚完整測試 | 14（9） | 7（9） | 69.9 分（74.5 分） | 87.9 分（82.4 分） | 0.1 分（0.1 分） | 753／693／448 分（600／535／693 分） | 39.95 美元（52.80 美元） |
| 一鍵安裝腳本 | 67（11） | 58（11） | 0.2 分（32.5 分） | 3.7 分（34.8 分） | 0.1 分（0.1 分） | 251／317／263 分（229／298／295 分） | 21.97 美元（23.36 美元） |
| CI | 63（8） | 35（7） | 5.4 分（5.2 分） | 11.0 分（8.6 分） | 0.1 分（0.1 分） | 558／157／0 分（71／6／0 分） | 5.81 美元（0.62 美元） |
| 發布 | 4（1） | 4（1） | 7.7 分（8.3 分） | 9.1 分（8.3 分） | 0.1 分（0.1 分） | 23／22／44 分（6／6／11 分） | 3.45 美元（0.86 美元） |
| 桌面端建置 | 60（7） | 54（7） | 0.2 分（0.2 分） | 3.4 分（6.4 分） | 0.1 分（0.1 分） | 9／51／27 分（1／11／23 分） | 2.84 美元（1.77 美元） |
| RPA Python 運行環境 | 59（0） | 53（0） | 0.2 分（0.0 分） | 1.6 分（0.0 分） | 0.1 分（0.0 分） | 30／15／6 分（0／0／0 分） | 1.35 美元（0.00 美元） |
| 運行耗時紀錄 | 194（0） | 184（0） | 0.2 分（0.0 分） | 0.3 分（0.0 分） | 0.0 分（0.0 分） | 37／0／0 分（0／0／0 分） | 1.14 美元（0.00 美元） |
| 伺服器分發包 | 63（8） | 56（7） | 0.2 分（0.2 分） | 2.9 分（2.7 分） | 0.1 分（0.1 分） | 108／0／0 分（16／0／0 分） | 1.09 美元（0.17 美元） |
| Dependabot | 5（0） | 5（0） | 0.9 分（0.0 分） | 1.6 分（0.0 分） | 0.1 分（0.0 分） | 5／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 49（0） | 0（0） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |
| uv 依賴更新 | 1（0） | 0（0） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-01 | 13 | 61 | 50 | 0 | 112 | 0.98 美元 |
| 2026-11-30 | 114 | 450 | 348 | 11 | 809 | 7.52 美元 |
| 2026-11-29 | 7 | 2 | 0 | 0 | 2 | 0.00 美元 |
| 2026-11-28 | 92 | 203 | 144 | 132 | 479 | 11.74 美元 |
| 2026-11-27 | 277 | 460 | 190 | 254 | 904 | 22.90 美元 |
| 2026-11-26 | 59 | 205 | 164 | 140 | 509 | 12.58 美元 |
| 2026-11-25 | 15 | 295 | 256 | 127 | 678 | 12.55 美元 |
| 2026-11-24 | 2 | 95 | 104 | 123 | 323 | 9.35 美元 |
| 2026-11-23 | 7 | 198 | 180 | 231 | 609 | 17.68 美元 |
| 2026-11-22 | 2 | 101 | 108 | 127 | 335 | 9.72 美元 |
| 2026-11-21 | 3 | 109 | 119 | 133 | 360 | 10.35 美元 |
| 2026-11-20 | 26 | 183 | 114 | 141 | 439 | 11.53 美元 |
| 2026-11-19 | 2 | 104 | 110 | 127 | 342 | 9.85 美元 |
| 2026-11-18 | 2 | 112 | 113 | 131 | 356 | 10.15 美元 |
| 2026-11-17 | 2 | 116 | 111 | 133 | 361 | 10.30 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-01 01:08 America/Los_Angeles（PST，UTC−08:00），合計 825 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 53.3（56.9） | 30 | `apps/server/tests/test_production_api.py` |
| 48.8（50.5） | 29 | `apps/server/tests/test_api.py` |
| 47.7（62.7） | 21 | `apps/server/tests/test_workflow_api.py` |
| 45.5（47.9） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 35.7（49.7） | 12 | `apps/server/tests/test_gitsync.py` |
| 28.7（40.7） | 13 | `apps/server/tests/test_replay.py` |
| 27.9（32.7） | 10 | `apps/server/tests/test_videos.py` |
| 27.0（34.4） | 8 | `apps/server/tests/test_composite_replay.py` |
| 26.3（34.8） | 8 | `apps/server/tests/test_batches_api.py` |
| 26.1（31.8） | 20 | `apps/server/tests/test_recorder_api.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-01 01:08 America/Los_Angeles（PST，UTC−08:00），合計 1467 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 157.9（164.8） | 14 | `apps/server/tests/test_portal.py` |
| 84.0（77.1） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 63.6（60.9） | 4 | `apps/server/tests/test_replay_flow.py` |
| 54.3（52.6） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 51.0（57.4） | 30 | `apps/server/tests/test_production_api.py` |
| 49.3（53.3） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 48.2（50.5） | 29 | `apps/server/tests/test_api.py` |
| 47.0（48.2） | 5 | `apps/server/tests/test_production_flow.py` |
| 44.6（48.3） | 12 | `apps/server/tests/test_gitsync.py` |
| 42.4（37.8） | 1 | `apps/server/tests/test_browser_python_flow.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-01 01:08 America/Los_Angeles（PST，UTC−08:00），合計 4331 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 480.8（327.1） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 480.8（327.1） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 417.8（244.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 417.8（244.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 315.6（245.5） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 315.6（245.5） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 269.0（214.4） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 269.0（214.4） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 182.6（117.7） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 182.6（117.7） | 17 | `packages\rpa_runner\tests\test_upload.py` |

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
| 12-01 01:20 | 運行耗時紀錄 | 手動 | main | success | 4.7 分 | 0.1 分 | [#46615409452](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46615409452/attempts/1) |
| 12-01 01:08 | CI | PR | claude/project-thread-qw5dcs | success | 11.2 分 | 0.1 分 | [#46611836374 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836374/attempts/2) |
| 12-01 00:58 | 桌面端建置 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46611836510](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836510/attempts/1) |
| 12-01 00:58 | 伺服器分發包 | PR | claude/project-thread-qw5dcs | success | 3.0 分 | 0.1 分 | [#46611836354](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836354/attempts/1) |
| 12-01 00:58 | RPA Python 運行環境 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46611836305](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836305/attempts/1) |
| 12-01 00:58 | 一鍵安裝腳本 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46611836487](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836487/attempts/1) |
| 12-01 00:58 | CI | PR | claude/project-thread-qw5dcs | failure | 9.3 分 | 0.1 分 | [#46611836374](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611836374/attempts/1) |
| 12-01 00:57 | bootstrap | 推送 | claude/project-thread-qw5dcs | skipped | 0.0 分 | 0.0 分 | [#46611825288](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611825288/attempts/1) |
| 12-01 00:54 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#46611247412](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611247412/attempts/1) |
| 12-01 00:54 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.0 分 | [#46611247284](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611247284/attempts/1) |
| 12-01 00:54 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.0 分 | [#46611247309](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611247309/attempts/1) |
| 12-01 00:54 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46611247252](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611247252/attempts/1) |
| 12-01 00:54 | CI | 推送 | main | failure | 30.5 分 | 0.1 分 | [#46611247326](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46611247326/attempts/1) |
| 11-30 23:44 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.0 分 | [#46600859715](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46600859715/attempts/1) |
| 11-30 23:37 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.0 分 | [#46599863051](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599863051/attempts/1) |
| 11-30 23:35 | 運行耗時紀錄 | 流程結束 | main | success | 0.3 分 | 0.1 分 | [#46599650021](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599650021/attempts/1) |
| 11-30 23:34 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.1 分 | [#46599461320](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599461320/attempts/1) |
| 11-30 23:34 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.0 分 | [#46599460323](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599460323/attempts/1) |
| 11-30 23:34 | 一鍵安裝腳本 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46599412623](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412623/attempts/1) |
| 11-30 23:34 | 桌面端建置 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46599412599](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412599/attempts/1) |
| 11-30 23:34 | 伺服器分發包 | PR | claude/project-thread-qw5dcs | success | 3.1 分 | 0.1 分 | [#46599412597](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412597/attempts/1) |
| 11-30 23:34 | CI | PR | claude/project-thread-qw5dcs | success | 10.4 分 | 0.1 分 | [#46599412608](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412608/attempts/1) |
| 11-30 23:34 | RPA Python 運行環境 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46599412633](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412633/attempts/1) |
| 11-30 23:33 | bootstrap | 推送 | claude/project-thread-qw5dcs | skipped | 0.0 分 | 0.0 分 | [#46599374115](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599374115/attempts/1) |
| 11-30 23:33 | bootstrap | 推送 | claude/project-thread-qw5dcs | skipped | 0.0 分 | 0.0 分 | [#46599352966](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599352966/attempts/1) |
| 11-30 22:17 | 運行耗時紀錄 | 流程結束 | main | success | 0.3 分 | 0.0 分 | [#46589253649](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46589253649/attempts/1) |
| 11-30 22:09 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.1 分 | [#46588334303](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46588334303/attempts/1) |
| 11-30 22:09 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.1 分 | [#46588281273](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46588281273/attempts/1) |
| 11-30 22:09 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.1 分 | [#46588275395](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46588275395/attempts/1) |
| 11-30 22:06 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | success | 2.9 分 | 0.1 分 | [#46587899883](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899883/attempts/1) |
| 11-30 22:06 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 3.0 分 | 0.1 分 | [#46587899742](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899742/attempts/1) |
| 11-30 22:06 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 3.4 分 | 0.0 分 | [#46587899654](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899654/attempts/1) |
| 11-30 22:06 | CI | PR | claude/project-thread-qcy6rf | failure | 10.7 分 | 0.1 分 | [#46587899656](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899656/attempts/1) |
| 11-30 22:06 | 每晚完整測試 | PR | claude/project-thread-qcy6rf | failure | 89.2 分 | 0.0 分 | [#46587899671](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899671/attempts/1) |
| 11-30 22:06 | RPA Python 運行環境 | PR | claude/project-thread-qcy6rf | success | 1.6 分 | 0.1 分 | [#46587899728](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899728/attempts/1) |
| 11-30 22:06 | 運行耗時紀錄 | PR | claude/project-thread-qcy6rf | success | 1.6 分 | 0.1 分 | [#46587899956](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899956/attempts/1) |
| 11-30 22:06 | bootstrap | 推送 | claude/project-thread-qcy6rf | skipped | -0.0 分 | 0.0 分 | [#46587894821](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587894821/attempts/1) |
| 11-30 22:05 | bootstrap | 推送 | claude/project-thread-qcy6rf | skipped | -0.0 分 | 0.0 分 | [#46587738350](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587738350/attempts/1) |
| 11-30 21:02 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.0 分 | [#46580029465](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46580029465/attempts/1) |
| 11-30 21:00 | 運行耗時紀錄 | 流程結束 | main | success | 0.2 分 | 0.0 分 | [#46579832083](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46579832083/attempts/1) |

