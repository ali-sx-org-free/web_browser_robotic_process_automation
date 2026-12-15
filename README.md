# CI 運行耗時與費用紀錄

更新：2026-12-15 11:51 America/Los_Angeles（PST，UTC−08:00）。共 1785 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前估算 **19.37 美元**，是每月內含 18.00 美元的 108%。近 7 天平均每天 0.26 美元，照這個速度本月約 23.59 美元；內含額度已在 2026-12-14 02:00 America/Los_Angeles（PST，UTC−08:00）前後用完。

估算＝每個工作的計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062；自架機器與 Dependabot 不計），只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 125 | 2,185 | 135.47 美元 | 71% |
| Linux | 1419 | 4,723 | 28.34 美元 | 15% |
| Windows | 145 | 2,717 | 27.17 美元 | 14% |
| Linux arm64 | 32 | 60 | 0.30 美元 | 0% |
| Dependabot（不計費） | 18 | 25 | 0.00 美元 | 0% |
| 合計 | 1739 | 9,710 | 191.28 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 127 | 3,406 | 91.92 美元 | 48% |
| 一鍵安裝腳本 | 排程 | 134 | 1,784 | 46.92 美元 | 25% |
| 每晚完整測試 | PR | 33 | 998 | 13.14 美元 | 7% |
| 發布 | 推送 | 81 | 253 | 7.89 美元 | 4% |
| CI | PR | 295 | 928 | 6.33 美元 | 3% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| CI | 推送 | 127 | 672 | 4.24 美元 | 2% |
| 桌面端建置 | PR | 90 | 199 | 3.99 美元 | 2% |
| 每晚完整測試 | 手動 | 5 | 35 | 2.06 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 260 | 260 | 1.56 美元 | 1% |
| RPA Python 運行環境 | PR | 118 | 148 | 1.38 美元 | 1% |
| 一鍵安裝腳本 | PR | 94 | 128 | 1.29 美元 | 1% |
| 伺服器分發包 | PR | 118 | 215 | 1.27 美元 | 1% |
| 桌面端建置 | 推送 | 37 | 56 | 1.22 美元 | 1% |
| CI | 手動 | 25 | 131 | 0.93 美元 | 0% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 44 | 57 | 0.65 美元 | 0% |
| RPA Python 運行環境 | 推送 | 41 | 44 | 0.45 美元 | 0% |
| 伺服器分發包 | 推送 | 40 | 57 | 0.34 美元 | 0% |
| 運行耗時紀錄 | 手動 | 6 | 32 | 0.19 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| 運行耗時紀錄 | 排程 | 5 | 7 | 0.04 美元 | 0% |
| 運行耗時紀錄 | PR | 3 | 5 | 0.03 美元 | 0% |
| uv 依賴更新 | 排程 | 4 | 4 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 18 | 25 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 16 | 72.0 | 71.42 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 20 | 25.4 | 31.56 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 22 | 66.4 | 14.61 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 15 | 10.0 | 9.30 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 22 | 50.6 | 6.68 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 16 | 6.2 | 6.14 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 26 | 22.2 | 5.76 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA Worker（macOS） | macOS | 16 | 4.3 | 4.28 美元 |
| 發布 | 建置與測試 / RPA 錄製端（macOS） | macOS | 9 | 6.9 | 3.84 美元 |
| CI | 測試（Python 3.12） | Linux | 102 | 6.2 | 3.81 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-15 11:51 America/Los_Angeles（PST，UTC−08:00）：產物 877 MB（383 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 3.41 GB（27 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-15 11:51 | 877 MB | 3.41 GB |
| 12-15 09:04 | 877 MB | 3.31 GB |
| 12-14 06:52 | 879 MB | 4.04 GB |
| 12-06 00:08 | 286 MB | 10.71 GB |
| 12-05 00:24 | 1.88 GB | 10.57 GB |
| 12-03 17:28 | 4.13 GB | 10.57 GB |
| 12-02 14:01 | 5.01 GB | 10.79 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `worker-windows-latest` | 275 MB |
| `server-linux-x64` | 197 MB |
| `server-linux-arm64` | 184 MB |
| `python-runtime-linux-x86_64` | 83 MB |
| `python-runtime-linux-aarch64` | 76 MB |
| `python-runtime-windows-x86_64` | 59 MB |
| `pytest-report-3.12` | 1 MB |
| `pytest-report-3.13` | 1 MB |
| `test-results-windows-latest-3.13` | 0 MB |
| `test-results-ubuntu-latest-3.13` | 0 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| 發布 | 1（2） | 1（2） | 8.7 分（8.4 分） | 8.7 分（8.9 分） | 0.1 分（0.1 分） | 6／6／12 分（13／11／24 分） | 0.86 美元（1.85 美元） |
| CI | 6（25） | 4（7） | 6.4 分（9.9 分） | 9.3 分（20.9 分） | 0.1 分（0.1 分） | 64／13／0 分（392／75／0 分） | 0.61 美元（3.40 美元） |
| 一鍵安裝腳本 | 6（22） | 5（18） | 0.2 分（0.2 分） | 0.2 分（0.3 分） | 0.1 分（0.1 分） | 5／3／0 分（44／44／0 分） | 0.11 美元（0.83 美元） |
| 桌面端建置 | 5（21） | 5（16） | 0.2 分（0.2 分） | 6.6 分（5.1 分） | 0.1 分（0.1 分） | 1／6／0 分（8／17／0 分） | 0.10 美元（0.32 美元） |
| RPA Python 運行環境 | 5（21） | 5（17） | 0.2 分（0.2 分） | 1.5 分（1.9 分） | 0.1 分（0.1 分） | 3／1／0 分（10／5／0 分） | 0.06 美元（0.24 美元） |
| 伺服器分發包 | 5（21） | 5（16） | 0.2 分（0.2 分） | 2.6 分（3.4 分） | 0.1 分（0.1 分） | 5／0／0 分（36／0／0 分） | 0.06 美元（0.33 美元） |
| 運行耗時紀錄 | 8（6） | 3（4） | 0.1 分（0.4 分） | 0.5 分（1.6 分） | 0.0 分（0.0 分） | 2／0／0 分（4／0／0 分） | 0.02 美元（0.04 美元） |
| uv 依賴更新 | 1（1） | 1（1） | 0.3 分（0.4 分） | 0.3 分（0.4 分） | 0.1 分（0.1 分） | 0／0／0 分（0／0／0 分） | 0.01 美元（0.01 美元） |
| Dependabot | 6（5） | 6（5） | 0.8 分（1.1 分） | 0.9 分（1.5 分） | 0.1 分（0.1 分） | 5／0／0 分（6／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 2（14） | 0（0） | -0.1 分（0.0 分） | -0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |
| 每晚完整測試 | 8（8） | 0（1） | 0.0 分（0.0 分） | 0.1 分（7.2 分） | 0.0 分（0.0 分） | 0／0／0 分（78／97／0 分） | 0.00 美元（1.46 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-15 | 9 | 11 | 0 | 0 | 11 | 0.11 美元 |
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
| 2026-12-02 | 82 | 313 | 68 | 24 | 405 | 4.66 美元 |
| 2026-12-01 | 13 | 43 | 30 | 0 | 74 | 2.20 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-15 09:14 America/Los_Angeles（PST，UTC−08:00），合計 442 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 24.6（31.2） | 30 | `apps/server/tests/test_production_api.py` |
| 21.6（30.9） | 21 | `apps/server/tests/test_workflow_api.py` |
| 20.6（26.5） | 29 | `apps/server/tests/test_api.py` |
| 20.3（26.3） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 19.7（20.2） | 18 | `apps/cli/tests/test_serve.py` |
| 16.8（25.3） | 20 | `apps/server/tests/test_recorder_api.py` |
| 16.2（23.8） | 12 | `apps/server/tests/test_gitsync.py` |
| 14.5（14.5） | 15 | `apps/worker/tests/test_gateway.py` |
| 13.8（13.8） | 17 | `apps/worker/tests/test_recorder.py` |
| 12.9（17.6） | 13 | `apps/server/tests/test_replay.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-15 09:14 America/Los_Angeles（PST，UTC−08:00），合計 1010 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 113.8（113.8） | 14 | `apps/server/tests/test_portal.py` |
| 47.6（46.8） | 4 | `apps/server/tests/test_replay_flow.py` |
| 45.9（45.9） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 37.7（37.7） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 34.4（32.5） | 5 | `apps/server/tests/test_production_flow.py` |
| 33.6（33.6） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 33.4（35.9） | 30 | `apps/server/tests/test_production_api.py` |
| 29.8（31.0） | 29 | `apps/server/tests/test_api.py` |
| 29.3（30.0） | 21 | `apps/server/tests/test_workflow_api.py` |
| 27.6（26.5） | 12 | `apps/server/tests/test_gitsync.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-14 02:00 America/Los_Angeles（PST，UTC−08:00），合計 1188 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 254.6（301.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 205.8（251.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 197.1（328.5） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 169.5（222.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 100.7（129.3） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 76.1（97.2） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 65.6（81.0） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 52.4（72.5） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 32.9（38.7） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 22.3（26.6） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 1355 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 124.8（116.8） | 17 | `apps/server/tests/test_portal.py` |
| 124.1（118.9） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 84.5（76.9） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 76.7（70.1） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 65.7（63.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.2（62.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 55.5（53.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 52.3（46.5） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 45.9（45.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.6（41.0） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 1301 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 123.9（123.9） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 119.4（121.8） | 17 | `apps/server/tests/test_portal.py` |
| 79.2（83.0） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 69.9（76.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 61.8（64.6） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 61.8（66.6） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 51.6（51.4） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 49.5（56.0） | 9 | `apps/server/tests/test_production_flow.py` |
| 49.0（49.0） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 42.1（43.4） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 924 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 121.2（107.2） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 117.6（118.7） | 17 | `apps/server/tests/test_portal.py` |
| 81.4（81.8） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 74.2（74.6） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 62.9（61.9） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 62.7（64.5） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 49.8（54.1） | 9 | `apps/server/tests/test_production_flow.py` |
| 48.0（50.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.0（42.9） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 35.4（36.0） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 941 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 123.5（119.9） | 17 | `apps/server/tests/test_portal.py` |
| 122.4（107.8） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 86.4（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 71.9（73.3） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 62.7（64.9） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 62.3（62.2） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 54.2（54.2） | 9 | `apps/server/tests/test_production_flow.py` |
| 48.2（50.5） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 42.1（42.5） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 36.5（36.4） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 2212 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 184.2（153.8） | 17 | `apps\server\tests\test_portal.py` |
| 152.2（109.9） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 136.4（116.7） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 133.7（112.8） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 98.2（89.2） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 97.8（85.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 90.9（83.3） | 9 | `apps\server\tests\test_production_flow.py` |
| 89.0（76.0） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 83.3（66.9） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 62.3（64.2） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 1552 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 186.5（150.9） | 17 | `apps\server\tests\test_portal.py` |
| 156.9（112.8） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 148.8（106.7） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 140.3（113.4） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 101.2（85.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 101.0（85.8） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 91.7（78.9） | 9 | `apps\server\tests\test_production_flow.py` |
| 89.8（69.0） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 67.0（57.1） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 66.2（57.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-12-05 17:41 America/Los_Angeles（PST，UTC−08:00），合計 1498 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 188.0（148.5） | 17 | `apps\server\tests\test_portal.py` |
| 153.8（108.3） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 132.3（112.1） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 131.2（112.5） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 98.4（83.0） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 97.8（83.9） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 92.8（77.2） | 9 | `apps\server\tests\test_production_flow.py` |
| 82.4（64.9） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 67.1（55.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 66.2（55.4） | 20 | `packages\rpa_runner\tests\test_run.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
| 12-15 09:14 | CI | PR | claude/project-thread-qcy6rf | success | 5.6 分 | 0.1 分 | [#49599776836](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776836/attempts/1) |
| 12-15 09:14 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 0.2 分 | 0.1 分 | [#49599776788](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776788/attempts/1) |
| 12-15 09:14 | 運行耗時紀錄 | PR | claude/project-thread-qcy6rf | success | 0.4 分 | 0.1 分 | [#49599776945](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776945/attempts/1) |
| 12-15 09:14 | RPA Python 運行環境 | PR | claude/project-thread-qcy6rf | success | 0.2 分 | 0.0 分 | [#49599776887](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776887/attempts/1) |
| 12-15 09:14 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | success | 0.2 分 | 0.1 分 | [#49599776899](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776899/attempts/1) |
| 12-15 09:14 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 0.2 分 | 0.1 分 | [#49599776893](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599776893/attempts/1) |
| 12-15 09:14 | bootstrap | 推送 | claude/project-thread-qcy6rf | skipped | -0.0 分 | 0.0 分 | [#49599714579](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49599714579/attempts/1) |
| 12-15 09:02 | 運行耗時紀錄 | 手動 | main | success | 1.8 分 | 0.1 分 | [#49597244157](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49597244157/attempts/1) |
| 12-15 06:57 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#49569522145](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49569522145/attempts/1) |
| 12-14 17:58 | 伺服器分發包 | PR | claude/project-thread-h0lsgn | success | 0.3 分 | 0.1 分 | [#49442761644](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442761644/attempts/1) |
| 12-14 17:58 | 桌面端建置 | PR | claude/project-thread-h0lsgn | success | 0.3 分 | 0.1 分 | [#49442761842](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442761842/attempts/1) |
| 12-14 17:58 | 一鍵安裝腳本 | PR | claude/project-thread-h0lsgn | success | 0.2 分 | 0.1 分 | [#49442761760](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442761760/attempts/1) |
| 12-14 17:58 | RPA Python 運行環境 | PR | claude/project-thread-h0lsgn | success | 0.2 分 | 0.1 分 | [#49442761636](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442761636/attempts/1) |
| 12-14 17:58 | CI | PR | claude/project-thread-h0lsgn | success | 5.4 分 | 0.1 分 | [#49442761883](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442761883/attempts/1) |
| 12-14 17:58 | bootstrap | 推送 | claude/project-thread-h0lsgn | skipped | -0.1 分 | 0.0 分 | [#49442738239](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49442738239/attempts/1) |
| 12-14 17:04 | 發布 | 推送 | v0.12.5 | success | 8.7 分 | 0.1 分 | [#49434965170](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49434965170/attempts/1) |
| 12-14 16:53 | Dependabot | Dependabot | main | success | 0.8 分 | 0.1 分 | [#49433249992](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433249992/attempts/1) |
| 12-14 16:53 | Dependabot | Dependabot | main | success | 0.9 分 | 0.1 分 | [#49433249314](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433249314/attempts/1) |
| 12-14 16:53 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49433234256](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433234256/attempts/1) |
| 12-14 16:53 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49433234385](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433234385/attempts/1) |
| 12-14 16:53 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49433234482](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433234482/attempts/1) |
| 12-14 16:53 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49433234481](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433234481/attempts/1) |
| 12-14 16:53 | CI | 推送 | main | failure | 9.9 分 | 0.1 分 | [#49433234542](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49433234542/attempts/1) |
| 12-14 16:46 | 一鍵安裝腳本 | PR | claude/project-thread-h0lsgn | success | 0.2 分 | 0.1 分 | [#47775280286 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47775280286/attempts/2) |
| 12-14 16:46 | RPA Python 運行環境 | PR | claude/project-thread-h0lsgn | success | 0.3 分 | 0.1 分 | [#47775280345 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47775280345/attempts/2) |
| 12-14 16:46 | 桌面端建置 | PR | claude/project-thread-h0lsgn | success | 0.2 分 | 0.1 分 | [#47775280407 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47775280407/attempts/2) |
| 12-14 16:46 | 伺服器分發包 | PR | claude/project-thread-h0lsgn | success | 0.1 分 | 0.0 分 | [#47775280240 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47775280240/attempts/2) |
| 12-14 16:46 | CI | PR | claude/project-thread-h0lsgn | success | 5.9 分 | 0.1 分 | [#47775280270 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47775280270/attempts/2) |
| 12-14 06:52 | 運行耗時紀錄 | 排程 | main | success | 0.5 分 | 0.1 分 | [#49314319910](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49314319910/attempts/1) |
| 12-14 02:44 | Dependabot | Dependabot | main | success | 0.8 分 | 0.1 分 | [#49268144685](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49268144685/attempts/1) |
| 12-14 02:44 | Dependabot | Dependabot | main | success | 0.6 分 | 0.1 分 | [#49268143130](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49268143130/attempts/1) |
| 12-14 02:00 | CI | 手動 | deps/uv-upgrade | failure | 9.3 分 | 0.0 分 | [#49260311394](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49260311394/attempts/1) |
| 12-14 02:00 | uv 依賴更新 | 排程 | main | success | 0.3 分 | 0.1 分 | [#49260252810](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49260252810/attempts/1) |
| 12-14 00:58 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#49249331803](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49249331803/attempts/1) |
| 12-13 15:50 | 伺服器分發包 | PR | deps/uv-upgrade | success | 2.6 分 | 0.1 分 | [#47743319676 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47743319676/attempts/2) |
| 12-13 15:50 | 一鍵安裝腳本 | PR | deps/uv-upgrade | success | 3.4 分 | 0.1 分 | [#47743319706 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47743319706/attempts/2) |
| 12-13 15:50 | RPA Python 運行環境 | PR | deps/uv-upgrade | success | 1.5 分 | 0.1 分 | [#47743319741 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47743319741/attempts/2) |
| 12-13 15:50 | 桌面端建置 | PR | deps/uv-upgrade | success | 6.6 分 | 0.1 分 | [#47743319736 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47743319736/attempts/2) |
| 12-13 15:50 | CI | PR | deps/uv-upgrade | success | 6.8 分 | 0.1 分 | [#47743319670 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/47743319670/attempts/2) |
| 12-13 15:49 | Dependabot | Dependabot | main | success | 0.7 分 | 0.1 分 | [#49181099318](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49181099318/attempts/1) |

