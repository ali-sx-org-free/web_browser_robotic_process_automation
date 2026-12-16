# CI 運行耗時與費用紀錄

更新：2026-12-16 03:56 America/Los_Angeles（PST，UTC−08:00）。共 1845 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前用了內含分鐘 **4,071 分**，是每月 3,000 分的 136%；估算 22.76 美元。近 7 天平均每天 133 分，照這個速度本月約 6,133 分；內含額度已在 2026-12-05 19:32 America/Los_Angeles（PST，UTC−08:00）前後用完，之後的工作估算 6.02 美元（預算不夠時它們排不到機器）。

內含分鐘＝每個工作的計費分鐘 × 倍率（Linux 1、Windows 2、macOS 10）；估算＝計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062）。自架機器與 Dependabot 都不計。只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 120 | 2,059 | 127.66 美元 | 69% |
| Linux | 1510 | 4,897 | 29.38 美元 | 16% |
| Windows | 162 | 2,746 | 27.46 美元 | 15% |
| Linux arm64 | 42 | 81 | 0.40 美元 | 0% |
| Dependabot（不計費） | 18 | 25 | 0.00 美元 | 0% |
| 合計 | 1852 | 9,808 | 184.91 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 118 | 3,181 | 85.65 美元 | 46% |
| 一鍵安裝腳本 | 排程 | 125 | 1,663 | 43.60 美元 | 24% |
| 每晚完整測試 | PR | 37 | 1,151 | 14.35 美元 | 8% |
| 發布 | 推送 | 81 | 253 | 7.89 美元 | 4% |
| CI | PR | 319 | 1,003 | 6.87 美元 | 4% |
| CI | 推送 | 149 | 755 | 4.77 美元 | 3% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| 桌面端建置 | PR | 99 | 223 | 4.21 美元 | 2% |
| 每晚完整測試 | 手動 | 5 | 35 | 2.06 美元 | 1% |
| 一鍵安裝腳本 | PR | 115 | 169 | 1.59 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 258 | 258 | 1.55 美元 | 1% |
| RPA Python 運行環境 | PR | 132 | 168 | 1.52 美元 | 1% |
| 伺服器分發包 | PR | 131 | 244 | 1.43 美元 | 1% |
| 桌面端建置 | 推送 | 44 | 69 | 1.33 美元 | 1% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 0% |
| CI | 手動 | 20 | 109 | 0.78 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 49 | 62 | 0.68 美元 | 0% |
| RPA Python 運行環境 | 推送 | 49 | 54 | 0.52 美元 | 0% |
| 伺服器分發包 | 推送 | 49 | 70 | 0.41 美元 | 0% |
| 運行耗時紀錄 | 手動 | 6 | 32 | 0.19 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| 運行耗時紀錄 | 排程 | 6 | 8 | 0.05 美元 | 0% |
| 運行耗時紀錄 | PR | 5 | 7 | 0.04 美元 | 0% |
| uv 依賴更新 | 排程 | 3 | 3 | 0.02 美元 | 0% |
| Dependabot | Dependabot | 18 | 25 | 0.00 美元 | 0% |

### 近 30 天：最貴的工作（前 10）

