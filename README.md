# CI 運行耗時紀錄

更新：2026-11-30 18:47 America/Los_Angeles（PST，UTC−08:00）。共 531 次運行。

每次 CI、桌面端建置、一鍵安裝腳本、每晚完整測試、發布結束後，由 `.github/workflows/ci-metrics.yml` 追加到 `data/`；本頁由 `tools/ci_metrics.py report` 產生，不要手改。耗時＝第一個工作建立到最後一個工作結束（含排隊）；機器時間＝各工作實際執行的時間總和。
規則與背景見 main 的 `docs/develop/ci.html`。

## 各流程：近 7 天（前 7 天）

| 流程 | 次數 | 通過 | 耗時中位數 | 耗時 P90 | 最長排隊中位數 | 機器時間（Linux／Windows／macOS） |
|---|---|---|---|---|---|---|
| CI | 50（12） | 33（11） | 5.3 分（5.3 分） | 10.4 分（10.4 分） | 0.1 分（0.1 分） | 435／96／0 分（114／6／0 分） |
| 桌面端建置 | 38（10） | 35（10） | 0.2 分（0.2 分） | 6.0 分（6.4 分） | 0.1 分（0.1 分） | 6／48／27 分（1／11／23 分） |
| 伺服器分發包 | 43（10） | 41（9） | 0.2 分（0.2 分） | 2.9 分（2.7 分） | 0.1 分（0.1 分） | 88／0／0 分（16／0／0 分） |
| 一鍵安裝腳本 | 44（15） | 40（15） | 0.2 分（0.3 分） | 33.4 分（34.8 分） | 0.1 分（0.1 分） | 276／352／303 分（230／302／294 分） |
| 每晚完整測試 | 13（9） | 8（9） | 72.8 分（75.7 分） | 80.4 分（82.4 分） | 0.1 分（0.1 分） | 748／661／530 分（592／546／698 分） |
| 發布 | 3（2） | 3（2） | 7.2 分（8.1 分） | 8.2 分（8.3 分） | 0.1 分（0.1 分） | 16／15／33 分（11／11／23 分） |

## 每天的機器時間（分鐘，洛杉磯日期，最近 14 天）

| 日期 | 運行次數 | Linux | Windows | macOS | 合計 |
|---|---|---|---|---|---|
| 2026-11-30 | 22 | 268 | 230 | 0 | 499 |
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

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 792 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 51.5（48.7） | 30 | `apps/server/tests/test_production_api.py` |
| 46.1（42.8） | 29 | `apps/server/tests/test_api.py` |
| 45.1（41.0） | 21 | `apps/server/tests/test_workflow_api.py` |
| 43.7（38.9） | 22 | `apps/server/tests/test_remote_worker_api.py` |
| 36.9（33.3） | 12 | `apps/server/tests/test_gitsync.py` |
| 28.6（28.3） | 13 | `apps/server/tests/test_replay.py` |
| 26.4（22.0） | 8 | `apps/server/tests/test_composite_replay.py` |
| 26.0（22.9） | 8 | `apps/server/tests/test_batches_api.py` |
| 25.4（23.0） | 20 | `apps/server/tests/test_recorder_api.py` |
| 25.4（22.3） | 10 | `apps/server/tests/test_videos.py` |

