# 野外调查与 GIS · Fieldwork and local GIS

[本轮 GIS 数值验收、精度与限制](GISAudit.md)

## 学生操作

1. 从顶部切换推荐区域。治理挑战锁定区域时先转到沙盒，再打开调查。每个区域、种子、挑战和调查任务组合各自保存一册。切换任务可在这些册间往返。当前调查中的不同日期共用一本，跨日取样要在报告中解释。
2. 展开“调查指南”查看方法及限制。按“采用建议方法”载入工具、变量和采样方式。可改写这些选择。建议先在报告页写假设和安全评估，在地图选址并暂停时间以控制变量。
3. 用“记录此处”读单点，或先选路径、范围和样本量再批量采样。点采样、样方和流速工具点一下就写入。样线须选至少两个顶点。手机或平板窄屏用顶部两端的面板按钮。学生自主决定样本量、地点和设计。
4. 在分析页切换 X、Y 和图形，查看数据和残差来源。分析页只预览最近 50 行。报告和 CSV 保留当前册全部观测。图中数值保留三位小数，报告经纬度保留六位，导出 CSV 留存原值。报告包含研究问题、假设、方法、数据、分析、结论和评价。严禁将角色扮演回答当成真实调查。请勿输入可识别个人的信息。
5. 教师先在沙盒设定地形，再在教师页设置降水和温度、任务、限制、标注及评分量表。暂停模拟后导出任务，学生从左栏文件导入 JSON。任务包含当前区域状态及已存标注，去掉观测和报告。导入前另存已有项目。问卷、计时和观察笔记随下一次采样保存。

## Methods and boundaries

All local fields derive from a synthetic engine state. Unit conversions and registration follow Interfaces.md. Every measurement uses the model day displayed on the map. The synthetic coordinate box is a convention for file exchange. No local observation represents a real settlement or a surveyed basin.

| Method | Implementation and limits |
|---|---|
| Spatial measurement | East-positive easting, south-positive raster rows. Euclidean metre distance and shoelace area in ha. Bearing clockwise from grid north using atan2. Use simple rings. Scale shows metres per CSS pixel and a 1 km bar. |
| Terrain | Sample the containing cell. Profiles sample segments at one-third cell or finer. Central first differences in elevation with one-sided differences at edges give g = gradient magnitude. Slope is atan(g) in degrees. Aspect is downslope bearing, undefined on flats. |
| Analysis | Buffers test centre distance to line segments. Zones use odd-even polygon crossing. Filter tests layer ≥ threshold. Population × risk fraction is a risk-weighted count, not observed loss. Heat uses a Gaussian weighted mean with kernel truncated at two bandwidths rounded up and capped at 12 cells along each axis. |
| Display | Contour boundaries follow cell edges where floor(value/interval) changes. Equal-width five-bin colours use the current range. Dot density uses positive values, seeded stochastic rounding and a 50-dot cap per cell. Dots do not indicate exact locations. |
| Drainage | D8 routes to the largest positive terrain drop per horizontal metre. Sinks and flats terminate flow. Catchments traverse upstream links and include the target. This diagnostic omits channel hydraulics and does not replace Engine.step. |
| Movement | Nominal walking speed is 5 km/h. Time in minutes per cell is 60 × cell_km / 5 × exp(min(5,3.5g)) × (1 + min(20,10h)), h being surface water in metres. Dijkstra uses endpoint means and diagonal factor √2. The direct comparator samples a straight line through the grid. Negative elevation represents sea and blocks walking. Ponding on land incurs a penalty. This cost surface must not guide actual travel. |
| Siting | A public service heuristic ranks land by 50% population relative to maximum, 25% inverse risk and 25% slope favourability 1/(1+slope_deg/10). Underwater scores zero. No costs, permissions, construction or capacity are inferred. |
| River | Wide shallow channel approximation v = h^(2/3) √g / n in m/s. Manning roughness n = 0.035 + 0.065 × vegetation fraction in s/m^(1/3). Float time = 10 m / v. A flat bed or dry cell yields zero velocity and no finite time. Water depth substitutes for hydraulic radius and terrain gradient for energy slope. A wet raster cell may represent ponding rather than channel flow. |
| Other teaching indices | Cover V and risk are presented as percentages. Potential soil loss index = 100(1−V)min(1,4g)min(1,daily rain/60 mm). Infiltration potential = 100(0.2+0.8V)/(1+4g). Trip demand assumes two trips per person per day. These proxies test sensitivity to assumptions and cannot independently validate causality. |
| Sampling | Uniform draws without replacement, systematic midpoints in row-major order, or one uniform draw per equal-count X stratum. Polygon, filter, buffer and catchment tools restrict eligible cells. A transect uses equal distances along its polyline. Quadrats use a centre cell plus floor(radius / cell size) neighbours on each side clipped at the boundary, reporting means. Aspect uses a circular mean. Opposing directions can cancel to an undefined value. Convert means to totals only for additive variables. |
| Error | Seeded 32-bit linear congruential generator with multiplier 1664525 and increment 1013904223. Add independent uniform error within ±E to observations of Y only, using seed plus preceding row count. Model day is fixed. Angles wrap to [0°,360°). Other measurements are not clipped. Same state, points, row count, seed and settings reproduce measurements. No model state is changed. |
| Statistics | Exclude nonfinite X or Y. Display sample SD with n−1 divisor, Pearson r and ordinary least squares y = mx + b with intercept. Undefined values display a dash. Group error bars by coordinates, day, sample footprint size and distance basis, showing ±1 sample SD. Angular data use scatter only. A mixture of distance definitions suppresses the fit. IDW uses inverse squared distance of the latest 256 rows and averages exact matches. Contrasts may be biased by shared model inputs and spatial autocorrelation. |

