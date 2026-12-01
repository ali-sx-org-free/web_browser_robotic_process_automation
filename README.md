# CI 運行耗時紀錄

更新：2026-11-30 23:44 America/Los_Angeles（PST，UTC−08:00）。共 544 次運行。

每次 CI、桌面端建置、一鍵安裝腳本、每晚完整測試、發布結束後，由 `.github/workflows/ci-metrics.yml` 追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和。
規則與背景見 main 的 `docs/develop/ci.html`。

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） |
|---|---|---|---|---|---|---|
| CI | 53（8） | 34（7） | 5.4 分（5.2 分） | 10.7 分（8.6 分） | 0.1 分（0.1 分） | 492／107／0 分（71／6／0 分） |
| 桌面端建置 | 41（7） | 38（7） | 0.2 分（0.2 分） | 6.0 分（6.4 分） | 0.1 分（0.1 分） | 6／51／27 分（1／11／23 分） |
| 伺服器分發包 | 45（8） | 43（7） | 0.2 分（0.2 分） | 2.9 分（2.7 分） | 0.1 分（0.1 分） | 99／0／0 分（16／0／0 分） |
| 一鍵安裝腳本 | 46（11） | 42（11） | 0.2 分（32.5 分） | 32.7 分（34.8 分） | 0.1 分（0.1 分） | 248／317／262 分（229／298／295 分） |
| 每晚完整測試 | 13（9） | 7（9） | 72.8 分（74.5 分） | 87.9 分（82.4 分） | 0.1 分（0.1 分） | 753／693／448 分（600／535／693 分） |
| 發布 | 4（1） | 4（1） | 7.7 分（8.3 分） | 9.1 分（8.3 分） | 0.1 分（0.1 分） | 23／22／44 分（6／6／11 分） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 |
|---|---|---|---|---|---|
| 2026-11-30 | 35 | 431 | 343 | 11 | 785 |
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

## 最慢的測試檔案（每份報告最近一次，括號是近 7 次的中位數）

### CI · pytest-report-3.12/pytest-report.xml

