# CI 運行耗時與費用紀錄

更新：2026-12-02 14:01 America/Los_Angeles（PST，UTC−08:00）。共 1627 次運行。

每天由 `.github/workflows/ci-metrics.yml` 把前幾天結束的運行（全部流程）追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和；計費分鐘＝每個工作無條件進位到分鐘。
規則與背景見 main 的 `docs/develop/ci.html`。

## 費用估算

帳單月 2026-12（UTC，從 2026-11-30 16:00 America/Los_Angeles（PST，UTC−08:00）起）到目前估算 **10.67 美元**，是每月內含 18.00 美元的 59%。近 7 天平均每天 10.08 美元，照這個速度本月約 303.96 美元；內含額度約在 2026-12-03 07:27 America/Los_Angeles（PST，UTC−08:00）用完。

估算＝每個工作的計費分鐘 × 單價（每分鐘美元：Linux 0.006、Linux arm64 0.005、Windows 0.010、macOS 0.062；自架機器與 Dependabot 不計），只算這個倉庫、不含儲存；以官方帳單為準。內含額度是整個組織共用的，用完後若預算是 0，工作會排不到機器，CI 與發布都會停。

### 近 30 天：各機器

| 機器 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|
| macOS | 198 | 2,988 | 185.26 美元 | 72% |
| Linux | 2365 | 6,433 | 38.60 美元 | 15% |
| Windows | 221 | 3,393 | 33.93 美元 | 13% |
| Linux arm64 | 41 | 58 | 0.29 美元 | 0% |
| Dependabot（不計費） | 10 | 12 | 0.00 美元 | 0% |
| 合計 | 2835 | 12,884 | 258.07 美元 | |

### 近 30 天：各流程與觸發

| 流程 | 觸發 | 工作數 | 計費分鐘 | 美元 | 佔比 |
|---|---|---|---|---|---|
| 每晚完整測試 | 排程 | 174 | 4,442 | 123.72 美元 | 48% |
| 一鍵安裝腳本 | 排程 | 183 | 2,322 | 63.40 美元 | 25% |
| 每晚完整測試 | PR | 33 | 998 | 13.14 美元 | 5% |
| 桌面端建置 | PR | 181 | 439 | 11.49 美元 | 4% |
| CI | PR | 526 | 1,395 | 9.53 美元 | 4% |
| 發布 | 推送 | 81 | 250 | 7.77 美元 | 3% |
| CI | 推送 | 179 | 756 | 4.77 美元 | 2% |
| 一鍵安裝腳本 | 手動 | 16 | 216 | 4.24 美元 | 2% |
| RPA Python 運行環境 | PR | 230 | 283 | 3.79 美元 | 1% |
| 運行耗時紀錄 | 流程結束 | 540 | 540 | 3.24 美元 | 1% |
| 一鍵安裝腳本 | PR | 163 | 218 | 2.64 美元 | 1% |
| 伺服器分發包 | PR | 225 | 413 | 2.46 美元 | 1% |
| 每晚完整測試 | 手動 | 7 | 59 | 2.29 美元 | 1% |
| 桌面端建置 | 推送 | 52 | 71 | 1.31 美元 | 1% |
| 桌面端建置 | 手動 | 4 | 20 | 0.87 美元 | 0% |
| 一鍵安裝腳本 | 推送 | 59 | 72 | 0.74 美元 | 0% |
| CI | 手動 | 20 | 90 | 0.64 美元 | 0% |
| RPA Python 運行環境 | 推送 | 56 | 59 | 0.54 美元 | 0% |
| bootstrap | 推送 | 18 | 87 | 0.52 美元 | 0% |
| 伺服器分發包 | 推送 | 53 | 65 | 0.39 美元 | 0% |
| 運行耗時紀錄 | 手動 | 5 | 30 | 0.18 美元 | 0% |
| RPA Python 運行環境 | 手動 | 5 | 8 | 0.17 美元 | 0% |
| 伺服器分發包 | 手動 | 9 | 22 | 0.13 美元 | 0% |
| bootstrap | 手動 | 2 | 11 | 0.07 美元 | 0% |
| 運行耗時紀錄 | PR | 2 | 4 | 0.02 美元 | 0% |
| uv 依賴更新 | 排程 | 2 | 2 | 0.01 美元 | 0% |
| Dependabot | Dependabot | 10 | 12 | 0.00 美元 | 0% |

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
| CI | 測試（Python 3.12） | Linux | 166 | 4.6 | 4.60 美元 |

