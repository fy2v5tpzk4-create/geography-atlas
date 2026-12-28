# Geography Atlas 1.0.0-rc.1

[English](README.md) · [发布清单](RELEASE-MANIFEST.md) · [MIT](LICENSE) · [第三方声明](THIRD_PARTY)

用中英文探索地球、操作自然与人文地理模型、比较区域治理方案。这个候选版本可在单个 HTML 文件中离线运行，无需账号、服务器、订阅或外部 API。

**试一次治理调查。** 按 **7** 选取区域，先查看地形与人口，再给设施选址。对比同一天气下无干预和有干预的两张地图，检查谁受益、风险移到哪里、方案花费多少，最后导出结论。

## 安装与启动

1. 运行 `git clone https://github.com/fy2v5tpzk4-create/geography-atlas.git` 和 `cd geography-atlas`，或解压源码后进入含 `build.py` 的目录。准备 Python 3.12。构建只使用标准库，已包含所需的地理数据。
2. 在终端运行 `python3 build.py`，Windows 可运行 `py -3.12 build.py`。若解释器名称是 `python`，使用 `python build.py`。
3. 在允许执行本地 JavaScript 的现代浏览器内打开 `dist/Geography-Atlas.html`。文件管理器预览可能无法运行脚本。分发教学副本时，请一并保留 LICENSE、THIRD_PARTY、licenses/ 和 docs/Earth.md。

用数字键 **1–6** 进入数字地球、地理实验室、沙盒、地理治理、野外调查与 GIS、学习中心。按 **7** 进入区域治理沙盘，选择流域洪涝、城市热岛或山区滑坡。也可在本地文件地址后加 `#flood`、`#heat` 或 `#slide`。顶栏切换中英文。

存档依赖浏览器本地存储。移动文件、清理浏览器或切换设备前，请导出项目 JSON。项目、问卷及报告不加密，勿填写真实个人身份信息。使用公开版时请保留旧档备份，移除的图层和案例无法恢复显示。

## 公开范围与限制

- 保留 25 个地球图层开关，含教学推导层。Natural Earth 和 NOAA NCEI ETOPO1 均为历史快照，边界、控制线、海拔与地名经过概化，不能用于导航。
- 本包不含世行指标、年份对比、世行项目案例或案例对比。未收录教师专用讲评、参考计算表、已作答文件、通关布局及示范报告。保留学生自测的本地判分逻辑，不适合用作保密考试题库。
- 12 个区域与三案沙盘为合成场景。部分实验共享简化的年度两区模型。输出仅用于解释参数和空间关系，未经现场校准，不用于预警、工程或应急决策。平台与考试机构无隶属或背书关系。
- WebKit 可能卡顿。实体 iPad Safari、Windows、macOS、Word 排版、打印 PDF 和独立教师复核仍待验证。未确认目标帧率。受管浏览器可能限制直接打开本地文件。

## 测试和维护

在 [GitHub Actions](https://github.com/fy2v5tpzk4-create/geography-atlas/actions/workflows/check.yml) 中按提交查询结果。[SHA256SUMS.txt](SHA256SUMS.txt) 记录除清单自身以外的全部跟踪文件。在干净的 Git 仓库中运行 `python tests/release_check.py` 可核对文件清单、许可证和应用源码。

下列命令以 `python` 表示 Python 3.12。完整默认测试还需 Node 24，可离线执行。可选浏览器测试与 CI 见[构建指南](docs/Build.md)。本快照不运行依赖私有答案的组合方案回放。

    python build.py
    python tests/public_check.py
    python check.py

[地球数据](docs/Earth.md) · [实验模型](docs/Lab.md) · [治理规则](docs/Engine.md) · [三案模型](docs/StudyEngine.md) · [调查与 GIS](docs/Field.md) · [安全](SECURITY.md) · [贡献指南](CONTRIBUTING.md)

原创软件与配套文档按标准 MIT 许可证提供。第三方资料各自保留原有条款，详见 [THIRD_PARTY](THIRD_PARTY)。
