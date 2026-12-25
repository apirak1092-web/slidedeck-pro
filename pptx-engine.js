(() => {
  'use strict';

  // Client-side PPTX (Office Open XML) parser, Canvas 2D renderer & embedded video extractor
  const EMU_PER_PX = 9525; // 914400 EMU/inch / 96 px/inch
  const DEFAULT_W = 1280;
  const DEFAULT_H = 720;

  const MIME_MAP = {
    mp4: 'video/mp4',
    m4v: 'video/mp4',
    webm: 'video/webm',
    ogv: 'video/ogg',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    wmv: 'video/x-ms-wmv',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    bmp: 'image/bmp',
    svg: 'image/svg+xml'
  };

  function getMime(path, fallback = 'application/octet-stream') {
    const ext = String(path || '').split('.').pop().toLowerCase();
    return MIME_MAP[ext] || fallback;
  }

  function resolveZipPath(baseFile, target) {
    if (!target) return '';
    if (/^[a-z]+:/i.test(target)) return target;
    const baseParts = baseFile.split('/').slice(0, -1);
    const targetParts = target.replace(/^\/+/, '').split('/');
    const out = target.startsWith('/') ? [] : [...baseParts];
    for (const part of targetParts) {
      if (!part || part === '.') continue;
      if (part === '..') out.pop();
      else out.push(part);
    }
    return out.join('/');
  }

  function parseXml(str) {
    if (!str) return null;
    const doc = new DOMParser().parseFromString(str, 'application/xml');
    if (doc.querySelector('parsererror')) return null;
    return doc;
  }

  function directChildren(el, localName) {
    if (!el) return [];
    const res = [];
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === 1 && (!localName || n.localName === localName)) res.push(n);
    }
    return res;
  }

  function firstChild(el, localName) {
    if (!el) return null;
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === 1 && n.localName === localName) return n;
    }
    return null;
  }

  function findFirst(el, localName) {
    if (!el) return null;
    const list = el.getElementsByTagName('*');
    for (let i = 0; i < list.length; i++) {
      if (list[i].localName === localName) return list[i];
    }
    return null;
  }

  function findAll(el, localName) {
    if (!el) return [];
    const list = el.getElementsByTagName('*');
    const out = [];
    for (let i = 0; i < list.length; i++) {
      if (list[i].localName === localName) out.push(list[i]);
    }
    return out;
  }

  function getAttr(el, name) {
    if (!el) return '';
    const v = el.getAttribute(name);
    if (v !== null) return v;
    for (let i = 0; i < el.attributes.length; i++) {
      const a = el.attributes[i];
      if (a.localName === name) return a.value;
    }
    return '';
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function hexToRgb(hex) {
    const clean = String(hex || '000000').replace('#', '').padEnd(6, '0');
    const n = parseInt(clean.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function applyColorMods(hex, clrEl) {
    if (!hex) return null;
    let [r, g, b] = hexToRgb(hex);
    let alpha = 1;
    for (const child of directChildren(clrEl)) {
      const val = parseInt(getAttr(child, 'val') || '0', 10) / 100000;
      if (child.localName === 'alpha') alpha = clamp(val, 0, 1);
      else if (child.localName === 'lumMod') {
        r = Math.round(clamp(r * val, 0, 255));
        g = Math.round(clamp(g * val, 0, 255));
        b = Math.round(clamp(b * val, 0, 255));
      } else if (child.localName === 'lumOff') {
        const off = Math.round(val * 255);
        r = clamp(r + off, 0, 255);
        g = clamp(g + off, 0, 255);
        b = clamp(b + off, 0, 255);
      } else if (child.localName === 'tint') {
        r = Math.round(r + (255 - r) * (1 - val));
        g = Math.round(g + (255 - g) * (1 - val));
        b = Math.round(b + (255 - b) * (1 - val));
      } else if (child.localName === 'shade') {
        r = Math.round(r * val);
        g = Math.round(g * val);
        b = Math.round(b * val);
      }
    }
    return alpha < 0.999 ? `rgba(${r},${g},${b},${alpha.toFixed(3)})` : `rgb(${r},${g},${b})`;
  }

  function resolveColor(parentEl, themeColors) {
    if (!parentEl) return null;
    const srgb = firstChild(parentEl, 'srgbClr');
    if (srgb) return applyColorMods(getAttr(srgb, 'val'), srgb);
    const scheme = firstChild(parentEl, 'schemeClr');
    if (scheme) {
      const key = getAttr(scheme, 'val');
      const alias = { bg1: 'lt1', tx1: 'dk1', bg2: 'lt2', tx2: 'dk2' }[key] || key;
      const base = themeColors[alias] || (key === 'lt1' || key === 'bg1' ? 'FFFFFF' : '111111');
      return applyColorMods(base, scheme);
    }
    const sys = firstChild(parentEl, 'sysClr');
    if (sys) return applyColorMods(getAttr(sys, 'lastClr') || '111111', sys);
    return null;
  }

  function parseFill(containerEl, themeColors, rels, baseFile) {
    if (!containerEl) return null;
    if (firstChild(containerEl, 'noFill')) return { type: 'none' };
    const solid = firstChild(containerEl, 'solidFill');
    if (solid) {
      const color = resolveColor(solid, themeColors);
      if (color) return { type: 'solid', color };
    }
    const grad = firstChild(containerEl, 'gradFill');
    if (grad) {
      const gsLst = firstChild(grad, 'gsLst');
      const stops = directChildren(gsLst, 'gs').map((gs) => ({
        pos: clamp((parseInt(getAttr(gs, 'pos') || '0', 10)) / 100000, 0, 1),
        color: resolveColor(gs, themeColors) || '#ffffff'
      })).sort((a, b) => a.pos - b.pos);
      const lin = firstChild(grad, 'lin');
      const ang = lin ? (parseInt(getAttr(lin, 'ang') || '0', 10) / 60000) : 90;
      if (stops.length >= 2) return { type: 'gradient', stops, angle: ang };
    }
    const blipFill = firstChild(containerEl, 'blipFill');
    if (blipFill) {
      const blip = firstChild(blipFill, 'blip');
      const rId = getAttr(blip, 'embed') || getAttr(blip, 'link');
      if (rId && rels[rId]) {
        return { type: 'image', path: resolveZipPath(baseFile, rels[rId].target) };
      }
    }
    return null;
  }

  async function parseRels(zip, relsPath) {
    const map = {};
    const file = zip.file(relsPath);
    if (!file) return map;
    const doc = parseXml(await file.async('string'));
    if (!doc) return map;
    for (const rel of findAll(doc, 'Relationship')) {
      const id = getAttr(rel, 'Id');
      const target = getAttr(rel, 'Target');
      const type = getAttr(rel, 'Type');
      const targetMode = getAttr(rel, 'TargetMode');
      if (id) map[id] = { target, type, external: targetMode === 'External' };
    }
    return map;
  }

  async function parseThemeColors(zip) {
    const defaults = {
      dk1: '111111', lt1: 'FFFFFF', dk2: '1F2937', lt2: 'F3F4F6',
      accent1: '2563EB', accent2: 'DC2626', accent3: '16A34A',
      accent4: '9333EA', accent5: '0891B2', accent6: 'EA580C',
      hlink: '2563EB', folHlink: '7C3AED'
    };
    const themeFiles = Object.keys(zip.files).filter((k) => /^ppt\/theme\/theme\d*\.xml$/i.test(k));
    if (!themeFiles.length) return defaults;
    const doc = parseXml(await zip.file(themeFiles[0]).async('string'));
    if (!doc) return defaults;
    const clrScheme = findFirst(doc, 'clrScheme');
    if (!clrScheme) return defaults;
    for (const child of directChildren(clrScheme)) {
      const srgb = firstChild(child, 'srgbClr');
      const sys = firstChild(child, 'sysClr');
      const val = getAttr(srgb, 'val') || getAttr(sys, 'lastClr');
      if (val) defaults[child.localName] = val;
    }
    return defaults;
  }

  function parseXfrm(xfrmEl, parentTransform) {
    if (!xfrmEl) return null;
    const off = firstChild(xfrmEl, 'off');
    const ext = firstChild(xfrmEl, 'ext');
    if (!off || !ext) return null;
    let x = parseInt(getAttr(off, 'x') || '0', 10) / EMU_PER_PX;
    let y = parseInt(getAttr(off, 'y') || '0', 10) / EMU_PER_PX;
    let w = parseInt(getAttr(ext, 'cx') || '0', 10) / EMU_PER_PX;
    let h = parseInt(getAttr(ext, 'cy') || '0', 10) / EMU_PER_PX;
    const rot = parseInt(getAttr(xfrmEl, 'rot') || '0', 10) / 60000;
    const flipH = getAttr(xfrmEl, 'flipH') === '1';
    const flipV = getAttr(xfrmEl, 'flipV') === '1';

    if (parentTransform) {
      x = parentTransform.x + (x - parentTransform.chX) * parentTransform.sx;
      y = parentTransform.y + (y - parentTransform.chY) * parentTransform.sy;
      w = w * parentTransform.sx;
      h = h * parentTransform.sy;
    }
    return { x, y, w, h, rot, flipH, flipV };
  }

  function getDefRPr(container, lvl) {
    if (!container) return null;
    const lstStyle = firstChild(container, 'lstStyle');
    if (lstStyle) {
      const lvlTag = `lvl${(lvl || 0) + 1}pPr`;
      const lvlPPr = firstChild(lstStyle, lvlTag) || firstChild(lstStyle, 'defPPr');
      const rPr = firstChild(lvlPPr, 'defRPr');
      if (rPr) return rPr;
    }
    return null;
  }

  function parseParagraphs(txBody, themeColors, defaultFontSizePt = 14) {
    if (!txBody) return null;
    const bodyPr = firstChild(txBody, 'bodyPr');
    const anchor = getAttr(bodyPr, 'anchor') || 't'; // t | ctr | b
    const wrapMode = getAttr(bodyPr, 'wrap') || 'square'; // 'none' | 'square'
    const lInsAttr = getAttr(bodyPr, 'lIns');
    const tInsAttr = getAttr(bodyPr, 'tIns');
    const rInsAttr = getAttr(bodyPr, 'rIns');
    const bInsAttr = getAttr(bodyPr, 'bIns');
    const lIns = (lInsAttr !== '' ? parseInt(lInsAttr, 10) : 91440) / EMU_PER_PX;
    const tIns = (tInsAttr !== '' ? parseInt(tInsAttr, 10) : 45720) / EMU_PER_PX;
    const rIns = (rInsAttr !== '' ? parseInt(rInsAttr, 10) : 91440) / EMU_PER_PX;
    const bIns = (bInsAttr !== '' ? parseInt(bInsAttr, 10) : 45720) / EMU_PER_PX;

    const normAutofit = firstChild(bodyPr, 'normAutofit');
    const fontScale = normAutofit && getAttr(normAutofit, 'fontScale')
      ? clamp(parseInt(getAttr(normAutofit, 'fontScale'), 10) / 100000, 0.35, 1.5)
      : 1;
    const lnSpcReduction = normAutofit && getAttr(normAutofit, 'lnSpcReduction')
      ? clamp(parseInt(getAttr(normAutofit, 'lnSpcReduction'), 10) / 100000, 0, 0.4)
      : 0;

    const paragraphs = [];
    let autoNumCounter = 0;

    for (const pEl of directChildren(txBody, 'p')) {
      const pPr = firstChild(pEl, 'pPr');
      const algn = getAttr(pPr, 'algn') || 'l';
      const lvl = parseInt(getAttr(pPr, 'lvl') || '0', 10);
      const pDefRPr = firstChild(pPr, 'defRPr') || getDefRPr(txBody, lvl);
      const pDefSzAttr = getAttr(pDefRPr, 'sz');
      const pDefaultPt = pDefSzAttr ? (parseInt(pDefSzAttr, 10) / 100) : defaultFontSizePt;
      const pDefColor = resolveColor(firstChild(pDefRPr, 'solidFill'), themeColors);

      // Line spacing if specified in <a:lnSpc><a:spcPct val="..."/>
      let lineMult = 1.22 - lnSpcReduction;
      const lnSpc = firstChild(pPr, 'lnSpc');
      const spcPct = firstChild(lnSpc, 'spcPct');
      if (spcPct && getAttr(spcPct, 'val')) {
        lineMult = clamp((parseInt(getAttr(spcPct, 'val'), 10) / 100000) * 1.15, 0.9, 2.2);
      }

      const hasBuNone = !!firstChild(pPr, 'buNone');
      const buCharEl = firstChild(pPr, 'buChar');
      const buAutoEl = firstChild(pPr, 'buAutoNum');
      let bullet = '';
      if (!hasBuNone) {
        if (buCharEl) bullet = `${getAttr(buCharEl, 'char') || '•'} `;
        else if (buAutoEl) {
          autoNumCounter++;
          bullet = `${autoNumCounter}. `;
        }
      }

      const rawRuns = [];
      for (const child of directChildren(pEl)) {
        if (child.localName === 'r') {
          const rPr = firstChild(child, 'rPr');
          const tEl = firstChild(child, 't');
          const text = tEl ? (tEl.textContent || '') : '';
          if (!text) continue;
          const szAttr = getAttr(rPr, 'sz');
          const fontSizePt = (szAttr ? parseInt(szAttr, 10) / 100 : pDefaultPt) * fontScale;
          const bold = getAttr(rPr, 'b') === '1' || getAttr(rPr, 'b') === 'true' || (!rPr && getAttr(pDefRPr, 'b') === '1');
          const italic = getAttr(rPr, 'i') === '1' || getAttr(rPr, 'i') === 'true';
          const underline = getAttr(rPr, 'u') && getAttr(rPr, 'u') !== 'none';
          const solidFill = firstChild(rPr, 'solidFill');
          const color = resolveColor(solidFill, themeColors) || pDefColor || null;
          const cs = firstChild(rPr, 'cs');
          const latin = firstChild(rPr, 'latin');
          const fontFamily = getAttr(cs, 'typeface') || getAttr(latin, 'typeface') || '';
          rawRuns.push({ text, fontSizePt, bold, italic, underline, color, fontFamily });
        } else if (child.localName === 'br') {
          rawRuns.push({ text: '\n', fontSizePt: pDefaultPt * fontScale, bold: false, italic: false, underline: false, color: pDefColor, fontFamily: '' });
        } else if (child.localName === 'fld') {
          const tEl = firstChild(child, 't');
          if (tEl && tEl.textContent) {
            rawRuns.push({ text: tEl.textContent, fontSizePt: pDefaultPt * fontScale, bold: false, italic: false, underline: false, color: pDefColor, fontFamily: '' });
          }
        }
      }

      // Merge adjacent runs with identical styling so Thai vowels/tone marks stay attached to their base consonant
      const runs = [];
      for (const r of rawRuns) {
        const prev = runs[runs.length - 1];
        if (
          prev &&
          r.text !== '\n' &&
          prev.text !== '\n' &&
          Math.abs(prev.fontSizePt - r.fontSizePt) < 0.05 &&
          prev.bold === r.bold &&
          prev.italic === r.italic &&
          prev.underline === r.underline &&
          prev.color === r.color &&
          prev.fontFamily === r.fontFamily
        ) {
          prev.text += r.text;
        } else {
          runs.push({ ...r });
        }
      }

      if (bullet && runs.length > 0) {
        runs[0] = { ...runs[0], text: bullet + runs[0].text };
      }
      paragraphs.push({ algn, lvl, lineMult, runs });
    }
    return { anchor, wrapMode, lIns, tIns, rIns, bIns, paragraphs };
  }

  function parseTable(graphicFrame, xfrm, themeColors) {
    const tbl = findFirst(graphicFrame, 'tbl');
    if (!tbl) return null;
    const gridCols = findAll(firstChild(tbl, 'tblGrid'), 'gridCol').map((c) => parseInt(getAttr(c, 'w') || '0', 10) / EMU_PER_PX);
    const totalGridW = gridCols.reduce((a, b) => a + b, 0) || xfrm.w || 1;
    const colRatios = gridCols.length ? gridCols.map((w) => w / totalGridW) : [];

    const rows = directChildren(tbl, 'tr').map((tr) => {
      const rowH = parseInt(getAttr(tr, 'h') || '0', 10) / EMU_PER_PX;
      const cells = directChildren(tr, 'tc').map((tc) => {
        const tcPr = firstChild(tc, 'tcPr');
        const fill = parseFill(tcPr, themeColors, {}, '');
        const txBody = firstChild(tc, 'txBody');
        const textBox = parseParagraphs(txBody, themeColors, 12);
        return {
          fill: fill && fill.type === 'solid' ? fill.color : null,
          textBox,
          gridSpan: parseInt(getAttr(tc, 'gridSpan') || '1', 10),
          hMerge: getAttr(tc, 'hMerge') === '1',
          vMerge: getAttr(tc, 'vMerge') === '1'
        };
      });
      return { h: rowH, cells };
    });
    return { type: 'table', xfrm, colRatios, rows };
  }

  function parseSpTree(spTree, themeColors, rels, baseFile, parentTransform, elements, videos, slideW, slideH) {
    if (!spTree) return;
    for (const node of directChildren(spTree)) {
      const tag = node.localName;

      if (tag === 'grpSp') {
        const grpSpPr = firstChild(node, 'grpSpPr');
        const xfrmEl = firstChild(grpSpPr, 'xfrm');
        const off = firstChild(xfrmEl, 'off');
        const ext = firstChild(xfrmEl, 'ext');
        const chOff = firstChild(xfrmEl, 'chOff');
        const chExt = firstChild(xfrmEl, 'chExt');
        let nextTransform = parentTransform;
        if (off && ext && chOff && chExt) {
          let gx = parseInt(getAttr(off, 'x') || '0', 10) / EMU_PER_PX;
          let gy = parseInt(getAttr(off, 'y') || '0', 10) / EMU_PER_PX;
          let gw = parseInt(getAttr(ext, 'cx') || '0', 10) / EMU_PER_PX;
          let gh = parseInt(getAttr(ext, 'cy') || '0', 10) / EMU_PER_PX;
          if (parentTransform) {
            gx = parentTransform.x + (gx - parentTransform.chX) * parentTransform.sx;
            gy = parentTransform.y + (gy - parentTransform.chY) * parentTransform.sy;
            gw *= parentTransform.sx;
            gh *= parentTransform.sy;
          }
          const chX = parseInt(getAttr(chOff, 'x') || '0', 10) / EMU_PER_PX;
          const chY = parseInt(getAttr(chOff, 'y') || '0', 10) / EMU_PER_PX;
          const chW = Math.max(1, parseInt(getAttr(chExt, 'cx') || '1', 10) / EMU_PER_PX);
          const chH = Math.max(1, parseInt(getAttr(chExt, 'cy') || '1', 10) / EMU_PER_PX);
          nextTransform = { x: gx, y: gy, chX, chY, sx: gw / chW, sy: gh / chH };
        }
        parseSpTree(node, themeColors, rels, baseFile, nextTransform, elements, videos, slideW, slideH);
        continue;
      }

      if (tag === 'pic') {
        const spPr = firstChild(node, 'spPr');
        const xfrm = parseXfrm(firstChild(spPr, 'xfrm'), parentTransform);
        if (!xfrm || xfrm.w <= 0 || xfrm.h <= 0) continue;

        const blipFill = firstChild(node, 'blipFill');
        const blip = firstChild(blipFill, 'blip');
        const imgRId = getAttr(blip, 'embed') || getAttr(blip, 'link');
        const imgPath = (imgRId && rels[imgRId] && !rels[imgRId].external)
          ? resolveZipPath(baseFile, rels[imgRId].target)
          : '';

        // Detect embedded video inside <p:nvPicPr><p:nvPr>
        const nvPicPr = firstChild(node, 'nvPicPr');
        const nvPr = firstChild(nvPicPr, 'nvPr');
        const cNvPr = firstChild(nvPicPr, 'cNvPr');
        const picName = getAttr(cNvPr, 'name') || 'Video';

        let videoRId = '';
        if (nvPr) {
          const mediaEl = findFirst(nvPr, 'media');
          const videoFileEl = firstChild(nvPr, 'videoFile');
          const quickTimeEl = firstChild(nvPr, 'quickTimeFile');
          videoRId =
            getAttr(mediaEl, 'embed') ||
            getAttr(mediaEl, 'link') ||
            getAttr(videoFileEl, 'link') ||
            getAttr(videoFileEl, 'embed') ||
            getAttr(quickTimeEl, 'link') ||
            '';
        }

        const rel = videoRId ? rels[videoRId] : null;
        if (rel && !rel.external && rel.target) {
          const videoPath = resolveZipPath(baseFile, rel.target);
          const videoIdx = videos.length;
          videos.push({
            id: `vid_${videoIdx}`,
            index: videoIdx,
            name: picName,
            path: videoPath,
            posterPath: imgPath,
            mime: getMime(videoPath, 'video/mp4'),
            nx: clamp(xfrm.x / Math.max(1, slideW), 0, 1),
            ny: clamp(xfrm.y / Math.max(1, slideH), 0, 1),
            nw: clamp(xfrm.w / Math.max(1, slideW), 0.02, 1),
            nh: clamp(xfrm.h / Math.max(1, slideH), 0.02, 1),
            xfrm
          });
          // Also draw poster/video placeholder on canvas for thumbnails & mobile preview
          elements.push({ type: 'videoPoster', xfrm, imgPath, name: picName });
        } else if (imgPath) {
          elements.push({ type: 'image', xfrm, imgPath });
        }
        continue;
      }

      if (tag === 'cxnSp') {
        const spPr = firstChild(node, 'spPr');
        const xfrm = parseXfrm(firstChild(spPr, 'xfrm'), parentTransform);
        if (!xfrm) continue;
        const ln = firstChild(spPr, 'ln');
        if (ln && !firstChild(ln, 'noFill')) {
          const lnSolid = firstChild(ln, 'solidFill');
          const lnColor = resolveColor(lnSolid, themeColors) || '#111111';
          const lnW = Math.max(1, parseInt(getAttr(ln, 'w') || '12700', 10) / EMU_PER_PX);
          elements.push({ type: 'line', xfrm, stroke: { color: lnColor, width: lnW } });
        }
        continue;
      }

      if (tag === 'sp') {
        const spPr = firstChild(node, 'spPr');
        const nvSpPr = firstChild(node, 'nvSpPr');
        const ph = findFirst(nvSpPr, 'ph');
        const phType = getAttr(ph, 'type');

        let xfrm = parseXfrm(firstChild(spPr, 'xfrm'), parentTransform);
        // Fallback placeholder positions if slide inherits layout geometry
        if (!xfrm && phType) {
          if (phType === 'title' || phType === 'ctrTitle') {
            xfrm = { x: slideW * 0.07, y: slideH * 0.08, w: slideW * 0.86, h: slideH * 0.18, rot: 0 };
          } else if (phType === 'subTitle') {
            xfrm = { x: slideW * 0.1, y: slideH * 0.32, w: slideW * 0.8, h: slideH * 0.25, rot: 0 };
          } else if (phType === 'body') {
            xfrm = { x: slideW * 0.07, y: slideH * 0.28, w: slideW * 0.86, h: slideH * 0.62, rot: 0 };
          }
        }
        if (!xfrm || (xfrm.w <= 0 && xfrm.h <= 0)) continue;

        const prstGeom = firstChild(spPr, 'prstGeom');
        const geom = getAttr(prstGeom, 'prst') || 'rect';
        const ln = firstChild(spPr, 'ln');
        let stroke = null;
        if (ln && !firstChild(ln, 'noFill')) {
          const lnSolid = firstChild(ln, 'solidFill');
          const lnColor = resolveColor(lnSolid, themeColors);
          const lnW = Math.max(1, parseInt(getAttr(ln, 'w') || '12700', 10) / EMU_PER_PX);
          if (lnColor) stroke = { color: lnColor, width: lnW };
        }

        if (geom === 'line' || geom === 'straightConnector1') {
          if (stroke) elements.push({ type: 'line', xfrm, stroke });
          continue;
        }
        if (xfrm.w <= 0 || xfrm.h <= 0) continue;

        const fill = parseFill(spPr, themeColors, rels, baseFile);
        const defaultPt = (phType === 'title' || phType === 'ctrTitle') ? 28 : (phType === 'subTitle' ? 20 : 14);
        const txBody = firstChild(node, 'txBody');
        const textBox = parseParagraphs(txBody, themeColors, defaultPt);

        elements.push({ type: 'shape', xfrm, geom, fill, stroke, textBox });
        continue;
      }

      if (tag === 'graphicFrame') {
        const xfrm = parseXfrm(firstChild(node, 'xfrm'), parentTransform);
        if (!xfrm) continue;
        const tblEl = parseTable(node, xfrm, themeColors);
        if (tblEl) elements.push(tblEl);
      }
    }
  }

  function splitGraphemes(str) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const seg = new Intl.Segmenter('th', { granularity: 'grapheme' });
      return Array.from(seg.segment(str), (s) => s.segment);
    }
    // Fallback: attach Thai combining marks to their preceding base consonant
    const clusters = [];
    for (const ch of str) {
      if (clusters.length > 0 && /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0300-\u036F]/.test(ch)) {
        clusters[clusters.length - 1] += ch;
      } else {
        clusters.push(ch);
      }
    }
    return clusters;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function applyFillStyle(ctx, fill, x, y, w, h, imgCache) {
    if (!fill || fill.type === 'none') return false;
    if (fill.type === 'solid') {
      ctx.fillStyle = fill.color;
      return true;
    }
    if (fill.type === 'gradient' && fill.stops?.length >= 2) {
      const rad = ((fill.angle || 0) * Math.PI) / 180;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const dx = Math.cos(rad) * (w / 2);
      const dy = Math.sin(rad) * (h / 2);
      const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
      fill.stops.forEach((s) => grad.addColorStop(s.pos, s.color));
      ctx.fillStyle = grad;
      return true;
    }
    if (fill.type === 'image' && fill.path) {
      const img = imgCache.get(fill.path);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x, y, w, h);
      }
      return false;
    }
    return false;
  }

  function drawTextBox(ctx, textBox, x, y, w, h, defaultColor = '#111111') {
    if (!textBox || !textBox.paragraphs?.length) return;
    const padL = Math.min(textBox.lIns || 0, w * 0.2);
    const padR = Math.min(textBox.rIns || 0, w * 0.2);
    const padT = Math.min(textBox.tIns || 0, h * 0.2);
    const padB = Math.min(textBox.bIns || 0, h * 0.2);
    const noWrap = textBox.wrapMode === 'none';
    const maxW = noWrap ? 99999 : Math.max(12, w - padL - padR);

    const wrappedLines = [];
    for (const p of textBox.paragraphs) {
      const indent = (p.lvl || 0) * 18;
      const availW = noWrap ? 99999 : Math.max(12, maxW - indent);
      const lineMult = p.lineMult || 1.22;
      if (!p.runs.length) {
        wrappedLines.push({ algn: p.algn, indent, lineH: 16, segs: [] });
        continue;
      }

      let curSegs = [];
      let curW = 0;
      let curMaxPx = 12;

      const addSeg = (text, fontStr, color, underline, fontPx) => {
        const prev = curSegs[curSegs.length - 1];
        if (prev && prev.fontStr === fontStr && prev.color === color && prev.underline === underline) {
          prev.text += text;
          ctx.font = fontStr;
          const nextW = ctx.measureText(prev.text).width;
          curW += (nextW - prev.w);
          prev.w = nextW;
        } else {
          ctx.font = fontStr;
          const tw = ctx.measureText(text).width;
          curSegs.push({ text, fontStr, color, underline, w: tw, fontPx });
          curW += tw;
        }
        curMaxPx = Math.max(curMaxPx, fontPx);
      };

      const pushLine = () => {
        wrappedLines.push({ algn: p.algn, indent, lineH: curMaxPx * lineMult, segs: curSegs });
        curSegs = [];
        curW = 0;
        curMaxPx = 12;
      };

      for (const run of p.runs) {
        if (run.text === '\n') {
          pushLine();
          continue;
        }
        const fontPx = Math.max(7, run.fontSizePt * (96 / 72));
        const fontStr = `${run.italic ? 'italic ' : ''}${run.bold ? '700 ' : '400 '}${fontPx.toFixed(1)}px ${run.fontFamily ? `"${run.fontFamily}", ` : ''}"Noto Sans Thai", "Inter", sans-serif`;
        ctx.font = fontStr;
        const color = run.color || defaultColor;

        if (noWrap) {
          addSeg(run.text, fontStr, color, run.underline, fontPx);
          continue;
        }

        const parts = run.text.split(/(\s+)/);
        for (const part of parts) {
          if (!part) continue;
          const pw = ctx.measureText(part).width;
          if (curW + pw <= availW) {
            addSeg(part, fontStr, color, run.underline, fontPx);
          } else if (pw > availW) {
            // Wrap long unspaced Thai/URL words by grapheme cluster (never splits Thai vowels/tones!)
            const clusters = splitGraphemes(part);
            let chunk = '';
            for (const g of clusters) {
              const testW = ctx.measureText(chunk + g).width;
              if (curW + testW > availW && (chunk || curSegs.length > 0)) {
                if (chunk) addSeg(chunk, fontStr, color, run.underline, fontPx);
                pushLine();
                chunk = g;
              } else {
                chunk += g;
              }
            }
            if (chunk) addSeg(chunk, fontStr, color, run.underline, fontPx);
          } else {
            if (curSegs.length > 0) pushLine();
            const trimmed = part.trimStart();
            if (trimmed) addSeg(trimmed, fontStr, color, run.underline, fontPx);
          }
        }
      }
      if (curSegs.length > 0) pushLine();
    }

    const totalH = wrappedLines.reduce((sum, l) => sum + l.lineH, 0);
    let drawY = y + padT;
    if (textBox.anchor === 'ctr') {
      drawY = y + padT + (h - padT - padB - totalH) / 2;
    } else if (textBox.anchor === 'b') {
      drawY = y + h - padB - totalH;
    }

    ctx.save();
    ctx.textBaseline = 'alphabetic';

    for (const line of wrappedLines) {
      const lineW = line.segs.reduce((sum, s) => sum + s.w, 0);
      let drawX = x + padL + line.indent;
      if (line.algn === 'ctr') {
        drawX = noWrap
          ? x + (w - lineW) / 2
          : x + padL + line.indent + (maxW - line.indent - lineW) / 2;
      } else if (line.algn === 'r') {
        drawX = x + w - padR - lineW;
      }

      const baselineY = drawY + line.lineH * 0.78;
      for (const seg of line.segs) {
        ctx.font = seg.fontStr;
        ctx.fillStyle = seg.color;
        ctx.fillText(seg.text, drawX, baselineY);
        if (seg.underline) {
          ctx.fillRect(drawX, baselineY + 2, seg.w, Math.max(1, seg.fontPx * 0.06));
        }
        drawX += seg.w;
      }
      drawY += line.lineH;
    }
    ctx.restore();
  }

  function loadImageFromBlob(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    });
  }

  async function loadPptx(arrayBuffer) {
    if (!window.JSZip) throw new Error('JSZip ยังโหลดไม่เสร็จ');
    const zip = await window.JSZip.loadAsync(arrayBuffer);
    const themeColors = await parseThemeColors(zip);

    const presFile = zip.file('ppt/presentation.xml');
    if (!presFile) throw new Error('ไฟล์ PPTX ไม่ถูกต้อง (ไม่พบ ppt/presentation.xml)');
    const presDoc = parseXml(await presFile.async('string'));
    const presRels = await parseRels(zip, 'ppt/_rels/presentation.xml.rels');

    const sldSz = findFirst(presDoc, 'sldSz');
    const slideW = sldSz ? Math.round(parseInt(getAttr(sldSz, 'cx') || '12192000', 10) / EMU_PER_PX) : DEFAULT_W;
    const slideH = sldSz ? Math.round(parseInt(getAttr(sldSz, 'cy') || '6858000', 10) / EMU_PER_PX) : DEFAULT_H;

    // Ordered slide paths
    let slidePaths = [];
    const sldIdLst = findFirst(presDoc, 'sldIdLst');
    if (sldIdLst) {
      for (const sldId of directChildren(sldIdLst, 'sldId')) {
        const rId = getAttr(sldId, 'id');
        if (rId && presRels[rId]) {
          slidePaths.push(resolveZipPath('ppt/presentation.xml', presRels[rId].target));
        }
      }
    }
    if (!slidePaths.length) {
      slidePaths = Object.keys(zip.files)
        .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
        .sort((a, b) => {
          const na = parseInt(a.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
          const nb = parseInt(b.match(/slide(\d+)\.xml/i)?.[1] || '0', 10);
          return na - nb;
        });
    }

    const objectUrls = [];
    const imageCache = new Map(); // zipPath -> HTMLImageElement
    const videoUrlCache = new Map(); // zipPath -> objectURL

    async function ensureImage(zipPath) {
      if (!zipPath) return null;
      if (imageCache.has(zipPath)) return imageCache.get(zipPath);
      const zf = zip.file(zipPath);
      if (!zf) return null;
      const blob = new Blob([await zf.async('uint8array')], { type: getMime(zipPath, 'image/png') });
      const loaded = await loadImageFromBlob(blob);
      if (loaded) {
        objectUrls.push(loaded.url);
        imageCache.set(zipPath, loaded.img);
        return loaded.img;
      }
      return null;
    }

    async function ensureVideoUrl(zipPath) {
      if (!zipPath) return '';
      if (videoUrlCache.has(zipPath)) return videoUrlCache.get(zipPath);
      const zf = zip.file(zipPath);
      if (!zf) return '';
      const blob = new Blob([await zf.async('uint8array')], { type: getMime(zipPath, 'video/mp4') });
      const url = URL.createObjectURL(blob);
      objectUrls.push(url);
      videoUrlCache.set(zipPath, url);
      return url;
    }

    const slides = [];
    for (let idx = 0; idx < slidePaths.length; idx++) {
      const sPath = slidePaths[idx];
      const zf = zip.file(sPath);
      if (!zf) continue;
      const sDoc = parseXml(await zf.async('string'));
      const relsPath = sPath.replace(/([^/]+)$/, '_rels/$1.rels');
      const rels = await parseRels(zip, relsPath);

      const cSld = findFirst(sDoc, 'cSld');
      const bgEl = firstChild(cSld, 'bg');
      const bgPr = firstChild(bgEl, 'bgPr');
      let background = parseFill(bgPr, themeColors, rels, sPath);

      // Fallback background from slideLayout if slide has no explicit background
      if (!background) {
        const layoutRel = Object.values(rels).find((r) => r.type && r.type.endsWith('/slideLayout'));
        if (layoutRel && !layoutRel.external) {
          const lPath = resolveZipPath(sPath, layoutRel.target);
          const lzf = zip.file(lPath);
          if (lzf) {
            const lDoc = parseXml(await lzf.async('string'));
            const lRels = await parseRels(zip, lPath.replace(/([^/]+)$/, '_rels/$1.rels'));
            const lBg = firstChild(findFirst(lDoc, 'cSld'), 'bg');
            background = parseFill(firstChild(lBg, 'bgPr'), themeColors, lRels, lPath);
          }
        }
      }

      const elements = [];
      const videos = [];
      const spTree = firstChild(cSld, 'spTree');
      parseSpTree(spTree, themeColors, rels, sPath, null, elements, videos, slideW, slideH);

      // Preload slide images & extract video Blob URLs
      if (background && background.type === 'image') await ensureImage(background.path);
      for (const el of elements) {
        if (el.imgPath) await ensureImage(el.imgPath);
        if (el.fill && el.fill.type === 'image') await ensureImage(el.fill.path);
      }
      for (const v of videos) {
        v.src = await ensureVideoUrl(v.path);
        if (v.posterPath) {
          const pImg = await ensureImage(v.posterPath);
          v.posterUrl = pImg ? pImg.src : '';
        } else {
          v.posterUrl = '';
        }
      }

      // Extract speaker notes if present
      let notes = '';
      const notesRel = Object.values(rels).find((r) => r.type && r.type.endsWith('/notesSlide'));
      if (notesRel && !notesRel.external) {
        const nPath = resolveZipPath(sPath, notesRel.target);
        const nzf = zip.file(nPath);
        if (nzf) {
          const nDoc = parseXml(await nzf.async('string'));
          const spList = findAll(nDoc, 'sp');
          for (const sp of spList) {
            const ph = findFirst(sp, 'ph');
            if (getAttr(ph, 'type') === 'body') {
              const txt = findAll(sp, 't').map((t) => t.textContent || '').join('');
              if (txt.trim()) notes = txt.trim();
            }
          }
        }
      }

      slides.push({ index: idx + 1, background, elements, videos, notes });
    }

    function renderSlideToCanvas(pageNum, ctx, targetW, targetH) {
      const slide = slides[clamp(pageNum, 1, slides.length) - 1];
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      if (!slide) {
        ctx.restore();
        return;
      }

      const sx = targetW / Math.max(1, slideW);
      const sy = targetH / Math.max(1, slideH);
      ctx.scale(sx, sy);

      // 1. Background
      if (slide.background) {
        if (applyFillStyle(ctx, slide.background, 0, 0, slideW, slideH, imageCache)) {
          ctx.fillRect(0, 0, slideW, slideH);
        }
      }

      // 2. Elements in z-order
      for (const el of slide.elements) {
        const { x, y, w, h, rot, flipH, flipV } = el.xfrm;
        ctx.save();
        if (rot || flipH || flipV) {
          ctx.translate(x + w / 2, y + h / 2);
          if (rot) ctx.rotate((rot * Math.PI) / 180);
          if (flipH || flipV) ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
          ctx.translate(-(x + w / 2), -(y + h / 2));
        }

        if (el.type === 'image') {
          const img = imageCache.get(el.imgPath);
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, x, y, w, h);
          }
        } else if (el.type === 'videoPoster') {
          const img = el.imgPath ? imageCache.get(el.imgPath) : null;
          if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, x, y, w, h);
          } else {
            ctx.fillStyle = '#18181b';
            ctx.fillRect(x, y, w, h);
          }
          // Subtle play badge on canvas fallback (visible in thumbnails & mobile preview)
          const r = Math.max(18, Math.min(38, Math.min(w, h) * 0.16));
          const cx = x + w / 2;
          const cy = y + h / 2;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(cx - r * 0.28, cy - r * 0.42);
          ctx.lineTo(cx + r * 0.48, cy);
          ctx.lineTo(cx - r * 0.28, cy + r * 0.42);
          ctx.closePath();
          ctx.fill();
        } else if (el.type === 'line' && el.stroke) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + w, y + h);
          ctx.strokeStyle = el.stroke.color;
          ctx.lineWidth = el.stroke.width;
          ctx.stroke();
        } else if (el.type === 'shape') {
          const drawPath = () => {
            if (el.geom === 'ellipse') {
              ctx.beginPath();
              ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
            } else if (el.geom === 'roundRect') {
              drawRoundedRect(ctx, x, y, w, h, Math.min(w, h) * 0.12);
            } else {
              ctx.beginPath();
              ctx.rect(x, y, w, h);
            }
          };

          if (el.fill && el.fill.type !== 'none') {
            if (el.fill.type === 'image') {
              ctx.save();
              drawPath();
              ctx.clip();
              applyFillStyle(ctx, el.fill, x, y, w, h, imageCache);
              ctx.restore();
            } else if (applyFillStyle(ctx, el.fill, x, y, w, h, imageCache)) {
              drawPath();
              ctx.fill();
            }
          }
          if (el.stroke) {
            drawPath();
            ctx.strokeStyle = el.stroke.color;
            ctx.lineWidth = el.stroke.width;
            ctx.stroke();
          }
          if (el.textBox) {
            drawTextBox(ctx, el.textBox, x, y, w, h, '#111111');
          }
        } else if (el.type === 'table') {
          const totalH = el.rows.reduce((s, r) => s + (r.h || 36), 0) || h;
          const hScale = h / Math.max(1, totalH);
          let curY = y;
          for (const row of el.rows) {
            const rh = (row.h || 36) * hScale;
            let curX = x;
            const colCount = Math.max(1, row.cells.length);
            row.cells.forEach((cell, cIdx) => {
              const ratio = el.colRatios[cIdx] || (1 / colCount);
              const cw = w * ratio;
              if (cell.fill) {
                ctx.fillStyle = cell.fill;
                ctx.fillRect(curX, curY, cw, rh);
              }
              ctx.strokeStyle = '#d4d4d8';
              ctx.lineWidth = 1;
              ctx.strokeRect(curX, curY, cw, rh);
              if (cell.textBox) drawTextBox(ctx, cell.textBox, curX, curY, cw, rh, '#111111');
              curX += cw;
            });
            curY += rh;
          }
        }
        ctx.restore();
      }

      ctx.restore();
    }

    return {
      type: 'pptx',
      numPages: slides.length,
      slideWidth: slideW,
      slideHeight: slideH,
      slides,
      getSlideVideos(pageNum) {
        const s = slides[clamp(pageNum, 1, slides.length) - 1];
        return s ? s.videos : [];
      },
      getSlideNotes(pageNum) {
        const s = slides[clamp(pageNum, 1, slides.length) - 1];
        return s ? (s.notes || '') : '';
      },
      renderSlideToCanvas,
      destroy() {
        objectUrls.forEach((u) => {
          try { URL.revokeObjectURL(u); } catch (_) {}
        });
        objectUrls.length = 0;
        imageCache.clear();
        videoUrlCache.clear();
      }
    };
  }

  window.SlideDeckPptx = { loadPptx };
})();
