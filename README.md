# CI 運行耗時紀錄

更新：2026-11-28 18:37 America/Los_Angeles（PST，UTC−08:00）。共 503 次運行。

每次 CI、桌面端建置、一鍵安裝腳本、每晚完整測試、發布結束後，由 `.github/workflows/ci-metrics.yml` 追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和。
規則與背景見 main 的 `docs/develop/ci.html`。

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） |
|---|---|---|---|---|---|---|
| CI | 44（20） | 30（14） | 5.3 分（4.4 分） | 9.1 分（8.8 分） | 0.1 分（0.1 分） | 362／62／0 分（167／0／0 分） |
| 桌面端建置 | 32（15） | 30（15） | 0.2 分（0.2 分） | 6.7 分（0.3 分） | 0.1 分（0.1 分） | 5／41／39 分（2／5／12 分） |
| 伺服器分發包 | 39（16） | 38（15） | 0.2 分（0.2 分） | 2.8 分（3.7 分） | 0.1 分（0.1 分） | 81／0／0 分（32／0／0 分） |
| 一鍵安裝腳本 | 39（21） | 37（21） | 0.2 分（0.2 分） | 33.0 分（33.5 分） | 0.1 分（0.1 分） | 256／342／347 分（229／305／292 分） |
| 每晚完整測試 | 14（7） | 11（6） | 73.4 分（75.7 分） | 80.4 分（78.5 分） | 0.1 分（0.1 分） | 755／680／721 分（515／471／589 分） |
| 發布 | 3（2） | 3（2） | 7.2 分（8.1 分） | 8.2 分（8.3 分） | 0.1 分（0.1 分） | 16／15／33 分（11／11／23 分） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 |
|---|---|---|---|---|---|
| 2026-11-28 | 25 | 166 | 142 | 131 | 439 |
| 2026-11-27 | 96 | 428 | 186 | 251 | 865 |
| 2026-11-26 | 23 | 192 | 159 | 139 | 490 |
| 2026-11-25 | 15 | 295 | 256 | 127 | 678 |
| 2026-11-24 | 2 | 95 | 104 | 123 | 323 |
| 2026-11-23 | 7 | 198 | 180 | 231 | 609 |
| 2026-11-22 | 2 | 101 | 108 | 127 | 335 |
| 2026-11-21 | 3 | 109 | 119 | 133 | 360 |
| 2026-11-20 | 26 | 183 | 114 | 141 | 439 |
| 2026-11-19 | 2 | 104 | 110 | 127 | 342 |
| 2026-11-18 | 2 | 112 | 113 | 131 | 356 |
| 2026-11-17 | 2 | 116 | 111 | 133 | 361 |
| 2026-11-16 | 16 | 152 | 115 | 138 | 405 |
| 2026-11-15 | 2 | 98 | 113 | 123 | 335 |
| 2026-11-14 | 29 | 82 | 0 | 0 | 82 |

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-11-28 01:11 America/Los_Angeles（PST，UTC−08:00），合計 1682 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 152.9（154.8） | 16 | `apps/server/tests/test_portal.py` |
| 135.1（122.7） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 107.0（110.9） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 91.4（91.4） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 84.2（88.8） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 81.0（85.0） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 70.7（71.5） | 9 | `apps/server/tests/test_production_flow.py` |
| 57.7（65.2） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 54.5（56.0） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 46.7（50.0） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-11-28 01:11 America/Los_Angeles（PST，UTC−08:00），合計 776 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 93.6（96.1） | 13 | `apps/server/tests/test_portal.py` |
| 39.8（42.5） | 4 | `apps/server/tests/test_replay_flow.py` |
| 38.5（44.0） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 30.7（30.7） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 26.8（26.8） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 24.5（33.5） | 30 | `apps/server/tests/test_production_api.py` |
| 24.0（28.6） | 21 | `apps/server/tests/test_workflow_api.py` |
| 22.8（26.1） | 5 | `apps/server/tests/test_production_flow.py` |
| 21.2（29.0） | 29 | `apps/server/tests/test_api.py` |
| 20.9（21.1） | 15 | `apps/server/tests/test_replay.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-11-28 00:38 America/Los_Angeles（PST，UTC−08:00），合計 964 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 184.3（227.6） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 166.8（136.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 163.9（184.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 144.3（159.2） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 81.8（98.6） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 58.3（62.4） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 50.4（51.5） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 47.4（56.0） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 33.9（33.9） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 20.4（25.0） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1214 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 117.0（87.8） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 110.1（107.4） | 16 | `apps/server/tests/test_portal.py` |
| 71.7（70.2） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 62.6（60.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 57.8（57.8） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 55.5（54.2） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 47.8（47.1） | 9 | `apps/server/tests/test_production_flow.py` |
| 44.6（43.8） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 41.2（43.0） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 37.1（37.0） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1429 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 124.4（94.3） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 124.0（121.5） | 16 | `apps/server/tests/test_portal.py` |
| 84.4（82.7） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 76.5（75.6） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 67.1（66.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.7（62.7） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 56.1（55.0） | 9 | `apps/server/tests/test_production_flow.py` |
| 51.4（49.3） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 51.3（48.4） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 43.6（43.3） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 973 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 125.2（94.8） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 121.7（120.2） | 16 | `apps/server/tests/test_portal.py` |
| 84.0（82.2） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 76.8（75.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 66.8（66.5） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.5（62.1） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 57.2（54.8） | 9 | `apps/server/tests/test_production_flow.py` |
| 50.6（51.8） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.8（43.1） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 38.8（37.7） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 977 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 125.4（94.1） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 120.8（119.3） | 16 | `apps/server/tests/test_portal.py` |
| 85.2（82.1） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 76.3（75.0） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 67.3（66.2） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 65.4（63.0） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 57.4（54.6） | 9 | `apps/server/tests/test_production_flow.py` |
| 52.5（51.5） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 43.8（43.2） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 38.6（37.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 2020 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 153.8（134.0） | 16 | `apps\server\tests\test_portal.py` |
| 140.9（99.4） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 116.7（102.1） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 112.9（94.0） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 91.7（78.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 89.2（78.0） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 83.3（67.6） | 9 | `apps\server\tests\test_production_flow.py` |
| 75.0（75.0） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 71.8（72.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 66.9（62.6） | 5 | `apps\server\tests\test_remote_worker_flow.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1279 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 150.9（127.9） | 16 | `apps\server\tests\test_portal.py` |
| 138.1（98.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 112.8（95.1） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 110.7（100.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 85.8（76.7） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 85.2（76.4） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 78.9（66.6） | 9 | `apps\server\tests\test_production_flow.py` |
| 70.2（56.6） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 57.1（47.4） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 57.1（51.2） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-11-28 17:18 America/Los_Angeles（PST，UTC−08:00），合計 1270 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 148.5（134.6） | 16 | `apps\server\tests\test_portal.py` |
| 138.8（99.2） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 112.5（107.6） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 112.5（95.1） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 83.9（75.0） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 83.0（74.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 77.2（67.6） | 9 | `apps\server\tests\test_production_flow.py` |
| 64.9（61.1） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 55.3（47.5） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 54.7（51.9） | 20 | `packages\rpa_runner\tests\test_run.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
| 11-28 17:41 | 一鍵安裝腳本 | 排程 | main | success | 36.0 分 | 0.1 分 | [#46212318127](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46212318127/attempts/1) |
| 11-28 17:18 | 每晚完整測試 | 排程 | main | failure | 78.1 分 | 0.1 分 | [#46210564864](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46210564864/attempts/1) |
| 11-28 01:20 | 發布 | 推送 | v0.12.1 | success | 7.2 分 | 0.1 分 | [#46130029173](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46130029173/attempts/1) |
| 11-28 01:11 | CI | 推送 | main | failure | 8.1 分 | 0.1 分 | [#46129281938](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46129281938/attempts/1) |
| 11-28 01:11 | 伺服器分發包 | 推送 | main | success | 0.1 分 | 0.0 分 | [#46129282002](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46129282002/attempts/1) |
| 11-28 01:11 | 桌面端建置 | 推送 | main | success | 0.3 分 | 0.0 分 | [#46129281910](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46129281910/attempts/1) |
| 11-28 01:08 | CI | PR | claude/project-thread-opq37t | success | 4.4 分 | 0.0 分 | [#46129005703](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46129005703/attempts/1) |
| 11-28 01:07 | 伺服器分發包 | PR | claude/project-thread-opq37t | success | 0.2 分 | 0.1 分 | [#46129005586](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46129005586/attempts/1) |
| 11-28 01:07 | 伺服器分發包 | PR | claude/project-thread-opq37t | success | 0.2 分 | 0.1 分 | [#46128971501](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46128971501/attempts/1) |
| 11-28 01:07 | 桌面端建置 | PR | claude/project-thread-opq37t | success | 0.2 分 | 0.1 分 | [#46128971466](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46128971466/attempts/1) |
| 11-28 01:07 | CI | PR | claude/project-thread-opq37t | cancelled | 0.7 分 | 0.1 分 | [#46128971459](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46128971459/attempts/1) |
| 11-28 01:04 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.0 分 | [#46128728888](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46128728888/attempts/1) |
| 11-28 01:04 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.0 分 | [#46128728880](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46128728880/attempts/1) |
| 11-28 00:50 | 桌面端建置 | PR | claude/project-thread-louap6 | success | 0.2 分 | 0.0 分 | [#46127695277](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127695277/attempts/1) |
| 11-28 00:50 | 伺服器分發包 | PR | claude/project-thread-louap6 | success | 0.2 分 | 0.0 分 | [#46127695239](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127695239/attempts/1) |
| 11-28 00:50 | CI | PR | claude/project-thread-louap6 | success | 2.9 分 | 0.1 分 | [#46127695264](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127695264/attempts/1) |
| 11-28 00:47 | 伺服器分發包 | PR | claude/project-thread-louap6 | success | 0.2 分 | 0.1 分 | [#46127421687](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127421687/attempts/1) |
| 11-28 00:47 | 一鍵安裝腳本 | PR | claude/project-thread-louap6 | success | 0.3 分 | 0.1 分 | [#46127421735](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127421735/attempts/1) |
| 11-28 00:47 | CI | PR | claude/project-thread-louap6 | success | 3.0 分 | 0.1 分 | [#46127421700](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46127421700/attempts/1) |
| 11-28 00:38 | CI | PR | claude/project-thread-louap6 | success | 5.4 分 | 0.1 分 | [#46126728445](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126728445/attempts/1) |
| 11-28 00:38 | 伺服器分發包 | PR | claude/project-thread-louap6 | success | 2.7 分 | 0.1 分 | [#46126728205](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126728205/attempts/1) |
| 11-28 00:38 | 桌面端建置 | PR | claude/project-thread-louap6 | success | 7.2 分 | 0.1 分 | [#46126728171](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126728171/attempts/1) |
| 11-28 00:37 | 一鍵安裝腳本 | PR | claude/project-thread-louap6 | success | 0.2 分 | 0.1 分 | [#46126689688](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126689688/attempts/1) |
| 11-28 00:37 | 桌面端建置 | PR | claude/project-thread-louap6 | cancelled | 0.7 分 | 0.1 分 | [#46126689723](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126689723/attempts/1) |
| 11-28 00:37 | CI | PR | claude/project-thread-louap6 | cancelled | 0.8 分 | 0.1 分 | [#46126689800](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46126689800/attempts/1) |
| 11-27 20:35 | CI | PR | chore/server-upgrade-0.11.0 | success | 5.3 分 | 0.1 分 | [#46108270832](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46108270832/attempts/1) |
| 11-27 20:35 | 一鍵安裝腳本 | PR | chore/server-upgrade-0.11.0 | success | 0.2 分 | 0.0 分 | [#46108270775](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46108270775/attempts/1) |
| 11-27 20:35 | 桌面端建置 | PR | chore/server-upgrade-0.11.0 | success | 0.1 分 | 0.0 分 | [#46108232753](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46108232753/attempts/1) |
| 11-27 20:35 | 一鍵安裝腳本 | PR | chore/server-upgrade-0.11.0 | success | 0.2 分 | 0.0 分 | [#46108232732](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46108232732/attempts/1) |
| 11-27 20:35 | CI | PR | chore/server-upgrade-0.11.0 | cancelled | 0.7 分 | 0.1 分 | [#46108232712](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46108232712/attempts/1) |
| 11-27 20:31 | 發布 | 推送 | v0.12.0 | success | 8.2 分 | 0.1 分 | [#46107919470](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46107919470/attempts/1) |
| 11-27 20:29 | 伺服器分發包 | 推送 | main | success | 0.1 分 | 0.0 分 | [#46107755429](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46107755429/attempts/1) |
| 11-27 20:29 | 一鍵安裝腳本 | 推送 | main | success | 0.1 分 | 0.0 分 | [#46107755454](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46107755454/attempts/1) |
| 11-27 20:29 | CI | 推送 | main | failure | 8.2 分 | 0.0 分 | [#46107755451](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46107755451/attempts/1) |
| 11-27 20:09 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 0.1 分 | 0.0 分 | [#46106194815](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46106194815/attempts/1) |
| 11-27 20:09 | CI | PR | claude/project-thread-70yx5u | success | 2.5 分 | 0.1 分 | [#46106194863](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46106194863/attempts/1) |
| 11-27 20:09 | 一鍵安裝腳本 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.1 分 | [#46106194816](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46106194816/attempts/1) |
| 11-27 20:02 | CI | PR | claude/project-thread-70yx5u | success | 5.5 分 | 0.1 分 | [#46105672518](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46105672518/attempts/1) |
| 11-27 20:02 | 桌面端建置 | PR | claude/project-thread-70yx5u | success | 0.2 分 | 0.0 分 | [#46105672494](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46105672494/attempts/1) |
| 11-27 20:02 | 伺服器分發包 | PR | claude/project-thread-70yx5u | success | 0.1 分 | 0.0 分 | [#46105653130](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46105653130/attempts/1) |