最近一次：2026-11-30 23:34 America/Los_Angeles（PST，UTC−08:00），合計 1069 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 74.0（72.6） | 30 | `apps/server/tests/test_production_api.py` |
| 65.9（63.8） | 29 | `apps/server/tests/test_api.py` |
| 65.3（62.7） | 21 | `apps/server/tests/test_workflow_api.py` |
| 61.4（60.1） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 49.7（49.7） | 12 | `apps/server/tests/test_gitsync.py` |
| 42.3（40.7） | 13 | `apps/server/tests/test_replay.py` |
| 35.9（34.4） | 8 | `apps/server/tests/test_composite_replay.py` |
| 35.8（34.8） | 8 | `apps/server/tests/test_batches_api.py` |
| 34.4（31.8） | 20 | `apps/server/tests/test_recorder_api.py` |
| 32.7（32.7） | 10 | `apps/server/tests/test_videos.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-11-30 23:34 America/Los_Angeles（PST，UTC−08:00），合計 2077 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 218.8（164.8） | 14 | `apps/server/tests/test_portal.py` |
| 122.4（69.1） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 76.2（58.7） | 30 | `apps/server/tests/test_production_api.py` |
| 75.2（51.6） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 73.1（51.6） | 15 | `apps/server/tests/test_replay.py` |
| 71.8（35.9） | 1 | `apps/server/tests/test_browser_python_flow.py` |
| 71.0（60.9） | 4 | `apps/server/tests/test_replay_flow.py` |
| 69.3（48.7） | 12 | `apps/server/tests/test_gitsync.py` |
| 69.1（53.3） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 64.5（48.4） | 21 | `apps/server/tests/test_workflow_api.py` |

### CI · pytest-report-windows/pytest-report.xml

最近一次：2026-11-30 22:06 America/Los_Angeles（PST，UTC−08:00），合計 2098 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 453.9（234.8） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 384.2（194.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 346.0（156.5） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 312.3（161.7） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 160.4（98.7） | 20 | `packages\rpa_runner\tests\test_run.py` |
| 133.3（68.8） | 17 | `packages\rpa_runner\tests\test_upload.py` |
| 115.9（51.5） | 10 | `packages\rpa_runner\tests\test_frames.py` |
| 90.0（58.3） | 8 | `packages\rpa_runner\tests\test_tabs.py` |
| 55.8（36.1） | 2 | `packages\rpa_runner\tests\test_download_browser.py` |
| 29.0（25.4） | 1 | `packages\rpa_runner\tests\test_profiles.py` |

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
| 11-30 23:34 | 一鍵安裝腳本 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46599412623](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412623/attempts/1) |
| 11-30 23:34 | 桌面端建置 | PR | claude/project-thread-qw5dcs | success | 0.2 分 | 0.1 分 | [#46599412599](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412599/attempts/1) |
| 11-30 23:34 | 伺服器分發包 | PR | claude/project-thread-qw5dcs | success | 3.1 分 | 0.1 分 | [#46599412597](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412597/attempts/1) |
| 11-30 23:34 | CI | PR | claude/project-thread-qw5dcs | success | 10.4 分 | 0.1 分 | [#46599412608](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46599412608/attempts/1) |
| 11-30 22:06 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | success | 2.9 分 | 0.1 分 | [#46587899883](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899883/attempts/1) |
| 11-30 22:06 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 3.0 分 | 0.1 分 | [#46587899742](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899742/attempts/1) |
| 11-30 22:06 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 3.4 分 | 0.0 分 | [#46587899654](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899654/attempts/1) |
| 11-30 22:06 | CI | PR | claude/project-thread-qcy6rf | failure | 10.7 分 | 0.1 分 | [#46587899656](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899656/attempts/1) |
| 11-30 22:06 | 每晚完整測試 | PR | claude/project-thread-qcy6rf | failure | 89.2 分 | 0.0 分 | [#46587899671](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46587899671/attempts/1) |
| 11-30 20:51 | 發布 | 推送 | v0.12.2 | success | 9.1 分 | 0.1 分 | [#46578746841](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46578746841/attempts/1) |
| 11-30 20:41 | 桌面端建置 | 推送 | main | success | 0.2 分 | 0.1 分 | [#46577584651](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46577584651/attempts/1) |
| 11-30 20:41 | 一鍵安裝腳本 | 推送 | main | success | 0.3 分 | 0.1 分 | [#46577584716](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46577584716/attempts/1) |
| 11-30 20:41 | CI | 推送 | main | failure | 20.3 分 | 0.1 分 | [#46577584631](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46577584631/attempts/1) |
| 11-30 17:19 | 一鍵安裝腳本 | 手動 | claude/project-thread-qcy6rf | success | 36.6 分 | 0.1 分 | [#46552472773](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552472773/attempts/1) |
| 11-30 17:19 | 每晚完整測試 | PR | claude/project-thread-qcy6rf | failure | 87.9 分 | 0.1 分 | [#46552409917](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552409917/attempts/1) |
| 11-30 17:19 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | success | 3.0 分 | 0.1 分 | [#46552409985](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552409985/attempts/1) |
| 11-30 17:19 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 3.1 分 | 0.1 分 | [#46552409975](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552409975/attempts/1) |
| 11-30 17:19 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 7.7 分 | 0.1 分 | [#46552409958](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552409958/attempts/1) |
| 11-30 17:19 | CI | PR | claude/project-thread-qcy6rf | cancelled | 30.6 分 | 0.1 分 | [#46552410041](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46552410041/attempts/1) |
| 11-30 16:42 | 桌面端建置 | PR | claude/project-thread-qcy6rf | success | 0.3 分 | 0.1 分 | [#46547375582](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375582/attempts/1) |
| 11-30 16:42 | 伺服器分發包 | PR | claude/project-thread-qcy6rf | success | 0.4 分 | 0.1 分 | [#46547375726](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375726/attempts/1) |
| 11-30 16:42 | 一鍵安裝腳本 | PR | claude/project-thread-qcy6rf | failure | 2.8 分 | 0.1 分 | [#46547375990](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375990/attempts/1) |
| 11-30 16:42 | CI | PR | claude/project-thread-qcy6rf | success | 7.9 分 | 0.1 分 | [#46547375583](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375583/attempts/1) |
| 11-30 16:42 | 每晚完整測試 | PR | claude/project-thread-qcy6rf | cancelled | 37.4 分 | 0.1 分 | [#46547375716](https://github.com/ali-sx-org-free/web_browser_robotic_process_automation/actions/runs/46547375716/attempts/1) |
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

