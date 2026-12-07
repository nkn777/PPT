/* ProposalForge AI — 100% Offline Pure-JS 16:9 PowerPoint (.pptx) Generator (MIT) */
(function (global) {
  const EMU = 914400;
  function toEmu(inches) { return Math.round((Number(inches) || 0) * EMU); }
  function escXml(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function cleanHex(c, fallback) {
    const s = String(c || fallback || '1E293B').replace(/^#/, '').toUpperCase();
    return /^[0-9A-F]{6}$/.test(s) ? s : (fallback || '1E293B');
  }

  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZip(entries) {
    const enc = new TextEncoder();
    const localParts = [], centralParts = [];
    let offset = 0;
    entries.forEach(entry => {
      const nameBytes = enc.encode(entry.name);
      const dataBytes = entry.data instanceof Uint8Array ? entry.data : enc.encode(entry.data);
      const crc = crc32(dataBytes), len = dataBytes.length;

      const lf = new Uint8Array(30 + nameBytes.length);
      const lfv = new DataView(lf.buffer);
      lfv.setUint32(0, 0x04034B50, true);
      lfv.setUint16(4, 20, true); lfv.setUint16(6, 0x0800, true);
      lfv.setUint16(8, 0, true); lfv.setUint16(10, 0, true); lfv.setUint16(12, 0x5421, true);
      lfv.setUint32(14, crc, true); lfv.setUint32(18, len, true); lfv.setUint32(22, len, true);
      lfv.setUint16(26, nameBytes.length, true); lfv.setUint16(28, 0, true);
      lf.set(nameBytes, 30);
      localParts.push(lf, dataBytes);

      const cf = new Uint8Array(46 + nameBytes.length);
      const cfv = new DataView(cf.buffer);
      cfv.setUint32(0, 0x02014B50, true);
      cfv.setUint16(4, 20, true); cfv.setUint16(6, 20, true); cfv.setUint16(8, 0x0800, true);
      cfv.setUint16(10, 0, true); cfv.setUint16(12, 0, true); cfv.setUint16(14, 0x5421, true);
      cfv.setUint32(16, crc, true); cfv.setUint32(20, len, true); cfv.setUint32(24, len, true);
      cfv.setUint16(28, nameBytes.length, true); cfv.setUint16(30, 0, true);
      cfv.setUint16(32, 0, true); cfv.setUint16(34, 0, true); cfv.setUint16(36, 0, true);
      cfv.setUint32(38, 0, true); cfv.setUint32(42, offset, true);
      cf.set(nameBytes, 46);
      centralParts.push(cf);
      offset += lf.length + dataBytes.length;
    });
    const cdStart = offset;
    let cdSize = 0;
    centralParts.forEach(p => { cdSize += p.length; });
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054B50, true);
    ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true); ev.setUint32(16, cdStart, true);

    const out = new Uint8Array(cdStart + cdSize + 22);
    let pos = 0;
    localParts.forEach(p => { out.set(p, pos); pos += p.length; });
    centralParts.forEach(p => { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return out;
  }

  function dataUrlToBytes(dataUrl) {
    const b64 = String(dataUrl).split(',')[1] || '';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  class OfflineSlide {
    constructor(pptx) {
      this._pptx = pptx;
      this.background = { color: 'FFFFFF' };
      this._elements = [];
      this._images = [];
    }
    addShape(shapeType, opts) { this._elements.push({ kind: 'shape', shapeType, opts: opts || {} }); return this; }
    addText(text, opts) { this._elements.push({ kind: 'text', text, opts: opts || {} }); return this; }
    addTable(rows, opts) { this._elements.push({ kind: 'table', rows: rows || [], opts: opts || {} }); return this; }
    addImage(opts) {
      const o = opts || {};
      const imgIdx = this._pptx._registerImage(o.data);
      const rId = `rId${this._images.length + 2}`;
      this._images.push({ rId, target: `../media/image${imgIdx}.png` });
      this._elements.push({ kind: 'image', rId, opts: o });
      return this;
    }

    _toXml() {
      const bgHex = cleanHex(this.background && this.background.color, 'FFFFFF');
      let spId = 2;
      const shapesXml = [];
      this._elements.forEach(el => {
        const id = spId++, o = el.opts || {};
        const x = toEmu(o.x || 0), y = toEmu(o.y || 0), w = toEmu(o.w || 1), h = toEmu(o.h || 0.5);
        if (el.kind === 'shape') {
          const isLine = el.shapeType === 'line';
          const geom = el.shapeType === 'roundRect' ? 'roundRect' : (isLine ? 'line' : 'rect');
          const fillXml = (!isLine && o.fill && o.fill.color) ? `<a:solidFill><a:srgbClr val="${cleanHex(o.fill.color)}"/></a:solidFill>` : '<a:noFill/>';
          const lineXml = (o.line && o.line.color) ? `<a:ln w="${Math.round((o.line.pt || 1) * 12700)}"><a:solidFill><a:srgbClr val="${cleanHex(o.line.color)}"/></a:solidFill></a:ln>` : '<a:ln><a:noFill/></a:ln>';
          if (isLine) {
            shapesXml.push(`<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="Line ${id}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${Math.max(0, h)}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom>${lineXml}</p:spPr></p:cxnSp>`);
          } else {
            const avLst = geom === 'roundRect' ? '<a:avLst><a:gd name="adj" fmla="val 10000"/></a:avLst>' : '<a:avLst/>';
            shapesXml.push(`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="${geom}">${avLst}</a:prstGeom>${fillXml}${lineXml}</p:spPr></p:sp>`);
          }
        } else if (el.kind === 'text') {
          const fontSize = Math.round((o.fontSize || 12) * 100);
          const color = cleanHex(o.color, '1E293B');
          const fontFace = escXml(o.fontFace || 'Arial');
          const boldAttr = o.bold ? ' b="1"' : '';
          const algn = ({ left: 'l', center: 'ctr', right: 'r', justify: 'just' })[o.align] || 'l';
          const anchor = ({ top: 't', middle: 'ctr', bottom: 'b' })[o.valign] || 't';
          const items = Array.isArray(el.text) ? el.text : String(el.text ?? '').split('\n').map(line => ({ text: line, options: {} }));
          const paras = items.map(it => {
            const io = (it && it.options) || {};
            const txt = typeof it === 'string' ? it : (it.text || '');
            const isBullet = !!io.bullet;
            const spcAft = io.paraSpaceAfter ? `<a:spcAft><a:spcPts val="${Math.round(io.paraSpaceAfter * 100)}"/></a:spcAft>` : '';
            const bulletXml = isBullet ? '<a:buFont typeface="Arial"/><a:buChar char="•"/>' : '<a:buNone/>';
            const pPrAttrs = isBullet ? ` algn="${algn}" marL="228600" indent="-228600"` : ` algn="${algn}"`;
            return `<a:p><a:pPr${pPrAttrs}>${spcAft}${bulletXml}</a:pPr><a:r><a:rPr lang="en-US" sz="${fontSize}"${boldAttr} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="${fontFace}"/></a:rPr><a:t>${escXml(txt)}</a:t></a:r></a:p>`;
          }).join('');
          shapesXml.push(`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="TextBox ${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="45720" tIns="22860" rIns="45720" bIns="22860" anchor="${anchor}"/><a:lstStyle/>${paras}</p:txBody></p:sp>`);
        } else if (el.kind === 'table') {
          const rows = el.rows || [];
          if (!rows.length) return;
          const colCount = Math.max(1, rows[0].length);
          const colW = Math.round(w / colCount), rowH = toEmu(0.36), totalH = rowH * rows.length;
          const borderPt = Math.round(((o.border && o.border.pt) || 0.5) * 12700);
          const borderHex = cleanHex(o.border && o.border.color, 'CBD5E1');
          const gridCols = Array.from({ length: colCount }, () => `<a:gridCol w="${colW}"/>`).join('');
          const trs = rows.map(row => {
            const tcs = row.map(cell => {
              const cObj = (cell && typeof cell === 'object') ? cell : { text: String(cell ?? ''), options: {} };
              const co = cObj.options || {};
              const sz = Math.round((co.fontSize || 10) * 100);
              const boldAttr = co.bold ? ' b="1"' : '';
              const cColor = cleanHex(co.color, '1E293B');
              const fillXml = co.fill ? `<a:solidFill><a:srgbClr val="${cleanHex(co.fill)}"/></a:solidFill>` : '<a:noFill/>';
              const lnXml = `<a:solidFill><a:srgbClr val="${borderHex}"/></a:solidFill>`;
              return `<a:tc><a:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="${sz}"${boldAttr} dirty="0"><a:solidFill><a:srgbClr val="${cColor}"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>${escXml(cObj.text)}</a:t></a:r></a:p></a:txBody><a:tcPr marL="68580" marR="68580" marT="45720" marB="45720" anchor="ctr"><a:lnL w="${borderPt}">${lnXml}</a:lnL><a:lnR w="${borderPt}">${lnXml}</a:lnR><a:lnT w="${borderPt}">${lnXml}</a:lnT><a:lnB w="${borderPt}">${lnXml}</a:lnB>${fillXml}</a:tcPr></a:tc>`;
            }).join('');
            return `<a:tr h="${rowH}">${tcs}</a:tr>`;
          }).join('');
          shapesXml.push(`<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${totalH}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${gridCols}</a:tblGrid>${trs}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`);
        } else if (el.kind === 'image') {
          shapesXml.push(`<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Picture ${id}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${el.rId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`);
        }
      });
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapesXml.join('')}</p:spTree>
  </p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>
</p:sld>`;
    }

    _toRelsXml() {
      const imgRels = this._images.map(img => `<Relationship Id="${img.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${img.target}"/>`).join('');
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>${imgRels}</Relationships>`;
    }
  }

  class OfflinePptxGenJS {
    constructor() {
      this.layout = 'LAYOUT_16x9';
      this.author = 'ProposalForge AI';
      this.title = 'Executive Proposal';
      this.ShapeType = { rect: 'rect', roundRect: 'roundRect', line: 'line' };
      this._slides = [];
      this._media = [];
    }
    _registerImage(dataUrl) { const idx = this._media.length + 1; this._media.push({ idx, bytes: dataUrlToBytes(dataUrl) }); return idx; }
    addSlide() { const s = new OfflineSlide(this); this._slides.push(s); return s; }

    _buildEntries() {
      const entries = [];
      const slideOverrides = this._slides.map((_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('\n  ');
      entries.push({ name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>${slideOverrides}</Types>` });
      entries.push({ name: '_rels/.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>` });
      const nowIso = new Date().toISOString();
      entries.push({ name: 'docProps/core.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${escXml(this.title)}</dc:title><dc:creator>${escXml(this.author)}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified></cp:coreProperties>` });
      entries.push({ name: 'docProps/app.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>ProposalForge AI Offline Studio</Application><Slides>${this._slides.length}</Slides></Properties>` });
      const sldIds = this._slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join('');
      entries.push({ name: 'ppt/presentation.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${sldIds}</p:sldIdLst><p:sldSz cx="9144000" cy="5143500" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>` });
      const presRels = this._slides.map((_, i) => `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`).join('');
      entries.push({ name: 'ppt/_rels/presentation.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>${presRels}</Relationships>` });
      entries.push({ name: 'ppt/slideMasters/slideMaster1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>` });
      entries.push({ name: 'ppt/slideMasters/_rels/slideMaster1.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>` });
      entries.push({ name: 'ppt/slideLayouts/slideLayout1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>` });
      entries.push({ name: 'ppt/slideLayouts/_rels/slideLayout1.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>` });
      entries.push({ name: 'ppt/theme/theme1.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="ProposalForge"><a:themeElements><a:clrScheme name="ProposalForge"><a:dk1><a:srgbClr val="0F172A"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1E293B"/></a:dk2><a:lt2><a:srgbClr val="F8FAFC"/></a:lt2><a:accent1><a:srgbClr val="2563EB"/></a:accent1><a:accent2><a:srgbClr val="0D9488"/></a:accent2><a:accent3><a:srgbClr val="4F46E5"/></a:accent3><a:accent4><a:srgbClr val="D97706"/></a:accent4><a:accent5><a:srgbClr val="06B6D4"/></a:accent5><a:accent6><a:srgbClr val="8B5CF6"/></a:accent6><a:hlink><a:srgbClr val="2563EB"/></a:hlink><a:folHlink><a:srgbClr val="7C3AED"/></a:folHlink></a:clrScheme><a:fontScheme name="ProposalForge"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="ProposalForge"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="28575"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>` });
      this._slides.forEach((s, i) => {
        entries.push({ name: `ppt/slides/slide${i + 1}.xml`, data: s._toXml() });
        entries.push({ name: `ppt/slides/_rels/slide${i + 1}.xml.rels`, data: s._toRelsXml() });
      });
      this._media.forEach(m => entries.push({ name: `ppt/media/image${m.idx}.png`, data: m.bytes }));
      return entries;
    }

    async writeFile(opts) {
      const fileName = (opts && opts.fileName) || 'ProposalForge_Deck.pptx';
      const blob = new Blob([buildZip(this._buildEntries())], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fileName;
      document.body.appendChild(a); a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
      return fileName;
    }
  }
  global.PptxGenJS = OfflinePptxGenJS;
})(window);
