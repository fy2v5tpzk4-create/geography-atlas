// Static report. The Word converter walks headings, text, tables and inline PNGs.
// Keep evidence in text nodes as well as in the graphics.
;(() => {
  'use strict'
  const escape = (s) =>
    String(s ?? '')
      .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
      .replace(
        /[&<>"']/g,
        (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
      )
  const styles = `
    @page{size:A4;margin:14mm}
    *{box-sizing:border-box}
    html{background:#e6eff1;color:#142f42;font:15px/1.52 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",Arial,sans-serif}
    body{margin:0;padding:1px 0}
    section{max-width:920px;margin:26px auto;background:white;padding:5%;padding:clamp(20px,5vw,50px);border-top:5px solid #08756e;box-shadow:0 6px 24px #173b5412}
    h1,h2,h3,p,li,td,th{overflow-wrap:anywhere;margin:0}
    h1,h2{letter-spacing:-.025em;font-size:1.8rem;line-height:1.25;margin:0 0 .45rem}
    h2{font-size:1.5rem}
    h3{font-size:1.05rem;margin:1.12rem 0 .36rem}
    h1,h2,h3,thead{break-after:avoid}
    p{margin:.38rem 0}
    .bar{color:#046d67;font-size:.79rem;font-weight:750;text-transform:uppercase;letter-spacing:.09em;margin:0 0 .85rem}
    .info,.note,figcaption,footer{font-size:.87rem;color:#3e5969}
    .info{border-bottom:1px solid #aec8cd;padding-bottom:.8rem;margin-bottom:.9rem}
    .maps{display:flex;gap:2.4%;margin:.55rem 0;break-inside:avoid}
    figure{margin:0;width:48.8%}
    figcaption{font-weight:700;padding:0 0 .3rem;color:#163e50}
    img{display:block;width:100%;height:auto;border:1px solid #c0d4d8;border-radius:4px}
    .legend{margin:.65rem 0 .3rem;display:flex;justify-content:space-between;font-size:.8rem;font-weight:650}
    .legend span:before{content:"";display:inline-block;width:1em;height:1em;margin-right:.4em;vertical-align:-.15em;background:var(--tone);border-radius:2px}
    .box{background:#e9f6f4;border-left:3px solid #07746d;padding:.65rem 1rem;margin:.85rem 0;break-inside:avoid}
    .box h3{margin:0 0 .2rem;color:#075c56}
    .box p{margin:0;white-space:pre-wrap}
    .scroll{overflow:auto;margin:.4rem 0 .6rem}
    table{border-collapse:collapse;width:100%;font-size:.9rem;line-height:1.4;font-variant-numeric:tabular-nums}
    td,th{padding:.46rem .5rem;text-align:left;border-bottom:1px solid #d7e2e6;vertical-align:top;white-space:pre-line}
    th{font-size:.93em;color:#25465c;background:#e7eff3}
    tr{break-inside:avoid}
    tr:nth-child(even){background:#f7fafa}
    .values td:not(:first-child),.values th:not(:first-child){text-align:right}
    section:first-child td:nth-child(3){font-weight:650}
    section:nth-child(2) .scroll:nth-of-type(3) table{table-layout:fixed}
    section:nth-child(2) .scroll:nth-of-type(3) td:nth-child(2){width:29%}
    section:nth-child(2) .scroll:nth-of-type(3) th:nth-child(2){width:29%}
    ul{margin:.5rem 0;padding-left:1.3rem}
    li{margin-bottom:.3rem}
    footer{border-top:1px solid #adc3ca;padding-top:.6rem;margin-top:1rem}
    @media screen and (max-width:580px){
      html{font-size:14px}section{margin:0 0 14px}
      .maps{display:block}figure{width:100%;margin-bottom:.8rem}
      table{min-width:500px}.legend{flex-wrap:wrap;gap:5px}
    }
    @media print{
      html{font-size:10pt;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      body{padding:0}
      section{padding:4mm 0 0;margin:0;max-width:none;box-shadow:none;break-before:page;border-width:3px}
      section:first-child{break-before:auto}
      td,th{padding:.36rem .44rem}
      .scroll{overflow:visible}thead{display:table-header-group}
      p,li{orphans:2;widows:2}footer{break-inside:avoid;break-before:avoid}
      section:first-child .box p{font-size:.93rem;line-height:1.42;white-space:normal}
    }
  `
  globalThis.studyReport = function studyReport({
    c,
    r,
    pins = [],
    conclusion = '',
    images = [],
    assumptions = '',
    lang = 'zh',
  }) {
    const en = lang === 'en',
      t = (zh, english) => (en ? english : zh)
    const label = (o) => o?.[t('zh', 'en')] || ''
    const key = (stem) => c[stem + t('Zh', 'En')] || ''
    const num = (v, decimals = 2) => {
      if (!Number.isFinite(v)) return '—'
      if (Math.abs(v) < 1e-9) return '0'
      if (v !== 0 && Math.abs(v) < 0.5 * 10 ** -decimals) return v.toExponential(1)
      return v.toLocaleString('en-US', { maximumFractionDigits: decimals })
    }
    const diff = (v) => (v >= 1e-9 ? '+' : '') + num(v)
    const pct = (v) => num(v) + '%'
    const { summary: after, baseline: before, initial, plan, cost, series, baselineSeries } = r
    const goals = r.goals || c.goals
    const type = (id) => globalThis.Engine.types.find((x) => x.id === id)
    const facilityName = (id) =>
      id === 'retrofit' ? t('反光改造', 'Reflective retrofit') : label(type(id))
    const caseName = label(c),
      zone = key('zone')
    const rest =
      c.id === 'flood'
        ? t('北侧上游', 'Upstream north')
        : c.id === 'heat'
          ? t('中西街区', 'Centre & west')
          : t('高位坡地', 'Upper slopes')
    const location = (i) => '[' + (i % 64) + ', ' + (i >> 6) + ']'
    const area = (i) => (r.zone[i] ? zone : rest)
    const unit = t('人当量', 'person-equivalents')
    const credits = t('预算点', 'credits')
    const version = t('学生版', 'Student edition')
    const safety = t(
      '本报告来自合成教学模型。仅用于课堂探究，不可用于预警、应急决策或工程设计。',
      'Synthetic classroom model. Do not use for warnings, emergency decisions or engineering design.',
    )
    const h3 = (s) => '<h3>' + escape(s) + '</h3>'
    const p = (s, style = '') => '<p class="' + style + '">' + escape(s) + '</p>'
    const note = (s) => p(s, 'note')
    const box = (title, text) => '<div class="box">' + h3(title) + p(text) + '</div>'
    const table = (head, rows, numeric = false) => {
      const row = (values, tag) =>
        '<tr>' + values.map((v) => '<' + tag + '>' + escape(v) + '</' + tag + '>').join('') + '</tr>'
      return (
        '<div class="scroll"><table class="' +
        (numeric ? 'values' : '') +
        '"><thead>' +
        row(head, 'th') +
        '</thead><tbody>' +
        rows.map((a) => row(a, 'td')).join('') +
        '</tbody></table></div>'
      )
    }
    const start = (n, title) =>
      '<section' +
      
      '>' +
      p(
        'Geography Atlas   /   ' +
          version +
          '   /   0' +
          n +
          '   ·   ' +
          (n === 1 ? t('区域治理调查', 'Regional investigation') : caseName),
        'bar',
      ) +
      (n === 1 ? '<h1>' + escape(title) + '</h1>' : '<h2>' + escape(title) + '</h2>')
    const end = '<footer>' + escape(safety) + '</footer></section>'
    const figure = (k, title) => {
      const image = images[k]
      const content =
        typeof image === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
          ? '<img alt="' + escape(title) + '" src="' + image + '">'
          : p(t('缺少地图', 'Map unavailable'))
      return '<figure><figcaption>' + escape(title) + '</figcaption>' + content + '</figure>'
    }
    const baseline = t('未建设', 'No build'),
      planned = t('本方案', 'Plan')
    const metrics = [
      ['risk', t('人口加权风险', 'Population-weighted risk'), '%'],
      ['secondary', key('secondary'), c.secondaryUnit],
      ['displaced', t('转移风险', 'Transferred risk'), unit],
    ]
    const target = (k, u) => '≤ ' + num(goals[k]) + ' ' + u
    const success = (k) => after[k] <= goals[k]
    const objectiveRows = metrics.map(([k, name, u]) => [
      name,
      num(before[k]),
      num(after[k]),
      target(k, u),
      success(k) ? t('达到', 'Met') : t('未达到', 'Missed'),
    ])
    const funding = t(
      '建设支出 ' +
        num(cost) +
        ' / ' +
        num(c.budget) +
        ' 预算点，剩余 ' +
        num(c.budget - cost) +
        '。按设施单价乘规模计费，事件前建成。',
      'Construction uses ' +
        num(cost) +
        ' of ' +
        num(c.budget) +
        ' credits, leaving ' +
        num(c.budget - cost) +
        '. Unit cost × scale, built before the event.',
    )
    const summary =
      start(1, caseName) +
      p(
        t('合成区域', 'Synthetic region') +
          '   ·   ' +
          t('种子 ', 'Seed ') +
          c.seed +
          '   ·   ' +
          c.days +
          t(' 天', ' days') +
          '   ·   64 × 64   ·   ' +
          initial.cell +
          ' m ' +
          t('网格', 'cells'),
        'info',
      ) +
      '<div class="maps">' +
      figure(0, t('图 A　治理前 · 同期未建设', 'A   Before · no build')) +
      figure(1, t('图 B　治理后 · 同期方案', 'B   After · planned works')) +
      '</div>' +
      '<div class="legend">' +
      ['#1a3e62', '#249990', '#edcf8b', '#ed793e', '#b1263f']
        .map((color, i) => '<span style="--tone:' + color + '">' + i * 25 + '%</span>')
        .join('') +
      '</div>' +
      note(
        t(
          '两图同一时段、同一风险色标，显示各格最高风险。上北下南，P 为标记，白色编号为设施，白色虚线划出接收区，细线为等高线。深蓝到红表示风险升高。',
          'Same event and scale. Cell peaks increase from dark blue to red. North up. P marks observations, white numbers show facilities and the dashed white line marks the receiving district. Fine lines show elevation contours.',
        ),
      ) +
      h3(
        t('治理目标', 'Planning objectives') +
          '   ·   ' +
          (r.won ? t('全部达标', 'All met') : t('仍需调整', 'Revision needed')),
      ) +
      table(
        [
          t('指标', 'Indicator'),
          baseline,
          planned,
          t('上限及单位', 'Limit and unit'),
          t('结果', 'Result'),
        ],
        objectiveRows,
        true,
      ) +
      p(funding) +
      box(
        t('我的一句结论', 'My one-sentence conclusion'),
        String(conclusion).trim() || t('尚未填写。', 'No conclusion recorded.'),
      ) +
      end
    const rows = (arr) =>
      arr.map(({ id, i, scale }, k) => {
        const facility = type(id)
        return [
          k + 1 + ' · ' + facilityName(id),
          location(i) + ' · ' + area(i),
          num(initial.z[i], 1) + ' m',
          num(initial.pop[i], 1),
          '× ' + scale,
          num(facility.cost * scale),
        ]
      })
    const zoneRows = [
      [rest, 'otherRisk', 'otherExposed', 'otherPopulation', 'otherDisplaced'],
      [zone, 'zoneRisk', 'zoneExposed', 'zonePopulation', 'zoneDisplaced'],
      [t('全区', 'Entire grid'), 'risk', 'exposed', 'population', 'displaced'],
    ].map(([name, risk, exp, pop, displaced]) => [
      name,
      num(after[pop], 1),
      pct(before[risk]),
      pct(after[risk]),
      diff(after[exp] - before[exp]),
      num(after[displaced]),
    ])
    const intensity = key('intensity') + (c.unit ? ' (' + c.unit + ')' : '')
    const markerRows = pins.map(({ i, note: message }, k) => [
      'P' + (k + 1) + ' · ' + location(i) + '\n' + area(i),
      String(message ?? '').trim() || '—',
      num(initial.z[i], 1) + ' m\n' + num(initial.pop[i], 1) + t(' 人', ' people'),
      num(r.baselineIntensity[i], 3) + ' → ' + num(r.intensity[i], 3),
      pct(r.baselineRisk[i] * 100) + ' → ' + pct(r.risk[i] * 100),
      diff((r.risk[i] - r.baselineRisk[i]) * 100),
    ])
    const sites =
      start(2, t('选址与空间证据', 'Siting and spatial evidence')) +
      p(
        t(
          '网格坐标 [x, y] 从西北角 [0, 0] 开始，向东、向南递增。每格 1 公顷。',
          'Grid [x, y] starts at [0, 0] in the northwest. Columns increase east and rows south. Each cell covers 1 ha.',
        ),
        'info',
      ) +
      h3(t('设施清单', 'Works schedule') + ' · ' + plan.length) +
      (plan.length
        ? table(
            [
              t('编号及类型', 'No. and type'),
              t('位置', 'Site'),
              t('海拔', 'Elevation'),
              t('格内人口', 'Residents'),
              t('规模', 'Scale'),
              credits,
            ],
            rows(plan),
          )
        : p(t('未配置设施，保留未建设情境。', 'No works placed. Conditions match the control.'))) +
      h3(t('谁受益，谁承担额外风险？', 'Who benefits and who faces additional risk?')) +
      table(
        [
          t('分区', 'Area'),
          t('人口', 'Population'),
          baseline,
          planned,
          t('净暴露变化', 'Net exposure change'),
          t('转移风险', 'Transferred risk'),
        ],
        zoneRows,
        true,
      ) +
      note(
        t(
          '百分数为人口加权风险。暴露量为各格人口乘风险小数之和，单位为人当量。净变化为本方案减未建设。转移风险只累计各格正增量，因此本区净风险下降时仍可能有人承担额外风险。',
          'Percentages are population-weighted risks. Exposure sums population × fractional risk in person-equivalents. Net change is plan minus control. Transfer sums only positive cell increases, so some residents can lose even if mean risk falls.',
        ),
      ) +
      p(
        t('最高风险达到或超过 50% 的格内人口', 'Residents in cells reaching ≥50% risk') +
          '   ·   ' +
          num(before.affected, 1) +
          ' → ' +
          num(after.affected, 1) +
          '   ·   ' +
          t('总暴露量', 'Total exposure') +
          ' ' +
          num(before.exposed) +
          ' → ' +
          num(after.exposed) +
          ' ' +
          unit,
      ) +
      h3(t('地图标记与记录', 'Map observations') + ' · ' + pins.length) +
      (pins.length
        ? table(
            [
              t('标记与位置', 'Pin and site'),
              t('学生记录', 'Field note'),
              t('海拔与人口', 'Elevation and residents'),
              intensity,
              t('风险', 'Risk'),
              t('变化（百分点）', 'Change (pp)'),
            ],
            markerRows,
          )
        : p(t('未添加地图标记。', 'No observations recorded.'))) +
      note(
        t('箭头从未建设指向本方案。', 'Arrows run from no build to plan. ') +
          (c.id === 'slide'
            ? t(
                '安全系数 FS 取事件最低值，越低越不稳定。',
                'FS is the event minimum. Lower values indicate less stable slopes.',
              )
            : t('强度取事件最高值。', 'Intensity uses the event maximum.')),
      ) +
      end
    const dayRows = series.map((d, i) => [
      d.day,
      num(d.rain, 1),
      num(d.temp, 1),
      pct(baselineSeries[i].risk),
      pct(d.risk),
      pct(d.zoneRisk),
      num(d.displaced),
    ])
    const used = [...new Set(plan.map((item) => item.id))]
    const toolInfo = (c.tools || []).filter((x) => used.includes(x.id))
    const methods =
      start(3, t('天气、过程与模型边界', 'Weather, processes and limits')) +
      p(
        t(
          '逐日比较保持区域、人口、天气序列和种子不变。',
          'Daily comparisons hold the region, population, weather sequence and seed fixed.',
        ),
        'info',
      ) +
      h3(t('逐日风险与转移', 'Daily risks and transfer')) +
      table(
        [
          t('天', 'Day'),
          t('雨量', 'Rain') + ' mm/d',
          t('气温', 'Air') + ' °C',
          baseline,
          planned,
          zone,
          t('转移', 'Transfer') + ' (' + unit + ')',
        ],
        dayRows,
        true,
      ) +
      note(
        t(
          '最后三列为方案全区风险、接收区风险和全区转移风险。逐日值使用当日状态。汇总风险先取各格在事件内的最高值，再按人口加权，不能直接相加逐日百分数。',
          'Last three columns show plan risk, receiving district risk and whole-grid transfer. Each row uses that day’s conditions. Event risk weights each cell’s peak by population. Do not add the daily percentages.',
        ),
      ) +
      h3(key('secondary') + ' · ' + c.secondaryUnit) +
      p(
        c.id === 'flood'
          ? t(
              '取下游各格在事件中的最大地表水深，再求空间平均。',
              'Average the event peak surface water depths across downstream cells.',
            )
          : c.id === 'heat'
            ? t('累计事件期间的额外灌溉用水。', 'Sum additional irrigation water across the event.')
            : t(
                '统计安全系数曾低于 1 的面积，每格仅计一次。',
                'Count each hectare with FS below 1 at least once, without double counting.',
              ),
      ) +
      (toolInfo.length
        ? h3(t('所用设施及作用', 'How these works act')) +
          '<ul>' +
          toolInfo
            .map((x) => '<li>' + escape(facilityName(x.id) + ' · ' + label(x)) + '</li>')
            .join('') +
          '</ul>'
        : '') +
      h3(t('假设与限制', 'Assumptions and limitations')) +
      [
        ...new Set(
          [String(assumptions).includes(key('assume')) ? '' : key('assume'), assumptions].filter(
            Boolean,
          ),
        ),
      ]
        .map((s) => p(s))
        .join('') +
      note(
        t(
          '风险分值是教学指标。受影响人口为居住在达到阈值格内的人口，不能据此推断伤亡、迁居人数或真实损失。数值四舍五入，达标判断使用未舍入值。',
          'Risk is an instructional index. The threshold count describes residents of flagged cells. It does not estimate injuries, migration or financial losses. Values are rounded after testing the limits.',
        ),
      ) +
      end
    return (
      '<!doctype html><html lang="' +
      t('zh-CN', 'en') +
      '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'\">" +
      '<title>' +
      escape(caseName + ' · ' + version + ' · Geography Atlas') +
      '</title><style>' +
      styles +
      '</style></head><body>' +
      summary +
      sites +
      methods +
      '</body></html>'
    )
  }
})()