| 流程 | 工作 | 機器 | 次數 | 平均計費分鐘 | 美元 |
|---|---|---|---|---|---|
| 每晚完整測試 | 完整測試（macos-latest，Python 3.13） | macOS | 15 | 72.1 | 67.08 美元 |
| 一鍵安裝腳本 | 專案內執行（macos-latest） | macOS | 19 | 25.1 | 29.51 美元 |
| 每晚完整測試 | 完整測試（windows-latest，Python 3.13） | Windows | 22 | 66.6 | 14.66 美元 |
| 一鍵安裝腳本 | 從零開始（macos-latest） | macOS | 14 | 10.0 | 8.68 美元 |
| 每晚完整測試 | 完整測試（ubuntu-latest，Python 3.13） | Linux | 22 | 50.8 | 6.71 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA 錄製端（macOS） | macOS | 15 | 6.1 | 5.70 美元 |
| 一鍵安裝腳本 | 專案內執行（windows-latest） | Windows | 29 | 19.1 | 5.55 美元 |
| CI | 測試（Python 3.12） | Linux | 111 | 6.2 | 4.11 美元 |
| 每晚完整測試 | macOS 桌面 App（程式碼層） / RPA Worker（macOS） | macOS | 15 | 4.2 | 3.91 美元 |
| CI | 測試（Python 3.13） | Linux | 112 | 5.8 | 3.89 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-16 03:56 America/Los_Angeles（PST，UTC−08:00）：產物 5.35 GB（485 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 6.57 GB（43 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-16 03:56 | 5.35 GB | 6.57 GB |
| 12-15 11:51 | 877 MB | 3.41 GB |
| 12-15 09:04 | 877 MB | 3.31 GB |
| 12-14 06:52 | 879 MB | 4.04 GB |
| 12-06 00:08 | 286 MB | 10.71 GB |
| 12-05 00:24 | 1.88 GB | 10.57 GB |
| 12-03 17:28 | 4.13 GB | 10.57 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `worker-windows-latest` | 1.38 GB |
| `server-linux-x64` | 1.37 GB |
| `server-linux-arm64` | 1.29 GB |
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
| CI | 16（22） | 7（7） | 6.0 分（9.9 分） | 10.2 分（20.9 分） | 0.1 分（0.1 分） | 168／39／0 分（358／54／0 分） | 1.67 美元（2.95 美元） |
| 每晚完整測試 | 9（9） | 0（1） | 0.0 分（0.0 分） | 0.1 分（7.2 分） | 0.0 分（0.0 分） | 77／74／0 分（78／97／0 分） | 1.21 美元（1.46 美元） |
| 發布 | 1（2） | 1（2） | 8.7 分（8.4 分） | 8.7 分（8.9 分） | 0.1 分（0.1 分） | 6／6／12 分（13／11／24 分） | 0.86 美元（1.85 美元） |
| 一鍵安裝腳本 | 16（20） | 15（17） | 0.2 分（0.2 分） | 2.8 分（0.3 分） | 0.1 分（0.1 分） | 21／12／0 分（43／44／0 分） | 0.43 美元（0.82 美元） |
| 桌面端建置 | 15（19） | 14（15） | 0.3 分（0.2 分） | 6.6 分（3.3 分） | 0.1 分（0.1 分） | 2／30／0 分（8／9／0 分） | 0.43 美元（0.23 美元） |
| 伺服器分發包 | 15（19） | 14（15） | 0.3 分（0.2 分） | 2.8 分（3.3 分） | 0.1 分（0.1 分） | 30／0／0 分（31／0／0 分） | 0.29 美元（0.28 美元） |
| RPA Python 運行環境 | 15（19） | 14（16） | 0.3 分（0.2 分） | 1.6 分（0.3 分） | 0.1 分（0.1 分） | 12／6／0 分（7／3／0 分） | 0.27 美元（0.19 美元） |
| 運行耗時紀錄 | 11（6） | 6（4） | 0.3 分（0.4 分） | 0.6 分（1.6 分） | 0.1 分（0.0 分） | 4／0／0 分（4／0／0 分） | 0.04 美元（0.04 美元） |
| uv 依賴更新 | 1（1） | 1（1） | 0.3 分（0.4 分） | 0.3 分（0.4 分） | 0.1 分（0.1 分） | 0／0／0 分（0／0／0 分） | 0.01 美元（0.01 美元） |
| Dependabot | 7（5） | 7（5） | 0.8 分（1.1 分） | 1.0 分（1.5 分） | 0.1 分（0.1 分） | 6／0／0 分（6／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 6（12） | 0（0） | -0.1 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-16 | 6 | 18 | 0 | 0 | 18 | 0.14 美元 |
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
| 2026-12-02 | 82 | 313 | 68 | 24 | 405 | 4.66 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-16 02:11 America/Los_Angeles（PST，UTC−08:00），合計 2398 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 215.3（180.3） | 17 | `apps/server/tests/test_portal.py` |
| 166.9（143.9） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 141.3（116.7） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 137.5（104.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 115.2（93.1） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 114.8（91.6） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 94.9（79.0） | 9 | `apps/server/tests/test_production_flow.py` |
| 90.1（69.7） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 82.5（14.0） | 1 | `apps/server/tests/test_browser_python_flow.py` |
| 72.5（59.2） | 20 | `packages/rpa_runner/tests/test_run.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-16 02:11 America/Los_Angeles（PST，UTC−08:00），合計 786 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 92.9（103.3） | 14 | `apps/server/tests/test_portal.py` |
| 39.6（43.8） | 4 | `apps/server/tests/test_replay_flow.py` |
| 36.8（45.0） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 29.1（33.6） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 25.1（29.2） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 24.7（28.0） | 5 | `apps/server/tests/test_production_flow.py` |
| 22.9（26.8） | 21 | `apps/server/tests/test_workflow_api.py` |
| 22.7（29.5） | 30 | `apps/server/tests/test_production_api.py` |
| 20.5（25.7） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 20.3（20.3） | 20 | `apps/cli/tests/test_serve.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-15 20:33 America/Los_Angeles（PST，UTC−08:00），合計 851 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 176.4（224.9） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 149.1（194.6） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 142.5（178.0） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 118.3（161.5） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 75.3（97.0） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 54.1（70.9） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 49.3（57.7） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 36.8（50.3） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 22.1（32.3） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 19.6（22.8） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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
| 12-16 02:11 | CI | 推送 | main | failure | 12.2 分 | 0.1 分 | [#49771998937](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771998937/attempts/1) |
| 12-16 02:11 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49771999151](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771999151/attempts/1) |
| 12-16 02:11 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49771999055](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771999055/attempts/1) |
| 12-16 02:11 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49771999167](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771999167/attempts/1) |
| 12-16 02:11 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.1 分 | [#49771999067](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49771999067/attempts/1) |
| 12-16 01:11 | 每晚完整測試 | 排程 | main | skipped | 0.0 分 | 0.0 分 | [#49761099934](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49761099934/attempts/1) |
| 12-15 20:33 | CI | PR | claude/project-thread-pqmp58 | success | 5.7 分 | 0.1 分 | [#49719210434](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210434/attempts/1) |
| 12-15 20:33 | bootstrap | 推送 | claude/project-thread-pqmp58 | skipped | -0.1 分 | 0.0 分 | [#49719203430](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719203430/attempts/1) |
| 12-15 20:33 | 桌面端建置 | PR | claude/project-thread-pqmp58 | success | 0.2 分 | 0.1 分 | [#49719210431](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210431/attempts/1) |
| 12-15 20:33 | 伺服器分發包 | PR | claude/project-thread-pqmp58 | success | 0.3 分 | 0.1 分 | [#49719210373](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210373/attempts/1) |
| 12-15 20:33 | 一鍵安裝腳本 | PR | claude/project-thread-pqmp58 | success | 0.2 分 | 0.1 分 | [#49719210417](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210417/attempts/1) |
| 12-15 20:33 | RPA Python 運行環境 | PR | claude/project-thread-pqmp58 | success | 0.2 分 | 0.1 分 | [#49719210407](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210407/attempts/1) |
| 12-15 20:33 | 每晚完整測試 | PR | claude/project-thread-pqmp58 | failure | 73.7 分 | 0.1 分 | [#49719210421](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49719210421/attempts/1) |
| 12-15 20:29 | RPA Python 運行環境 | PR | claude/project-thread-pqmp58 | success | 0.2 分 | 0.1 分 | [#49718583074](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718583074/attempts/1) |
| 12-15 20:29 | 桌面端建置 | PR | claude/project-thread-pqmp58 | success | 3.1 分 | 0.0 分 | [#49718583165](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718583165/attempts/1) |
| 12-15 20:29 | 一鍵安裝腳本 | PR | claude/project-thread-pqmp58 | success | 2.4 分 | 0.1 分 | [#49718583204](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718583204/attempts/1) |
| 12-15 20:29 | 伺服器分發包 | PR | claude/project-thread-pqmp58 | success | 2.8 分 | 0.1 分 | [#49718583171](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718583171/attempts/1) |
| 12-15 20:29 | CI | PR | claude/project-thread-pqmp58 | cancelled | 4.8 分 | 0.1 分 | [#49718583197](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718583197/attempts/1) |
| 12-15 20:28 | bootstrap | 推送 | claude/project-thread-pqmp58 | skipped | 0.0 分 | 0.0 分 | [#49718532603](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49718532603/attempts/1) |
| 12-15 20:02 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49714990462](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49714990462/attempts/1) |
| 12-15 20:02 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.0 分 | [#49714990497](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49714990497/attempts/1) |
| 12-15 20:02 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49714990365](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49714990365/attempts/1) |
| 12-15 20:02 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#49714990495](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49714990495/attempts/1) |
| 12-15 20:02 | CI | 推送 | main | failure | 8.7 分 | 0.1 分 | [#49714990370](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49714990370/attempts/1) |
| 12-15 18:56 | bootstrap | 推送 | claude/project-thread-qcy6rf | skipped | -0.1 分 | 0.0 分 | [#49705779708](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705779708/attempts/1) |
| 12-15 18:56 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 5.5 分 | 0.1 分 | [#49705786178](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786178/attempts/1) |
| 12-15 18:56 | CI | PR | claude/project-thread-qcy6rf | success | 6.1 分 | 0.1 分 | [#49705786066](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786066/attempts/1) |
| 12-15 18:56 | 運行耗時紀錄 | PR | claude/project-thread-qcy6rf | success | 0.6 分 | 0.1 分 | [#49705786122](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786122/attempts/1) |
| 12-15 18:56 | RPA Python 運行環境 | PR | claude/project-thread-qcy6rf | success | 1.6 分 | 0.1 分 | [#49705786097](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786097/attempts/1) |
| 12-15 18:56 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | success | 2.4 分 | 0.1 分 | [#49705786113](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786113/attempts/1) |
| 12-15 18:56 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 2.8 分 | 0.1 分 | [#49705786109](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705786109/attempts/1) |
| 12-15 18:55 | CI | 推送 | main | failure | 8.3 分 | 0.0 分 | [#49705574105](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705574105/attempts/1) |
| 12-15 18:55 | 伺服器分發包 | 推送 | main | success | 2.5 分 | 0.1 分 | [#49705574042](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705574042/attempts/1) |
| 12-15 18:55 | 桌面端建置 | 推送 | main | success | 6.6 分 | 0.1 分 | [#49705573969](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705573969/attempts/1) |
| 12-15 18:55 | RPA Python 運行環境 | 推送 | main | success | 1.6 分 | 0.1 分 | [#49705574061](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705574061/attempts/1) |
| 12-15 18:55 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49705574019](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705574019/attempts/1) |
| 12-15 18:54 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#49705536558](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705536558/attempts/1) |
| 12-15 18:54 | 桌面端建置 | 推送 | main | cancelled | 0.3 分 | 0.1 分 | [#49705535437](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705535437/attempts/1) |
| 12-15 18:54 | RPA Python 運行環境 | 推送 | main | cancelled | 0.3 分 | 0.1 分 | [#49705535498](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705535498/attempts/1) |
| 12-15 18:54 | CI | 推送 | main | cancelled | 0.5 分 | 0.1 分 | [#49705535509](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/49705535509/attempts/1) |