## 官方帳單（本月）

沒有資料：倉庫沒有設定 `ACTIONS_BILLING_TOKEN`（組織的唯讀帳單 token），上面只有估算。設定方式見 `docs/develop/ci.html` 的「運行耗時與費用紀錄」。

## 儲存（產物與快取）

2026-12-02 14:01 America/Los_Angeles（PST，UTC−08:00）：產物 5.01 GB（748 個；方案內含 2 GB，和 Packages 共用、按每小時的用量累計，超過的部分每 GB 每月 0.25 美元），快取 10.79 GB（70 個；每個倉庫 10 GB，超過時 GitHub 清掉最舊的）。

| 時間（洛杉磯） | 產物 | 快取 |
|---|---|---|
| 12-02 14:01 | 5.01 GB | 10.79 GB |
| 12-01 06:03 | 3.31 GB | 10.74 GB |
| 12-01 04:51 | 3.31 GB | 10.74 GB |
| 12-01 03:40 | 3.31 GB | 10.74 GB |
| 12-01 02:32 | 3.31 GB | 10.74 GB |
| 12-01 01:24 | 3.31 GB | 10.74 GB |

最大的產物（最近一次）：

| 產物 | 大小 |
|---|---|
| `server-linux-x64` | 1.59 GB |
| `server-linux-arm64` | 1.48 GB |
| `worker-windows-latest` | 825 MB |
| `python-runtime-linux-x86_64` | 417 MB |
| `python-runtime-linux-aarch64` | 381 MB |
| `python-runtime-windows-x86_64` | 293 MB |
| `pytest-report-3.13` | 4 MB |
| `pytest-report-3.12` | 4 MB |
| `test-results-windows-latest-3.13` | 1 MB |
| `test-results-ubuntu-latest-3.13` | 1 MB |

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） | 估算費用 |
|---|---|---|---|---|---|---|---|
| 每晚完整測試 | 14（9） | 6（9） | 66.2 分（73.9 分） | 87.9 分（75.9 分） | 0.1 分（0.1 分） | 686／631／366 分（583／533／685 分） | 33.75 美元（52.06 美元） |
| 一鍵安裝腳本 | 78（15） | 67（14） | 0.2 分（0.3 分） | 3.0 分（33.5 分） | 0.1 分（0.1 分） | 225／276／222 分（225／293／294 分） | 18.89 美元（23.18 美元） |
| CI | 73（9） | 38（7） | 5.5 分（5.2 分） | 11.4 分（8.8 分） | 0.1 分（0.1 分） | 720／192／0 分（85／13／0 分） | 7.26 美元（0.80 美元） |
| 發布 | 4（1） | 4（1） | 7.7 分（8.3 分） | 9.1 分（8.3 分） | 0.1 分（0.1 分） | 23／22／44 分（6／6／11 分） | 3.45 美元（0.86 美元） |
| 桌面端建置 | 71（9） | 63（9） | 0.2 分（0.2 分） | 5.1 分（6.4 分） | 0.1 分（0.1 分） | 15／61／27 分（1／11／23 分） | 3.04 美元（1.79 美元） |
| RPA Python 運行環境 | 72（8） | 64（7） | 0.2 分（0.2 分） | 1.6 分（0.3 分） | 0.1 分（0.1 分） | 39／19／6 分（3／1／1 分） | 1.55 美元（0.15 美元） |
| 運行耗時紀錄 | 213（44） | 203（44） | 0.2 分（0.2 分） | 0.3 分（0.2 分） | 0.0 分（0.1 分） | 62／0／0 分（7／0／0 分） | 1.38 美元（0.26 美元） |
| 伺服器分發包 | 73（9） | 64（8） | 0.2 分（0.2 分） | 3.0 分（2.7 分） | 0.1 分（0.1 分） | 126／0／0 分（16／0／0 分） | 1.27 美元（0.17 美元） |
| Dependabot | 5（1） | 5（1） | 0.9 分（0.9 分） | 1.6 分（0.9 分） | 0.1 分（0.1 分） | 5／0／0 分（1／0／0 分） | 0.00 美元（0.00 美元） |
| bootstrap | 59（5） | 0（0） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.00 美元） |
| uv 依賴更新 | 1（1） | 0（1） | 0.0 分（0.4 分） | 0.0 分（0.4 分） | 0.0 分（0.0 分） | 0／0／0 分（0／0／0 分） | 0.00 美元（0.01 美元） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 | 估算費用 |
|---|---|---|---|---|---|---|
| 2026-12-02 | 30 | 132 | 40 | 0 | 172 | 1.38 美元 |
| 2026-12-01 | 45 | 148 | 59 | 0 | 207 | 1.77 美元 |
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
| 2026-11-20 | 70 | 189 | 114 | 141 | 445 | 11.77 美元 |
| 2026-11-19 | 4 | 105 | 110 | 127 | 342 | 9.86 美元 |
| 2026-11-18 | 4 | 112 | 113 | 131 | 356 | 10.17 美元 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-12-02 11:06 America/Los_Angeles（PST，UTC−08:00），合計 968 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 66.3（66.3） | 30 | `apps/server/tests/test_production_api.py` |
| 59.7（59.7） | 21 | `apps/server/tests/test_workflow_api.py` |
| 58.9（58.9） | 29 | `apps/server/tests/test_api.py` |
| 52.8（52.8） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 47.7（47.7） | 12 | `apps/server/tests/test_gitsync.py` |
| 35.2（35.2） | 8 | `apps/server/tests/test_batches_api.py` |
| 33.9（33.9） | 13 | `apps/server/tests/test_replay.py` |
| 31.9（31.9） | 10 | `apps/server/tests/test_videos.py` |
| 31.8（31.8） | 20 | `apps/server/tests/test_recorder_api.py` |
| 30.2（30.2） | 8 | `apps/server/tests/test_composite_replay.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-12-02 11:06 America/Los_Angeles（PST，UTC−08:00），合計 1869 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 210.2（167.0） | 14 | `apps/server/tests/test_portal.py` |
| 96.3（78.0） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 74.5（57.2） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 67.6（60.5） | 4 | `apps/server/tests/test_replay_flow.py` |
| 63.9（59.5） | 30 | `apps/server/tests/test_production_api.py` |
| 62.0（51.6） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 60.5（48.4） | 12 | `apps/server/tests/test_gitsync.py` |
| 59.1（48.5） | 5 | `apps/server/tests/test_production_flow.py` |
| 58.7（49.6） | 21 | `apps/server/tests/test_workflow_api.py` |
| 58.5（50.4） | 29 | `apps/server/tests/test_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-12-02 11:06 America/Los_Angeles（PST，UTC−08:00），合計 1426 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 292.5（366.1） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 241.4（267.6） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 227.4（378.3） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 199.9（238.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 124.1（137.3） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 117.7（117.7） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 71.3（81.0） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 68.6（76.7） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 39.7（51.8） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 27.7（31.3） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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
| 12-02 11:11 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 0.3 分 | 0.1 分 | [#46947390277](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390277/attempts/1) |
| 12-02 11:06 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#46947390266](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390266/attempts/1) |
| 12-02 11:06 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.4 分 | 0.2 分 | [#46947390170](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390170/attempts/1) |
| 12-02 11:06 | CI | PR | claude/project-thread-70yx5u | success | 10.4 分 | 0.1 分 | [#46947390305](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390305/attempts/1) |
| 12-02 11:06 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 3.8 分 | 0.1 分 | [#46947390282](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390282/attempts/1) |
| 12-02 11:06 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | 0.0 分 | 0.0 分 | [#46947390511](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947390511/attempts/1) |
| 12-02 11:06 | 桌面端建置 | PR | claude/project-thread-70yx5u | cancelled | 5.1 分 | 0.1 分 | [#46947373259](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947373259/attempts/1) |
| 12-02 11:06 | 伺服器分發包 | PR | claude/project-thread-70yx5u | cancelled | 0.1 分 | 0.1 分 | [#46947373223](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947373223/attempts/1) |
| 12-02 11:06 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | cancelled | 0.1 分 | 0.1 分 | [#46947373213](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947373213/attempts/1) |
| 12-02 11:06 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | cancelled | 0.1 分 | 0.1 分 | [#46947373402](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947373402/attempts/1) |
| 12-02 11:06 | CI | PR | claude/project-thread-70yx5u | cancelled | 0.1 分 | 0.1 分 | [#46947373467](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947373467/attempts/1) |
| 12-02 11:06 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | 0.0 分 | 0.0 分 | [#46947367261](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46947367261/attempts/1) |
| 12-02 10:38 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.1 分 | [#46942437085](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46942437085/attempts/1) |
| 12-02 10:38 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46942437107](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46942437107/attempts/1) |
| 12-02 10:38 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46942437130](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46942437130/attempts/1) |
| 12-02 10:38 | RPA Python 運行環境 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46942437055](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46942437055/attempts/1) |
| 12-02 10:38 | CI | 推送 | main | failure | 20.9 分 | 0.1 分 | [#46942437185](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46942437185/attempts/1) |
| 12-02 08:28 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46925851762](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46925851762/attempts/1) |
| 12-02 08:28 | 伺服器分發包 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46925851761](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46925851761/attempts/1) |
| 12-02 08:28 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46925851707](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46925851707/attempts/1) |
| 12-02 08:28 | CI | 推送 | main | failure | 25.0 分 | 0.1 分 | [#46925851754](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46925851754/attempts/1) |
| 12-02 08:28 | RPA Python 運行環境 | 推送 | main | success | 0.3 分 | 0.1 分 | [#46925851766](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46925851766/attempts/1) |
| 12-02 08:05 | 每晚完整測試 | 排程 | main | skipped | -0.0 分 | 0.0 分 | [#46922272677](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46922272677/attempts/1) |
| 12-02 06:37 | CI | PR | claude/project-thread-70yx5u | failure | 8.6 分 | 0.1 分 | [#46902399992 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902399992/attempts/2) |
| 12-02 06:25 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 1.9 分 | 0.1 分 | [#46902399743](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902399743/attempts/1) |
| 12-02 06:25 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 3.3 分 | 0.1 分 | [#46902399742](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902399742/attempts/1) |
| 12-02 06:25 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 3.0 分 | 0.1 分 | [#46902399728](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902399728/attempts/1) |
| 12-02 06:25 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#46902400505](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902400505/attempts/1) |
| 12-02 06:25 | CI | PR | claude/project-thread-70yx5u | failure | 10.9 分 | 0.1 分 | [#46902399992](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902399992/attempts/1) |
| 12-02 06:25 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | -0.0 分 | 0.0 分 | [#46902391261](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46902391261/attempts/1) |
| 12-01 23:41 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | success | 1.9 分 | 0.1 分 | [#46834712407](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834712407/attempts/1) |
| 12-01 23:41 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.0 分 | [#46834712259](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834712259/attempts/1) |
| 12-01 23:41 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 7.6 分 | 0.1 分 | [#46834712240](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834712240/attempts/1) |
| 12-01 23:41 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 3.4 分 | 0.1 分 | [#46834712438](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834712438/attempts/1) |
| 12-01 23:41 | bootstrap | 推送 | claude/project-thread-70yx5u | skipped | -0.0 分 | 0.0 分 | [#46834704013](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834704013/attempts/1) |
| 12-01 23:41 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | cancelled | 0.2 分 | 0.1 分 | [#46834683309](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834683309/attempts/1) |
| 12-01 23:41 | RPA Python 運行環境 | PR | claude/project-thread-70yx5u | cancelled | 0.3 分 | 0.1 分 | [#46834682384](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834682384/attempts/1) |
| 12-01 23:41 | 伺服器分發包 | PR | claude/project-thread-70yx5u | cancelled | 0.2 分 | 0.1 分 | [#46834682322](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834682322/attempts/1) |
| 12-01 23:41 | 桌面端建置 | PR | claude/project-thread-70yx5u | cancelled | 0.2 分 | 0.1 分 | [#46834682267](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834682267/attempts/1) |
| 12-01 23:41 | CI | PR | claude/project-thread-70yx5u | cancelled | 0.5 分 | 0.1 分 | [#46834682405](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46834682405/attempts/1) |

