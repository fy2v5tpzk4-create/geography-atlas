# 地理实验室 · Practical models

51 个自然地理计算和 36 个人文地理调查角度。后者共享两区年度模型。所有输入为教学情境假设值，均非实测资料。下列公式可用 src/lab.js 复算。仅供短时、局部或理想化过程教学，长期极值测试用于检查数值稳定性。禁止用于风险预警、工程设计或现实人口预测。

## 控制与测量

1. 以超渗径流为例，降雨 28、入渗能力 10、潜在蒸发 0.3，单位均为 mm/h。1 h 径流 17.7 mm，入渗 10 mm，蒸发 0.3 mm。将运行长度增至 11 h 后固定对照，再调低降雨到 9 mm/h，径流应降至 0。第 12 至 14 项采用相同默认降雨。自定义时请确保三项使用一致的边界条件。
2. 选择实验即计算第 1 步。个别静态关系标记为 snapshot，步进只产生重复测量，不假设时间变化。其他模型用表内时间单位。改变输入将从初态重算到同一时刻，最多 365 步。固定对照仅比较同一实验的模拟值。导入旧存档时会按原始参数和步数使用当前公式重算实验及对照，历史计算结果可能改变。显示最后 30 行，CSV 含所有步、模型值、对照值、抽样均值、以 Welford 递推计算的样本标准差、误差设置与主要自变量。完整控制项保留在项目存档。
3. 误差种子和步数经按位异或混合。32 位线性同余序列更新为 (1664525 x + 1013904223) mod 2³²。每次观测是 y + |y| × ε × (2 x / 2³² − 1)。ε 等于误差百分数除以 100。仅模拟仪器读数受影响，误差不写入过程。每步 1–100 次抽样，单样本不估计标准差。测量值可能因误差略超出物理范围。
4. 自然实验敏感性图读取当前地区的海拔、人口、植被或积水图层。将该图层线性缩放至 [−1,1]，常数图层取 0，再乘扰动比例和首个参数的可调跨度。与首参数原值相加后在其范围内截断。各格独立代入同一关系，中央黄色线为东西向剖面。空间扰动供假设检验，并未证明某图层导致该响应。地形编辑在沙盒进行，实验室不改写原地形。
5. 人文实验的左 A 城市与右 B 乡村为独立的虚拟地理系统。可调节 A 的全部政策。B 使用默认条件，参与迁移与转移支付。每区 100 × 100 个公顷格，人口与土地面积均为代表性连续量。按到中心距离依次分配城区、工业、农田、森林和保护区，每类边界四舍五入至公顷。各类人口权重为 10、1、1、0.1、0，归一化到区内总人口，剖面单位为人/km²。地图用简化同心布局说明土地竞争，未做道路网络优化。年龄图按两区对比 0–14、15–64、65+ 三组，无性别推断。

## 两区反馈 · Annual accounts

