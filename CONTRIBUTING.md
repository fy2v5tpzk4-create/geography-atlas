# Contributing
Describe the classroom question, expected units, data licence and test cases. Keep the offline build free of network requirements. Supply Chinese and English labels. Change the relevant model documentation with the code. Add a deterministic check for the change and an extreme-input or invalid-file example where relevant. Run python check.py and appropriate browser tests. Avoid identifiable student records and proprietary exam content.

贡献请附教学问题、双语标签、单位、假设、来源和复现步骤。不要提交个人数据、机密或未获授权的资源。

## Updating the inventory / 更新清单

Stage only reviewed paths in a clean checkout. Run `python tests/release_check.py --write`, review and stage `SHA256SUMS.txt`, then run `python tests/release_check.py`. The inventory uses working-tree bytes and tracked names. Source or licence changes require a separate review of the pinned digests in the release test. Keep compiled files and original input archives outside Git.

在干净的工作区中逐个暂存已审查的文件，按上面的命令更新并核对清单。更改源码或许可时须复核固定摘要。编译输出与地图输入压缩包不入库。
