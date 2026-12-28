/* Geography Atlas | locally computed practicals. No evaluation of user expressions. */
;(() => {
  'use strict'
  const models = [],
    parameters = {},
    { sin, cos, exp, log, max, min, sqrt, abs, PI } = Math,
    rad = PI / 180,
    clip = (x, l = 0, h = 1) => min(h, max(l, x)),
    pos = (x) => max(0, x)
  function p(k, label, unit, val, lo, hi) {
    parameters[k] = { label, unit, val, lo, hi }
  }
  function n(title, unit, dt, keys, f, calc) {
    models.push({ title, unit, dt, keys: keys.split(' '), f, calc })
  }
  p('plate', '相对速度|Relative speed', 'mm/yr', 35, 0, 120)
  p('az', '偏离法线|Obliquity', '°', 25, 0, 90)
  p('lock', '锁固比例|Locked fraction', '%', 80, 0, 100)
  p('erode', '剥蚀|Denudation', 'mm/yr', 1, 0, 5)
  p('ash', '喷出体积|Ejecta volume', 'km³', 0.6, 0, 4)
  p('radius', '半径|Radius', 'km', 4, 1, 10)
  p('rock', '初始岩层|Initial rock', 'm', 20, 0, 100)
  p('rate', '转化率|Conversion rate', '%/kyr', 2, 0, 10)
  p('temp', '气温|Air temperature', '°C', 18, -20, 45)
  p('wet', '湿润日|Wet days', 'd/yr', 140, 0, 365)
  p('rain', '降水率|Rainfall', 'mm/h', 28, 0, 120)
  p('slope', '坡角|Slope', '°', 18, 1, 55)
  p('cover', '植被盖度|Cover', '%', 56, 0, 100)
  p('phi', '摩擦角|Friction angle', '°', 31, 10, 48)
  p('pore', '孔压比|Pore pressure ratio', '%', 35, 0, 100)
  p('flux', '固体通量|Solid flux', 'm³/yr', 400, 0, 2000)
  p('area', '面积|Area', 'km²', 5, 0.5, 20)
  p('loss', '流出量|Export', 'm³/yr', 250, 0, 2000)
  n('大陆漂移|Plate drift', 'km', 'Myr', 'plate az', 't v cos θ', (v, a, t) => v * t * cos(a * rad))
  n(
    '汇聚边界隆升|Convergent uplift',
    'm',
    'kyr',
    'plate az erode',
    '(0.05 v cos θ − e)t',
    (v, a, e, t) => (0.05 * v * cos(a * rad) - e) * t,
  )
  n(
    '震间滑移亏损|Interseismic slip deficit',
    'm',
    'yr',
    'plate lock',
    'v t L / 100000',
    (v, l, t) => (v * t * l) / 1e5,
  )
  n(
    '火山灰平均厚度|Mean ash blanket',
    'm',
    'event',
    'ash radius',
    '1000 V t / (π r²)',
    (v, r, t) => (1e3 * v * t) / (PI * r * r),
  )
  n(
    '岩石循环 · 变质|Metamorphic conversion',
    'm',
    'kyr',
    'rock rate',
    'H [1 − exp(−kt/100)]',
    (h, k, t) => h * (1 - exp((-k * t) / 100)),
  )
  n(
    '化学风化|Chemical weathering',
    'mm',
    'yr',
    'temp wet',
    '0.1 t (D/365) 2^((T−20)/10)',
    (T, d, t) => ((0.1 * t * d) / 365) * 2 ** ((T - 20) / 10),
  )
  n(
    '坡面冲刷|Sheet erosion',
    'kg/ha',
    'h',
    'rain slope cover',
    '0.25 R t sin β (1−C/100)',
    (r, b, c, t) => 0.25 * r * t * sin(b * rad) * (1 - c / 100),
  )
  n(
    '盆地沉积|Basin deposition',
    'mm',
    'yr',
    'flux area',
    'F t / (1000 A)',
    (f, a, t) => (f * t) / (1000 * a),
  )
  n(
    '无限边坡安全系数|Infinite slope stability',
    '1',
    'snapshot',
    'slope phi pore',
    '(1−r/100) tan φ / tan β',
    (b, f, r) => ((1 - r / 100) * Math.tan(f * rad)) / Math.tan(b * rad),
  )
  n(
    '冲积面演化|Alluvial surface change',
    'mm',
    'yr',
    'flux loss area',
    '(F−O)t / (1000 A)',
    (f, o, a, t) => ((f - o) * t) / (1000 * a),
  )
  p('cap', '入渗上限|Infiltration capacity', 'mm/h', 10, 0, 50)
  p('ev', '潜在蒸发|Potential evaporation', 'mm/h', 0.3, 0, 1)
  p('width', '河宽|Channel width', 'm', 12, 1, 60)
  p('depth', '水深|Depth', 'm', 2, 0.1, 6)
  p('speed', '流速|Velocity', 'm/s', 1.2, 0, 4)
  p('storage', '滞蓄容量|Retention', 'mm', 24, 0, 200)
  p('yield', '给水度|Specific yield', '%', 25, 5, 60)
  p('grad', '河道坡降|Channel gradient', '‰', 6, 0, 50)
  p('sed', '悬沙浓度|Sediment concentration', 'g/L', 0.5, 0, 4)
  p('settle', '沉速|Settling velocity', 'mm/s', 2, 0, 10)
  n('汇水区降雨|Rainfall volume', 'm³', 'h', 'rain area', '1000 R A t', (r, a, t) => 1000 * r * a * t)
  n(
    '超渗径流|Excess runoff',
    'mm',
    'h',
    'rain cap ev',
    'max(0,R−f−E)t',
    (r, f, e, t) => pos(r - f - e) * t,
  )
  n(
    '实际入渗|Actual infiltration',
    'mm',
    'h',
    'rain cap ev',
    'min(f,max(0,R−E))t',
    (r, f, e, t) => min(f, pos(r - e)) * t,
  )
  n('降水蒸发损失|Evaporative loss', 'mm', 'h', 'rain ev', 'min(E,R)t', (r, e, t) => min(e, r) * t)
  n('河流流量|River discharge', 'm³/s', 'snapshot', 'width depth speed', 'w d v', (w, d, v) => w * d * v)
  n(
    '流域产流|Catchment yield',
    'm³',
    'h',
    'rain cap area',
    '1000 A t max(0,R−f)',
    (r, f, a, t) => 1000 * a * t * pos(r - f),
  )
  n(
    '蓄洪区溢流|Flood storage overflow',
    'm³',
    'h',
    'rain cap storage area',
    '1000 A max(0,(R−f)t−S)',
    (r, f, s, a, t) => 1e3 * a * pos((r - f) * t - s),
  )
  n(
    '潜水位升幅|Water table rise',
    'm',
    'h',
    'rain cap yield',
    '0.1 min(R,f)t / Y',
    (r, f, y, t) => (0.1 * min(r, f) * t) / y,
  )
  n(
    '河床侵蚀潜势 · 剪应力|Bed shear stress',
    'Pa',
    'snapshot',
    'depth grad',
    '9.81 d G',
    (d, g) => 9.81 * d * g,
  )
  n(
    '悬沙搬运|Suspended transport',
    'kg/s',
    'snapshot',
    'sed width depth speed',
    'C w d v',
    (c, w, d, v) => c * w * d * v,
  )
  n(
    '静水沉降比例|Settled fraction',
    '%',
    'min',
    'settle depth',
    '100 [1−exp(−0.06 v t / d)]',
    (v, d, t) => 100 * (1 - exp((-0.06 * v * t) / d)),
  )
  p('wave', '有效波高|Significant height', 'm', 2, 0.1, 8)
  p('period', '周期|Period', 's', 8, 2, 18)
  p('tide', '潮差|Tidal range', 'm', 4, 0, 10)
  p('phase', '初相位|Initial phase', '°', 0, -180, 180)
  p('inc', '入射角|Incidence', '°', 25, -80, 80)
  p('strength', '岩石抵抗系数|Resistance', '1', 4, 1, 10)
  p('rise', '海面上升|Sea rise', 'mm/yr', 4, -3, 15)
  p('subs', '陆地下沉|Subsidence', 'mm/yr', 2, -5, 15)
  p('shore', '岸线长度|Shoreline length', 'm', 800, 100, 2000)
  n('深水波功率|Wave power', 'kW/m', 'snapshot', 'wave period', '0.49 H² T', (h, T) => 0.49 * h * h * T)
  n(
    '半日潮|Semidiurnal tide',
    'm',
    'h',
    'tide phase',
    '0.5 R cos(2πt/12.42 + φ)',
    (r, f, t) => (r / 2) * cos((2 * PI * t) / 12.42 + f * rad),
  )
  n(
    '沿岸净输沙|Longshore drift',
    'm³',
    'd',
    'wave inc',
    '10 H^2.5 sin(2θ)t',
    (h, a, t) => 10 * h ** 2.5 * sin(2 * a * rad) * t,
  )
  n(
    '海崖后退|Cliff retreat',
    'm',
    'yr',
    'wave strength',
    '0.1 H² t / K',
    (h, k, t) => (0.1 * h * h * t) / k,
  )
  n(
    '海滩堆积|Beach accretion',
    'm',
    'yr',
    'flux shore depth',
    'F t / (L d)',
    (f, l, d, t) => (f * t) / l / d,
  )
  n('相对海平面|Relative sea level', 'mm', 'yr', 'rise subs', '(R + S)t', (r, s, t) => (r + s) * t)
  n(
    '岬角差异侵蚀|Headland relief',
    'm',
    'yr',
    'wave strength',
    '0.1 H² (1−1/K)t',
    (h, k, t) => 0.1 * h * h * (1 - 1 / k) * t,
  )
  p('lat', '纬度|Latitude', '°', 32, -90, 90)
  p('alb', '反照率|Albedo', '%', 28, 0, 95)
  p('z', '海拔|Elevation', 'm', 1100, 0, 6000)
  p('dp', '气压差|Pressure difference', 'hPa', 8, 0, 30)
  p('span', '距离|Distance', 'km', 650, 100, 2000)
  p('dew', '露点差|Dew point depression', '°C', 6, 0, 25)
  p('SST', '海温|Sea surface', '°C', 29, 20, 35)
  p('shear', '垂直风切变|Wind shear', 'm/s', 8, 0, 30)
  p('Q', '日周期净热通量振幅|Diurnal net flux amplitude', 'W/m²', 160, 0, 400)
  p('co2', '二氧化碳|Carbon dioxide', 'ppm', 420, 200, 1000)
  p('ecs', '倍增平衡增温|Sensitivity', 'K', 3, 1, 6)
  n(
    '正午净短波辐射与纬度|Noon net shortwave',
    'W/m²',
    'd',
    'lat alb',
    '1361 (1−α/100) max(0,cos(φ−23.44 sin(2π(t−80)/365)))',
    (l, a, t) => 1361 * (1 - a / 100) * pos(cos(rad * (l - 23.44 * sin((2 * PI * (t - 80)) / 365)))),
  )
  n('垂直温度递减|Lapse rate', '°C', 'snapshot', 'z temp', 'T₀−0.0065 z', (z, t) => t - 0.0065 * z)
  n(
    '等温气柱气压|Isothermal pressure',
    'hPa',
    'snapshot',
    'z temp',
    '1013 exp[−9.81 z/(287(T₀+273.15))]',
    (z, t) => 1013 * exp((-9.81 * z) / (287 * (273.15 + t))),
  )
  n(
    '气压梯度风加速度|Pressure gradient acceleration',
    'm/s²',
    'snapshot',
    'dp span',
    '100 Δp/(1200 L)',
    (p, l) => p / (12 * l),
  )
  n(
    '地形雨 · 云底以上抬升|Orographic cloud depth',
    'm',
    'snapshot',
    'z dew',
    'max(0,z−125 ΔT)',
    (z, d) => pos(z - 125 * d),
  )
  n(
    '大气环流 · 科氏加速度|Coriolis acceleration',
    'm/s²',
    'snapshot',
    'lat speed',
    '0.00014584 v sin φ',
    (l, v) => 0.00014584 * v * sin(l * rad),
  )
  n(
    '季风热力反差|Monsoon thermal contrast',
    'K',
    'month',
    'temp SST',
    'T + 12 sin(2π(t−4)/12) − SST',
    (T, s, t) => T + 12 * sin((PI * (t - 4)) / 6) - s,
  )
  n(
    '热带气旋环境指数|Cyclone environment index',
    '1',
    'snapshot',
    'SST shear lat',
    'max(0,(SST−26.5°C)/1 K) exp(−V/(10 m/s)) |sin φ|',
    (s, v, l) => pos(s - 26.5) * exp(-v / 10) * abs(sin(l * rad)),
  )
  n(
    '海陆热力差|Land–sea contrast',
    'K',
    'h',
    'Q depth',
    'Q sin(ω 3600 t) (1/500000−1/(4180000 d)) / ω',
    (q, d, t) => {
      // Noon start, equal initial temperatures. Integrated 24 h cosine, zero daily gain.
      const omega = 2 * PI / 86400
      return q * sin(omega * 3600 * (t % 24)) * (1 / 5e5 - 1 / (4180000 * d)) / omega
    },
  )
  n(
    '气候响应|Climate step response',
    'K',
    'yr',
    'co2 ecs',
    'S log₂(C/280)(1−exp(−t/30))',
    (c, s, t) => s * Math.log2(c / 280) * (1 - exp(-t / 30)),
  )
  p('slide', '滑动速率|Sliding rate', 'm/yr', 30, 0, 150)
  p('ice', '冰厚|Ice thickness', 'm', 100, 10, 400)
  p('snow', '积累|Accumulation', 'mm/yr', 900, 0, 2000)
  p('melt', '消融|Ablation', 'mm/yr', 1100, 0, 2500)
  p('amp', '气温日较差|Diurnal range', 'K', 10, 0, 24)
  p('annual', '年雨量|Annual rain', 'mm/yr', 540, 0, 2500)
  p('pet', '潜在蒸散|Potential ET', 'mm/yr', 950, 100, 3000)
  p('graze', '放牧损失|Grazing loss', '%/yr', 4, 0, 20)
  n(
    '冰川运动 · 驱动应力|Glacier driving stress',
    'kPa',
    'snapshot',
    'ice slope',
    '8.83 H sin β',
    (h, b) => 8.83 * h * sin(b * rad),
  )
  n(
    '冰川厚度变化 · 水当量|Glacial mass balance',
    'mm WE',
    'yr',
    'snow melt',
    '(a−b)t',
    (a, b, t) => (a - b) * t,
  )
  n(
    '冰蚀谷下切|Glacial incision',
    'mm',
    'yr',
    'slide ice',
    '0.001 v H t',
    (v, h, t) => 0.001 * v * h * t,
  )

  n('冻融循环|Freeze–thaw cycles', 'cycles', 'd', 'temp amp', '|T| < A/2 ? t : 0', (T, a, t) =>
    abs(T) < a / 2 ? t : 0,
  )
  n(
    '水分限制植被|Moisture-limited cover',
    '%',
    'snapshot',
    'annual pet',
    '100 min(1,P/E)',
    (a, e) => 100 * min(1, a / e),
  )
  n(
    '荒漠化|Desertification',
    '%',
    'yr',
    'cover graze annual pet',
    'C exp[−t G/100 max(0,1−P/E)]',
    (c, g, a, e, t) => c * exp(((-t * g) / 100) * pos(1 - a / e)),
  )
  n(
    '土壤退化 · 有机质保留|Soil carbon remaining',
    '%',
    'yr',
    'temp cover',
    '100 exp[−0.02 t (1−C/100) 2^((T−20)/10)]',
    (T, c, t) => 100 * exp(-0.02 * t * (1 - c / 100) * 2 ** ((T - 20) / 10)),
  )
  n(
    '生态恢复|Ecological restoration',
    '%',
    'yr',
    'cover annual pet',
    'C + (100−C)(1−exp(−0.1 t min(1,P/E)))',
    (c, a, e, t) => c + (100 - c) * (1 - exp(-0.1 * t * min(1, a / e))),
  )
  p('vapor', '初始水汽柱|Vapour column', 'mm', 24, 0, 60)
  p('eff', '降水效率|Precipitation efficiency', '%', 65, 0, 100)
  p('drag', '阻尼时间|Drag timescale', 'h', 4, 0.25, 12)
  n(
    '张裂海盆|Rifting and spreading',
    'km',
    'Myr',
    'plate az',
    't v cos θ / 2',
    (v, a, t) => (t * v * cos(a * rad)) / 2,
  )
  n(
    '转换边界错断|Transform offset',
    'km',
    'Myr',
    'plate az',
    't v sin θ',
    (v, a, t) => t * v * sin(a * rad),
  )
  n(
    '地形雨量|Orographic rain',
    'mm',
    'event',
    'z dew vapor eff',
    't V η/100 [1−exp(−max(0,z−125 ΔT)/2500)]',
    (z, d, V, e, t) => ((t * V * e) / 100) * (1 - exp(-pos(z - 125 * d) / 2500)),
  )
  n(
    '近地面风速|Wind with drag',
    'm/s',
    'h',
    'dp span drag',
    'du/ds = Δp/(12 L) − u/(3600 τ) − 0.000004 u²',
    (p, l, r, t) => {
      // Constant acceleration, linear relaxation plus surface stress. Time s in seconds.
      const a = p / (12 * l), b = 1 / (3600 * r), k = 4e-6
      const D = sqrt(b * b + 4 * a * k)
      const E = exp(-D * 3600 * t)
      return 2 * a * (1 - E) / (D + b + (D - b) * E)
    },
  )
  n(
    '冰川基底滑移距离|Glacier displacement',
    'm',
    'yr',
    'slide ice slope',
    'v t (H sin β/(100 sin 5°))',
    (v, h, b, t) => (v * t * h * sin(b * rad)) / (100 * sin(5 * rad)),
  )
  const natural = models.length
  // Two stylised 100 km² districts. Labour, capital and stocks carry across years.
  p('birth', '出生率|Birth rate', '‰', 20, 0, 50)
  p('death', '基础死亡率|Base mortality', '‰', 8, 0, 50)
  p('mob', '迁移上限|Mobility cap', '%', 5, 0, 15)
  p('aging', '年粗出生率降幅|Crude birth rate decline', '‰/yr', 0.3, 0, 2)
  p('house', '住宅建设份额|Housing allocation', '%', 30, 0, 60)
  p('tax', '所得税|Tax', '%', 20, 0, 50)
  p('trans', '交通预算份额|Transit allocation', '%', 22, 0, 40)
  p('park', '保护用地|Protected area', 'km²', 10, 0, 30)
  p('trade', '贸易开放度|Trade openness', '%', 60, 0, 100)
  p('plant', '工业区面积|Industry zone', 'km²', 8, 0, 20)
  p('wage', '劳动生产率|Productivity', '$/(worker·yr)', 24000, 5000, 50000)
  p('farm', '粮食单产|Crop yield', 't/(ha·yr)', 4, 0, 10)
  p('use', '人均需水|Water demand', 'm³/(person·yr)', 100, 20, 300)
  p('supply', '可用水|Water supply', '10³ m³/yr', 6500, 0, 20000)
  p('renew', '清洁装机|Clean capacity', 'MW', 25, 0, 80)
  p('demand', '人均用能|Energy demand', 'MWh/(person·yr)', 5, 1, 12)
  p('logging', '采伐许可|Logging permits', 'km²/yr', 0.6, 0, 4)
  p('mine', '年采矿上限|Extraction cap', 'kt/yr', 45, 0, 100)
  p('visitor', '潜在游客|Visitors', '10³/yr', 130, 0, 400)
  p('spend', '游客消费|Spend per visit', '$', 300, 20, 1000)
  p('quota', '游客限额|Visitor cap', '10³/yr', 200, 0, 400)
  p('skill', '培训水平|Skill index', '%', 55, 0, 100)
  p('transfer', '转移支付至 B|Transfer to B', '%', 10, 0, 35)
  function h(title, unit, keys, f, get) {
    models.push({ title, unit, dt: 'yr', keys: keys.split(' '), f, get })
  }
  h('出生规模|Births', 'people', 'birth aging', 'P₀ b_eff/1000', (a) => a.born)
  h('死亡与公共健康|Mortality', 'people', 'death supply tax', 'Σ Pᵢ dᵢ', (a) => a.died)
  h('人口增长|Population growth', '%', 'birth death mob', '100 (P′/P−1)', (a) => a.growth)
  h('年龄结构|Ageing', '%', 'death birth aging', '100 P₆₅₊/P', (a) => (a.old * 100) / a.P)
  h('迁移净流量|Net migration', 'people', 'mob wage house', 'm P_source tanh(ΔU)', (a) => a.flow)
  h('人口密度|Density', 'people/km²', 'mob birth park', 'P/100', (a) => a.P / 100)
  h(
    '城市化|Urbanisation',
    '%',
    'house mob plant',
    '100 P_A/(P_A+P_B)',
    (a, b) => (100 * a.P) / (a.P + b.P),
  )
  h(
    '人口转型|Demographic transition',
    '‰',
    'aging birth death',
    '1000 (B−D)/P₀',
    (a) => (1000 * (a.born - a.died)) / a.previous,
  )
  h('选址吸引力|Settlement utility', '1', 'park trans wage', 'Y/20000 + S + H − E/100', (a) => a.U)
  h(
    '城市功能分区|Zoning',
    'km²',
    'plant park house',
    '100−park−plant−urban−forest',
    (a) => a.farmland,
  )
  h('城市扩张|Urban expansion', 'km²', 'house tax transfer', 'min(25,housing/3000)', (a) => a.urban)
  h('住房短缺|Housing deficit', 'people', 'house tax birth', 'max(0,P−housing)', (a) =>
    pos(a.P - a.homes),
  )
  h(
    '交通拥堵|Traffic congestion',
    '1',
    'trans tax visitor',
    '(0.4 P₀ + visits/100)/capacity',
    (a) => a.jam,
  )
  h(
    '公共服务覆盖|Public services',
    '%',
    'tax trans house',
    '100 min(1,public/(1500 P₀))',
    (a) => 100 * a.service,
  )
  h('地租|Land rent', '$/yr', 'house wage mob', '0.25 Y P/housing', (a) => (0.25 * a.Y * a.P) / a.homes)
  h(
    '城乡收入比|Urban–rural ratio',
    '1',
    'transfer skill farm',
    'Y_A/max(0.01,Y_B)',
    (a, b) => a.Y / max(0.01, b.Y),
  )
  h('农业生产|Agriculture', 't', 'farm supply park', '100 A y W', (a) => a.crop)
  h(
    '工业就业容量|Industrial jobs',
    'jobs',
    'plant trade skill',
    '1200 A (0.4+T)(0.5+K) × R',
    (a) => a.industry,
  )
  h(
    '服务业岗位|Service jobs',
    'jobs',
    'visitor skill tax',
    '0.2 P₀ K + visits/40 + public/40000',
    (a) => a.services,
  )
  h(
    '对外贸易|Exports',
    '$',
    'trade farm plant',
    'min(T (200 crop + 5000 industry),5000 workers)',
    (a) => a.exports,
  )
  h(
    '就业率|Employment',
    '%',
    'skill plant visitor',
    '100 employed/workforce₀',
    (a) => 100 * a.employment,
  )
  h('人均收入|Income', '$', 'wage tax skill', '(1−tax) output/P₀', (a) => a.Y)
  h('区域发展差距|Regional gap', '$', 'transfer trans tax', '|Y_A−Y_B|', (a, b) => abs(a.Y - b.Y))
  h(
    '产业转移|Industrial relocation',
    'jobs',
    'plant trade transfer',
    'industry_A−industry_B',
    (a, b) => a.industry - b.industry,
  )
  h('水资源缺口|Water shortfall', 'm³', 'supply use park', 'max(0,demand−supply)', (a) => a.short)
  h('粮食平衡|Food balance', 't', 'farm supply birth', 'crop−0.4 P₀', (a) => a.crop - 0.4 * a.previous)
  h(
    '森林可持续性|Forest stock',
    'km²',
    'logging park',
    'clip(F + 0.04 F(1−F/20) − L,0,20)',
    (a) => a.forest,
  )
  h('矿产枯竭|Ore reserves', 'kt', 'mine trade', 'max(0,M−min(cap T,workers/250))', (a) => a.ore)
  h('可再生能源供给|Clean generation', 'MWh', 'renew demand', 'min(D,2190 MW)', (a) => a.green)
  h('化石能源排放|Fossil emissions', 't CO₂', 'renew demand', '0.75 fossil', (a) => 0.75 * a.fossil)
  h('能源供需缺口|Power shortage', 'MWh', 'renew demand birth', 'D−green−fossil', (a) => a.gap)
  h('旅游收入|Tourism receipts', '$', 'visitor quota spend', 'visits × spend', (a) => a.visits * a.spend)
  h('旅游容量|Carrying capacity', 'visits', 'trans park tax', '3 roads + 3000 park', (a) => a.carry)
  h(
    '环境压力|Environmental pressure',
    '1',
    'visitor renew logging',
    '0.9 E + fossil/30000 + 5 visits/capacity + L',
    (a) => a.stress,
  )
  h(
    '文化保护|Heritage integrity',
    '%',
    'quota visitor tax',
    'clip(I + 2 S − 8 max(0,V/C−1),0,100)',
    (a) => a.heritage,
  )
  h(
    '可持续旅游|Sustainable tourism',
    '1',
    'quota trans park',
    'visits/capacity',
    (a) => a.visits / a.carry,
  )
  const district = (P) => ({
    P,
    kids: P * 0.26,
    workers: P * 0.63,
    old: P * 0.11,
    roads: 0.55 * P,
    homes: P * 0.93,
    forest: 14,
    ore: 760,
    coal: 5e6,
    stress: 12,
    Y: 10000,
    heritage: 95,
    revenue: P * 2600,
  })
  const initial = () => [district(60000), district(34000)]
  function update(pair, policy, t) {
    const states = pair.map((a, j) => {
      const v = j ? { ...defaults, transfer: policy.transfer } : policy,
        { P, workers, old, kids } = a,
        T = v.trade / 100,
        K = v.skill / 100
      const budget = a.revenue + ((j ? 1 : -1) * pair[0].revenue * v.transfer) / 100
      const homes = max(500, a.homes * 0.97 + (budget * v.house) / 1e6)
      const roads = max(1000, a.roads * 0.94 + (budget * v.trans) / 5e5)
      const service = min(1, (budget * (1 - (v.house + v.trans) / 100)) / (1500 * P))
      const grown = a.forest + 0.04 * a.forest * (1 - a.forest / 20),
        harvest = min(grown, v.logging * (1 - v.park / 30)),
        forest = clip(grown - harvest, 0, 20)
      const urban = min(25, homes / 3000),
        farmland = 100 - urban - v.park - v.plant - forest
      const water = P * v.use + farmland * 100000,
        short = pos(water - v.supply * 1000),
        W = 1 - short / water
      const crop = farmland * 100 * v.farm * W,
        green = min(P * v.demand, v.renew * 2190)
      const fossil = min(a.coal, 220000, P * v.demand - green),
        gap = pos(P * v.demand - green - fossil)
      const carry = roads * 3 + v.park * 3000,
        visits = min(v.quota * 1000, v.visitor * a.heritage * 10 * exp(-a.stress / 100), workers * 20)
      const jam = (P * 0.4 + visits / 100) / roads,
        stress = 0.9 * a.stress + fossil / 30000 + (5 * visits) / carry + harvest
      const heritage = clip(a.heritage + 2 * service - 8 * pos(visits / carry - 1), 0, 100)
      const industry = 1200 * v.plant * (0.4 + T) * (0.5 + K) * min(1, roads / 40000),
        services = P * 0.2 * K + visits / 40 + (budget * (1 - (v.house + v.trans) / 100)) / 40000
      const employed = min(workers, industry + services + crop * 0.32)
      const exports = min(T * (200 * crop + 5000 * industry), 5000 * workers),
        ore = pos(a.ore - min(v.mine * T, workers / 250))
      const gdp =
        (employed * v.wage * (1 - gap / (v.demand * P)) * (0.6 + 0.4 * W)) / max(1, jam) +
        visits * v.spend +
        exports +
        (a.ore - ore) * 50000
      const Y = ((1 - v.tax / 100) * gdp) / P,
        revenue = (gdp * v.tax) / 100,
        U = Y / 20000 + service + min(1, homes / P) - stress / 100
      const born =
          ((P * max(0.7 * v.birth, v.birth - v.aging * (t - 1))) / 1000) * clip((300000 - P) / 150000),
        d = (v.death + 6 * (1 - W) + 4 * (1 - service)) / 1000
      const died = d * (kids + workers + 4 * old)
      return {
        P: P + born - died,
        previous: P,
        kids: (kids * (1 - d) * 14) / 15 + born,
        workers: (workers * 0.98 + kids / 15) * (1 - d),
        old: old * (1 - 4 * d) + workers * 0.02 * (1 - d),
        born,
        died,
        U,
        revenue,
        Y,
        ore,
        exports,
        employment: employed / max(1e-12, workers),
        services,
        industry,
        heritage,
        stress,
        jam,
        visits,
        spend: v.spend,
        carry,
        coal: a.coal - fossil,
        fossil,
        gap,
        green,
        crop,
        short,
        farmland,
        urban,
        forest,
        service,
        homes,
        roads,
      }
    })
    const d = Math.tanh(states[0].U - states[1].U),
      flow = ((d * policy.mob) / 100) * states[d > 0 ? 1 : 0].P
    const source = { ...states[d > 0 ? 1 : 0] }
    for (const [i, s] of states.entries()) {
      s.flow = i ? -flow : flow
      for (const k of ['kids', 'workers', 'old']) s[k] += s.flow * (source[k] / source.P)
      s.P += s.flow
      s.growth = 100 * (s.P / s.previous - 1)
    }
    return states
  }

  const defaults = Object.fromEntries(Object.entries(parameters).map(([k, p]) => [k, p.val]))
  const groups = [
    [0, '地质与地貌|Geology'],
    [10, '河流与水文|Rivers'],
    [21, '海岸与海洋|Coasts'],
    [28, '天气与气候|Atmosphere'],
    [38, '冰川与生态|Ecology & ice'],
    [46, '拓展实验|Further studies'],
    [natural, '人口|Population'],
    [natural + 8, '聚落|Settlements'],
    [natural + 16, '经济|Economy'],
    [natural + 24, '资源|Resources'],
    [natural + 31, '旅游|Tourism'],
  ]
  function measure(value, s, t) {
    // Uniform multiplicative measurement error. Source values are never perturbed.
    let x = (s.seed ^ Math.imul(t, 2654435761)) >>> 0,
      mean = 0,
      ss = 0
    for (let j = 0; j < s.samples; j++) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0
      const y = value + abs(value) * s.error * 0.01 * (x / 2147483648 - 1)
      // Welford recurrence prevents spurious uncertainty for identical large readings.
      const delta = y - mean
      mean += delta / (j + 1)
      ss += delta * (y - mean)
    }
    return [mean, s.samples > 1 ? sqrt(pos(ss / (s.samples - 1))) : null]
  }
  function fresh(id = 11, seed = 42) {
    const v = { ...defaults }
    if (id === 41) v.temp = 2
    if (id === 50) v.slope = 5
    return {
      id,
      v,
      seed,
      history: [],
      pair: initial(),
      error: 2,
      samples: 5,
      base: null,
      spread: 15,
      layer: 'z',
    }
  }
  function valueAt(m, v, t, k0) {
    return m.calc(...m.keys.map((k, i) => (!i && k0 !== undefined ? k0 : v[k])), t)
  }
  function advance(s) {
    const m = models[s.id],
      t = s.history.length + 1
    if (t > 365) return
    if (m.get) s.pair = update(s.pair, s.v, t)
    const y = m.get ? m.get(...s.pair) : valueAt(m, s.v, t)
    s.history.push([t, y, ...measure(y, s, t)])
  }
  let C, L, R, region, lang, s
  const tr = (str) => str.split('|')[lang === 'en' ? 1 : 0] || str.split('|')[0]
  const short = (n) => (n == null ? '—' : Number(n.toPrecision(5)).toString())
  const shortUnit = () => {
    const t = models[s.id].dt
    return tr(
      {
        snapshot: '次|trial',
        event: '事件|event',
        month: '月|month',
        yr: '年|yr',
        Myr: '百万年|Myr',
        kyr: '千年|kyr',
      }[t] || t,
    )
  }
  const time = () => (s ? s.history.length + ' ' + shortUnit() : '')
  const names = (l) => models.map((m) => m.title.split('|')[l === 'en' ? 1 : 0])
  function select(i) {
    if (!models[i]) return
    s = fresh(+i, s?.seed ?? region?.seed ?? 42)
    advance(s)
    if (C) mountPanels()
  }
  function sidebar() {
    const m = models[s.id]
    C.scrollTop = R.scrollTop = 0
    L.innerHTML =
      '<h3>' +
      tr('实验目录|Catalogue') +
      '</h3><input type="search" id="labsearch" placeholder="' +
      tr('搜索实验|Search practicals') +
      '"><div class="labshelf"></div>'
    const list = L.querySelector('.labshelf')
    const fill = (q) => {
      list.innerHTML = groups
        .map(([start, name], g) => {
          let end = groups[g + 1]?.[0] || models.length
          let items = models
            .slice(start, end)
            .map((m, j) =>
              m.title.toLowerCase().includes(q.toLowerCase())
                ? '<button class="' +
                  (s.id === start + j ? 'lselected' : '') +
                  '" data-i="' +
                  (start + j) +
                  '"><span>' +
                  String(start + j + 1).padStart(2, '0') +
                  '</span> ' +
                  tr(m.title) +
                  '</button>'
                : '',
            )
            .join('')
          return (
            (g === 0 || g === 6
              ? '<h3>' +
                (g
                  ? tr('人文地理|Human') + ' · ' + (models.length - natural)
                  : tr('自然地理|Physical') + ' · ' + natural) +
                '</h3>'
              : '') +
            (items
              ? '<details ' +
                (q || (s.id >= start && s.id < end) ? 'open' : '') +
                '><summary>' +
                tr(name) +
                ' &nbsp; ' +
                (end - start) +
                '</summary>' +
                items +
                '</details>'
              : '')
          )
        })
        .join('')
    }
    fill('')
    L.querySelector('input').oninput = (e) => fill(e.target.value)
    list.onclick = (e) => {
      const b = e.target.closest('button')
      if (b) select(+b.dataset.i)
    }
    const current = list.querySelector('.lselected')
    if (current)
      L.scrollTop +=
        current.getBoundingClientRect().top - L.getBoundingClientRect().top - L.clientHeight * 0.45
    const control = (k, { label, unit, val, lo, hi }, value) => {
      return (
        '<label class="labctrl">' +
        tr(label) +
        ' <small>' +
        unit +
        '</small> <b>' +
        short(value) +
        '</b><input type="range" data-key="' +
        k +
        '" min="' +
        lo +
        '" max="' +
        hi +
        '" step="' +
        (k === 'drag' ? 0.25 : hi - lo > 4000 ? 100 : hi - lo > 60 ? 1 : hi - lo > 8 ? 0.1 : 0.01) +
        '" value="' +
        value +
        '"></label>'
      )
    }
    R.innerHTML =
      '<h3>' +
      tr('控制变量|Independent variables') +
      '</h3><div class="labnote">' +
      (m.get
        ? tr(
            '调整城市 A。乡村 B 采用默认值，参与迁移及转移支付。|Change city A. Rural B uses defaults and shares migration and transfers.',
          )
        : tr(
            '固定条件下重算全程，地图为首项参数的空间敏感性。|Re-run with fixed inputs. Map varies the first input.',
          )) +
      '</div>' +
      m.keys.map((k) => control(k, parameters[k], s.v[k])).join('') +
      (m.get
        ? '<details><summary>' +
          tr('更多区域政策|More regional policies') +
          '</summary>' +
          Object.keys(parameters)
            .slice(Object.keys(parameters).indexOf('birth'))
            .filter((k) => !m.keys.includes(k))
            .map((k) => control(k, parameters[k], s.v[k]))
            .join('') +
          '</details>'
        : '') +
      '<h3>' +
      tr('测量设计|Measurement design') +
      '</h3><label>' +
      tr('误差种子|Error seed') +
      ' <input style="width:98px" type="number" min="0" max="4294967295" data-key="seed" value="' +
      s.seed +
      '"></label>' +
      control(
        'samples',
        { label: '每步采样数|Samples per step', unit: 'n', lo: 1, hi: 100 },
        s.samples,
      ) +
      control('error', { label: '均匀相对误差|Uniform error', unit: '±%', lo: 0, hi: 20 }, s.error) +
      '<div class="labactions"><button data-l="repeat">' +
      tr('重新开始|Restart') +
      '</button><button data-l="default">' +
      tr('默认值|Defaults') +
      '</button></div>' +
      '<h3>' +
      tr('模型与范围|Model & scope') +
      '</h3><div class="card labnote">' +
      (m.get ? 'A · ' : '') +
      m.f +
      '<br><br>' +
      (m.get
        ? tr(
            '两区各 100 km²，三年龄组，年度收支；税收延迟一年，迁移守恒。详见 Lab.md。|Two 100 km² regions, three age groups. Tax receipts lag a year, migration is conserved. See Lab.md.',
          )
        : tr(
            '变量按上方顺序，角度用度。常量吸收单位转换。|Inputs in order above, angles in degrees. Constants include unit conversion.',
          ) +
          ' ' +
          tr(notes[s.id])) +
      '</div>'
    R.querySelectorAll('[data-key]').forEach((el) => {
      el.oninput = () => {
        const k = el.dataset.key,
          obj = k in parameters ? s.v : s
        obj[k] = clip(+el.value, +el.min, +el.max)
        if (k === 'samples' || k === 'seed') obj[k] = Math.round(obj[k])
        const b = el.parentElement.querySelector('b')
        if (b) b.textContent = short(obj[k])
        rerun(s.history.length)
      }
    })
    R.querySelector('[data-l=repeat]').onclick = () => rerun(1)
    R.querySelector('[data-l=default]').onclick = () => select(s.id)
  }
  function rerun(n) {
    s.pair = initial()
    s.history = []
    for (let i = 0; i < n; i++) advance(s)
    draw()
  }
  function mountPanels() {
    sidebar()
    const m = models[s.id]
    C.innerHTML =
      '<section class="labmain"><div class="labnote">GEO / ' +
      String(s.id + 1).padStart(2, '0') +
      ' &nbsp; · &nbsp; ' +
      tr('合成教学模型 · 不适用于预测|Synthetic model · No forecasts') +
      '</div><div class="labactions"><h2>' +
      tr(m.title) +
      '</h2><button data-run="1">+1</button><button data-run="10">+10</button><button data-run="30">+30</button></div>' +
      '<div class="labmetric"></div><div class="card"><div class="labactions"><h3>' +
      tr('实验记录|Run history') +
      '</h3><button data-l="freeze">' +
      tr('固定对照|Pin baseline') +
      '</button><button data-l="clear">' +
      tr('清除对照|Clear') +
      '</button></div><canvas class="labline"></canvas><div class="labnote lablegend"></div></div>' +
      (m.get
        ? '<div class="card labregions"></div><div class="card"><h3>' +
          tr('模拟土地利用|Synthetic land use') +
          '</h3><div class="labnote landkeys"></div><canvas class="labland"></canvas><div class="labnote">' +
          tr(
            '左 A 右 B · 各 10 × 10 km；白线为东西向人口密度剖面（人/km²）。|Left A, right B · each 10 × 10 km. White transect shows density (people/km²).',
          ) +
          '</div><canvas class="labdensity"></canvas></div>'
        : '<div class="card"><div class="labactions"><h3>' +
          tr('敏感性试验|Sensitivity') +
          '</h3><select aria-label="gradient"><option value="z">' +
          tr('海拔|Elevation') +
          '</option><option value="pop">' +
          tr('人口|Population') +
          '</option><option value="veg">' +
          tr('植被|Vegetation') +
          '</option><option value="water">' +
          tr('水深|Depth') +
          '</option></select></div><div class="labnote">' +
          tr(parameters[m.keys[0]].label) +
          ' · ' +
          tr('由区域图层控制，扰动幅度占参数量程|driven by regional layer, spread as % of range') +
          ' <b></b></div><input type="range" min="0" max="50" aria-label="Spread"><div class="labmaps"><canvas class="labmap"></canvas><canvas class="labprofile"></canvas></div><div class="labnote labscale"></div></div>') +
      '<div class="card"><div class="labactions"><h3>' +
      tr('数据表|Observations') +
      '</h3><button data-l="csv">CSV ↓</button></div><div class="labrows"></div></div></section>'
    C.querySelectorAll('[data-run]').forEach(
      (b) =>
        (b.onclick = () => {
          for (let i = 0; i < +b.dataset.run; i++) advance(s)
          draw()
        }),
    )
    C.querySelector('[data-l=freeze]').onclick = () => {
      s.base = { history: s.history.map(([t, y]) => [t, y]), v: { ...s.v } }
      draw()
    }
    C.querySelector('[data-l=clear]').onclick = () => {
      s.base = null
      draw()
    }
    C.querySelector('[data-l=csv]').onclick = () => {
      const a = document.createElement('a'),
        keys = m.get ? Object.keys(parameters).slice(Object.keys(parameters).indexOf('birth')) : m.keys
      a.href = URL.createObjectURL(
        new Blob(
          [
            '\uFEFF' +
              [
                't (' +
                  shortUnit() +
                  '),model (' +
                  m.unit +
                  '),sample_mean,sample_sd,baseline,n,error_pct,seed,' +
                  keys.join(','),
                ...s.history.map((r, i) =>
                  [
                    ...r,
                    s.base?.history[i]?.[1],
                    s.samples,
                    s.error,
                    s.seed,
                    ...keys.map((k) => s.v[k]),
                  ].join(','),
                ),
              ].join('\r\n'),
          ],
          { type: 'text/csv' },
        ),
      )
      a.download = 'lab-' + (s.id + 1) + '.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }
    if (!m.get) {
      const f = C.querySelector('select'),
        g = C.querySelector('input')
      f.value = s.layer
      g.value = s.spread
      f.onchange = () => {
        s.layer = f.value
        map()
      }
      g.oninput = () => {
        s.spread = +g.value
        map()
      }
    }
    draw()
  }
  function graph(sel, lines, axis) {
    const c = C.querySelector(sel),
      w = c.clientWidth,
      h = c.clientHeight
    if (w < 60) return
    const d = min(2, window.devicePixelRatio || 1),
      ctx = c.getContext('2d')
    c.width = w * d
    c.height = h * d
    ctx.scale(d, d)
    const values = lines.flatMap((l) => l[0]),
      length = max(2, ...lines.map((l) => l[0].length))
    let lo = min(...values),
      hi = max(...values)
    if (hi === lo) {
      hi += max(0.1, abs(hi * 0.1))
      lo -= max(0.1, abs(lo * 0.1))
    }
    const x = (i) => 64 + ((w - 77) * i) / (length - 1),
      y = (v) => 13 + ((h - 39) * (hi - v)) / (hi - lo)
    ctx.font = '11px system-ui'
    ctx.fillStyle = getComputedStyle(C).color
    for (let j = 0; j < 4; j++) {
      const v = lo + ((hi - lo) * j) / 3
      ctx.globalAlpha = 0.12
      ctx.fillRect(63, y(v), w - 73, 1)
      ctx.globalAlpha = 0.78
      ctx.fillText(Number(v.toPrecision(3)), 2, y(v) + 4, 57)
    }
    ctx.fillText('1', 63, h - 5)
    ctx.textAlign = 'right'
    ctx.fillText(axis, w - 10, h - 5)
    ctx.globalAlpha = 1
    for (const [series, col, dotted] of lines) {
      ctx.strokeStyle = ctx.fillStyle = col
      ctx.lineWidth = 2
      ctx.beginPath()
      series.forEach((v, i) =>
        dotted ? ctx.fillRect(x(i) - 1, y(v) - 1, 3, 3) : ctx.lineTo(x(i), y(v)),
      )
      ctx.stroke()
      if (series.length && !dotted) {
        ctx.beginPath()
        ctx.arc(x(series.length - 1), y(series.at(-1)), 3, 0, 2 * PI)
        ctx.fill()
      }
    }
  }
  function map() {
    const m = models[s.id],
      k = m.keys[0],
      p = parameters[k],
      n = region.n,
      a = region[s.layer],
      lo = min(...a),
      hi = max(...a)
    const output = Array.from(a, (v) =>
      valueAt(
        m,
        s.v,
        s.history.length,
        clip(
          s.v[k] + ((hi > lo ? (2 * (v - lo)) / (hi - lo) - 1 : 0) * (p.hi - p.lo) * s.spread) / 100,
          p.lo,
          p.hi,
        ),
      ),
    )
    const c = C.querySelector('.labmap'),
      ctx = c.getContext('2d')
    c.width = c.height = n
    const l = min(...output),
      h = max(...output),
      row = Math.floor(n / 2)
    output.forEach((v, i) => {
      const f = (v - l) / (h - l || 1)
      ctx.fillStyle = 'hsl(' + (220 - 65 * f) + ' 58% ' + (24 + 46 * f) + '%)'
      ctx.fillRect(i % n, Math.floor(i / n), 1, 1)
    })
    ctx.fillStyle = '#ffd48a'
    ctx.fillRect(0, row, n, 1)
    graph('.labprofile', [[output.slice(row * n, row * n + n), '#dfa244']], n + ' · W → E')
    C.querySelector('.labnote b').textContent = '±' + s.spread + '%'
    C.querySelector('.labscale').textContent =
      short(l) +
      ' → ' +
      short(h) +
      ' ' +
      m.unit +
      ' · ' +
      tr('黄色线为剖面，网格间隔|Transect in gold, spacing') +
      ' ' +
      region.cell +
      ' m'
  }
  // Illustrate land allocation in two synthetic districts (one hectare per pixel).
  // Order by squared distance to the centre with a deterministic row-major tie break.
  let radial
  function land() {
    const c = C.querySelector('.labland'),
      ctx = c.getContext('2d'),
      colors = ['#ea9955', '#ad93d4', '#d3c56d', '#498b66', '#29605e']
    c.width = 200
    c.height = 100
    const dist = (i) => ((i % 100) - 49.5) ** 2 + (Math.floor(i / 100) - 49.5) ** 2
    if (!radial) radial = Array.from({ length: 10000 }, (_, i) => i).sort((a, b) => dist(a) - dist(b))
    const profile = [],
      raster = ctx.createImageData(200, 100),
      rgb = colors.map((v) => parseInt(v.slice(1), 16))
    for (const [j, a] of s.pair.entries()) {
      const policy = j ? defaults : s.v,
        threshold = [a.urban, policy.plant, a.farmland, a.forest, policy.park]
      for (let k = 1; k < 5; k++) threshold[k] += threshold[k - 1]
      let category = 0,
        total = 0
      for (let rank = 0; rank < 10000; rank++) {
        while (category < 4 && rank >= Math.round(threshold[category] * 100)) category++
        const i = radial[rank],
          x = (i % 100) + j * 100,
          y = Math.floor(i / 100),
          p = 4 * (x + 200 * y),
          color = rgb[category]
        raster.data[p] = color >> 16
        raster.data[p + 1] = (color >> 8) & 255
        raster.data[p + 2] = color & 255
        raster.data[p + 3] = 255
        const weight = [10, 1, 1, 0.1, 0][category]
        total += weight
        if (y === 50) profile[x] = weight
      }
      for (let x = j * 100; x < (j + 1) * 100; x++) profile[x] *= (100 * a.P) / total
    }
    ctx.putImageData(raster, 0, 0)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 50, 200, 1)
    graph('.labdensity', [[profile, '#21b59d']], '20 km · W → E')
    C.querySelector('.landkeys').innerHTML = [
      '建成区|Urban',
      '工业|Industry',
      '农田|Farm',
      '森林|Forest',
      '保护区|Reserve',
    ]
      .map((k, i) => '<span style="color:' + colors[i] + '">■</span> ' + tr(k))
      .join(' &nbsp; ')
  }
  function districts() {
    land()
    const [a, b] = s.pair
    const chart = (k, title, unit = '') =>
      '<tr><th>' +
      tr(title) +
      '</th>' +
      s.pair.map((r) => '<td>' + short(r[k]) + unit + '</td>').join('') +
      '</tr>'
    C.querySelector('.labregions').innerHTML =
      '<h3>' +
      tr('两区联动|Coupled districts') +
      '</h3><div class="labnote">' +
      tr('年龄金字塔 · 各区人口比|Age pyramid · share in each region') +
      '</div>' +
      ['old', 'workers', 'kids']
        .map(
          (k, j) =>
            '<div class="labpyramid"><span style="width:' +
            (100 * a[k]) / a.P +
            '%"></span><small>' +
            ['65+', '15–64', '0–14'][j] +
            '</small><span style="width:' +
            (100 * b[k]) / b.P +
            '%"></span></div>',
        )
        .join('') +
      '<table><tr><th>' +
      tr('人口迁移|Migration') +
      '</th><th>A ' +
      (a.flow >= 0 ? '←' : '→') +
      ' ' +
      short(abs(a.flow)) +
      '</th><th>B</th></tr>' +
      chart('P', '人口|People') +
      chart('Y', '收入|Income', '$') +
      chart('stress', '环境压力|Stress') +
      chart('gap', '供电缺口|Shortage', ' MWh') +
      chart('farmland', '农田|Farms', ' km²') +
      chart('urban', '建成区|Built-up', ' km²') +
      chart('forest', '林地|Forests', ' km²') +
      '</table>'
  }
  function draw() {
    if (!C || !s || !C.querySelector('.labmetric')) return
    const h = s.history,
      [t, y] = h.at(-1),
      m = models[s.id],
      base = s.base?.history || [],
      diff = base[t - 1] ? y - base[t - 1][1] : null
    C.querySelector('.labmetric').innerHTML =
      '<strong>' +
      short(y) +
      '</strong> ' +
      (m.unit === '1' ? tr('无量纲|dimensionless') : m.unit) +
      ' &nbsp; · &nbsp; ' +
      time() +
      (diff != null ? ' &nbsp; Δ ' + short(diff) : '') +
      (t >= 365 ? ' &nbsp; ' + tr('到达实验上限，请重新开始。|Run limit reached. Restart.') : '')
    graph(
      '.labline',
      [
        [base.map((r) => r[1]), '#eea241'],
        [h.map((r) => r[1]), '#21b59d'],
        [h.map((r) => r[2]), '#909dfa', 1],
      ],
      max(h.length, base.length) + ' ' + shortUnit(),
    )
    const changed = s.base
      ? Object.entries(s.base.v)
          .filter(([k, v]) => s.v[k] !== v)
          .map(([k, v]) => tr(parameters[k].label) + ' ' + short(v) + ' → ' + short(s.v[k]))
          .join(' / ')
      : ''
    C.querySelector('.lablegend').innerHTML =
      '<span style="color:var(--accent)">━ ' +
      tr('模型|Model') +
      '</span> &nbsp; <span style="color:#909dfa">▪ ' +
      tr('样本均值|Sample mean') +
      '</span> &nbsp; ' +
      (base.length
        ? '<span style="color:var(--sun)">━ ' + tr('对照|Baseline') + '</span> ' + changed
        : tr('固定对照后调整变量，观察差值。|Pin a baseline, then change one variable.'))
    if (m.get) districts()
    else map()
    C.querySelector('.labrows').innerHTML =
      '<table><thead><tr><th>' +
      shortUnit() +
      '</th><th>' +
      m.unit +
      '</th><th>' +
      tr('均值|Mean') +
      '</th><th>SD</th><th>' +
      tr('对照|Baseline') +
      '</th></tr></thead><tbody>' +
      h
        .slice(-30)
        .reverse()
        .map(
          (r) =>
            '<tr>' +
            [...r, base[r[0] - 1]?.[1]].map((x) => '<td>' + short(x) + '</td>').join('') +
            '</tr>',
        )
        .join('') +
      '</tbody></table>'
  }
  const notes = [
    '恒速法向位移。|Normal displacement, fixed velocity.',
    '5% 法向速度转为抬升。|5% of convergence becomes uplift.',
    '恒定锁固，无破裂预测。|Fixed locking, no rupture forecast.',
    '每次等量，在圆盘内均匀沉降。|Identical events, uniform disc deposit.',
    '封闭层，转化前后密度相同。|Closed bed, constant density.',
    '经验温度倍增，忽略矿物差异。|Illustrative Q10, one mineral.',
    '恒定面蚀率，泥沙供应充分。|Steady sheet wash, unlimited sediment.',
    '均匀填积，无压实。|Uniform, no compaction.',
    '无黏聚，稳定渗流，安全系数低于 1 表示模型失稳。|No cohesion, steady seepage. Below one implies instability in this model.',
    '均匀收支，无孔隙修正。|Uniform fluxes, no porosity correction.',
    '恒定面雨量。|Constant areal rainfall.',
    '蒸发优先，无蓄水。|Evaporation first, no storage.',
    '蒸发后入渗，无饱和上限。|Infiltration after evaporation, no saturation limit.',
    '仅蒸发当步降雨。|Only current rainfall evaporates.',
    '矩形断面，使用平均流速。|Rectangular cross section, mean velocity.',
    '不计蒸发、汇流时滞。|No evaporation or routing lag.',
    '初始为空，没有控制出流。|Initially empty, no controlled release.',
    '全部入渗直接补给潜水，无排泄。|Instant recharge, no drainage.',
    '宽浅均匀流，水力半径近似水深。|Wide steady flow, hydraulic radius ≈ depth.',
    '浓度均一，矩形河道。|Uniform concentration, rectangular channel.',
    '水柱充分混合，无再悬浮。|Mixed column, no resuspension.',
    '深水近似，周期为能量周期。|Deep water, energy period.',
    '仅 M2 分潮。|M2 constituent alone.',
    '简化输沙率，正负表示方向。|Illustrative rate, sign indicates direction.',
    '固定岩性，经验速率。|Single lithology, illustrative rate.',
    '剖面等宽平移。|Constant active beach depth.',
    '上升与沉降均按正值相加。|Subsidence increases relative sea level.',
    '相邻软岩阻力取 1。|Adjacent softer rock has K = 1.',
    '透明大气，反照率为地表反射比例。忽略地日距离变化。|Transparent atmosphere, surface albedo and fixed orbital radius.',
    '固定递减率，无逆温。|Fixed lapse, no inversion.',
    '干燥等温大气。|Dry isothermal atmosphere.',
    '固定空气密度 1.2 kg/m³。|Air density fixed at 1.2 kg/m³.',
    '估算凝结层深度，不计算雨量。|Cloud depth estimate, no rain amount.',
    '给出水平偏转加速度。|Horizontal deflecting acceleration.',
    '北半球陆地季节温差振幅 12 K，海温恒定。|Northern land amplitude 12 K, sea fixed.',
    '无量纲示意指标，不表示发生概率。|Illustrative index only, no probability.',
    '正午同温。热通量为余弦波，ω = 2π/86400 s⁻¹，忽略热交换。|Equal noon temperatures, cosine forcing at ω = 2π/86400 s⁻¹, no exchange.',
    '突然改变浓度，单一 30 年响应时间。|Instant concentration change, 30 yr response time.',
    '均匀冰层，未求解流速。|Uniform slab, no velocity solution.',
    '水当量净变化，无动力流出。|Net water equivalent, no outflow.',
    '恒定滑速与冰厚，系数为示意值。|Steady sliding, illustrative coefficient.',
    '每日温度越过冰点计一次，水分充足。|One daily freeze crossing, ample moisture.',
    '仅水分限制。|Only water limits cover.',
    '干旱时按放牧强度指数衰减。|Exponential grazing loss in dry conditions.',
    '单一碳库，无新增输入。|One carbon pool, no inputs.',
    '无扰动，最大覆盖率 100%。|No disturbance, cover capped at 100%.',
    '对称扩张下单侧海盆宽度增量。|Half width added by symmetric spreading.',
    '相对速度的切向分量。|Relative motion parallel to boundary.',
    '每次事件水汽柱重置，2.5 km 为示意衰减高度。|Identical events. Illustrative 2.5 km vapour scale height.',
    '由静止起步，s 用秒。恒定气压梯度、线性与二次阻尼，忽略旋转。|From rest, s in seconds. Steady forcing, linear and quadratic drag, no rotation.',
    '滑动速率按 100 m、5° 归一，假定与驱动应力成正比。|Speed referenced to 100 m at 5°. Linear response to driving stress.',
  ]
  function restore(data) {
    if (!data || !Number.isInteger(data.id) || !models[data.id]) return
    const next = fresh(data.id)
    for (const [k, p] of Object.entries(parameters))
      if (Number.isFinite(data.v?.[k])) next.v[k] = clip(data.v[k], p.lo, p.hi)
    for (const [k, l, h] of [
      ['samples', 1, 100],
      ['spread', 0, 50],
      ['error', 0, 20],
      ['seed', 0, 4294967295],
    ])
      if (Number.isFinite(data[k])) next[k] = clip(data[k], l, h)
    next.samples = Math.round(next.samples)
    if (['water', 'veg', 'z', 'pop'].includes(data.layer)) next.layer = data.layer
    if (
      data.base?.history?.length &&
      Array.isArray(data.base.history) &&
      data.base.history.length <= 365 &&
      data.base.history.every((r) => Array.isArray(r) && Number.isFinite(r[1]))
    ) {
      // Recompute both trajectories with the same model revision, including old saves.
      const baseline = fresh(data.id)
      for (const [k, p] of Object.entries(parameters))
        if (Number.isFinite(data.base.v?.[k])) baseline.v[k] = clip(data.base.v[k], p.lo, p.hi)
      for (let t = 0; t < data.base.history.length; t++) advance(baseline)
      next.base = { history: baseline.history.map(([t, y]) => [t, y]), v: baseline.v }
    }
    s = next
    const t = Array.isArray(data.history) ? clip(data.history.length, 1, 365) : 1
    for (let i = 0; i < t; i++) advance(s)
    if (C) mountPanels()
  }
  globalThis.Lab = {
    models,
    parameters,
    notes,
    natural,
    advance,
    fresh,
    update,
    initial,
    names,
    time,
    select,
    restore,
    save: () => (s ? JSON.parse(JSON.stringify(s)) : null),
    mount(container, left, right, l, grid) {
      C = container
      L = left
      R = right
      lang = l
      region = grid
      if (!s) select(11)
      else mountPanels()
    },
    destroy() {
      C = L = R = region = null
    },
    resize: draw,
    step() {
      if (s && s.history.length < 365) {
        advance(s)
        draw()
      }
    },
  }
})()
