# CI 運行耗時紀錄

更新：2026-11-30 16:48 America/Los_Angeles（PST，UTC−08:00）。共 523 次運行。

每次 CI、桌面端建置、一鍵安裝腳本、每晚完整測試、發布結束後，由 `.github/workflows/ci-metrics.yml` 追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和。
規則與背景見 main 的 `docs/develop/ci.html`。

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） |
|---|---|---|---|---|---|---|
| CI | 48（12） | 32（11） | 5.2 分（5.3 分） | 10.2 分（10.4 分） | 0.1 分（0.1 分） | 409／66／0 分（114／6／0 分） |
| 桌面端建置 | 37（10） | 34（10） | 0.2 分（0.2 分） | 5.8 分（6.4 分） | 0.1 分（0.1 分） | 6／41／27 分（1／11／23 分） |
| 伺服器分發包 | 42（10） | 40（9） | 0.2 分（0.2 分） | 2.8 分（2.7 分） | 0.1 分（0.1 分） | 83／0／0 分（16／0／0 分） |
| 一鍵安裝腳本 | 42（15） | 38（15） | 0.2 分（0.3 分） | 32.7 分（34.8 分） | 0.1 分（0.1 分） | 231／302／303 分（230／302／294 分） |
| 每晚完整測試 | 11（9） | 8（9） | 72.8 分（75.7 分） | 78.1 分（82.4 分） | 0.1 分（0.1 分） | 608／536／530 分（592／546／698 分） |
| 發布 | 3（2） | 3（2） | 7.2 分（8.1 分） | 8.2 分（8.3 分） | 0.1 分（0.1 分） | 16／15／33 分（11／11／23 分） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 |
|---|---|---|---|---|---|
| 2026-11-30 | 14 | 53 | 18 | 0 | 71 |
| 2026-11-28 | 31 | 180 | 142 | 131 | 453 |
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

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-11-30 16:28 America/Los_Angeles（PST，UTC−08:00），合計 4282 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 384.2（268.6） | 16 | `apps/server/tests/test_portal.py` |
| 292.7（199.8） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 263.0（177.2） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 246.0（190.6） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 188.5（136.3） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 184.6（132.8） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 184.2（120.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 181.1（125.9） | 9 | `apps/server/tests/test_production_flow.py` |
| 136.8（91.8） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 112.5（83.5） | 20 | `packages/rpa_runner/tests/test_run.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-11-30 16:28 America/Los_Angeles（PST，UTC−08:00），合計 1470 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 153.8（105.0） | 13 | `apps/server/tests/test_portal.py` |
| 78.5（42.9） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 63.0（43.1） | 4 | `apps/server/tests/test_replay_flow.py` |
| 58.7（34.0） | 30 | `apps/server/tests/test_production_api.py` |
| 51.6（21.1） | 15 | `apps/server/tests/test_replay.py` |
| 51.6（26.8） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 50.3（33.0） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 48.7（22.9） | 12 | `apps/server/tests/test_gitsync.py` |
| 48.3（28.9） | 29 | `apps/server/tests/test_api.py` |
| 47.6（27.9） | 21 | `apps/server/tests/test_workflow_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-11-30 16:21 America/Los_Angeles（PST，UTC−08:00），合計 1985 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 418.1（231.8） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 322.3（137.8） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 294.4（184.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 267.1（161.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 186.3（68.8） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 182.3（98.7） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 124.2（57.4） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 85.1（51.5） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 51.8（33.9） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 33.7（25.4） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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
| 11-30 16:42 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 0.3 分 | 0.1 分 | [#46547375582](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375582/attempts/1) |
| 11-30 16:42 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 0.4 分 | 0.1 分 | [#46547375726](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375726/attempts/1) |
| 11-30 16:42 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | failure | 2.8 分 | 0.1 分 | [#46547375990](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375990/attempts/1) |
| 11-30 16:28 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46545534767](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46545534767/attempts/1) |
| 11-30 16:28 | 一鍵安裝腳本 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46545534598](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46545534598/attempts/1) |
| 11-30 16:28 | CI | 推送 | main | failure | 19.4 分 | 0.1 分 | [#46545534783](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46545534783/attempts/1) |
| 11-30 16:21 | 桌面端建置 | PR | claude/project-thread-qw5dcs | success | 6.0 分 | 0.1 分 | [#46397669701 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669701/attempts/2) |
| 11-30 16:21 | 一鍵安裝腳本 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.0 分 | [#46397669720 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669720/attempts/2) |
| 11-30 16:21 | 伺服器分發包 | PR | claude/project-thread-qw5dcs | success | 3.1 分 | 0.1 分 | [#46397669864 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669864/attempts/2) |
| 11-30 16:21 | CI | PR | claude/project-thread-qw5dcs | success | 10.2 分 | 0.1 分 | [#46397669652 第 2 次](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669652/attempts/2) |
| 11-30 02:11 | 一鍵安裝腳本 | PR | claude/project-thread-qw5dcs | failure | 0.0 分 | 0.0 分 | [#46397669720](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669720/attempts/1) |
| 11-30 02:11 | 伺服器分發包 | PR | claude/project-thread-qw5dcs | failure | 0.0 分 | 0.0 分 | [#46397669864](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669864/attempts/1) |
| 11-30 02:11 | 桌面端建置 | PR | claude/project-thread-qw5dcs | failure | 0.0 分 | 0.0 分 | [#46397669701](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669701/attempts/1) |
| 11-30 02:11 | CI | PR | claude/project-thread-qw5dcs | failure | 0.1 分 | 0.0 分 | [#46397669652](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46397669652/attempts/1) |
| 11-28 20:37 | 桌面端建置 | PR | claude/project-thread-opq37t | success | 0.2 分 | 0.1 分 | [#46225634489](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46225634489/attempts/1) |
| 11-28 20:37 | 一鍵安裝腳本 | PR | claude/project-thread-opq37t | success | 0.3 分 | 0.1 分 | [#46225634441](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46225634441/attempts/1) |
| 11-28 20:37 | CI | PR | claude/project-thread-opq37t | success | 2.9 分 | 0.1 分 | [#46225634435](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46225634435/attempts/1) |
| 11-28 18:52 | 伺服器分發包 | PR | claude/project-thread-opq37t | success | 0.2 分 | 0.1 分 | [#46217765340](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46217765340/attempts/1) |
| 11-28 18:52 | 桌面端建置 | PR | claude/project-thread-opq37t | success | 0.3 分 | 0.1 分 | [#46217765387](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46217765387/attempts/1) |
| 11-28 18:52 | CI | PR | claude/project-thread-opq37t | success | 5.1 分 | 0.1 分 | [#46217765351](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46217765351/attempts/1) |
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