### CI · pytest-report-3.13/pytest-report.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 1520 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 164.8（158.8） | 13 | `apps/server/tests/test_portal.py` |
| 69.1（62.4） | 3 | `apps/server/tests/test_workflow_flow.py` |
| 61.4（54.8） | 30 | `apps/server/tests/test_production_api.py` |
| 60.9（60.5） | 4 | `apps/server/tests/test_replay_flow.py` |
| 53.5（48.2） | 29 | `apps/server/tests/test_api.py` |
| 53.3（51.8） | 12 | `packages/rpa_runner/tests/test_debug.py` |
| 52.6（51.5） | 3 | `apps/server/tests/test_remote_worker_flow.py` |
| 49.8（49.8） | 15 | `apps/server/tests/test_replay.py` |
| 49.6（47.0） | 21 | `apps/server/tests/test_workflow_api.py` |
| 48.6（46.0） | 5 | `apps/server/tests/test_production_flow.py` |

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

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 1271 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 122.1（92.5） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 116.8（111.6） | 16 | `apps/server/tests/test_portal.py` |
| 76.9（72.2） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 70.1（64.0） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 62.7（58.8） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 62.7（56.9） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 53.2（47.6） | 9 | `apps/server/tests/test_production_flow.py` |
| 49.5（44.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 45.2（44.9） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 41.0（37.9） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-1.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 1244 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 120.2（96.0） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 116.9（121.5） | 16 | `apps/server/tests/test_portal.py` |
| 76.1（82.7） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 68.2（75.6） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 60.1（63.5） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 59.6（66.3） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 50.8（55.0） | 9 | `apps/server/tests/test_production_flow.py` |
| 46.0（48.4） | 20 | `packages/rpa_runner/tests/test_call_browser.py` |
| 44.4（49.3） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 40.7（43.3） | 20 | `packages/rpa_runner/tests/test_run.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-2.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 887 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 119.1（94.8） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 114.5（117.4） | 16 | `apps/server/tests/test_portal.py` |
| 75.3（79.8） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 66.0（72.7） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 60.1（64.2） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 59.0（60.8） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 51.2（50.9） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 50.4（54.1） | 9 | `apps/server/tests/test_production_flow.py` |
| 40.5（42.0） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 36.1（36.0） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-ubuntu-latest-3.13/pass-3.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 890 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 121.5（94.1） | 21 | `packages/rpa_runner/tests/test_video_browser.py` |
| 111.6（117.6） | 16 | `apps/server/tests/test_portal.py` |
| 75.9（80.0） | 6 | `apps/server/tests/test_workflow_flow.py` |
| 70.9（72.8） | 16 | `packages/rpa_runner/tests/test_login.py` |
| 59.0（64.9） | 23 | `packages/rpa_runner/tests/test_debug.py` |
| 57.9（62.2） | 27 | `packages/rpa_runner/tests/test_flow_browser.py` |
| 49.8（52.5） | 9 | `apps/server/tests/test_production_flow.py` |
| 49.4（50.5） | 5 | `apps/server/tests/test_remote_worker_flow.py` |
| 41.9（42.5） | 20 | `packages/rpa_runner/tests/test_run.py` |
| 36.3（36.3） | 4 | `apps/server/tests/test_replay_flow.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-1.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 2169 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 185.8（134.0） | 16 | `apps\server\tests\test_portal.py` |
| 150.4（101.0） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 134.1（94.5） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 132.5（104.4） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 97.0（79.6） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 95.6（78.2） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 94.6（70.9） | 9 | `apps\server\tests\test_production_flow.py` |
| 89.4（72.1） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 88.8（62.6） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 63.9（75.0） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-2.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 1525 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 181.4（128.2） | 16 | `apps\server\tests\test_portal.py` |
| 150.3（99.7） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 145.3（95.1） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 130.2（100.2） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 97.2（76.4） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 95.5（76.7） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 92.8（66.6） | 9 | `apps\server\tests\test_production_flow.py` |
| 86.7（58.3） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 66.3（47.4） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 63.8（53.7） | 20 | `packages\rpa_runner\tests\test_run.py` |

### 每晚完整測試 · test-results-windows-latest-3.13/pass-3.xml

最近一次：2026-11-30 17:19 America/Los_Angeles（PST，UTC−08:00），合計 1468 秒。

| 秒 | 測試數 | 檔案 |
|---|---|---|
| 180.8（137.7） | 16 | `apps\server\tests\test_portal.py` |
| 148.7（100.2） | 21 | `packages\rpa_runner\tests\test_video_browser.py` |
| 130.9（107.6） | 16 | `packages\rpa_runner\tests\test_login.py` |
| 130.0（95.6） | 6 | `apps\server\tests\test_workflow_flow.py` |
| 97.7（75.5） | 23 | `packages\rpa_runner\tests\test_debug.py` |
| 97.1（74.9） | 27 | `packages\rpa_runner\tests\test_flow_browser.py` |
| 90.8（68.3） | 9 | `apps\server\tests\test_production_flow.py` |
| 79.1（61.1） | 5 | `apps\server\tests\test_remote_worker_flow.py` |
| 68.6（49.3） | 20 | `packages\rpa_runner\tests\test_call_browser.py` |
| 65.1（54.7） | 20 | `packages\rpa_runner\tests\test_run.py` |

## 最近 40 次運行

| 開始（洛杉磯） | 流程 | 觸發 | 分支 | 結果 | 耗時 | 最長排隊 | 運行 |
|---|---|---|---|---|---|---|---|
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