## Exchange and verification

- GeoJSON FeatureCollection in longitude, latitude order. Supports Point, LineString and one-ring Polygon in the synthetic extent. Saved feature properties accompany geometry. The map edits labels and vertex positions. GeoJSON sample points reimport as annotations. Use CSV for measurements.
- UTF-8 CSV requires lon and lat headers, with optional z, water, veg, pop, risk, slope, aspect, velocity, erosion, infil, trips, minutes, dist, day, note and answer. Rows with unknown fields retain only the recognised columns. distanceBasis is chainage for transect samples and radial otherwise. Legacy rows have no registered basis. The unit column stores the measured Y key for backward compatibility and errorUnit gives its physical unit. Escape formula-like text on export. Use trusted files only.
- Native Field/1 JSON bundles region state, feature attributes, notebook, task and reports. Project import replaces the collection. Input size cap 10 MB, up to 5,000 rows per notebook. Split large datasets across CSV exports. Word export uses an OOXML .docx file with native tables and embedded PNGs. HTML retains embedded map and chart images.
- Run `node tests/field.cjs` for geometry, unit checks, deterministic sampling, downhill drainage, regression, interpolation and exchange fixtures. Run `python tests/field_browser.py` with Playwright and CHROMIUM pointing to Chromium. This separate browser check exercises local scripts directly, without a server. The 32 tool modes include geometry creation and editing. A click test confirms reachability and chart generation. It cannot establish scientific validity or classroom suitability.

## 任务逐项索引

The suggested terrain and instruments can be changed. Use the report rubric to evaluate design, evidence, uncertainty, alternative explanations and limitations.