- 初始人口分别为 60,000 与 34,000 人，儿童、劳动年龄、老年占 26%、63%、11%。初始道路容量 0.55 P，住房容量 0.93 P，森林 14 km²，矿产 760 kt，化石发电储量 5,000,000 MWh，环境压力 12，文化完整性 95，财政收入 2600 P 记账美元。下式的比例均由百分数换算，货币是合成计量单位。
- 上年税收按 A 的转移率转移到 B。各区按预算份额投资。住房每年折旧 3%，每 10,000 增加一人容量，最低 500。道路每年折旧 6%，每 5000 增加一单位容量，最低 1000。剩余预算为 public，服务 S = min(1, public / (1500 P))。城区面积 = min(25, 住房 / 3000) km²。森林生长率 4%，承载量 20 km²，采伐 L 不超过生长后存量与许可面积 × (1−保护区/30) 两者较小值。保护区按独立用地计入，亦降低区内采伐许可。
- 农田为 100 km² 减去其余用地。年需水量 = 人均需水 × P + 100000 × 农田面积。满足率 W = min(1, 供给/需求)。发电优先采用清洁能源，等效满载 2190 h/yr，化石补足上限为存量与 220000 MWh/yr 的较小值。游客数量取配额、潜在客流 × 文化完整性比例 × exp(−压力/100)、劳动年龄人口 × 20 中的最小值。
- T 为开放度，K 为培训水平，R = min(1, 道路/40000)。就业人数为工业、服务和每吨农作物 0.32 个岗位之和，最多为劳动年龄人口。产出按就业 × 生产率 × 电力满足率 × (0.6+0.4 W) / max(1, 拥堵) 加上旅游收入、出口和每 kt 矿产 50,000。它是简化收入指标，未合并重复增加值。税收为产出乘税率，次年使用。住房满足率 H = min(1, 住房/P)。环境压力 E 无量纲，文化完整性 I 限于 [0,100]。
- 粗出生率 b 按年递减至初始值的 70%，再乘 clip((300000−P)/150000,0,1)。死亡率 d = (基础千分率 + 6(1−W) + 4(1−S))/1000，老人取 4d。存活儿童每年转入劳动年龄 1/15，存活劳动年龄人口每年转入老年 1/50。净迁移正值流向 A，迁移上限比例乘 tanh(U_A−U_B) 与来源地自然增减后人口。三个年龄组按来源地占比转移。区际流量等额反向。人口极小或长期外推时，分数人、线性系数和固定死亡率会失去解释力。
- 一年内先投资，再计算资源、产出与效用，最后处理自然增减和迁移。表中的 P₀ 为年初人数，P′ 为年末人数。没有真实个人、公司微观决策、贸易清算或多人协作。区域产业转移衡量就业容量差，并不跟踪单个企业。生态及灾害指标全部为未校准的教学量。

## Scope and verification

The 51 physical relationships use idealised forcing and fixed units. The 36 human investigations vary different controls and responses of one annual stock and flow model. The areas and parameter values are hypothetical. The spatial profiles are synthetic sensitivity experiments or illustrative land allocation. The simulator cannot establish causation or forecast actual conditions.

See [LabAudit.md](LabAudit.md) for the equation audit, changes to wind and thermal forcing, reproducibility and limits. Run `node tests/science.cjs` for analytic comparisons and closed accounting tests. Run `node tests/lab.js` for per-model control response, seeded replay, numerical bounds, unit examples, closed water partitions, age and migration accounting, and power and reserve balances. Extreme runs exercise arithmetic only. Weather, periodic heating, glacier displacement and other steady approximations require short windows relative to changing boundary conditions. Ocean power assumes deep water. Hydrological storage overflow and constant infiltration neglect travel time. The interseismic, cyclone and slope calculations are never alerts. Curriculum topics used for selection include river processes, coasts, hazards, settlement, migration and development, across Cambridge 0460 and 9696. No exam board validation is implied.

## 逐项公式 · Catalogue

参数按界面顺序列出，单位与上下界见末表。角度按度输入，三角函数内部转弧度。角度型季节项的周期函数用弧度。时间 t 从 1 起，公式内数值系数包括单位换算和假定经验常数。mm WE 为毫米水当量。snapshot 表示重复试次。

