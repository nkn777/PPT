/* ProposalForge AI — 100% Offline CSV & Excel (.xlsx) Reader (MIT) */
(function (global) {
  function inflateRaw(data) {
    let pos = 0, bitBuf = 0, bitCnt = 0;
    const out = [];
    function bits(n) {
      while (bitCnt < n) {
        if (pos >= data.length) throw new Error('Unexpected end of deflate stream');
        bitBuf |= data[pos++] << bitCnt;
        bitCnt += 8;
      }
      const v = bitBuf & ((1 << n) - 1);
      bitBuf >>>= n;
      bitCnt -= n;
      return v;
    }
    function buildTree(lengths) {
      let maxBits = 0;
      for (let i = 0; i < lengths.length; i++) if (lengths[i] > maxBits) maxBits = lengths[i];
      const blCount = new Int32Array(maxBits + 1);
      for (let i = 0; i < lengths.length; i++) if (lengths[i] > 0) blCount[lengths[i]]++;
      const nextCode = new Int32Array(maxBits + 1);
      let code = 0;
      for (let b = 1; b <= maxBits; b++) { code = (code + blCount[b - 1]) << 1; nextCode[b] = code; }
      const table = new Map();
      for (let sym = 0; sym < lengths.length; sym++) {
        const len = lengths[sym];
        if (len > 0) table.set((len << 16) | nextCode[len]++, sym);
      }
      return { table, maxBits };
    }
    function decode(tree) {
      let code = 0;
      for (let len = 1; len <= tree.maxBits; len++) {
        code = (code << 1) | bits(1);
        const sym = tree.table.get((len << 16) | code);
        if (sym !== undefined) return sym;
      }
      throw new Error('Invalid Huffman code');
    }
    const fixedLitLen = new Uint8Array(288);
    for (let i = 0; i <= 143; i++) fixedLitLen[i] = 8;
    for (let i = 144; i <= 255; i++) fixedLitLen[i] = 9;
    for (let i = 256; i <= 279; i++) fixedLitLen[i] = 7;
    for (let i = 280; i <= 287; i++) fixedLitLen[i] = 8;
    const fixedLitTree = buildTree(fixedLitLen);
    const fixedDistTree = buildTree(new Uint8Array(32).fill(5));
    const lenBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const lenExtra = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const distBase = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    const distExtra = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    const clOrder = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];

    let bfinal = 0;
    while (!bfinal) {
      bfinal = bits(1);
      const btype = bits(2);
      if (btype === 0) {
        bitBuf = 0; bitCnt = 0;
        const len = data[pos] | (data[pos + 1] << 8);
        pos += 4;
        for (let i = 0; i < len; i++) out.push(data[pos++]);
      } else if (btype === 1 || btype === 2) {
        let litTree = fixedLitTree, distTree = fixedDistTree;
        if (btype === 2) {
          const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
          const clLens = new Uint8Array(19);
          for (let i = 0; i < hclen; i++) clLens[clOrder[i]] = bits(3);
          const clTree = buildTree(clLens);
          const allLens = new Uint8Array(hlit + hdist);
          let idx = 0;
          while (idx < allLens.length) {
            const sym = decode(clTree);
            if (sym < 16) allLens[idx++] = sym;
            else if (sym === 16) { const rep = bits(2) + 3, prev = allLens[idx - 1]; for (let r = 0; r < rep; r++) allLens[idx++] = prev; }
            else if (sym === 17) idx += bits(3) + 3;
            else idx += bits(7) + 11;
          }
          litTree = buildTree(allLens.subarray(0, hlit));
          distTree = buildTree(allLens.subarray(hlit));
        }
        while (true) {
          const sym = decode(litTree);
          if (sym < 256) out.push(sym);
          else if (sym === 256) break;
          else {
            const lIdx = sym - 257;
            const length = lenBase[lIdx] + bits(lenExtra[lIdx]);
            const dIdx = decode(distTree);
            const dist = distBase[dIdx] + bits(distExtra[dIdx]);
            for (let i = 0; i < length; i++) out.push(out[out.length - dist]);
          }
        }
      } else throw new Error('Invalid deflate block type');
    }
    return new Uint8Array(out);
  }

  function readZip(u8) {
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('Not a valid ZIP/XLSX archive');
    const cdOffset = view.getUint32(eocd + 16, true);
    const cdCount = view.getUint16(eocd + 10, true);
    const dec = new TextDecoder('utf-8');
    const files = {};
    let p = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      const method = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const lfhOffset = view.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      const lfhNameLen = view.getUint16(lfhOffset + 26, true);
      const lfhExtraLen = view.getUint16(lfhOffset + 28, true);
      const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
      const compBytes = u8.subarray(dataStart, dataStart + compSize);
      if (method === 0) files[name] = compBytes;
      else if (method === 8) files[name] = inflateRaw(compBytes);
    }
    return files;
  }

  function colToIndex(ref) {
    const letters = (ref.match(/^[A-Z]+/i) || ['A'])[0].toUpperCase();
    let idx = 0;
    for (let i = 0; i < letters.length; i++) idx = idx * 26 + (letters.charCodeAt(i) - 64);
    return idx - 1;
  }

  function parseXlsx(u8) {
    const files = readZip(u8);
    const dec = new TextDecoder('utf-8');
    const parser = new DOMParser();
    const sharedStrings = [];
    if (files['xl/sharedStrings.xml']) {
      const ssDoc = parser.parseFromString(dec.decode(files['xl/sharedStrings.xml']), 'application/xml');
      const sis = ssDoc.getElementsByTagName('si');
      for (let i = 0; i < sis.length; i++) {
        const ts = sis[i].getElementsByTagName('t');
        let txt = '';
        for (let j = 0; j < ts.length; j++) txt += ts[j].textContent || '';
        sharedStrings.push(txt);
      }
    }
    let sheetPath = 'xl/worksheets/sheet1.xml';
    if (!files[sheetPath]) {
      const found = Object.keys(files).find(k => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k));
      if (found) sheetPath = found;
    }
    if (!files[sheetPath]) throw new Error('No worksheet found in XLSX');
    const wsDoc = parser.parseFromString(dec.decode(files[sheetPath]), 'application/xml');
    const rowNodes = wsDoc.getElementsByTagName('row');
    const matrix = [];
    for (let i = 0; i < rowNodes.length; i++) {
      const cells = rowNodes[i].getElementsByTagName('c');
      const rowArr = [];
      for (let j = 0; j < cells.length; j++) {
        const c = cells[j];
        const rAttr = c.getAttribute('r') || '';
        const colIdx = rAttr ? colToIndex(rAttr) : j;
        const t = c.getAttribute('t');
        let val = '';
        if (t === 'inlineStr') {
          const ts = c.getElementsByTagName('t');
          for (let k = 0; k < ts.length; k++) val += ts[k].textContent || '';
        } else {
          const vNode = c.getElementsByTagName('v')[0];
          const raw = vNode ? vNode.textContent : '';
          if (t === 's') val = sharedStrings[parseInt(raw, 10)] ?? '';
          else if (t === 'b') val = raw === '1';
          else if (raw !== '' && !isNaN(Number(raw))) val = Number(raw);
          else val = raw;
        }
        rowArr[colIdx] = val;
      }
      if (rowArr.length > 0) {
        for (let k = 0; k < rowArr.length; k++) if (rowArr[k] === undefined) rowArr[k] = '';
        matrix.push(rowArr);
      }
    }
    return { SheetNames: ['Sheet1'], Sheets: { Sheet1: { __rows: matrix } } };
  }

  function coerceVal(s) {
    const trimmed = s.trim();
    if (trimmed !== '' && /^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
    return trimmed;
  }

  function parseCsv(text) {
    const clean = text.replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQuotes) {
        if (ch === '"' && clean[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else field += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(coerceVal(field)); field = ''; }
        else if (ch === '\r') { }
        else if (ch === '\n') { row.push(coerceVal(field)); rows.push(row); row = []; field = ''; }
        else field += ch;
      }
    }
    if (field.length > 0 || row.length > 0) { row.push(coerceVal(field)); rows.push(row); }
    return { SheetNames: ['Sheet1'], Sheets: { Sheet1: { __rows: rows } } };
  }

  global.XLSX = {
    read(data) {
      const u8 = data instanceof Uint8Array ? data : new Uint8Array(data);
      if (u8.length >= 4 && u8[0] === 0x50 && u8[1] === 0x4B) return parseXlsx(u8);
      return parseCsv(new TextDecoder('utf-8').decode(u8));
    },
    utils: { sheet_to_json(sheet) { return (sheet && sheet.__rows) ? sheet.__rows : []; } }
  };
})(window);
