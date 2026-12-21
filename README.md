# CI 運行耗時與費用紀錄

更新：2026-12-20 22:16 America/Los_Angeles（PST，UTC−08:00）。共 1953 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前用了內含分鐘 **5,203 分**，是每月 3,000 分的 173%；估算 29.16 美元。近 7 天平均每天 285 分，照這個速度本月約 8,265 分；內含額度已在 2026-12-05 19:32 America/Los_Angeles（PST，UTC−08:00）前後用完，之後的工作估算 12.42 美元（預算不夠時它們排不到機器）。

內含分鐘＝每個工作的計費分鐘 × 倍率（Linux 1、Windows 2、macOS 10）；估算＝計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062）。自架機器與 Dependabot 都不計。只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 89 | 1,378 | 85.44 美元 | 63% |
| Linux | 1462 | 4,484 | 26.90 美元 | 20% |
| Windows | 160 | 2,376 | 23.76 美元 | 17% |
| Linux arm64 | 47 | 92 | 0.46 美元 | 0% |
| Dependabot（不計費） | 22 | 31 | 0.00 美元 | 0% |
| 合計 | 1780 | 8,361 | 136.56 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 85 | 2,190 | 54.42 美元 | 40% |
| 一鍵安裝腳本 | 排程 | 87 | 1,124 | 27.50 美元 | 20% |
| 每晚完整測試 | PR | 37 | 1,151 | 14.35 美元 | 11% |
| 發布 | 推送 | 81 | 253 | 7.94 美元 | 6% |
| CI | PR | 348 | 1,130 | 7.87 美元 | 6% |
| CI | 推送 | 150 | 762 | 4.83 美元 | 4% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 3% |
| 桌面端建置 | PR | 101 | 212 | 3.31 美元 | 2% |
| 每晚完整測試 | 手動 | 5 | 35 | 2.06 美元 | 2% |
| RPA Python 運行環境 | PR | 137 | 175 | 1.51 美元 | 1% |
| 伺服器分發包 | PR | 135 | 252 | 1.47 美元 | 1% |
| 一鍵安裝腳本 | PR | 113 | 160 | 1.35 美元 | 1% |
| 桌面端建置 | 推送 | 44 | 69 | 1.33 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 210 | 210 | 1.26 美元 | 1% |
| CI | 手動 | 25 | 125 | 0.90 美元 | 1% |
| 一鍵安裝腳本 | 推送 | 49 | 62 | 0.68 美元 | 0% |
| RPA Python 運行環境 | 推送 | 49 | 54 | 0.52 美元 | 0% |
| 伺服器分發包 | 推送 | 49 | 70 | 0.41 美元 | 0% |
| 運行耗時紀錄 | 手動 | 6 | 32 | 0.19 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 運行耗時紀錄 | 排程 | 11 | 15 | 0.09 美元 | 0% |
| 伺服器分發包 | 手動 | 6 | 14 | 0.08 美元 | 0% |
| 運行耗時紀錄 | PR | 5 | 7 | 0.04 美元 | 0% |
| uv 依賴更新 | 排程 | 4 | 4 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 22 | 31 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 10 | 69.9 | 43.34 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 13 | 23.4 | 18.85 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 18 | 66.8 | 12.02 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 9 | 10.2 | 5.70 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 18 | 50.8 | 5.48 美元 |
| CI | 測試（Python 3.12） | Linux | 117 | 6.1 | 4.25 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 24 | 17.4 | 4.18 美元 |
| CI | 測試（Python 3.13） | Linux | 118 | 5.8 | 4.12 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 10 | 6.2 | 3.84 美元 |
| 發布 | 建置與測試 / RPA 錄製端（macOS） | macOS | 9 | 6.9 | 3.84 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-20 22:16 America/Los_Angeles（PST，UTC−08:00）：產物 280 MB（417 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 8.43 GB（62 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-20 22:16 | 280 MB | 8.43 GB |
| 12-19 21:37 | 879 MB | 8.63 GB |
| 12-18 21:43 | 1.58 GB | 8.43 GB |
| 12-17 21:53 | 6.06 GB | 8.43 GB |
| 12-16 22:34 | 5.46 GB | 7.53 GB |
| 12-16 03:56 | 5.35 GB | 6.57 GB |
| 12-15 11:51 | 877 MB | 3.41 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `worker-windows-latest` | 276 MB |
| `pytest-report-3.13` | 2 MB |
| `pytest-report-3.12` | 2 MB |
| `test-results-windows-latest-3.13` | 0 MB |
| `test-results-ubuntu-latest-3.13` | 0 MB |
| `test-results-ubuntu-latest-3.12` | 0 MB |
| `pytest-report-windows` | 0 MB |
| `pass-server-package-arm64` | 0 MB |
| `pass-server-package-x64` | 0 MB |
| `pass-desktop-worker-windows` | 0 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| CI | 34（7） | 18（2） | 6.0 分（0.3 分） | 9.9 分（9.9 分） | 0.1 分（0.1 分） | 338／103／0 分（52／7／0 分） | 3.61 美元（0.45 美元） |
| 發布 | 3（0） | 3（0） | 7.9 分（0.0 分） | 8.7 分（0.0 分） | 0.1 分（0.0 分） | 16／16／34 分（0／0／0 分） | 2.64 美元（0.00 美元） |
| 每晚完整測試 | 10（8） | 2（0） | 0.0 分（0.0 分） | 70.5 分（0.1 分） | 0.0 分（0.0 分） | 158／148／0 分（0／0／0 分） | 2.48 美元（0.00 美元） |
| 一鍵安裝腳本 | 30（7） | 29（4） | 0.3 分（0.2 分） | 2.4 分（0.2 分） | 0.1 分（0.0 分） | 54／49／0 分（5／3／0 分） | 1.08 美元（0.10 美元） |
| 桌面端建置 | 29（6） | 27（3） | 0.3 分（0.2 分） | 3.4 分（0.2 分） | 0.1 分（0.0 分） | 4／29／0 分（1／6／0 分） | 0.51 美元（0.09 美元） |
| 伺服器分發包 | 29（6） | 27（3） | 0.3 分（1.4 分） | 2.8 分（3.1 分） | 0.1 分（0.1 分） | 42／0／0 分（16／0／0 分） | 0.45 美元（0.12 美元） |
| RPA Python 運行環境 | 29（6） | 27（4） | 0.2 分（0.2 分） | 1.6 分（0.2 分） | 0.1 分（0.1 分） | 16／8／0 分（2／1／0 分） | 0.39 美元（0.06 美元） |
| 運行耗時紀錄 | 11（7） | 11（0） | 0.6 分（0.1 分） | 1.4 分（0.1 分） | 0.1 分（0.0 分） | 8／0／0 分（0／0／0 分） | 0.08 美元（0.00 美元） |
| uv 依賴更新 | 2（0） | 2（0） | 0.4 分（0.0 分） | 0.4 分（0.0 分） | 0.1 分（0.0 分） | 1／0／0 分（0／0／0 分） | 0.01 美元（0.00 美元） |
| Dependabot | 9（3） | 9（3） | 0.8 分（1.1 分） | 1.1 分（1.1 分） | 0.1 分（0.1 分） | 7／0／0 分（3／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 16（4） | 0（0） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-20 | 3 | 7 | 6 | 0 | 13 | 0.13 美元 |
| 2026-12-19 | 15 | 133 | 115 | 0 | 248 | 2.08 美元 |
| 2026-12-18 | 8 | 10 | 0 | 0 | 10 | 0.10 美元 |
| 2026-12-17 | 42 | 99 | 42 | 23 | 163 | 2.89 美元 |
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
| 2026-12-06 | 24 | 58 | 0 | 0 | 58 | 0.73 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-19 21:59 America/Los_Angeles（PST，UTC−08:00），合計 526 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 28.9（29.7） | 30 | `apps/server/tests/test_production_api.py` |
| 27.4（32.1） | 21 | `apps/server/tests/test_workflow_api.py` |
| 24.5（26.3） | 29 | `apps/server/tests/test_api.py` |
| 24.0（27.1） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 21.4（22.2） | 20 | `apps/server/tests/test_recorder_api.py` |
| 20.7（20.3） | 20 | `apps/cli/tests/test_serve.py` |
| 19.6（24.6） | 12 | `apps/server/tests/test_gitsync.py` |
| 15.4（19.9） | 13 | `apps/server/tests/test_replay.py` |
| 14.4（15.9） | 8 | `apps/server/tests/test_batches_api.py` |
| 14.0（14.5） | 15 | `apps/worker/tests/test_gateway.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-20 17:20 America/Los_Angeles（PST，UTC−08:00），合計 966 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 108.6（115.6） | 14 | `apps/server/tests/test_portal.py` |
| 43.6（45.7） | 4 | `apps/server/tests/test_replay_flow.py` |
| 43.2（47.6） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 34.3（36.3） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 32.5（35.8） | 30 | `apps/server/tests/test_production_api.py` |
| 28.8（27.0） | 12 | `apps/server/tests/test_gitsync.py` |
| 27.8（31.3） | 5 | `apps/server/tests/test_production_flow.py` |
| 27.3（32.0） | 29 | `apps/server/tests/test_api.py` |
| 26.6（31.1） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 25.0（31.7） | 21 | `apps/server/tests/test_workflow_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-20 17:20 America/Los_Angeles（PST，UTC−08:00），合計 1242 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 253.7（220.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 200.0（162.4） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 193.3（181.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 180.6（152.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 120.0（97.0） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 91.0（46.9） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 80.5（68.4） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 59.3（52.6） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 31.0（28.4） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 22.4（22.8） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 1236 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 114.0（122.1） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 112.7（116.8） | 17 | `apps/server/tests/test_portal.py` |
| 67.3（76.9） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 61.0（70.1） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 54.2（62.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 54.0（63.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 46.9（46.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 46.0（46.0） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.2（53.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 38.0（41.0） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 1529 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 133.1（124.0） | 17 | `apps/server/tests/test_portal.py` |
| 126.8（124.4） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 83.1（83.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 80.5（76.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 68.7（67.1） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 67.8（65.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 57.7（56.1） | 9 | `apps/server/tests/test_production_flow.py` |
| 56.3（51.6） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 52.6（51.3） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 44.2（43.6） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 986 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 127.7（120.5） | 17 | `apps/server/tests/test_portal.py` |
| 124.8（121.2） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 84.4（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 77.1（76.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 66.6（66.6） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.8（64.6） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 56.1（54.4） | 9 | `apps/server/tests/test_production_flow.py` |
| 50.4（50.4） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.3（43.3） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 38.5（37.8） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 984 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 126.2（122.4） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 126.0（120.8） | 17 | `apps/server/tests/test_portal.py` |
| 82.8（82.8） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 77.4（75.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 67.3（66.1） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 66.7（64.4） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 55.4（54.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 48.4（48.4） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.3（42.9） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 38.9（38.1） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 1836 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 139.3（153.8） | 17 | `apps\server\tests\test_portal.py` |
| 131.2（140.9） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 99.6（112.9） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 99.4（122.3） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 82.8（63.9） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 81.8（89.2） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 76.9（91.7） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 68.4（83.3） | 9 | `apps\server\tests\test_production_flow.py` |
| 64.2（71.8） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 57.9（66.9） | 5 | `apps\server\tests\test_remote_worker_flow.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 1146 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 135.7（150.9） | 17 | `apps\server\tests\test_portal.py` |
| 130.2（138.1） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 99.5（110.7） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 94.9（112.8） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 79.3（85.8） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 77.4（85.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 67.6（78.9） | 9 | `apps\server\tests\test_production_flow.py` |
| 59.2（70.2） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 51.3（57.1） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 48.4（57.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-12-19 15:01 America/Los_Angeles（PST，UTC−08:00），合計 1140 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 134.5（148.5） | 17 | `apps\server\tests\test_portal.py` |
| 132.8（138.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 98.6（112.5） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 95.3（112.5） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 79.5（83.9） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 74.5（83.0） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 67.3（77.2） | 9 | `apps\server\tests\test_production_flow.py` |
| 58.6（65.6） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 51.0（64.2） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 47.2（55.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
| 12-20 17:20 | CI | 手動 | deps/uv-upgrade | failure | 6.8 分 | 0.4 分 | [#50706779857](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50706779857/attempts/1) |
| 12-20 17:19 | uv 依賴更新 | 排程 | main | success | 0.4 分 | 0.1 分 | [#50706730005](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50706730005/attempts/1) |
| 12-20 15:28 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#50694835378](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50694835378/attempts/1) |
| 12-19 21:59 | 桌面端建置 | 推送 | main | success | 0.3 分 | 0.1 分 | [#50588701881](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50588701881/attempts/1) |
| 12-19 21:59 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#50588701826](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50588701826/attempts/1) |
| 12-19 21:59 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#50588701915](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50588701915/attempts/1) |
| 12-19 21:59 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.1 分 | [#50588701855](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50588701855/attempts/1) |
| 12-19 21:59 | CI | 推送 | main | success | 3.5 分 | 0.1 分 | [#50588701952](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50588701952/attempts/1) |
| 12-19 21:37 | 運行耗時紀錄 | 排程 | main | success | 0.4 分 | 0.1 分 | [#50586858704](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50586858704/attempts/1) |
| 12-19 18:07 | RPA Python 運行環境 | PR | claude/project-thread-hdol62 | success | 0.2 分 | 0.1 分 | [#50568591772](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568591772/attempts/1) |
| 12-19 18:07 | 桌面端建置 | PR | claude/project-thread-hdol62 | success | 0.3 分 | 0.1 分 | [#50568591761](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568591761/attempts/1) |
| 12-19 18:07 | 伺服器分發包 | PR | claude/project-thread-hdol62 | success | 0.3 分 | 0.1 分 | [#50568591766](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568591766/attempts/1) |
| 12-19 18:07 | 一鍵安裝腳本 | PR | claude/project-thread-hdol62 | success | 0.3 分 | 0.1 分 | [#50568591784](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568591784/attempts/1) |
| 12-19 18:07 | CI | PR | claude/project-thread-hdol62 | success | 6.1 分 | 0.3 分 | [#50568591753](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568591753/attempts/1) |
| 12-19 18:07 | bootstrap | 推送 | claude/project-thread-hdol62 | skipped | -0.0 分 | 0.0 分 | [#50568589380](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50568589380/attempts/1) |
| 12-19 17:28 | 每晚完整測試 | 排程 | main | success | 5.0 分 | 0.1 分 | [#50565055242](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50565055242/attempts/1) |
| 12-19 15:36 | 一鍵安裝腳本 | 排程 | main | success | 26.9 分 | 0.3 分 | [#50554569923](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50554569923/attempts/1) |
| 12-19 15:01 | 每晚完整測試 | 排程 | main | success | 70.5 分 | 0.2 分 | [#50551150289](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50551150289/attempts/1) |
| 12-18 21:42 | 運行耗時紀錄 | 排程 | main | success | 0.8 分 | 0.3 分 | [#50450288753](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50450288753/attempts/1) |
| 12-18 15:39 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#50412014558](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50412014558/attempts/1) |
| 12-18 00:19 | 桌面端建置 | PR | claude/project-thread-vww46d | success | 0.3 分 | 0.1 分 | [#50255721936](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255721936/attempts/1) |
| 12-18 00:19 | RPA Python 運行環境 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#50255721986](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255721986/attempts/1) |
| 12-18 00:19 | 一鍵安裝腳本 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#50255721985](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255721985/attempts/1) |
| 12-18 00:19 | CI | PR | claude/project-thread-vww46d | success | 6.0 分 | 0.1 分 | [#50255722219](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255722219/attempts/1) |
| 12-18 00:19 | 伺服器分發包 | PR | claude/project-thread-vww46d | success | 0.2 分 | 0.1 分 | [#50255721886](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255721886/attempts/1) |
| 12-18 00:19 | bootstrap | 推送 | claude/project-thread-vww46d | skipped | -0.0 分 | 0.0 分 | [#50255687028](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50255687028/attempts/1) |
| 12-17 21:52 | 運行耗時紀錄 | 排程 | main | success | 1.3 分 | 0.2 分 | [#50235570113](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/50235570113/attempts/1) |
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