| ID | 调查 / Investigation | 时间步 | 结果单位 | 参数 ID | 表达式 | 条件 |
|---|---|---|---|---|---|---|
| 1 | 大陆漂移 / Plate drift | Myr | km | plate, az | t v cos θ | 恒速法向位移。 / Normal displacement, fixed velocity. |
| 2 | 汇聚边界隆升 / Convergent uplift | kyr | m | plate, az, erode | (0.05 v cos θ − e)t | 5% 法向速度转为抬升。 / 5% of convergence becomes uplift. |
| 3 | 震间滑移亏损 / Interseismic slip deficit | yr | m | plate, lock | v t L / 100000 | 恒定锁固，无破裂预测。 / Fixed locking, no rupture forecast. |
| 4 | 火山灰平均厚度 / Mean ash blanket | event | m | ash, radius | 1000 V t / (π r²) | 每次等量，在圆盘内均匀沉降。 / Identical events, uniform disc deposit. |
| 5 | 岩石循环 · 变质 / Metamorphic conversion | kyr | m | rock, rate | H [1 − exp(−kt/100)] | 封闭层，转化前后密度相同。 / Closed bed, constant density. |
| 6 | 化学风化 / Chemical weathering | yr | mm | temp, wet | 0.1 t (D/365) 2^((T−20)/10) | 经验温度倍增，忽略矿物差异。 / Illustrative Q10, one mineral. |
| 7 | 坡面冲刷 / Sheet erosion | h | kg/ha | rain, slope, cover | 0.25 R t sin β (1−C/100) | 恒定面蚀率，泥沙供应充分。 / Steady sheet wash, unlimited sediment. |
| 8 | 盆地沉积 / Basin deposition | yr | mm | flux, area | F t / (1000 A) | 均匀填积，无压实。 / Uniform, no compaction. |
| 9 | 无限边坡安全系数 / Infinite slope stability | snapshot | 1 | slope, phi, pore | (1−r/100) tan φ / tan β | 无黏聚，稳定渗流，安全系数低于 1 表示模型失稳。 / No cohesion, steady seepage. Below one implies instability in this model. |
| 10 | 冲积面演化 / Alluvial surface change | yr | mm | flux, loss, area | (F−O)t / (1000 A) | 均匀收支，无孔隙修正。 / Uniform fluxes, no porosity correction. |
| 11 | 汇水区降雨 / Rainfall volume | h | m³ | rain, area | 1000 R A t | 恒定面雨量。 / Constant areal rainfall. |
| 12 | 超渗径流 / Excess runoff | h | mm | rain, cap, ev | max(0,R−f−E)t | 蒸发优先，无蓄水。 / Evaporation first, no storage. |
| 13 | 实际入渗 / Actual infiltration | h | mm | rain, cap, ev | min(f,max(0,R−E))t | 蒸发后入渗，无饱和上限。 / Infiltration after evaporation, no saturation limit. |
| 14 | 降水蒸发损失 / Evaporative loss | h | mm | rain, ev | min(E,R)t | 仅蒸发当步降雨。 / Only current rainfall evaporates. |
| 15 | 河流流量 / River discharge | snapshot | m³/s | width, depth, speed | w d v | 矩形断面，使用平均流速。 / Rectangular cross section, mean velocity. |
| 16 | 流域产流 / Catchment yield | h | m³ | rain, cap, area | 1000 A t max(0,R−f) | 不计蒸发、汇流时滞。 / No evaporation or routing lag. |
| 17 | 蓄洪区溢流 / Flood storage overflow | h | m³ | rain, cap, storage, area | 1000 A max(0,(R−f)t−S) | 初始为空，没有控制出流。 / Initially empty, no controlled release. |
| 18 | 潜水位升幅 / Water table rise | h | m | rain, cap, yield | 0.1 min(R,f)t / Y | 全部入渗直接补给潜水，无排泄。 / Instant recharge, no drainage. |
| 19 | 河床侵蚀潜势 · 剪应力 / Bed shear stress | snapshot | Pa | depth, grad | 9.81 d G | 宽浅均匀流，水力半径近似水深。 / Wide steady flow, hydraulic radius ≈ depth. |
| 20 | 悬沙搬运 / Suspended transport | snapshot | kg/s | sed, width, depth, speed | C w d v | 浓度均一，矩形河道。 / Uniform concentration, rectangular channel. |
| 21 | 静水沉降比例 / Settled fraction | min | % | settle, depth | 100 [1−exp(−0.06 v t / d)] | 水柱充分混合，无再悬浮。 / Mixed column, no resuspension. |
| 22 | 深水波功率 / Wave power | snapshot | kW/m | wave, period | 0.49 H² T | 深水近似，周期为能量周期。 / Deep water, energy period. |
| 23 | 半日潮 / Semidiurnal tide | h | m | tide, phase | 0.5 R cos(2πt/12.42 + φ) | 仅 M2 分潮。 / M2 constituent alone. |
| 24 | 沿岸净输沙 / Longshore drift | d | m³ | wave, inc | 10 H^2.5 sin(2θ)t | 简化输沙率，正负表示方向。 / Illustrative rate, sign indicates direction. |
| 25 | 海崖后退 / Cliff retreat | yr | m | wave, strength | 0.1 H² t / K | 固定岩性，经验速率。 / Single lithology, illustrative rate. |
| 26 | 海滩堆积 / Beach accretion | yr | m | flux, shore, depth | F t / (L d) | 剖面等宽平移。 / Constant active beach depth. |
| 27 | 相对海平面 / Relative sea level | yr | mm | rise, subs | (R + S)t | 上升与沉降均按正值相加。 / Subsidence increases relative sea level. |
| 28 | 岬角差异侵蚀 / Headland relief | yr | m | wave, strength | 0.1 H² (1−1/K)t | 相邻软岩阻力取 1。 / Adjacent softer rock has K = 1. |
| 29 | 正午净短波辐射与纬度 / Noon net shortwave | d | W/m² | lat, alb | 1361 (1−α/100) max(0,cos(φ−23.44 sin(2π(t−80)/365))) | 透明大气，反照率为地表反射比例。忽略地日距离变化。 / Transparent atmosphere, surface albedo and fixed orbital radius. |
| 30 | 垂直温度递减 / Lapse rate | snapshot | °C | z, temp | T₀−0.0065 z | 固定递减率，无逆温。 / Fixed lapse, no inversion. |
| 31 | 等温气柱气压 / Isothermal pressure | snapshot | hPa | z, temp | 1013 exp[−9.81 z/(287(T₀+273.15))] | 干燥等温大气。 / Dry isothermal atmosphere. |
| 32 | 气压梯度风加速度 / Pressure gradient acceleration | snapshot | m/s² | dp, span | 100 Δp/(1200 L) | 固定空气密度 1.2 kg/m³。 / Air density fixed at 1.2 kg/m³. |
| 33 | 地形雨 · 云底以上抬升 / Orographic cloud depth | snapshot | m | z, dew | max(0,z−125 ΔT) | 估算凝结层深度，不计算雨量。 / Cloud depth estimate, no rain amount. |
| 34 | 大气环流 · 科氏加速度 / Coriolis acceleration | snapshot | m/s² | lat, speed | 0.00014584 v sin φ | 给出水平偏转加速度。 / Horizontal deflecting acceleration. |
| 35 | 季风热力反差 / Monsoon thermal contrast | month | K | temp, SST | T + 12 sin(2π(t−4)/12) − SST | 北半球陆地季节温差振幅 12 K，海温恒定。 / Northern land amplitude 12 K, sea fixed. |
| 36 | 热带气旋环境指数 / Cyclone environment index | snapshot | 1 | SST, shear, lat | max(0,(SST−26.5°C)/1 K) exp(−V/(10 m/s)) ∣sin φ∣ | 无量纲示意指标，不表示发生概率。 / Illustrative index only, no probability. |
| 37 | 海陆热力差 / Land–sea contrast | h | K | Q, depth | Q sin(ω 3600 t) (1/500000−1/(4180000 d)) / ω | 正午同温。热通量为余弦波，ω = 2π/86400 s⁻¹，忽略热交换。 / Equal noon temperatures, cosine forcing at ω = 2π/86400 s⁻¹, no exchange. |
| 38 | 气候响应 / Climate step response | yr | K | co2, ecs | S log₂(C/280)(1−exp(−t/30)) | 突然改变浓度，单一 30 年响应时间。 / Instant concentration change, 30 yr response time. |
| 39 | 冰川运动 · 驱动应力 / Glacier driving stress | snapshot | kPa | ice, slope | 8.83 H sin β | 均匀冰层，未求解流速。 / Uniform slab, no velocity solution. |
| 40 | 冰川厚度变化 · 水当量 / Glacial mass balance | yr | mm WE | snow, melt | (a−b)t | 水当量净变化，无动力流出。 / Net water equivalent, no outflow. |
| 41 | 冰蚀谷下切 / Glacial incision | yr | mm | slide, ice | 0.001 v H t | 恒定滑速与冰厚，系数为示意值。 / Steady sliding, illustrative coefficient. |
| 42 | 冻融循环 / Freeze–thaw cycles | d | cycles | temp, amp | ∣T∣ < A/2 ? t : 0 | 每日温度越过冰点计一次，水分充足。 / One daily freeze crossing, ample moisture. |
| 43 | 水分限制植被 / Moisture-limited cover | snapshot | % | annual, pet | 100 min(1,P/E) | 仅水分限制。 / Only water limits cover. |
| 44 | 荒漠化 / Desertification | yr | % | cover, graze, annual, pet | C exp[−t G/100 max(0,1−P/E)] | 干旱时按放牧强度指数衰减。 / Exponential grazing loss in dry conditions. |
| 45 | 土壤退化 · 有机质保留 / Soil carbon remaining | yr | % | temp, cover | 100 exp[−0.02 t (1−C/100) 2^((T−20)/10)] | 单一碳库，无新增输入。 / One carbon pool, no inputs. |
| 46 | 生态恢复 / Ecological restoration | yr | % | cover, annual, pet | C + (100−C)(1−exp(−0.1 t min(1,P/E))) | 无扰动，最大覆盖率 100%。 / No disturbance, cover capped at 100%. |
| 47 | 张裂海盆 / Rifting and spreading | Myr | km | plate, az | t v cos θ / 2 | 对称扩张下单侧海盆宽度增量。 / Half width added by symmetric spreading. |
| 48 | 转换边界错断 / Transform offset | Myr | km | plate, az | t v sin θ | 相对速度的切向分量。 / Relative motion parallel to boundary. |
| 49 | 地形雨量 / Orographic rain | event | mm | z, dew, vapor, eff | t V η/100 [1−exp(−max(0,z−125 ΔT)/2500)] | 每次事件水汽柱重置，2.5 km 为示意衰减高度。 / Identical events. Illustrative 2.5 km vapour scale height. |
| 50 | 近地面风速 / Wind with drag | h | m/s | dp, span, drag | du/ds = Δp/(12 L) − u/(3600 τ) − 0.000004 u² | 由静止起步，s 用秒。恒定气压梯度、线性与二次阻尼，忽略旋转。 / From rest, s in seconds. Steady forcing, linear and quadratic drag, no rotation. |
| 51 | 冰川基底滑移距离 / Glacier displacement | yr | m | slide, ice, slope | v t (H sin β/(100 sin 5°)) | 滑动速率按 100 m、5° 归一，假定与驱动应力成正比。 / Speed referenced to 100 m at 5°. Linear response to driving stress. |
| 52 | 出生规模 / Births | yr | people | birth, aging | P₀ b_eff/1000 | A/B |
| 53 | 死亡与公共健康 / Mortality | yr | people | death, supply, tax | Σ Pᵢ dᵢ | A/B |
| 54 | 人口增长 / Population growth | yr | % | birth, death, mob | 100 (P′/P−1) | A/B |
| 55 | 年龄结构 / Ageing | yr | % | death, birth, aging | 100 P₆₅₊/P | A/B |
| 56 | 迁移净流量 / Net migration | yr | people | mob, wage, house | m P_source tanh(ΔU) | A/B |
| 57 | 人口密度 / Density | yr | people/km² | mob, birth, park | P/100 | A/B |
| 58 | 城市化 / Urbanisation | yr | % | house, mob, plant | 100 P_A/(P_A+P_B) | A/B |
| 59 | 人口转型 / Demographic transition | yr | ‰ | aging, birth, death | 1000 (B−D)/P₀ | A/B |
| 60 | 选址吸引力 / Settlement utility | yr | 1 | park, trans, wage | Y/20000 + S + H − E/100 | A/B |
| 61 | 城市功能分区 / Zoning | yr | km² | plant, park, house | 100−park−plant−urban−forest | A/B |
| 62 | 城市扩张 / Urban expansion | yr | km² | house, tax, transfer | min(25,housing/3000) | A/B |
| 63 | 住房短缺 / Housing deficit | yr | people | house, tax, birth | max(0,P−housing) | A/B |
| 64 | 交通拥堵 / Traffic congestion | yr | 1 | trans, tax, visitor | (0.4 P₀ + visits/100)/capacity | A/B |
| 65 | 公共服务覆盖 / Public services | yr | % | tax, trans, house | 100 min(1,public/(1500 P₀)) | A/B |
| 66 | 地租 / Land rent | yr | $/yr | house, wage, mob | 0.25 Y P/housing | A/B |
| 67 | 城乡收入比 / Urban–rural ratio | yr | 1 | transfer, skill, farm | Y_A/max(0.01,Y_B) | A/B |
| 68 | 农业生产 / Agriculture | yr | t | farm, supply, park | 100 A y W | A/B |
| 69 | 工业就业容量 / Industrial jobs | yr | jobs | plant, trade, skill | 1200 A (0.4+T)(0.5+K) × R | A/B |
| 70 | 服务业岗位 / Service jobs | yr | jobs | visitor, skill, tax | 0.2 P₀ K + visits/40 + public/40000 | A/B |
| 71 | 对外贸易 / Exports | yr | $ | trade, farm, plant | min(T (200 crop + 5000 industry),5000 workers) | A/B |
| 72 | 就业率 / Employment | yr | % | skill, plant, visitor | 100 employed/workforce₀ | A/B |
| 73 | 人均收入 / Income | yr | $ | wage, tax, skill | (1−tax) output/P₀ | A/B |
| 74 | 区域发展差距 / Regional gap | yr | $ | transfer, trans, tax | ∣Y_A−Y_B∣ | A/B |
| 75 | 产业转移 / Industrial relocation | yr | jobs | plant, trade, transfer | industry_A−industry_B | A/B |
| 76 | 水资源缺口 / Water shortfall | yr | m³ | supply, use, park | max(0,demand−supply) | A/B |
| 77 | 粮食平衡 / Food balance | yr | t | farm, supply, birth | crop−0.4 P₀ | A/B |
| 78 | 森林可持续性 / Forest stock | yr | km² | logging, park | clip(F + 0.04 F(1−F/20) − L,0,20) | A/B |
| 79 | 矿产枯竭 / Ore reserves | yr | kt | mine, trade | max(0,M−min(cap T,workers/250)) | A/B |
| 80 | 可再生能源供给 / Clean generation | yr | MWh | renew, demand | min(D,2190 MW) | A/B |
| 81 | 化石能源排放 / Fossil emissions | yr | t CO₂ | renew, demand | 0.75 fossil | A/B |
| 82 | 能源供需缺口 / Power shortage | yr | MWh | renew, demand, birth | D−green−fossil | A/B |
| 83 | 旅游收入 / Tourism receipts | yr | $ | visitor, quota, spend | visits × spend | A/B |
| 84 | 旅游容量 / Carrying capacity | yr | visits | trans, park, tax | 3 roads + 3000 park | A/B |
| 85 | 环境压力 / Environmental pressure | yr | 1 | visitor, renew, logging | 0.9 E + fossil/30000 + 5 visits/capacity + L | A/B |
| 86 | 文化保护 / Heritage integrity | yr | % | quota, visitor, tax | clip(I + 2 S − 8 max(0,V/C−1),0,100) | A/B |
| 87 | 可持续旅游 / Sustainable tourism | yr | 1 | quota, trans, park | visits/capacity | A/B |

