/* Original bilingual study materials. No official examination items. */
;(() => {
  'use strict'
  const topics = [
    ['地图与定位', 'Maps & location'],
    ['调查方法', 'Investigation'],
    ['流域', 'Drainage basins'],
    ['海岸', 'Coasts'],
    ['天气与气候', 'Weather & climate'],
    ['岩石与灾害', 'Rocks & hazards'],
    ['生态系统', 'Ecosystems'],
    ['人口', 'Population'],
    ['城市', 'Urban places'],
    ['发展与贸易', 'Development & trade'],
    ['资源与环境', 'Resources & environment'],
    ['风险治理', 'Risk management'],
  ]
  // Concept, diagnostic description, transfer example. Groups of five are also distractor pools.
  const terms =
    `等高线|Contour|连接等高地点|Joins places of equal elevation|山峰周围密集的闭合高程曲线|Nested height curves around a summit
坡向|Aspect|斜坡向下所朝方向|Compass direction a slope faces|坡面朝向东北|A hillside faces NE
方位角|Bearing|从正北顺时针量至目标的角度|Clockwise angle from north to a target|从井看塔为 090°|The tower lies 090° from the well
比例尺|Scale|图距与实际距离之比|Ratio of map to ground distance|图上 1 cm 对应实地 250 m|1 cm represents 250 m
分级设色图|Choropleth|按地区统计值分类着色|Regions shaded by data class|各县按人口密度分五种深浅|Five tones for county population densities
系统采样|Systematic sampling|按固定间隔取样|Sample at regular intervals|每隔 20 m 测水深|Measure depth every 20 m
分层采样|Stratified sampling|按子群划分再分别取样|Sample separately within defined subgroups|按住宅、商业、工业面积分配样本|Allocate samples by land-use shares
简单随机采样|Simple random sampling|等概率抽取同样大小的样本组合|Every sample of a given size is equally likely|将所有地块编号后不放回均匀抽签|Draw parcel IDs uniformly without replacement
便利采样|Convenience sampling|只选容易接触的对象|Select the easiest subjects to reach|只访问校门口愿意停下的路人|Interview willing passers-by at school
重复测量|Repeated measurement|在相同条件下多次测量|Measure again under the same conditions|同一断面连续读数三次估计精度|Read a section three times for precision
截留|Interception|植被暂存降水|Rain temporarily held by plants|树叶上的雨滴尚未落地|Rain beads remain on leaves
下渗|Infiltration|地表水进入土壤|Water enters the soil surface|雨水从草坪进入表土|Rain enters topsoil through turf
壤中流|Throughflow|水沿土层向坡下移动|Lateral drainage through soil|坡下土坑侧壁渗水|Water seeps from soil into a pit downslope
地表径流|Overland flow|水在地表流动|Water travels across the ground|暴雨漫过硬化停车场|Storm water sheets across a paved car park
蒸腾|Transpiration|植物向空气释放水汽|Plants release water vapour|气孔开放使叶片失水|Leaves lose moisture through stomata
沿岸漂移|Longshore drift|波浪引起泥沙沿岸净移动|Net transport of sediment alongshore by waves|斜向上冲与顺坡回流使砾石呈锯齿移动|Angled swash and downslope backwash move shingle in zigzags
磨蚀|Abrasion|碎屑刮磨岩面|Debris scours a rock surface|浪携卵石刮削崖脚|Wave-driven stones scrape a cliff
磨圆作用|Attrition|碎屑相互碰撞而变小变圆|Fragments collide and become smaller and rounder|海滩砾石互撞掉角|Beach pebbles chip each other
液压作用|Hydraulic action|水或被困空气的压力破岩|Pressure of water or trapped air breaks rock|浪击岩缝压缩空气|A wave compresses air in a fissure
沉积|Deposition|搬运物停留并堆积|Transported material settles|背风湾静水中淤泥堆积|Silt collects in a quiet sheltered bay
反照率|Albedo|短波辐射反射比例|Fraction of shortwave radiation reflected|融雪露出暗色地表使反射比例下降|Snowmelt exposes darker, less reflective ground
地形雨|Orographic rainfall|空气遇山抬升冷却形成降水|Air forced over relief cools and produces rain|湿气遇山使迎风坡多雨|Moist flow rises over wet windward slopes
对流雨|Convectional rainfall|地表加热使湿空气上升产生降水|Surface heating drives moist air upward to produce rain|炎热午后平原热泡引发雷雨|Thermals trigger afternoon storms over hot plains
城市热岛|Urban heat island|市区气温高于周边乡村|City warmer than its rural surroundings|晴夜市中心较郊野高 3°C|Downtown is 3°C warmer than nearby fields at night
温室效应|Greenhouse effect|气体吸收再发射地球长波辐射使地表增暖|Absorption and re-emission of terrestrial radiation warms the surface|甲烷增加使更多红外辐射被吸收并再辐射|More methane absorbs and re-emits more infrared energy
俯冲|Subduction|一板块向下进入另一板块之下|A plate descends beneath another|海洋板块沿海沟沉入地幔|An ocean plate sinks at a trench
海底扩张|Seafloor spreading|洋中脊形成新洋壳并向两侧移动|New ocean crust moves away from a ridge|洋脊两侧岩石年龄对称增大|Rock ages increase symmetrically away from a ridge
冻融风化|Freeze–thaw weathering|岩隙反复结冰融化导致破碎|Repeated freezing and thawing fractures rock|昼融夜冻结冰扩大崖壁裂隙|Daily ice growth widens cliff cracks
碳酸溶蚀|Carbonation|含碳酸的水溶解碳酸盐岩|Carbonic acid dissolves carbonate rock|微酸雨水溶解石灰岩|Weakly acidic rain dissolves limestone
土蠕|Soil creep|土体极缓慢地顺坡移动|Very slow downslope movement of soil|数十年间篱柱逐渐向下坡倾斜|Fence posts lean downslope over decades
淋溶|Leaching|下移的水带走可溶物|Percolating water removes soluble matter|雨季养分随水移出根层|Rain carries nutrients below roots
生物量|Biomass|一定区域或体积的生物物质总量|Mass of organisms within a defined area or volume|每公顷活木干重 80 t|80 tonnes of dry living wood per hectare
荒漠化|Desertification|干旱地区的土地退化|Land degradation in drylands|半干旱草场过牧后持续裸露|Overgrazed semi-arid pasture stays bare
食物网|Food web|相互联系的取食关系|Network of feeding relationships|南极磷虾同时被鲸和企鹅捕食|Antarctic krill feed both whales and penguins
生态演替|Succession|群落组成随时间更替|Community composition changes over time|废弃耕地草本逐渐被灌木取代|Shrubs replace grasses on abandoned fields
自然增长|Natural increase|出生人数减死亡人数|Births minus deaths|出生 90 人死亡 70 人，相差 20 人|90 births and 70 deaths give a balance of 20
净迁移|Net migration|迁入人数减迁出人数|Arrivals minus departures|迁入 80 人迁出 100 人，余额为负|80 arrive and 100 leave, a negative balance
抚养比|Dependency ratio|非劳动年龄人口与劳动年龄人口之比|Ratio of dependent age groups to working ages|每百名劳动年龄者对应 52 名老幼|52 children and older people per 100 of working age
人口密度|Population density|单位面积内的人口数|People per unit area|每平方千米 120 人|120 residents per square kilometre
人口转型|Demographic transition|从高出生高死亡向低出生低死亡的长期转变|Long-term shift from high birth and death rates to low ones|死亡率先下降，若干年后生育水平也下降|Mortality falls first, fertility later follows
城市化|Urbanisation|城市人口占总人口比例上升|Urban share of total population rises|城镇居民占比从 41% 升至 58%|Urban residents rise from 41% to 58% of the total
郊区化|Suburbanisation|居民或活动从市中心向郊区迁移|Movement from the urban core to suburbs|家庭从中心公寓迁往近郊住宅区|Families leave central flats for suburban homes
逆城市化|Counter-urbanisation|人口从大城市转向小城镇和乡村|Movement from large cities to small towns and rural areas|远程工作者移居偏远村庄|Remote workers relocate to distant villages
绅士化|Gentrification|较富裕群体进入较贫困街区并推动改造|Affluent incomers transform a lower-income area|高收入住户翻修老房使原租户面临搬迁|Affluent renovators put tenants at risk of displacement
城市蔓延|Urban sprawl|低密度建设向外围扩展|Low-density development spreads outwards|零散独栋住宅占用外围农地|Scattered detached houses consume fringe farmland
第一产业|Primary sector|直接获取自然资源的活动|Direct extraction or harvesting of resources|捕捞野生鱼类|Catching wild fish
第二产业|Secondary sector|加工原料或制造产品|Processing materials or making goods|棉纱织成布|Weaving cotton yarn into cloth
第三产业|Tertiary sector|提供服务的活动|Provision of services|经营酒店接待游客|Running a hotel
汇款|Remittances|移民寄回来源地的钱款|Funds migrants send home|海外工人给家人转账|An overseas worker sends money to family
旅游漏损|Tourism leakage|旅游收入流出目的地经济|Tourist spending leaves the destination economy|度假村向国外母公司上缴利润|Resort profits flow to a foreign parent firm
富营养化|Eutrophication|营养盐过多导致水生植物或藻类过度生长|Nutrient enrichment stimulates excess aquatic growth|肥料流入湖泊导致藻华|Fertiliser runoff triggers an algal bloom
含水层|Aquifer|能储存并传输地下水的岩土层|Permeable layer that stores and transmits groundwater|井从饱和砂砾层抽水|A well draws from saturated gravel
海水淡化|Desalination|从咸水中去除盐分|Removal of salt from saline water|反渗透制取淡水|Reverse osmosis produces fresh water from brine
可再生能源|Renewable energy|在人类时间尺度可补充的能源|Energy from sources replenished on human timescales|风力涡轮机发电|Turbines generate power from wind
碳汇|Carbon sink|一定时段净吸收碳的系统|System taking up more carbon than it releases over a period|恢复的泥炭地年净固碳|Restored peatland stores carbon on balance each year
有计划退让|Managed realignment|主动改变防线以允许部分岸地受淹|Moving a defence line to allow controlled coastal inundation|后移海堤形成盐沼|A sea wall moves inland to create salt marsh
分区管制|Zoning|按地点限制土地用途|Spatial rules governing land uses|禁在洪泛区新建住宅|New housing banned on the floodplain
预警|Early warning|危险到来前发出可采取行动的信息|Actionable notice ahead of danger|向居民提前通报即将来临的风暴|Residents get advance notice of an approaching storm
建筑加固|Structural retrofitting|增强现有建筑承灾能力|Strengthening existing buildings against hazards|老校舍增设抗震支撑|An older school gains seismic bracing
风险转移|Risk transfer|通过合约将部分损失交由他方承担|Assigning some potential losses to others by agreement|农民投保旱灾险|Farmers buy drought insurance`
      .split('\n')
      .map((line) => {
        const a = line.split('|')
        return [a.slice(0, 2), a.slice(2, 4), a.slice(4, 6)]
      })
  // [topic, title, four measured variables, target, unit, model, expression,
  //  decision, typical measurements]. A/B/C datasets remain fixed across attempts.
  const models = [
    [
      0,
      '避难路线|Evacuation route',
      '图距 cm|Map cm',
      '比例尺分母|Scale denominator',
      '实距|Ground distance',
      'km',
      (a, b) => (a * b) / 1e5,
      'a × b ÷ 100000',
      '沿海公路或较高但长 2 km 的内陆绕行线？|Choose a coastal route or a higher inland detour 2 km longer.',
      4,
      25000,
    ],
    [
      0,
      '坡道设计|Ramp design',
      '升高 m|Rise m',
      '水平距离 m|Horizontal run m',
      '坡度|Gradient',
      '%',
      (a, b) => (a / b) * 100,
      '100 × a ÷ b',
      '将步道长度加倍能否改善通行？考虑侵蚀与无障碍需求。|Would doubling the horizontal run improve access? Consider erosion and mobility.',
      8,
      120,
    ],
    [
      0,
      '湿地边界|Wetland boundary',
      '图上面积 cm²|Map area cm²',
      '比例尺分母|Scale denominator',
      '实地面积|Ground area',
      'ha',
      (a, b) => (a * b * b) / 1e8,
      'a × b² ÷ 10⁸',
      '在湿地划出 20% 作为游憩区，还是全域保护？|Open 20% of this wetland to recreation or protect it all?',
      16,
      10000,
    ],
    [
      0,
      '跨谷通道|Valley crossing',
      '向东 km|East km',
      '向北 km|North km',
      '直线距离|Straight distance',
      'km',
      (a, b) => Math.hypot(a, b),
      '√(a² + b²)',
      '修直线高架桥还是沿等高线绕行？考虑土地征用。|Build a straight viaduct or follow contours? Consider land acquisition.',
      3,
      4,
    ],
    [
      1,
      '交通计数|Traffic counts',
      '车辆数|Vehicles',
      '观察 min|Minutes observed',
      '按恒定速率推算的小时车流|Hourly flow if constant',
      'veh/h',
      (a, b) => (60 * a) / b,
      '60 × a ÷ b',
      '一次早高峰计数能否支持道路拓宽？设计周末复测。|Does a morning peak count justify widening? Design a weekend check.',
      70,
      15,
    ],
    [
      1,
      '沿河样线|River transect',
      '样线长度 m|Length m',
      '含首尾的等距点数|Equally spaced points incl. ends',
      '间隔|Spacing',
      'm',
      (a, b) => a / (b - 1),
      'a ÷ (b − 1)',
      '与随机取样相比，等距点是否会遗漏排污口？|Would regular spacing miss outfalls compared with random sites?',
      500,
      11,
    ],
    [
      1,
      '样方误差|Quadrat error',
      '估测覆盖率 %|Estimate %',
      '核验覆盖率 %|Reference %',
      '绝对误差（百分点）|Absolute error in percentage points',
      'pp',
      (a, b) => Math.abs(a - b),
      '|a − b|',
      '培训观察者还是添加更多样方？区分偏差与随机误差。|Train observers or add quadrats? Separate bias from random error.',
      41,
      45,
    ],
    [
      2,
      '洪峰流量|Peak discharge',
      '断面 m²|Cross-section m²',
      '平均流速 m/s|Mean velocity m/s',
      '流量|Discharge',
      'm³/s',
      (a, b) => a * b,
      'a × b',
      '下游河道容量为 25 m³/s。比较滞洪与拓宽河道。|A downstream reach carries 25 m³/s. Compare detention with widening.',
      16,
      2,
    ],
    [
      2,
      '雨水收集|Rain harvesting',
      '雨深 mm|Rain depth mm',
      '屋顶面积 m²|Roof area m²',
      '无损集水量|Lossless catch',
      'm³',
      (a, b) => (a * b) / 1000,
      'a × b ÷ 1000',
      '一个 5 m³ 空罐是否合适？考虑首段弃流与降雨季节性。|Is an empty 5 m³ tank suitable? Allow for first flush and seasonal rain.',
      20,
      200,
    ],
    [
      2,
      '流域储水|Basin storage',
      '年降水 mm|Annual rain mm',
      '年径流与蒸散之和 mm|Annual runoff + ET mm',
      '年储量变化（无外部调水及地下水交换）|Annual storage change without transfers or groundwater exchange',
      'mm',
      (a, b) => a - b,
      'a − b',
      '能否持续增加灌溉取水？说明一年观测的局限。|Can irrigation withdrawals rise sustainably? Address the one-year record.',
      800,
      760,
    ],
    [
      3,
      '悬崖后退|Cliff retreat',
      '累计后退 m|Retreat m',
      '观测年数|Years',
      '年均后退率|Mean annual retreat',
      'm/yr',
      (a, b) => a / b,
      'a ÷ b',
      '一处民居距崖缘 18 m。评价 20 年线性外推与搬迁方案。|A home is 18 m from the edge. Evaluate a 20-year projection and relocation.',
      12,
      10,
    ],
    [
      3,
      '海滩补沙|Beach recharge',
      '海滩长 m|Beach length m',
      '平均新增断面 m²|Mean added section m²',
      '补沙体积|Sand volume',
      'm³',
      (a, b) => a * b,
      'a × b',
      '比较补沙与丁坝。讨论沿岸漂移对邻近渔村的影响。|Compare nourishment and groynes. Trace drift effects on a fishing village.',
      600,
      28,
    ],
    [
      3,
      '泥沙账本|Sediment budget',
      '年输入 m³|Annual input m³',
      '年输出 m³|Annual output m³',
      '年净变化|Net annual change',
      'm³/yr',
      (a, b) => a - b,
      'a − b',
      '上游筑坝将使输入减半。评估海滩旅游与三角洲耕地风险。|An upstream dam halves inputs. Assess risks to beach tourism and delta farms.',
      1500,
      1200,
    ],
    [
      4,
      '山地气温|Mountain climate',
      '山脚 °C|Base °C',
      '高差 m|Rise m',
      '按每千米降 6.5°C 估算峰顶气温|Summit estimate with 6.5°C/km cooling',
      '°C',
      (a, b) => a - 0.0065 * b,
      'a − 0.0065 × b',
      '能否据此预测茶园霜冻？考虑逆温与坡向。|Can this predict tea frost? Consider inversions and aspect.',
      18,
      2400,
    ],
    [
      4,
      '屋面降温|Cool roofs',
      '入射 W/m²|Incoming W/m²',
      '反照率 %|Albedo %',
      '不透光表面吸收的短波|Shortwave absorbed by opaque surface',
      'W/m²',
      (a, b) => a * (1 - b / 100),
      'a × (1 − b ÷ 100)',
      '比较增白屋顶与种树对昼夜热环境和用水的影响。|Compare white roofs with trees for day/night heat and water use.',
      720,
      40,
    ],
    [
      5,
      '断层位移|Fault displacement',
      '平均速率 mm/yr|Mean rate mm/yr',
      '年数|Years',
      '恒速下位移|Displacement at steady rate',
      'm',
      (a, b) => (a * b) / 1000,
      'a × b ÷ 1000',
      '平均位移为何不能预测下一次地震时间？比较加固与迁建。|Why does average slip fail to date the next earthquake? Compare strengthening with relocation.',
      24,
      100,
    ],
    [
      5,
      '坡地暴露|Slope exposure',
      '坡地人口|Slope residents',
      '暴露比例 %|Share exposed %',
      '暴露人数|People exposed',
      '',
      (a, b) => (a * b) / 100,
      'a × b ÷ 100',
      '优先排水还是限制开发？说明暴露人口与实际受灾人数的区别。|Prioritise drainage or restrict building? Distinguish exposure from actual harm.',
      5000,
      25,
    ],
    [
      6,
      '林地变化|Forest change',
      '原面积 ha|Initial ha',
      '现面积 ha|Current ha',
      '相对变化（有符号）|Signed relative change',
      '%',
      (a, b) => (100 * (b - a)) / a,
      '100 × (b − a) ÷ a',
      '以速生林补足面积能否恢复生物多样性？比较天然更新。|Can fast-growing plantations restore biodiversity? Compare natural regeneration.',
      400,
      300,
    ],
    [
      6,
      '草场压力|Grazing pressure',
      '牲畜单位|Livestock units',
      '草地 ha|Pasture ha',
      '载畜密度|Stocking density',
      'LU/ha',
      (a, b) => a / b,
      'a ÷ b',
      '牧草旱季减半时，轮牧还是减畜？识别对小农的影响。|If forage halves in drought, rotate grazing or reduce herds? Consider smallholders.',
      240,
      160,
    ],
    [
      7,
      '城区密度|Urban density',
      '人口|Residents',
      '土地 km²|Land km²',
      '人口密度|Population density',
      '/km²',
      (a, b) => a / b,
      'a ÷ b',
      '是否应按平均密度配置诊所？比较网格与行政区统计。|Allocate clinics by mean density? Compare grid and administrative data.',
      40000,
      25,
    ],
    [
      7,
      '养老服务|Care provision',
      '老幼人数|Dependent ages',
      '劳动年龄人口|Working ages',
      '每百名劳动年龄者对应老幼数|Dependants per 100 working-age people',
      '/100',
      (a, b) => (100 * a) / b,
      '100 × a ÷ b',
      '仅凭总抚养比能否决定新建养老院？还需哪些证据？|Can total dependency justify a care home? What further evidence matters?',
      3500,
      6000,
    ],
    [
      7,
      '劳动力流动|Worker flows',
      '年迁入|In per year',
      '年迁出|Out per year',
      '年净迁移|Annual net migration',
      '/yr',
      (a, b) => a - b,
      'a − b',
      '比较迁入地住房压力与迁出地汇款收益。净值掩盖了什么？|Contrast housing pressure and remittance benefits. What does the net conceal?',
      830,
      720,
    ],
    [
      8,
      '公交可达性|Bus accessibility',
      '路程 km|Route km',
      '平均车速 km/h|Mean km/h',
      '不含候车的时间|Journey excluding waiting',
      'min',
      (a, b) => (60 * a) / b,
      '60 × a ÷ b',
      '增加班次还是设置专用道？比较中心区和城市边缘的受益。|Raise frequency or reserve bus lanes? Compare centre and fringe benefits.',
      12,
      30,
    ],
    [
      8,
      '住房缺口|Housing shortfall',
      '家庭户数|Households',
      '可用住房|Homes available',
      '每户一套所缺套数（不计盈余）|Units needed at one per household, excluding surplus',
      '',
      (a, b) => Math.max(0, a - b),
      'max(0, a − b)',
      '比较棕地改造与郊区新建的社会及生态代价。|Compare social and ecological costs of brownfield and suburban housing.',
      4600,
      4000,
    ],
    [
      9,
      '地方旅游|Local tourism',
      '游客消费 $|Visitor spend $',
      '外漏 %|Leakage %',
      '地方留存|Local retention',
      '$',
      (a, b) => a * (1 - b / 100),
      'a × (1 − b ÷ 100)',
      '吸引更多游客还是支持本地采购？考虑旺季承载力。|Attract visitors or promote local suppliers? Address peak capacity.',
      8000,
      30,
    ],
    [
      9,
      '区域差距|Regional inequality',
      '甲人均收入 $|Income per head A $',
      '乙人均收入 $|Income per head B $',
      '甲乙收入倍数|Income ratio A/B',
      '×',
      (a, b) => a / b,
      'a ÷ b',
      '比较教育投资与减税招商。均值如何掩盖区内差异？|Compare education and tax incentives. How can means hide internal inequality?',
      25000,
      10000,
    ],
    [
      10,
      '光伏发电|Solar energy',
      '装机 MW|Installed MW',
      '日等效满发小时|Full-load hours daily',
      '日发电量|Daily output',
      'MWh',
      (a, b) => a * b,
      'a × b',
      '日需求 80 MWh。比较蓄电与电网互联对夜间供电的价值。|Demand is 80 MWh/day. Compare storage and interconnection for night supply.',
      20,
      5,
    ],
    [
      10,
      '供水损耗|Water losses',
      '年供水千 m³|Annual input 1000 m³',
      '漏损 %|Leakage %',
      '年漏损量|Annual volume lost',
      '1000 m³',
      (a, b) => (a * b) / 100,
      'a × b ÷ 100',
      '比较修漏与新建水库对下游社区及生态的影响。|Compare leak repairs and a reservoir for downstream communities and ecosystems.',
      2200,
      20,
    ],
    [
      11,
      '洪灾损失|Flood losses',
      '年洪水概率 %|Annual flood chance %',
      '每次损失千美元|Loss per event $1000',
      '一年至多一次时的年期望损失（千美元）|Annual expected loss with ≤1 event',
      '$1000',
      (a, b) => (a * b) / 100,
      'a × b ÷ 100',
      '年费 1 万美元的措施能使损失减半。评价成本效益和公平性。|A $10k annual measure halves damage. Assess economic value and fairness.',
      8,
      300,
    ],
    [
      11,
      '应急覆盖|Shelter coverage',
      '安置床位|Beds',
      '需安置人数|Evacuees',
      '每人一床的最大覆盖率|Maximum coverage at one bed each',
      '%',
      (a, b) => Math.min(100, (100 * a) / b),
      'min(100, 100 × a ÷ b)',
      '集中建设还是分散安置？用交通中断情境检验结论。|Central or dispersed shelters? Test your conclusion against road closure.',
      350,
      500,
    ],
  ]
  const questions = []
  for (let i = 0; i < terms.length; i++) {
    const topic = Math.floor(i / 5)
    for (const mode of [1, 2]) {
      const choices = [0, 1, 2, 3, 4].map((k) => topic * 5 + k).filter((k) => k !== i)
      choices.splice((i + mode) % 4, 1)
      const key = (i * 7 + mode * 3 + topic) % 4
      choices.splice(key, 0, i)
      questions.push({ id: 'q' + questions.length, term: i, topic, mode, choices, key })
    }
  }
  for (let j = 0; j < 3; j++)
    models.forEach((m, i) => {
      const a = m[9] + [0, Math.ceil(m[9] * 0.22), Math.ceil(m[9] * 0.56)][j],
        b = m[10],
        key = Math.round(m[6](a, b) * 100) / 100
      questions.push({ id: 'q' + questions.length, topic: m[0], model: i, a, b, key })
    })
  const tasks = models.map((m, i) => ({
    id: 't' + i,
    topic: m[0],
    title: m[1],
    prompt: m[8],
    q: {model: i, a: m[9], b: m[10]},
  }))
  function check(q, v) {
    if (v == null || String(v).trim() === '') return false
    if (q.choices) return Number(v) === q.key
    return /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(String(v).trim()) && Math.abs(Number(v) - q.key) < 1e-7
  }
  const menus = [
    '练习|Practice',
    '错题本|Corrections',
    '术语与复习卡|Glossary & cards',
    '综合任务|Enquiries',
    null, // Preserve course editor tab index when restoring older projects.
    '课程与出题|Course studio',
  ]
  const skillText = [
    [
      '描述|Describe',
      '按方向、数值、例外顺序概括分布。|Give a pattern, a measured example and an exception.',
    ],
    [
      '比较|Compare',
      '以同一指标、时段和单位说明异同。|Use the same measure, period and units to show similarities and differences.',
    ],
    [
      '解释|Explain',
      '从原因写到过程，再说明空间结果。|Link cause to process and then to a spatial outcome.',
    ],
    [
      '评价|Evaluate',
      '权衡多方证据，给出有条件的判断。|Weigh conflicting evidence and state when the judgement holds.',
    ],
  ]
  const rubric = [
    '量化证据与单位|Evidence and units',
    '过程及空间联系|Processes and spatial links',
    '方案比较与公平|Alternatives and equity',
    '判断与局限|Judgement and limits',
  ]
  const init = () => ({
    tab: 0,
    topic: -1,
    index: 0,
    notes: '',
    marks: {},
    answers: {},
    attempts: {},
    wrong: [],
    custom: [],
    courses: [],
    level: 0,
    exam: 1,
    draft: {},
    text: {},
    selected: -1,
  })
  let state = init(),
    en = 0,
    panel,
    left,
    right,
    session,
    current,
    flipped = false,
    query = '',
    filterCourse = -1
  const T = (x) => (Array.isArray(x) ? x[en] : (String(x).split('|')[en] ?? String(x)))
  const esc = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (y) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[y],
    )
  const all = () => questions.concat(state.custom)
  const option = (v, title, x) =>
    '<option value="' + esc(v) + '" ' + (v == x ? 'selected' : '') + '>' + esc(title) + '</option>'
  const btn = (id, label, cls = '') =>
    '<button type="button" data-lact="' + id + '" class="' + cls + '">' + label + '</button>'

  const name = (c) => c?.[en ? 'en' : 'zh'] || ''
  const listTopic = (arr) => (state.topic < 0 ? arr : arr.filter((q) => q.topic === state.topic))
  const first = (list) => {
    state.index = Math.min(Math.max(state.index, 0), Math.max(0, list.length - 1))
    return list[state.index]
  }
  const num = (n) => String(n).padStart(3, '0')
  const backNext = (n) =>
    '<div class="row lnNav">' +
    btn('prev', '←') +
    '<span>' +
    num(state.index + 1) +
    ' / ' +
    num(n) +
    '</span>' +
    btn('next', '→') +
    '</div>'
  const group = (t) => T(topics[t] || ['自编', 'Custom'])
  const grade = (q) => (state.answers[q.id] != null ? check(q, state.answers[q.id]) : null)
  function selectedQuestions() {
    let list = listTopic(all())
    if (state.tab === 1) list = list.filter((q) => state.wrong.includes(q.id))
    if (filterCourse >= 0 && state.courses[filterCourse])
      list = state.courses[filterCourse].ids.map((id) => list.find((q) => q.id === id)).filter(Boolean)
    return list
  }
  function leftPanel() {
    const c = state.tab === 0 || state.tab === 1
    const l = selectedQuestions()
    left.innerHTML =
      '<div class="lnTools"><h2>' +
      T('教学中心|Study centre') +
      '</h2>' +
      menus
        .map((x, i) => !x ? '' :
          btn(
            'tab' + i,
            T(x) + (i === 1 ? ' · ' + state.wrong.length : ''),
            state.tab === i ? 'on' : '',
          ),
        )
        .join('') +
      '<hr>' +
      (state.tab < 4
        ? '<label>' +
          T('按主题筛选|Filter by topic') +
          '<select data-lchange="topic">' +
          option(-1, T('全部主题|All topics'), state.topic) +
          topics.map((x, i) => option(i, T(x), state.topic)).join('') +
          '</select></label>'
        : '') +
      (c
        ? '<label>' +
          T('课程|Course') +
          '<select data-lchange="course">' +
          option(-1, T('所有练习|All drills'), filterCourse) +
          state.courses.map((x, i) => option(i, x.title, filterCourse)).join('') +
          '</select></label>'
        : '') +
      (c && l.length
        ? '<label>' +
          T('跳转|Jump to') +
          '<select data-lchange="index">' +
          l
            .map((q, i) =>
              option(
                i,
                (grade(q) === true ? '✓ ' : grade(q) === false ? '× ' : '') +
                  q.id.toUpperCase() +
                  ' · ' +
                  group(q.topic),
                state.index,
              ),
            )
            .join('') +
          '</select></label>'
        : '') +
      '<hr><small>' +
      T('独立原创练习。题型与分数仅用于自测。|Original practice material. Scores are for study only.') +
      '</small></div>'
  }
  function rightPanel() {
    const count = all().filter((q) => grade(q) !== null).length,
      ok = all().filter((q) => grade(q) === true).length
    const v = state.level === 0
    const syllabus = state.exam === 0
      ? v
        ? 'P1 地理主题 45% · P2 地理技能 27.5% · C3 课程作业或 P4 替代试卷 27.5%|P1 Themes 45% · P2 Skills 27.5% · C3 Coursework or P4 Alternative 27.5%'
        : 'P1 自然核心 · P2 人文核心 · P3 进阶自然选修 · P4 进阶人文选修|P1 Core physical · P2 Core human · P3 Advanced physical options · P4 Advanced human options'
      : v
        ? 'P1 自然 36% · P2 人文 36% · C3 课程作业或 P4 地理调查 28%|P1 Physical 36% · P2 Human 36% · C3 Coursework or P4 Investigations 28%'
        : 'P1 自然 · P2 人文（含水资源） · P3 全球环境 · P4 全球主题|P1 Physical · P2 Human incl. water · P3 Global environments · P4 Global themes'
    const scope = v
      ? '两考期共用练习。虚拟调查用于练习方法，课程作业需另按校方要求完成。|Both windows share drills. Use virtual enquiries to rehearse methods. Follow school requirements for coursework.'
      : 'AS 修读 P1、P2，各占 50%。完整 A Level 四卷各占 25%，P3、P4 各选四个专题中的两个。题库仅覆盖部分考点。|AS uses P1 and P2 at 50% each. Full A Level uses four papers at 25% each. Choose two of four topics on each of P3 and P4. Coverage is partial.'
    right.innerHTML =
      '<div class="lnTools"><div class="kicker">' +
      T('学习进度|Progress') +
      '</div><h2>' +
      ok +
      ' / ' +
      all().length +
      ' ' +
      T('已答对|correct') +
      '</h2><progress value="' +
      ok +
      '" max="' +
      all().length +
      '"></progress><p>' +
      count +
      ' ' +
      T('已作答 · 统计最近成绩|attempted · latest scores') +
      '</p>' +
      '<label>' +
      T('学习层次|Study level') +
      '<select data-lchange="level">' +
      option(0, 'IGCSE · 0460', state.level) +
      option(1, 'AS & A Level · 9696', state.level) +
      '</select></label><select aria-label="Exam" data-lchange="exam">' +
      option(0, '2025–2026', state.exam) +
      option(1, '2027–2029', state.exam) +
      '</select><p>' +
      T(syllabus) +
      '</p><small>' + T(scope) + '</small><p></p><small>' +
      T(
        v
          ? '练习时先列数据和单位，再解释一种机制。|Start with data and units. Explain one mechanism.'
          : '进阶要求：检验假设，对比时空尺度并评价相反论点。|Test assumptions, compare scales and weigh a counterargument.',
      ) +
      '</small><hr>' +
      '<h3>' +
      T('指令词|Command words') +
      '</h3>' +
      skillText
        .map(([w, s]) => '<details><summary>' + T(w) + '</summary><p>' + T(s) + '</p></details>')
        .join('') +
      '<hr><label>' +
      T('随手记|Study notes') +
      '<textarea data-lnote="notes" rows="5">' +
      esc(state.notes) +
      '</textarea></label></div>'
  }
  function numbers(q) {
    const m = models[q.model]
    let svg = ''
    if (q.model < 4) {
      const a =
        q.model === 1
          ? 'M24 85 L228 85 L228 18 Z'
          : q.model === 2
            ? 'M42 18 H190 V84 H42 Z'
            : 'M30 80 L198 18'
      svg =
        '<svg viewBox="0 0 300 100" class="lnFig" aria-hidden="true"><defs><pattern id="learnGrid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14V0H14" stroke="var(--line)" fill="none"/></pattern></defs><rect width="300" height="100" fill="url(#learnGrid)"/><path d="' +
        a +
        '" stroke-width="2" fill="var(--wash)" stroke="var(--accent)"/><path d="M269 44 V12 l-5 12 h10 L269 12" stroke="var(--ink)" fill="var(--ink)"/><text x="265" y="58" fill="var(--ink)" font-size="11">N</text></svg><small>' +
        T('示意图，不按比例|Sketch, not to scale') +
        '</small>'
    }
    return (
      svg +
      '<div class="lnData"><div><small>a · ' +
      T(m[2]) +
      '</small><strong>' +
      q.a +
      '</strong></div><div><small>b · ' +
      T(m[3]) +
      '</small><strong>' +
      q.b +
      '</strong></div></div><p>' +
      T('计算|Calculate') +
      ' ' +
      T(m[4]) +
      ' ' +
      m[5] +
      '</p>'
    )
  }
  function contour() {
    // Nested contours of a synthetic summit. Direction arrow and heights in metres.
    let fig =
      '<svg viewBox="0 0 480 125" class="lnTopo" aria-label="' +
      T('示意山峰，单位米|Schematic hill in metres') +
      '"><defs><pattern id="learnTopo" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" stroke="var(--line)" fill="none"/></pattern></defs><rect width="480" height="125" fill="url(#learnTopo)"/>'
    for (let j = 0; j < 12; j++) {
      const a = 1 - j * 0.078,
        shade = j === 7 ? 'var(--sun)' : 'var(--accent)'
      fig +=
        '<path transform="translate(198 62) scale(' +
        a +
        ')" vector-effect="non-scaling-stroke" d="M-260 0 C-220 -60 -150 -52 -110 -68 S-5 -150 68 -74 S230 -58 235 0 S160 26 100 55 S-26 122 -80 81 S-280 64 -260 0 Z" stroke="' +
        shade +
        '" stroke-width="' +
        (j === 7 ? 2.5 : 1) +
        '" fill="var(--accent)" fill-opacity=".042" stroke-opacity="' +
        (j === 7 ? 1 : 0.6) +
        '"/>'
      if ([3, 7, 11].includes(j))
        fig +=
          '<text x="' +
          (195 + a * 235) +
          '" y="66" fill="' +
          shade +
          '" font-size="11" font-weight="600" stroke="var(--panel)" stroke-width="3" paint-order="stroke">' +
          (100 + j * 10) +
          ' m</text>'
    }
    return (
      fig +
      '<path d="M451 42V14 l-6 15 6 -4 6 4 -6 -15" stroke="var(--ink)" fill="var(--ink)"/><text x="447" y="56" fill="var(--ink)" font-size="11">N</text></svg>'
    )
  }
  function quiz() {
    const l = selectedQuestions(),
      q = first(l)
    current = q
    if (!q)
      return (
        '<div class="card">' +
        T(
          state.tab === 1
            ? '此筛选下没有错题。已订正题可手动归档。|No mistakes here. Corrected items can be archived.'
            : '没有符合筛选条件的题目。|No matching questions.',
        ) +
        '</div>'
      )
    const ok = grade(q),
      val = state.answers[q.id],
      isChoice = !!q.choices
    const prompt = q.custom ? esc(q.prompt) : isChoice ? T(terms[q.term][q.mode]) : T(models[q.model][1])
    const choices = isChoice ? q.choices.map((c) => (q.custom ? esc(c) : T(terms[c][0]))) : []
    const detail = q.custom ? esc(q.why) : isChoice ? T(terms[q.term][3 - q.mode]) : models[q.model][7]
    const answered = ok !== null
    return (
      '<div class="row"><div class="grow kicker">' +
      q.id.toUpperCase() +
      ' · ' +
      group(q.topic) +
      '</div>' +
      backNext(l.length) +
      '</div><div class="card lnQuiz"><small>' +
      (q.custom
        ? T('教师编写|Teacher question')
        : isChoice
          ? T(q.mode === 1 ? '识别术语|Name this concept' : '哪一概念最吻合？|Which concept fits best?')
          : T('模拟数据 · 四舍五入至两位小数|Synthetic data · round to two decimal places')) +
      '</small><h2>' +
      prompt +
      '</h2>' +
      (q.term === 0 ? contour() : '') +
      (isChoice
        ? choices
            .map((choice, i) =>
              btn(
                'answer' + i,
                '<b>' + String.fromCharCode(65 + i) + '</b> ' + choice,
                'lnChoice ' + (answered ? (i === q.key ? 'on' : +val === i ? 'lnWrong' : '') : ''),
              ).replace('type=', (answered ? 'disabled ' : '') + 'type='),
            )
            .join('')
        : numbers(q) +
          '<form data-lform="numeric" class="row"><input aria-label="Answer" required ' +
          (answered ? 'disabled' : '') +
          ' placeholder="0.00" value="' +
          esc(val) +
          '" class="grow" inputmode="decimal" pattern="[-+]?[0-9]*[.]?[0-9]+"><button ' +
          (answered ? 'disabled' : '') +
          ' class="cta">' +
          T('提交|Submit') +
          '</button></form>') +
      (answered
        ? '<div class="lnFeedback" role="status"><strong style="color:var(--' +
          (ok ? 'accent' : 'sun') +
          ')">' +
          T(ok ? '正确|Correct' : '已记入错题本|Added to corrections') +
          '</strong><p>' +
          T('答案|Answer') +
          ' · ' +
          (isChoice ? choices[q.key] : q.key + ' ' + models[q.model][5]) +
          '</p>' +
          detail +
          '</div>'
        : '') +
      '</div><div class="row">' +
      (answered ? btn('retry', T('重试|Retry')) : '') +
      (ok && state.wrong.includes(q.id) ? btn('archive', T('归档错题|Archive correction')) : '') +
      '<span class="grow"></span>' +
      btn('next', T('下一题 →|Next →'), 'cta') +
      '</div>'
    )
  }
  function cards() {
    const l = listTopic(terms.map((term, i) => ({ term, topic: Math.floor(i / 5), i }))).filter((o) =>
      o.term.flat().join(' ').toLowerCase().includes(query.toLowerCase()),
    )
    const o = first(l)
    current = o
    return (
      '<form data-lform="term" class="row"><input class="grow" name="search" value="' +
      esc(query) +
      '" placeholder="' +
      T('查找中英文术语|Find a term') +
      '"><button>' +
      T('搜索|Search') +
      '</button></form>' +
      (o
        ? '<div class="row lnNav"><span class="grow">' +
          group(o.topic) +
          '</span>' +
          backNext(l.length) +
          '</div>' +
          btn(
            'flip',
            '<small>' +
              T('点击翻面|Tap to flip') +
              '</small><h2>' +
              T(o.term[0]) +
              '</h2><p>' +
              o.term[0][1 - en] +
              '</p>' +
              (flipped ? '<hr><p>' + T(o.term[1]) + '</p><small>' + T(o.term[2]) + '</small>' : ''),
            'lnCard',
          ) +
          '<hr>' +
          l.map((x, i) => btn('card' + i, T(x.term[0]), i === state.index ? 'on' : '')).join(' ')
        : T('无匹配结果|No matches'))
    )
  }
  function enquiry() {
    const l = listTopic(tasks),
      t = first(l)
    current = t
    if (!t) return ''
    const marks = Array.isArray(state.marks[t.id]) ? state.marks[t.id] : [],
      scored = marks.filter((x) => [0, 1, 2].includes(x))
    return (
      '<div class="row"><select aria-label="Task" class="grow" data-lchange="index">' +
      l.map((e, i) => option(i, T(e.title), state.index)).join('') +
      '</select>' +
      backNext(l.length) +
      '</div><div class="card"><small>' +
      T('虚构情境 · 写出步骤与单位|Synthetic scenario · show working and units') +
      '</small><h2>' +
      T(t.title) +
      '</h2>' +
      numbers(t.q) +
      '<ol><li>' +
      T('解释计算结果，指出一项假设。|Interpret the result and identify an assumption.') +
      '</li><li>' +
      T(t.prompt) +
      '</li><li>' +
      T(
        state.level
          ? '结合另一地点的真实案例评价可迁移性，并说明一项会改变判断的证据。|Use a documented case elsewhere to assess transferability. Identify evidence that could change your judgement.'
          : '提出一个调查问题，说明如何采样与减少误差。|Propose a field question. Explain sampling and error control.',
      ) +
      '</li></ol><textarea aria-label="Response" data-lnote="response" rows="8">' +
      esc(state.text[t.id]) +
      '</textarea></div>' +
      '<details class="card"><summary>' +
      T('教师评分 · 非官方量表|Teacher marking · unofficial rubric') +
      ' · ' +
      (scored.length === 4 ? scored.reduce((a, b) => a + b, 0) + '/8' : '—') +
      '</summary><p>' +
      T(
        '每项 0 未体现，1 有提及但支撑不足，2 有针对性的证据或论证。|0 absent, 1 asserted with limited support, 2 substantiated with specific reasoning or evidence.',
      ) +
      '</p>' +
      rubric
        .map(
          (x, i) =>
            '<label class="row"><span class="grow">' +
            T(x) +
            '</span><select data-lchange="mark' +
            i +
            '">' +
            [-1, 0, 1, 2].map((v) => option(v, v < 0 ? '—' : v, marks[i] ?? -1)).join('') +
            '</select></label>',
        )
        .join('') +
      '<textarea data-lnote="feedback" rows="3" placeholder="' +
      T('教师评语|Teacher feedback') +
      '">' +
      esc(state.text[t.id + 'f']) +
      '</textarea></details>'
    )
  }
  function studio() {
    const x = state.courses[state.selected] || {},
      draft = state.draft
    const q = state.custom[draft.id] || {}
    return (
      '<form class="card" data-lform="course"><h3>' +
      T('课程编辑器|Course editor') +
      '</h3><select aria-label="Courses" data-lchange="selected">' +
      option(-1, T('新建课程|New course'), state.selected) +
      state.courses.map((a, i) => option(i, a.title, state.selected)).join('') +
      '</select>' +
      '<label>' +
      T('课程名|Course title') +
      '<input name="title" required maxlength="100" value="' +
      esc(x.title) +
      '"></label><label>' +
      T('学习目标与活动说明|Aims and learning sequence') +
      '<textarea rows="3" name="plan" maxlength="5000">' +
      esc(x.plan) +
      '</textarea></label>' +
      '<label>' +
      T('按顺序输入题号，用空格隔开|Ordered question IDs separated by spaces') +
      '<textarea name="ids" required rows="2">' +
      esc(x.ids?.join(' ') || 'q120 q0 q1') +
      '</textarea></label><details><summary>' +
      T('浏览并添加题目|Browse and append') +
      '</summary><div class="lnPick">' +
      all()
        .map((a) =>
          btn(
            'append' + a.id,
            esc(
              a.id +
                ' · ' +
                group(a.topic) +
                ' · ' +
                (a.custom
                  ? a.prompt
                  : a.choices
                    ? T(terms[a.term][a.mode])
                    : T(models[a.model][1]) + ' · ' + a.a),
            ),
          ),
        )
        .join('') +
      '</div></details><p role="alert"></p>' +
      '<div class="row"><button class="cta">' +
      T('保存课程|Save course') +
      '</button>' +
      (state.selected < 0 ? '' : btn('start', T('练习已保存课程|Practise saved course'))) +
      '</div></form>' +
      '<form class="card" data-lform="custom"><h3>' +
      T('自编单选题|Question author') +
      '</h3><select aria-label="Questions" data-lchange="draft">' +
      option(-1, T('新增题目|New question'), draft.id ?? -1) +
      state.custom.map((a, i) => option(i, a.id + ' · ' + a.prompt, draft.id)).join('') +
      '</select><label>' +
      T('主题|Topic') +
      '<select name="topic">' +
      topics.map((a, i) => option(i, T(a), q.topic)).join('') +
      '</select></label>' +
      '<label>' +
      T('题干|Prompt') +
      '<textarea rows="3" required maxlength="3000" name="prompt">' +
      esc(q.prompt) +
      '</textarea></label><small>' +
      T('在正确选项左侧点选|Select the correct option') +
      '</small>' +
      [0, 1, 2, 3]
        .map(
          (i) =>
            '<label class="row"><input required type="radio" name="key" value="' +
            i +
            '" ' +
            (q.key === i ? 'checked' : '') +
            '>' +
            String.fromCharCode(65 + i) +
            '<input class="grow" required maxlength="500" name="c' +
            i +
            '" value="' +
            esc(q.choices?.[i]) +
            '"></label>',
        )
        .join('') +
      '<label>' +
      T('答案解析|Explanation') +
      '<textarea rows="2" maxlength="3000" name="why">' +
      esc(q.why) +
      '</textarea></label><p role="alert"></p><button class="cta">' +
      T('保存题目|Save question') +
      '</button></form>'
    )
  }
  function draw() {
    if (!panel) return
    const title = menus[state.tab]
    const main = [quiz, quiz, cards, enquiry, quiz, studio][state.tab]()
    const course = state.tab < 2 ? state.courses[filterCourse] : null
    panel.innerHTML =
      '<div class="ln"><div class="kicker">' +
      (state.level ? 'AS & A Level · 9696' : 'IGCSE · 0460') +
      ' / ' +
      (state.exam ? '2027–29' : '2025–26') +
      '</div><h2>' +
      T(title) +
      '</h2>' +
      (course
        ? '<div class="card"><h3>' +
          esc(course.title) +
          '</h3><div style="white-space:pre-line">' +
          esc(course.plan) +
          '</div></div>'
        : '') +
      main +
      '</div>'
    leftPanel()
    rightPanel()
  }
  function submit(v) {
    if (grade(current) !== null) return
    const id = current.id
    state.answers[id] = v
    state.attempts[id] = (state.attempts[id] || 0) + 1
    if (!check(current, v) && !state.wrong.includes(id)) state.wrong.push(id)
    draw()
  }
  function action(e) {
    const k = e.target.closest('[data-lact]')?.dataset.lact
    if (!k) return
    const n = +k.match(/\d+$/)?.[0]
    let jump = false
    if (k.startsWith('tab')) {
      state.index = 0
      state.tab = n
      state.topic = -1
      query = ''
      filterCourse = -1
      jump = true
    } else if (k === 'next' || k === 'prev') {
      const l =
        state.tab === 2
          ? listTopic(terms.map((term, i) => ({ term, topic: Math.floor(i / 5), i }))).filter((o) =>
              o.term.flat().join(' ').toLowerCase().includes(query.toLowerCase()),
            )
          : state.tab === 3
            ? listTopic(tasks)
            : selectedQuestions()
      if (l.length) state.index = (state.index + (k === 'next' ? 1 : -1) + l.length) % l.length
      jump = true
    } else if (k.startsWith('answer')) return submit(n)
    else if (k === 'retry') delete state.answers[current.id]
    else if (k === 'archive') state.wrong = state.wrong.filter((id) => id !== current.id)
    else if (k === 'flip') flipped = !flipped
    else if (k.startsWith('card')) {
      state.index = n
      jump = true
    } else if (k === 'start') {
      filterCourse = state.selected
      state.tab = 0
      state.index = 0
      state.topic = -1
      jump = true
    } else if (k.startsWith('append')) {
      const a = panel.querySelector('[name="ids"]')
      a.value = (a.value + ' ' + k.slice(6)).trim()
      return
    }
    if (jump) flipped = false
    draw()
    if (jump) panel.scrollTop = 0
  }
  function changed(e) {
    const k = e.target.dataset.lchange
    if (!k) return
    const n = +e.target.value
    if (k === 'topic' || k === 'course') state.index = 0
    if (k === 'course') filterCourse = n
    else if (k === 'draft') state.draft = { id: n }
    else if (k.startsWith('mark')) {
      ;(state.marks[current.id] ??= [])[+k.slice(-1)] = n
    } else if (['topic', 'index', 'level', 'exam', 'selected'].includes(k))
      state[k] = n
    flipped = false
    draw()
    if (k.startsWith('mark')) panel.querySelector('details').open = true
    if (k === 'index' || k === 'topic' || k === 'course') panel.scrollTop = 0
  }
  function input(e) {
    const k = e.target.dataset.lnote
    if (!k) return
    const v = e.target.value
    if (k === 'notes') state.notes = v
    else state.text[current.id + (k === 'feedback' ? 'f' : '')] = v
  }
  function send(e) {
    const form = e.target,
      type = form.dataset.lform
    if (!type) return
    e.preventDefault()
    const val = new FormData(form),
      msg = (x) => (form.querySelector('[role="alert"]').textContent = T(x))
    if (type === 'numeric') return submit(form.querySelector('input').value)
    if (type === 'term') {
      query = val.get('search').trim()
      state.index = 0
      flipped = false
    }
    if (type === 'course') {
      const ids = [
        ...new Set(
          val
            .get('ids')
            .toLowerCase()
            .trim()
            .split(/[\s,，]+/),
        ),
      ]
      if (ids.some((id) => !all().some((q) => q.id === id)))
        return msg('请检查题号。|Check question IDs.')
      if (!val.get('title').trim()) return msg('请输入名称。|Add a title.')
      if (state.selected < 0) state.selected = state.courses.length
      state.courses[state.selected] = { title: val.get('title').trim(), plan: val.get('plan'), ids }
    }
    if (type === 'custom') {
      const choices = [0, 1, 2, 3].map((i) => val.get('c' + i).trim())
      if (choices.includes('') || new Set(choices).size !== 4 || !val.get('prompt').trim())
        return msg('请填写题干及四个不同选项。|Use a prompt and four distinct choices.')
      const i = state.draft.id >= 0 ? state.draft.id : state.custom.length
      const id = 'u' + i
      state.custom[i] = {
        id,
        custom: true,
        prompt: val.get('prompt').trim(),
        why: val.get('why'),
        choices,
        key: +val.get('key'),
        topic: +val.get('topic'),
      }
      delete state.answers[id]
      delete state.attempts[id]
      state.wrong = state.wrong.filter((x) => x !== id)
      state.draft = { id: i }
    }
    draw()
    if (type === 'custom' || type === 'course')
      panel.querySelector('[data-lform="' + type + '"] [role="alert"]').textContent = T(
        '已保存到当前项目。|Saved in this project.',
      )
  }
  function destroy() {
    session?.abort()
    session = null
    panel = left = right = current = null
  }
  function mount(container, l, r, lang) {
    destroy()
    state = init()
    query = ''
    filterCourse = -1
    flipped = false
    session = new AbortController()
    en = lang === 'en' ? 1 : 0
    panel = container
    left = l
    right = r
    for (const el of [panel, left, right])
      for (const [evt, fn] of Object.entries({ click: action, change: changed, submit: send, input }))
        el.addEventListener(evt, fn, { signal: session.signal })
    draw()
  }
  function restore(data) {
    state = init()
    if (data && typeof data === 'object') {
      for (const k of Object.keys(state))
        if (
          Object.hasOwn(data, k) &&
          data[k] != null &&
          typeof data[k] === typeof state[k] &&
          Array.isArray(data[k]) === Array.isArray(state[k])
        )
          state[k] = data[k]
      if (Number.isInteger(data.filterCourse)) state.filterCourse = data.filterCourse
    }
    for (const k of ['topic', 'index', 'level', 'exam', 'selected'])
      if (!Number.isInteger(state[k])) state[k] = init()[k]
    if (!topics[state.topic]) state.topic = -1
    if (!Number.isInteger(state.draft.id)) state.draft = {}

    if (!Number.isInteger(state.tab) || !menus[state.tab]) state.tab = 0
    for (const key of ['custom', 'wrong', 'courses']) if (!Array.isArray(state[key])) state[key] = []
    state.custom = state.custom.filter(
      (q, i) =>
        q &&
        q.id === 'u' + i &&
        q.custom &&
        Number.isInteger(q.topic) &&
        Array.isArray(q.choices) &&
        q.choices.length === 4 &&
        [0, 1, 2, 3].includes(q.key) &&
        topics[q.topic],
    )
    state.courses = state.courses.filter((c) => c && Array.isArray(c.ids))
    if (!state.courses[state.selected]) state.selected = -1
    query = ''
    filterCourse = state.courses[state.filterCourse] ? state.filterCourse : -1
    flipped = false
    draw()
  }
  globalThis.Learn = {
    mount,
    destroy,
    resize() {},
    save: () => JSON.parse(JSON.stringify({ ...state, filterCourse })),
    restore,
    questions,
    tasks,
    terms,
    models,
    check,
  }
})()
