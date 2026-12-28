# Geography Atlas 1.0.0-rc.1 · 公开源码发布清单

**来源**　从审核过的 Public-Source.zip 独立导入，保留候选版本号。原包 71 个文件，SHA-256 为 `8b724bf2139fd258c8a6ebc5979e761ab826180c8a8f27d6ab162444a6df3085`。包内清单的 70 条记录均已核对。原 ZIP、原仓库和原始地图输入均不入库。

**仓库核验**　应用源码树、MIT、第三方声明与地图来源哈希沿用已审查的字节。更新了双语说明、维护文档、测试和 CI 配置，增加依赖固定版本。当前文件列表见 [SHA256SUMS.txt](SHA256SUMS.txt)。[Actions](https://github.com/fy2v5tpzk4-create/geography-atlas/actions/workflows/check.yml) 按提交记录运行结果。

## 授权和来源

|路径|纳入依据与范围|
|---|---|
|LICENSE、src/ 中的原创程序、构建及测试代码、配套文档|标准 MIT。保留 Geography Atlas contributors 版权声明。源代码中的自测反馈、匿名空白表单与评分量表可见。|
|THIRD_PARTY、licenses/|第三方声明、Natural Earth 上游许可和供应方条款、NOAA NCEI 出处与限制。上游权利独立保留。|
|src/earth-data.js|从单独目录的 12 份 Natural Earth 输入及 1 份 NOAA ETOPO1 冰面格网重建，13 项哈希与记录一致。原始输入不随包提供。除移除统计序列外，保留的底图、72 块详细纹理、掩膜、高程、城市与地区字段都与原 RC 逐项相同。|
|docs/Earth.md、docs/Earth-inputs.sha256|地图文件名、比例尺、年份、处理方法、哈希。地球包含 25 个开关，含推导层。不可用于导航。|
|docs/ 的其余说明|模型、区域治理、野外调查、精度和接口。历史实验记录仅供理解数值方法，不能作为本包新的验收证明。|
|tests/、tools/、.github/|保留可独立运行的回归测试、审计和地图处理工具，保留 Issue、PR 模板与只读 CI。详见 docs/Build.md。|

完整路径和 SHA-256 见 `SHA256SUMS.txt`，清单不列自身。保留隐藏的 .github 目录、.gitattributes 和 .gitignore。不要把旧 Git 对象、旧离线 HTML、历史报告或其他私有文件复制进来。

## 隔离记录

- 原仓库按 RC 标签读取。检查了 RC 仓库 10 个提交、1 个标签和 197 个文件对象，含未被当前分支引用的文件对象。更早的 8 次历史提交中存在个人邮箱。RC 历史仍保留不在本次许可范围内的数据及可复现解题布局。原私有仓库与历史未改写。本包不含 .git、旧提交映射、历史补丁、Git bundle 或私有日志。
- 排除世行 17 项统计序列及 100 个项目记录、底层提供方资料、对应历史接口响应、混合地图文件及相关年份比较和案例入口。上游署名仍保留在 THIRD_PARTY。此项因再分发范围未完全确认而排除，未认定其禁止一切使用。
- 不含官方试卷、评分方案、考纲 PDF、未核准图片、截图、教师讲评、参考计算表、标答、已解布局、带答案的回归样例、已填写的问卷、用户项目、私钥、认证配置或浏览器资料。没有将旧资料隐藏在编译产物或另一个压缩包中。
- 原创学生练习保留本地判分及反馈。这些公开计算可由学习者查看，不提供保密考试环境。作答、笔记、评分和教师自编题均由使用者在本地创建。
- 已审查原始材料、文件名、嵌入图片和源码。凭据与隐私检测使用模式和文件名规则，存在漏检可能。未作独立法律鉴定或安全认证。

## 原 ZIP 的历史检查范围（仅指入库前）

|检查|记录|
|---|---|
|标准库离线构建|单文件输出 7,729,538 字节。SHA-256 为 `249fcb7f4d6a400c43b9435b99570dad7e7df56d48d09526958faa05d4c43573`。|
|Linux WebKit 26.5|直接打开本地文件，检查启动、高程、图层数、综合任务和三案地图。无外部请求。|
|Linux Chromium 156|当前浏览器策略拒绝直接打开本地文件。采用测试脚本的断网内存入口，检查上述路径通过，无外部请求。该结果不能确认 Chromium 本地文件启动。|
|受删减影响的检查|公开数据摘要、地球几何、练习结构、三案无建设与单点重放、区域引擎测试。未使用私有解答验证公开包的通关率。|
|保留但未全跑|完整浏览器回归、所有数值套件、旧档跨版迁移、托管 CI、实机和独立教学复核。|

本包不承诺 WebKit 流畅度、iPad 30 FPS、桌面 60 FPS、原生 Word 或打印 PDF 排版。真实分区和控制线可能不完整。合成区域模型不得用于现实工程、预测、预警或应急。

## English release note

The repository starts from a reviewed 71-file snapshot of 1.0.0-rc.1 with its own new Git history. The original digest appears above. Application files and licence notices are unchanged. The repository adds release checks, pinned tools, CI and documentation updates. The ZIP omits unconfirmed third-party series and project records, answer-bearing fixtures and reports, previous builds, external archives, private records and credentials. The source map was rebuilt from 13 checked public-domain inputs. See THIRD_PARTY for attribution, navigation restrictions and the original suppliers' terms. The MIT licence covers original software and accompanying documentation.

The table above describes the original local archive checks only. For current checks, see the Actions run for the exact commit. Linux WebKit booted from a file. Managed Chromium required the intercepted offline test origin. No external requests occurred in these checks. No physical-device qualification, independent classroom review or permission to publish the private edition is implied.