| ID | 调查 · Investigation | 推荐场景 | 工具 | X → Y | 检验重点 |
|---|---|---|---|---|---|
| 1 | 河谷流速 · Valley velocity | 曲流冲积谷 | 样线 | 坡度 → 估计流速 | 保持日序相同。用 10 m 漂移时间核对速度，说明水深和糙率的影响。 |
| 2 | 集水区调查 · Catchment survey | 峡谷河道 | 汇水区 | 高程 → 积水 | 选择谷底出口，记录汇水面积。对比两个出口并解释平坦地形的误差。 |
| 3 | 河岸缓冲带 · Riparian buffers | 曲流冲积谷 | 样线 | 积水 → 植被 | 横跨两处弯道，对比植被均值，说明样带朝向是否影响结论。 |
| 4 | 海岸淹没 · Coastal inundation | 三角洲 | 叠加 · 人口暴露 | 高程 → 风险 | 设高程为分层变量，对比低地和高地的人口暴露。地图风险是教学指数。 |
| 5 | 海滩剖面 · Beach profiles | 花岗岩海角 | 样线 | 距起点 → 高程 | 从岸边标出等长测线，对比两条剖面的高差及坡折。 |
| 6 | 岸线开发 · Shore development | 珊瑚岛链 | 区内统计 | 高程 → 人口 | 仅圈选陆地，比较三个海拔带并说明为何排除海域。 |
| 7 | 城市梯度 · Urban gradient | 中央都会 | 样线 | 距起点 → 人口 | 每条线从同一中心出发。标注方向，比较两组回归斜率。 |
| 8 | 城市绿地 · Urban green space | 中央都会 | 样方 | 人口 → 植被 | 设置半径 100 m 与 300 m 各取一轮。检查样方重叠。 |
| 9 | 居民问卷 · Resident survey | 三角洲 | 定位查询 | 风险 → 人口 | 使用中性措辞。分别记录两组回答，说明角色扮演和选择偏差。 |
| 10 | 坡地生态 · Slope ecology | 雨林山地 | 样方 | 坡度 → 植被 | 重复测量三次，设置误差 ±2 个百分点。用标准差评价精度。 |
| 11 | 湿地边界 · Wetland edge | 三角洲 | 样线 | 积水 → 植被 | 固定时刻，从湿地向外测量。标注转折位置并解释季节限制。 |
| 12 | 垂直地带 · Altitudinal belts | 冷凉高原 | 样线 | 高程 → 植被 | 选择相反坡向的两条样线，对比植被变化并评价坡向干扰。 |
| 13 | 土壤侵蚀 · Soil erosion | 梯田丘陵 | 空间筛选 ≥ | 坡度 → 侵蚀指数 | 筛选坡度 ≥ 2°。对比两场不同降雨，评价指标中的坡度假设。 |
| 14 | 土壤保水 · Water retention | 雨林山地 | 样方 | 植被 → 入渗潜力 | 选择相似坡度的地块。比较入渗指数并指出模型变量之间的内置关联。 |
| 15 | 交通需求 · Travel demand | 中央都会 | 样线 | 距起点 → 出行需求 | 从中心向外调查，计算单位距离需求变化。解释为何需求不等于实测车流。 |
| 16 | 山区通行 · Mountain access | 冷凉高原 | 路线比较 | 坡度 → 步行过格 | 选定起终点，对比最快与近直线路径。在沿途另采点解释差异。 |
| 17 | 人口暴露 · Population exposure | 曲流冲积谷 | 叠加 · 人口暴露 | 人口 → 风险 | 比较三个人口层的平均风险，评价加权均值与普通均值的区别。 |
| 18 | 聚落选址 · Settlement sites | 梯田丘陵 | 等值线 | 坡度 → 人口 | 设等高距 20 m。在两条等高线取相同数量样本，说明地形以外的影响。 |
| 19 | 用地冲突 · Land competition | 中央都会 | 样线 | 人口 → 侵蚀指数 | 从城市穿过郊区，识别两种高值相交的地段，评价人口代理值。 |
| 20 | 恢复优先区 · Restoration priorities | 干燥盆地 | 面标注 | 植被 → 风险 | 比较候选区面积及平均风险。给出一项生态收益与一项取舍。 |

## 工具索引

| ID | 名称 | Tool |
|---|---|---|
| 1 | 定位查询 | Locate |
| 2 | 折线测距 | Distance |
| 3 | 多边形面积 | Area |
| 4 | 方位角 | Bearing |
| 5 | 比例尺 | Scale |
| 6 | 高程 | Elevation |
| 7 | 地形剖面 | Profile |
| 8 | 坡度 | Slope |
| 9 | 坡向 | Aspect |
| 10 | 缓冲区 | Buffer |
| 11 | 叠加 · 人口暴露 | Overlay · exposed people |
| 12 | 空间筛选 ≥ | Spatial filter ≥ |
| 13 | 热力图 | Heatmap |
| 14 | 等值线 | Contours |
| 15 | 分级设色 | Choropleth |
| 16 | 点密度 | Dot density |
| 17 | 流向 | Flow direction |
| 18 | 汇水区 | Catchment |
| 19 | 步行等时面 | Walk time |
| 20 | 路线比较 | Route comparison |
| 21 | 设施选址 | Site suitability |
| 22 | 区内统计 | Zonal statistics |
| 23 | 点采样 | Point sample |
| 24 | 反距插值 | IDW |
| 25 | 制图 | Map layout |
| 26 | 样方 | Quadrat |
| 27 | 样线 | Transect |
| 28 | 点标注 | Point |
| 29 | 线标注 | Line |
| 30 | 面标注 | Polygon |
| 31 | 移动顶点 | Move vertex |
| 32 | 流速测量 | Flow meter |
