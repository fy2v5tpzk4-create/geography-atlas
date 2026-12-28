# 区域模拟与治理模型 / Regional model & governance

**仅限教学。** 所有局部地形、天气、居民、产业、价格、容量与工程时间皆为合成量。不能用作工程设计、灾害预警或应急决策。系数为课堂比较而选，未做实地校准。尺度小于格网的河道、建筑和潮汐过程被平均或略去。

**Educational simulations only.** The model compares directions of change in a synthetic district. Coefficients are illustrative. No calibration to measured flows, engineering design values, disaster forecasts or emergency plans is implied.

## 1. 尺度及状态 / State

- 64 × 64 cells, 100 m square (1 ha). NW origin. Index i = 64 y + x where x increases eastward, y southward. The fictitious WGS84 exchange offset is documented in Interfaces.md. Each step is one day. Spatial operations use metres locally.
- The 12 preset surfaces use sinusoidal relief, a curving valley axis or radial distance, and seeded town clusters. Starting phase and settlement density use an unsigned 32-bit generator m′ = (1664525m + 1013904223) mod 2³². No fresh random noise enters the daily update.
- 每格高程 z 单位为 m，z < 0 表示外海。坡度 g 为相邻四格最大绝对高差除以 100 m。水深 W、土壤水 B 与可动泥沙等效层 S 单位为 mm，1 mm × 1 ha = 10 m³。总人口为代表人口 p 的和，允许小数。植被 v、通达性 A、脆弱度调整后的暴露 R 在 [0,1]。污染 C 为无量纲负荷指标。人均收入 I 为点/人/日。下文 sat 表示截断至 [0,1]，各经验常数带相应换算量纲，所有数值均按上述单位代入。
- Expected controls are rainfall P in [0,250] mm/d, temperature T in [−10,50] °C, wave height H in [0,8] m, annual natural increase G in [−10,20] percent. Frozen water is unresolved. Manual terrain or water edits change boundary conditions between steps.

## 2. 设施影响 / Intervention fields

设施参数见 `src/engine.js`，逐项检查见 `tests/engine.js`。选址分陆地、距海格心 400 m 内、陆地最大坡度 ≤ 15% 或陆地水深 ≥ 5 mm 四类。超坡度、离开海岸或淹入海格的设施停运，地形恢复并满足经费条件后可在下一步恢复。水深门槛仅约束施工选址。单格限一项。等级 L ∈ {1,2,3} 放大建造费、工期和每日维护费。拆除无退款，移动或原址改变规模均按新建收费、重算工期并排到维护队尾。施工期间无作用，完工日起按建设顺序扣维护费，资金不足的设施暂停。自由模式免收费和工期。

For radius r in cells, distance d in cells, capacity K in service points, and each effect coefficient f in the CSV, add the following local influence to the named field. All fields start at zero each step.

    field += max(0, 1 − d/(r√L)) × L × (K/100) × f

This is a spatial service kernel. Costs and upkeep use synthetic credits. Reach is isotropic even across rivers. Physical response depends on terrain, runoff, vegetation, settlement and initial conditions. Hard coastal structures impose an extra downdrift effect. Road, bus, rail, cycle, interchange and port cells form connected components by eight-neighbour adjacency. Each component of k facilities and pₙ residents on those cells multiplies its road field by 1+0.45(1−1/k)pₙ/(pₙ+500). Road nodes improve access in a catchment. They do not constitute a capacity-constrained traffic network. Energy and food availability are service indices, with no explicit dispatch or commodity market.

道路、公交站、轨道站、自行车道、换乘中心与港口按八邻接形成交通网络。连通片大小与覆盖人口共同提高通达增益。监测站每天把所在格的积水深度、外流深度、风险与污染指标写入设施的 reading 字段，存档仅保留最后一次读数。

## 3. 水文 / Water ledger

按顺序逐格处理。降水加到 W。入渗 F 从 W 转入 B，再从 B 扣蒸散 ET、从 W 扣外排 D。居民用水优先取地表水，其次取土壤水。居民需求按每人每日 120 L 折算。外供水替代取水，不计入本地水库存。土壤水为简化可取库存，未区分地下水位与根区。

    F   = min(W, 140−B, (3+18v+8 green)/(1+0.002p))
    ET  = min(B, max(0,0.14(T+4))(0.65+0.45v))
    D   = min(W, 80 drain)
    use = min(W+B, 0.012p(1−sat(supply))/(1+4 save))

Surface water then moves in four synchronous passes. Select the steepest downhill hydraulic-head drop Δ [m] among four neighbours using z+0.001W. Dry depressions store water. The edge has a minimum 0.25 m virtual outward drop. Sea cells absorb inflow. If Δ is positive, move q [mm] per pass and accumulate daily throughput Q.

    q = min(max(0,W−1800 hold),490Δ)
        × clamp(0.2+0.15√Δ+0.25 guard−0.1v,0.05,0.88)

坝体以额外蓄水阈值近似，减少下泄，水位高时仍能溢流。堤防减少本地暴露，也可能加快下泄。内陆洼地没有人为深度上限。该经验路由不解析波速、管道压力或漫堤结构失稳。

    balance [m³] = initial + rain − evaporation − consumed − drain − out − final

