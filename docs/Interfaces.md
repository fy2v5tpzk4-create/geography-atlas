# Data & model contracts / 数据与接口
Classic scripts, UTF-8, single-file build. No import over HTTP. Earth.mount(host,left,lang) owns global map. Lab, Field, Learn expose mount(host,left,right,lang,s), destroy, resize, save and restore. Language zh or en. Local view owns a projected height field and picks by cell index. Engine.create(region, seed), Engine.start(index), Engine.step(state) one day, Engine.place/check/remove/move, Engine.stats/score. See module docs for semantics. Workers receive whole JSON-compatible simulation snapshots. Drop stale results after editing or loading. No global observation is fed into a fictitious catchment without explicit conversion.

## 坐标
全球经纬度与 GeoJSON 使用经度在前、纬度在后，度。局部为虚构等距格网，64×64，格边长 100 m，每格 1 ha。原点西北，x 向东、y 向南，i=y×64+x。虚拟配准西北角 110°E 30°N，仅交换用。格心经纬度为 (110+(x+0.5)100/(111195 cos30°),30−(y+0.5)100/111195)。地形以 m 表示，高程零为合成海平面。水深 mm 换体积 m³ 乘面积再除 1000。人口为代表人数，货币为合成点数。实验自有时标不得直接等同于模拟日。

## 数据录入
每个离线图层应有标识、双语名、来源 URL、年份或日期、单位、空间精度和覆盖、授权、无数据处理及变换。区分原始、推导、教学代理和程序生成。缺失不得以真零代替。边界不作主权断言，有争议或缺少控制线数据须说明。案例保留出处供复查，离线数据不提供实时观测。
## 科学准入
每个模型记录变量、取值域、单位、公式、时步、初边值、假设、误差和用途。相同种子与操作应给出相同结果；测量误差不得污染过程状态。检查守恒项、异常数、负库存、极端输入、不同位置和时间响应。不同量纲不可未经归一化直接求和。标记教学近似，风险值不可用于预报、实际应急或工程设计。所有真实案例与合成试验分开。

## Persistence
Project schema 2 is the UTF-8 JSON serialization of {version,mode,s,lang,parts,local,low,speed}. The shared local state s is the active regional grid. Inactive planning and sandbox grids are in parts, as are module-specific snapshots. Lab stores inputs and elapsed steps and reconstructs the numerical trajectory. The local view retains the comparison checkpoint and recent results, excluding the transient undo stack, camera drag, playback and pending placement. The migration routine accepts schema 1 with state or s and fills missing arrays from the seeded preset. Field/1 is a separate interchange format. These teaching files are unencrypted and designed for trusted local exchange.

IndexedDB GeographyAtlas version 1, object store saves. Four named manual slots. The previous Auto value is copied to Auto~ inside the same read-write transaction. A stale revision read by another tab forks a new key. Private browsing, storage quotas, interrupted writes or switching filesystem paths may limit recovery. Keep JSON backups.

## Camera and scope
Regional views project a mesh of 64² quads from the height field. Corner heights are local means. Vertical exaggeration is 3.5× and the scale bar is horizontal. Hit tests and measurements use grid centres. The mesh reuses its depth ordering and paths under sub-quarter-pixel relief changes. Colour fields use current values. The tree and building glyphs show density qualitatively. These are not individual inventories. The terrain display exaggeration does not enter the water solver.

## RC maintenance changes

Mode 6 uses optional parts[6] case notebooks. [Case API](StudyEngine.md) documents StudyEngine.check and run. Engine.refit(state,index,scale) validates terrain, scale and funds before replacing a single project at full cost. Engine.impact(state) returns a copy of the matched unmanaged pressure grid, two population groups with fixed denominators and the worst population-weighted increase. It returns null outside the challenge window. Rewinding behind a cached day reconstructs the earlier unmanaged run. Field transects record cumulative horizontal metres. Lab restoration recomputes numerical histories and frozen references with the current equations. Retain historical exports to preserve prior numerical output.