## 控制值 · Parameter ranges

默认值的例外包括实验 42 温度 2、51 坡角 5。

| ID | 参数 / Parameter | 单位 | 默认值 | 下限 | 上限 |
| --- | --- | --- | --- | --- | --- |
| plate | 相对速度 / Relative speed | mm/yr | 35 | 0 | 120 |
| az | 偏离法线 / Obliquity | ° | 25 | 0 | 90 |
| lock | 锁固比例 / Locked fraction | % | 80 | 0 | 100 |
| erode | 剥蚀 / Denudation | mm/yr | 1 | 0 | 5 |
| ash | 喷出体积 / Ejecta volume | km³ | 0.6 | 0 | 4 |
| radius | 半径 / Radius | km | 4 | 1 | 10 |
| rock | 初始岩层 / Initial rock | m | 20 | 0 | 100 |
| rate | 转化率 / Conversion rate | %/kyr | 2 | 0 | 10 |
| temp | 气温 / Air temperature | °C | 18 | -20 | 45 |
| wet | 湿润日 / Wet days | d/yr | 140 | 0 | 365 |
| rain | 降水率 / Rainfall | mm/h | 28 | 0 | 120 |
| slope | 坡角 / Slope | ° | 18 | 1 | 55 |
| cover | 植被盖度 / Cover | % | 56 | 0 | 100 |
| phi | 摩擦角 / Friction angle | ° | 31 | 10 | 48 |
| pore | 孔压比 / Pore pressure ratio | % | 35 | 0 | 100 |
| flux | 固体通量 / Solid flux | m³/yr | 400 | 0 | 2000 |
| area | 面积 / Area | km² | 5 | 0.5 | 20 |
| loss | 流出量 / Export | m³/yr | 250 | 0 | 2000 |
| cap | 入渗上限 / Infiltration capacity | mm/h | 10 | 0 | 50 |
| ev | 潜在蒸发 / Potential evaporation | mm/h | 0.3 | 0 | 1 |
| width | 河宽 / Channel width | m | 12 | 1 | 60 |
| depth | 水深 / Depth | m | 2 | 0.1 | 6 |
| speed | 流速 / Velocity | m/s | 1.2 | 0 | 4 |
| storage | 滞蓄容量 / Retention | mm | 24 | 0 | 200 |
| yield | 给水度 / Specific yield | % | 25 | 5 | 60 |
| grad | 河道坡降 / Channel gradient | ‰ | 6 | 0 | 50 |
| sed | 悬沙浓度 / Sediment concentration | g/L | 0.5 | 0 | 4 |
| settle | 沉速 / Settling velocity | mm/s | 2 | 0 | 10 |
| wave | 有效波高 / Significant height | m | 2 | 0.1 | 8 |
| period | 周期 / Period | s | 8 | 2 | 18 |
| tide | 潮差 / Tidal range | m | 4 | 0 | 10 |
| phase | 初相位 / Initial phase | ° | 0 | -180 | 180 |
| inc | 入射角 / Incidence | ° | 25 | -80 | 80 |
| strength | 岩石抵抗系数 / Resistance | 1 | 4 | 1 | 10 |
| rise | 海面上升 / Sea rise | mm/yr | 4 | -3 | 15 |
| subs | 陆地下沉 / Subsidence | mm/yr | 2 | -5 | 15 |
| shore | 岸线长度 / Shoreline length | m | 800 | 100 | 2000 |
| lat | 纬度 / Latitude | ° | 32 | -90 | 90 |
| alb | 反照率 / Albedo | % | 28 | 0 | 95 |
| z | 海拔 / Elevation | m | 1100 | 0 | 6000 |
| dp | 气压差 / Pressure difference | hPa | 8 | 0 | 30 |
| span | 距离 / Distance | km | 650 | 100 | 2000 |
| dew | 露点差 / Dew point depression | °C | 6 | 0 | 25 |
| SST | 海温 / Sea surface | °C | 29 | 20 | 35 |
| shear | 垂直风切变 / Wind shear | m/s | 8 | 0 | 30 |
| Q | 日周期净热通量振幅 / Diurnal net flux amplitude | W/m² | 160 | 0 | 400 |
| co2 | 二氧化碳 / Carbon dioxide | ppm | 420 | 200 | 1000 |
| ecs | 倍增平衡增温 / Sensitivity | K | 3 | 1 | 6 |
| slide | 滑动速率 / Sliding rate | m/yr | 30 | 0 | 150 |
| ice | 冰厚 / Ice thickness | m | 100 | 10 | 400 |
| snow | 积累 / Accumulation | mm/yr | 900 | 0 | 2000 |
| melt | 消融 / Ablation | mm/yr | 1100 | 0 | 2500 |
| amp | 气温日较差 / Diurnal range | K | 10 | 0 | 24 |
| annual | 年雨量 / Annual rain | mm/yr | 540 | 0 | 2500 |
| pet | 潜在蒸散 / Potential ET | mm/yr | 950 | 100 | 3000 |
| graze | 放牧损失 / Grazing loss | %/yr | 4 | 0 | 20 |
| vapor | 初始水汽柱 / Vapour column | mm | 24 | 0 | 60 |
| eff | 降水效率 / Precipitation efficiency | % | 65 | 0 | 100 |
| drag | 阻尼时间 / Drag timescale | h | 4 | 0.25 | 12 |
| birth | 出生率 / Birth rate | ‰ | 20 | 0 | 50 |
| death | 基础死亡率 / Base mortality | ‰ | 8 | 0 | 50 |
| mob | 迁移上限 / Mobility cap | % | 5 | 0 | 15 |
| aging | 年粗出生率降幅 / Crude birth rate decline | ‰/yr | 0.3 | 0 | 2 |
| house | 住宅建设份额 / Housing allocation | % | 30 | 0 | 60 |
| tax | 所得税 / Tax | % | 20 | 0 | 50 |
| trans | 交通预算份额 / Transit allocation | % | 22 | 0 | 40 |
| park | 保护用地 / Protected area | km² | 10 | 0 | 30 |
| trade | 贸易开放度 / Trade openness | % | 60 | 0 | 100 |
| plant | 工业区面积 / Industry zone | km² | 8 | 0 | 20 |
| wage | 劳动生产率 / Productivity | $/(worker·yr) | 24000 | 5000 | 50000 |
| farm | 粮食单产 / Crop yield | t/(ha·yr) | 4 | 0 | 10 |
| use | 人均需水 / Water demand | m³/(person·yr) | 100 | 20 | 300 |
| supply | 可用水 / Water supply | 10³ m³/yr | 6500 | 0 | 20000 |
| renew | 清洁装机 / Clean capacity | MW | 25 | 0 | 80 |
| demand | 人均用能 / Energy demand | MWh/(person·yr) | 5 | 1 | 12 |
| logging | 采伐许可 / Logging permits | km²/yr | 0.6 | 0 | 4 |
| mine | 年采矿上限 / Extraction cap | kt/yr | 45 | 0 | 100 |
| visitor | 潜在游客 / Visitors | 10³/yr | 130 | 0 | 400 |
| spend | 游客消费 / Spend per visit | $ | 300 | 20 | 1000 |
| quota | 游客限额 / Visitor cap | 10³/yr | 200 | 0 | 400 |
| skill | 培训水平 / Skill index | % | 55 | 0 | 100 |
| transfer | 转移支付至 B / Transfer to B | % | 10 | 0 | 35 |