The ledger records W+B, including water released by cells converted to sea. Internal transfers cancel. It excludes edits between steps. Drought or high rainfall can yield physically unrealistic long-term states despite a small numerical residual.

## 4. 泥沙、生态与污染 / Sediment and ecology

For W ≥ 0.001 mm, the fraction q/W transports S/(1+6 hold) and 9% of the pollution index. The respective export is removed at the coast and open edge. S is volumetric sediment per unit area with equal bulk density in bed and suspension.

    v′ = sat(v + 0.002(B/100−v) − 0.00005 max(0,T−30) + 0.042 green(1−v))
    C′ = clamp((C+0.001p+2.5 dirty)(0.992−0.72 sat(clean)),0,300)
    river = min(5,0.001Q(0.05+g)(1−v′))
    wave  = 0.035 H²(1+0.8 sat(shore 600 m north))/(1+5 shore)
    E = min(1000z,(river+wave+0.004(1−v′))/(1+5 soil))
    deposition = S × sat(0.42/(1+0.04Q)+0.5 hold)
    z′ = z + 0.001(deposition−E)
    S′ = S + E − deposition

植被、污染先更新，再路由。所有格的河蚀坡降使用同一次侵蚀前的高程快照，避免遍历顺序改变下一个格的坡度。侵蚀量 E 与沉积量单位为 mm/d。波蚀仅作用于接海陆格。统一假定沿岸输沙向南，以北方 600 m 处阻滞强度估算缺沙，故同一设施可能保护本地而加剧南侧侵蚀。该方向不会追随弯曲岸线，海陆分类不会因侵蚀自动翻转。所检验的是格网泥沙体积加床体积的变化与边界输出是否相抵。污染有源汇及限幅，仅为指标。

## 5. 区域反馈 / Regional feedback

    u = p/(p+300)
    A = sat(0.38/(1+4g)+0.24u+0.75 road+0.1 care)
    R = W/(W+90)/(1+4 guard+3 safe)
    target = (10+25A+19 jobs+5 power+3 visit+4 care+2 farm
              +0.2 cool max(0,T−18))/(1+R+0.005C)
    I′ = clamp(0.96I+0.04 target,1,120)
    p′ = clamp(p(1+(G/100+0.06(I′/24−1)−0.1R+0.025 home)/365),0,4500)

收入随就业、区位、污染与积水等调整，进而影响区外净迁移。新增居民提高用水及污染负荷并减少入渗。区界开放，迁移人口不在本区总量守恒。该模块不跟踪家庭个体或企业资产负债表。教学可固定地形和天气，在同一日比较不同建设组合。

## 6. 压力和评分 / Objectives and scoring

使用 15 个主题和 7 组预算、期限、地形、初始扰动与目标组合产生 105 个任务。每个任务有确定性种子。先预热一日，随后从第 0 日开始。下列指标截至 [0,1] 后取人口加权平均，人口权重下限 0.001。标有 * 的主题等权，海岸主题仅计算岸格。v、W、C 和 B 指当天过程后的量，p 为当日人口更新前的量。

|主题 / Key|Local stress|
|---|---|
|flood|R|
|coast *|E/(E+0.5)|
|desert *|(1−v)/(1+3 soil+green)|
|water|0.012p/(0.001+0.012p+B+W)/(1+4 supply+2 save)|
|cover *|1−v|
|erosion *|E/(E+0.03)|
|food|(1−0.35v−0.002B)/(1+3 farm+supply)|
|housing|u/(1+4 home)|
|traffic|u(1−0.9A)|
|gap|(1−I′/55)/(1+care+0.5 jobs)|
|energy|(0.4+0.55u)/(1+4 power)|
|tour|(0.4+0.5u)/(1+3 visit+road)|
|pollute|C/(C+35)|
|heat|sat((T−26)/20+0.25u−0.2v)/(1+3 cool)|
|service|(1−0.6A)/(1+3 care)|

A challenge replays an unmanaged copy with the same seed to the same day, stopping the comparison clock at the deadline. Sandbox reference is the starting flood pressure unless reset by the UI. Relative pressure P* = 100 managed / max(10⁻¹², reference). Equal values, including two zeros, give 100. Ratios above 100 remain visible. Only the effect score is clipped. Reports include matched comparisons through the deadline.

- 治理效果为 100 sat((100−P*)/40)。经济分为预算余额比例 × 100。自由模式不扣费。
- 公平分为收入不高于区域人均值的居民平均压力的补数 × 100。
- 环境分为 50 + 0.5 × 植被百分率 − 0.55 × 平均污染 − 15 × 平均侵蚀，截在 0–100。
- 持续性为环境分的一半加 50 × sat(余额 / 90 日维护费)，零维护费用分母按 1 计。
- 默认权重依次为 4、2、1、1、2。需日数大于零且未逾期、有在运设施、压力和总分均达标。权重与阈值为课堂偏好。顾问按压力与人口排序，尝试与既有设施间隔布点，只返回建议。
