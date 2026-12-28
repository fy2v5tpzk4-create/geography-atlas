// Minimal WordprocessingML package. UTF-8 stored ZIP entries with CRC-32.
function reportDocument(html) {
  const encoder = new TextEncoder(),
    members = [],
    central = []
  let offset = 0,
    media = 0,
    images = '',
    content = ''
  function entry(name, bytes) {
    if (typeof bytes === 'string') bytes = encoder.encode(bytes)
    let crc = 0xffffffff
    for (let b of bytes) {
      crc ^= b
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    const le = (n) => [n & 255, (n >>> 8) & 255],
      long = (n) => [...le(n), ...le(n >>> 16)],
      path = [...encoder.encode(name)]
    const info = [
      20,
      0,
      0,
      8,
      0,
      0,
      0,
      0,
      33,
      0,
      ...long(~crc),
      ...long(bytes.length),
      ...long(bytes.length),
      ...le(path.length),
      0,
      0,
    ]
    const h = new Uint8Array([80, 75, 3, 4, ...info, ...path])
    central.push(
      new Uint8Array([
        80,
        75,
        1,
        2,
        20,
        0,
        ...info,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        ...long(offset),
        ...path,
      ]),
    )
    members.push(h, bytes)
    offset += h.length + bytes.length
  }
  const root = 'http://schemas.openxmlformats.org/',
    rel = root + 'officeDocument/2006/relationships',
    rels = root + 'package/2006/relationships'
  const xml = (s) =>
    String(s)
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
  const text = (s, bold = false) =>
    s
      .split(/\n/)
      .map(
        (t) =>
          `<w:p><w:r>${bold ? '<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>' : ''}<w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`,
      )
      .join('')
  const doc = new DOMParser().parseFromString(html, 'text/html')
  function visit(n) {
    if (n.nodeType === 3) {
      if (n.textContent.trim()) content += text(n.textContent)
      return
    }
    if (n.nodeName === 'IMG' && n.src.startsWith('data:image/png;base64,')) {
      const bytes = Uint8Array.from(atob(n.src.split(',')[1]), (c) => c.charCodeAt(0))
      const v = new DataView(bytes.buffer),
        cx = Math.min(5200000, v.getUint32(16) * 9525),
        cy = Math.round((cx * v.getUint32(20)) / v.getUint32(16))
      const id = ++media
      entry('word/media/' + id + '.png', bytes)
      images += `<Relationship Id="p${id}" Type="${rel}/image" Target="media/${id}.png"/>`
      content += `<w:p><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Atlas ${id}"/><a:graphic><a:graphicData uri="${root}drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="map.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="p${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
    } else if (n.nodeName === 'TABLE') {
      let cols = n.rows[0]?.cells.length || 1,
        width = Math.floor(9200 / cols)
      content +=
        '<w:tbl><w:tblPr><w:tblW w:w="9200" w:type="dxa"/></w:tblPr><w:tblGrid>' +
        ('<w:gridCol w:w="' + width + '"/>').repeat(cols) +
        '</w:tblGrid>'
      for (const row of n.rows)
        content +=
          '<w:tr>' +
          Array.from(
            row.cells,
            (c) =>
              '<w:tc><w:tcPr><w:tcW w:w="' +
              width +
              '" w:type="dxa"/></w:tcPr>' +
              text(c.textContent) +
              '</w:tc>',
          ).join('') +
          '</w:tr>'
      content += '</w:tbl><w:p/>'
    } else if (/^H[123]|SUMMARY/.test(n.nodeName)) content += text(n.textContent, true)
    else n.childNodes.forEach(visit)
  }
  visit(doc.body)
  entry(
    '[Content_Types].xml',
    `<Types xmlns="${root}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`,
  )
  entry(
    '_rels/.rels',
    `<Relationships xmlns="${rels}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/></Relationships>`,
  )
  entry('word/_rels/document.xml.rels', `<Relationships xmlns="${rels}">${images}</Relationships>`)
  entry(
    'word/document.xml',
    `<w:document xmlns:w="${root}wordprocessingml/2006/main" xmlns:wp="${root}drawingml/2006/wordprocessingDrawing" xmlns:r="${rel}" xmlns:a="${root}drawingml/2006/main" xmlns:pic="${root}drawingml/2006/picture"><w:body>${content}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1140" w:left="1140" w:right="1140" w:bottom="1140" w:header="550" w:footer="550" w:gutter="0"/></w:sectPr></w:body></w:document>`,
  )
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  for (let i of [8, 10]) end.setUint16(i, central.length, true)
  end.setUint32(
    12,
    central.reduce((a, x) => a + x.length, 0),
    true,
  )
  end.setUint32(16, offset, true)
  return new Blob([...members, ...central, end.buffer], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  })
}
