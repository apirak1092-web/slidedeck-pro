(() => {
  'use strict';

  const PDF_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/';
  const DB_NAME = 'SlideDeckProDB';
  const DB_STORE = 'decks';
  const CHANNEL_NAME = 'slidedeck_pro_v1';
  const NOTES_KEY = 'slidedeck_notes_v1';
  const BASE_URL_KEY = 'slidedeck_qr_base_v1';
  const MAX_STAGE_CACHE = 4;
  const MAX_REMOTE_PREVIEW_CACHE = 16;
  const TRAIL_TTL_MS = 380;

  const $ = (id) => document.getElementById(id);
  const bc = ('BroadcastChannel' in window) ? new BroadcastChannel(CHANNEL_NAME) : null;

  const dom = {
    desktopApp: $('desktopApp'),
    remoteApp: $('remoteApp'),
    fileInput: $('fileInput'),
    btnAddFiles: $('btnAddFiles'),
    btnDetectScreens: $('btnDetectScreens'),
    btnWakeLock: $('btnWakeLock'),
    btnSlideSorter: $('btnSlideSorter'),
    btnMobileModal: $('btnMobileModal'),
    btnReviewerModal: $('btnReviewerModal'),
    reviewerCountBadge: $('reviewerCountBadge'),
    btnEnterRemote: $('btnEnterRemote'),
    deckCount: $('deckCount'),
    deckList: $('deckList'),
    slideListTitle: $('slideListTitle'),
    slideList: $('slideList'),
    stageDisplayLabel: $('stageDisplayLabel'),
    stageDeckLabel: $('stageDeckLabel'),
    stageLockBadge: $('stageLockBadge'),
    stageReviewerBar: $('stageReviewerBar'),
    stageReviewerLegend: $('stageReviewerLegend'),
    btnToggleReviewerStrokes: $('btnToggleReviewerStrokes'),
    stageWrap: $('stageWrap'),
    baseCanvas: $('baseCanvas'),
    stageVideoLayer: $('stageVideoLayer'),
    overlayCanvas: $('overlayCanvas'),
    emptyStage: $('emptyStage'),
    dropHint: $('dropHint'),
    btnPrev: $('btnPrev'),
    pageCounter: $('pageCounter'),
    btnNext: $('btnNext'),
    btnZoomOut: $('btnZoomOut'),
    btnZoomReset: $('btnZoomReset'),
    btnZoomIn: $('btnZoomIn'),
    btnVideoPlay: $('btnVideoPlay'),
    btnLaser: $('btnLaser'),
    desktopLaserStyle: $('desktopLaserStyle'),
    btnPen: $('btnPen'),
    btnUndo: $('btnUndo'),
    btnClearDraw: $('btnClearDraw'),
    btnLock: $('btnLock'),
    btnFullModal: $('btnFullModal'),
    displayCards: $('displayCards'),
    btnAddDisplay: $('btnAddDisplay'),
    nextPreviewCanvas: $('nextPreviewCanvas'),
    nextPreviewLabel: $('nextPreviewLabel'),
    timerText: $('timerText'),
    btnTimerToggle: $('btnTimerToggle'),
    btnTimerReset: $('btnTimerReset'),
    noteInput: $('noteInput'),
    fsModal: $('fsModal'),
    fsWrap: $('fsWrap'),
    fsBaseCanvas: $('fsBaseCanvas'),
    fsVideoLayer: $('fsVideoLayer'),
    fsOverlayCanvas: $('fsOverlayCanvas'),
    fsPageInfo: $('fsPageInfo'),
    fsPrev: $('fsPrev'),
    fsNext: $('fsNext'),
    fsVideoPlay: $('fsVideoPlay'),
    fsZoomOut: $('fsZoomOut'),
    fsZoomReset: $('fsZoomReset'),
    fsZoomIn: $('fsZoomIn'),
    fsLock: $('fsLock'),
    fsClose: $('fsClose'),
    sorterModal: $('sorterModal'),
    sorterTitle: $('sorterTitle'),
    sorterGrid: $('sorterGrid'),
    sorterClose: $('sorterClose'),
    mobileModal: $('mobileModal'),
    mobileClose: $('mobileClose'),
    qrBox: $('qrBox'),
    roomCodeText: $('roomCodeText'),
    peerStatusText: $('peerStatusText'),
    customBaseUrl: $('customBaseUrl'),
    btnApplyUrl: $('btnApplyUrl'),
    remoteUrlPreview: $('remoteUrlPreview'),
    btnCopyUrl: $('btnCopyUrl'),
    btnOpenRemoteSelf: $('btnOpenRemoteSelf'),
    // Teacher / Reviewer Modal
    reviewerModal: $('reviewerModal'),
    reviewerClose: $('reviewerClose'),
    rvQrBox: $('rvQrBox'),
    rvRoomCodeText: $('rvRoomCodeText'),
    rvPeerStatusText: $('rvPeerStatusText'),
    rvUrlPreview: $('rvUrlPreview'),
    btnCopyRvUrl: $('btnCopyRvUrl'),
    btnOpenRvSelf: $('btnOpenRvSelf'),
    btnClearAllRvStrokes: $('btnClearAllRvStrokes'),
    reviewerUserList: $('reviewerUserList'),
    toast: $('toast'),
    // Mobile Remote
    rmRoomStatus: $('rmRoomStatus'),
    rmReconnectBtn: $('rmReconnectBtn'),
    rmLayoutToggle: $('rmLayoutToggle'),
    rmBackToHost: $('rmBackToHost'),
    rmTargets: $('rmTargets'),
    rmJoinBox: $('rmJoinBox'),
    rmJoinInput: $('rmJoinInput'),
    rmJoinBtn: $('rmJoinBtn'),
    rmJoinError: $('rmJoinError'),
    rmModeControl: $('rmModeControl'),
    rmModeLaser: $('rmModeLaser'),
    rmModeNote: $('rmModeNote'),
    rmNoteDot: $('rmNoteDot'),
    rmLaserBar: $('rmLaserBar'),
    rmPreviewScroll: $('rmPreviewScroll'),
    rmScreenStack: $('rmScreenStack'),
    rmNotePanel: $('rmNotePanel'),
    rmNoteScreenLabel: $('rmNoteScreenLabel'),
    rmNoteText: $('rmNoteText'),
    rmPrev: $('rmPrev'),
    rmLock: $('rmLock'),
    rmNext: $('rmNext'),
    // Teacher / Reviewer App
    reviewerApp: $('reviewerApp'),
    rvStatus: $('rvStatus'),
    rvReconnectBtn: $('rvReconnectBtn'),
    rvDisplayTabs: $('rvDisplayTabs'),
    rvMyBadge: $('rvMyBadge'),
    rvMyColorDot: $('rvMyColorDot'),
    rvMyNameText: $('rvMyNameText'),
    rvJoinBox: $('rvJoinBox'),
    rvNameInput: $('rvNameInput'),
    rvJoinInput: $('rvJoinInput'),
    rvJoinBtn: $('rvJoinBtn'),
    rvJoinError: $('rvJoinError'),
    rvPrevSlide: $('rvPrevSlide'),
    rvSlideMeta: $('rvSlideMeta'),
    rvNextSlide: $('rvNextSlide'),
    rvFollowBtn: $('rvFollowBtn'),
    rvUsersBar: $('rvUsersBar'),
    rvZoomOut: $('rvZoomOut'),
    rvZoomReset: $('rvZoomReset'),
    rvZoomIn: $('rvZoomIn'),
    rvStageWrap: $('rvStageWrap'),
    rvSlideImg: $('rvSlideImg'),
    rvSlideEmpty: $('rvSlideEmpty'),
    rvDrawCanvas: $('rvDrawCanvas'),
    rvHintPill: $('rvHintPill'),
    rvToolPen: $('rvToolPen'),
    rvToolHigh: $('rvToolHigh'),
    rvUndoBtn: $('rvUndoBtn'),
    rvRedoBtn: $('rvRedoBtn'),
    rvClearMineBtn: $('rvClearMineBtn')
  };

  const REVIEWER_COLORS = [
    '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#db2777',
    '#0891b2', '#ca8a04', '#dc2626', '#4f46e5', '#059669'
  ];

  // ================= STATE =================
  const state = {
    decks: [], // { id, name, size, pageCount }
    displays: [
      makeDisplay('A'),
      makeDisplay('B')
    ],
    activeDisplayId: 'A',
    tool: 'none', // 'none' | 'laser' | 'pen'
    desktopLaserStyle: 'dot', // 'dot' | 'ring' | 'trail'
    desktopLaserColor: '#ef4444',
    showReviewerStrokes: true,
    screens: [],
    notes: loadNotes(),
    strokes: {}, // key `${deckId}:${page}` -> [{ id, authorId, authorName, isReviewer, shape, color, width, alpha, points }]
    laser: {}, // displayId -> { active, x, y, style, color }
    laserTrails: {}, // displayId -> [{ x, y, t, color }]
    timer: { running: false, sec: 0, iv: null },
    wakeLock: null,
    roomCode: genRoomCode(),
    peerHost: null,
    remoteConns: new Set(),
    reviewerConns: new Map(), // conn -> { id, name, color }
    reviewerSeq: 0,
    remoteTarget: 'A',
    remoteClient: {
      peer: null,
      conn: null,
      lastRoom: '',
      displays: ['A', 'B'],
      screens: {}, // displayId -> { dataUrl, page, total, zoom, panX, panY, locked, black, note, interacting }
      layout: 'dual', // 'dual' | 'single'
      mode: 'control', // 'control' | 'laser' | 'note'
      laserStyle: 'dot', // 'dot' | 'ring' | 'trail'
      laserColor: '#ef4444',
      activeCardTarget: 'A'
    },
    reviewerClient: {
      peer: null,
      conn: null,
      lastRoom: '',
      me: null, // { id, name, color }
      users: [],
      displays: ['A', 'B'],
      viewDisplay: 'A',
      screens: {}, // displayId -> { dataUrl, page, total, strokes }
      tool: 'pen', // 'pen' | 'highlighter' | 'arrow' | 'ellipse' | 'rect' | 'eraser' | 'hand'
      width: 0.0052,
      zoom: 1,
      panX: 0,
      panY: 0,
      redoStack: [],
      localDraft: null
    }
  };

  const pdfDocs = new Map(); // deckId -> PDFDocumentProxy
  const memBuffers = new Map(); // fallback if IndexedDB unavailable
  const popWins = new Map(); // displayId -> Window
  const onlineProjectors = new Set();
  const stageSlideCache = new Map(); // key -> { canvas, w, h, deckId, page, origW, origH, ts }
  const remotePreviewCache = new Map(); // `${deckId}:${page}` -> { dataUrl, ts }
  const reviewerPreviewCache = new Map(); // `${deckId}:${page}` -> { dataUrl, ts } (Full-HD for teachers)
  const previewTimers = new Map(); // displayId -> timerId
  const previewGen = new Map(); // displayId -> number
  const remoteCardEls = new Map(); // displayId -> card refs

  let stageRect = null;
  let stageOrig = { w: 1920, h: 1080 };
  let stageTask = null;
  let stageGen = 0;

  let fsRect = null;
  let fsOrig = { w: 1920, h: 1080 };
  let fsTask = null;
  let fsGen = 0;

  let nextTask = null;
  let nextGen = 0;
  let wheelTimer = null;
  let resizeTimer = null;
  let noteSyncTimer = null;
  let toastTimer = null;
  let overlayRafId = 0;
  let thumbQueue = [];
  let thumbRunning = false;

  // ================= HELPERS =================
  function makeDisplay(id) {
    return {
      id,
      label: `จอ ${id}`,
      deckId: null,
      page: 1,
      total: 0,
      zoom: 1,
      panX: 0,
      panY: 0,
      locked: false,
      black: false,
      white: false,
      screenIndex: ''
    };
  }

  function genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function openAnimated(el) {
    if (!el) return;
    clearTimeout(el._closeTimer);
    el.classList.remove('is-closing');
    el.classList.remove('hidden');
  }

  function closeAnimated(el, onDone) {
    if (!el || el.classList.contains('hidden')) {
      if (onDone) onDone();
      return;
    }
    clearTimeout(el._closeTimer);
    el.classList.add('is-closing');
    el._closeTimer = setTimeout(() => {
      el.classList.remove('is-closing');
      el.classList.add('hidden');
      if (onDone) onDone();
    }, 180);
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    openAnimated(dom.toast);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => closeAnimated(dom.toast), 2200);
  }

  function getActiveDisplay() {
    return state.displays.find((d) => d.id === state.activeDisplayId) || state.displays[0];
  }

  function getDisplayById(id) {
    return state.displays.find((d) => d.id === id) || null;
  }

  function getDeckById(id) {
    return state.decks.find((d) => d.id === id) || null;
  }

  function strokeKey(d) {
    return d && d.deckId ? `${d.deckId}:${d.page}` : '';
  }

  function loadNotes() {
    try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); } catch (_) { return {}; }
  }

  function saveNotes() {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(state.notes)); } catch (_) {}
  }

  function computeRect(stageW, stageH, origW, origH, zoom, panX, panY) {
    const fitScale = Math.min(stageW / origW, stageH / origH);
    const fitW = origW * fitScale;
    const fitH = origH * fitScale;
    const maxPan = Math.max(0, (zoom - 1) / 2);
    const cx = clamp(panX || 0, -maxPan, maxPan);
    const cy = clamp(panY || 0, -maxPan, maxPan);
    const drawW = fitW * zoom;
    const drawH = fitH * zoom;
    const left = (stageW - drawW) / 2 + cx * fitW;
    const top = (stageH - drawH) / 2 + cy * fitH;
    return { fitScale, fitW, fitH, drawW, drawH, left, top, panX: cx, panY: cy };
  }

  function computeEffDpr(stageW, stageH) {
    const dpr = window.devicePixelRatio || 1;
    const target = Math.min(Math.max(1.5, dpr), 2);
    const cap = Math.min(2560 / Math.max(1, stageW), 1440 / Math.max(1, stageH));
    return Math.max(1, Math.min(target, cap));
  }

  function waitForGlobal(name, timeout = 12000) {
    if (window[name]) return Promise.resolve(window[name]);
    return new Promise((resolve, reject) => {
      const t0 = Date.now();
      const iv = setInterval(() => {
        if (window[name]) {
          clearInterval(iv);
          resolve(window[name]);
        } else if (Date.now() - t0 > timeout) {
          clearInterval(iv);
          reject(new Error(`โหลด ${name} ไม่สำเร็จ`));
        }
      }, 80);
    });
  }

  async function ensurePdfLib() {
    const lib = await waitForGlobal('pdfjsLib');
    lib.GlobalWorkerOptions.workerSrc = `${PDF_CDN}build/pdf.worker.min.js`;
    return lib;
  }

  // ================= INDEXEDDB =================
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function dbPutDeck(rec) {
    memBuffers.set(rec.id, rec.buffer.slice(0));
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put({
          id: rec.id,
          name: rec.name,
          type: rec.type || 'pdf',
          size: rec.size,
          pageCount: rec.pageCount,
          buffer: rec.buffer.slice(0)
        });
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      showToast('โหมดส่วนตัวอาจแชร์ไฟล์ไปหน้าจอแยกไม่ได้');
    }
  }

  async function dbDeleteDeck(deckId) {
    memBuffers.delete(deckId);
    try {
      const db = await openDb();
      await new Promise((resolve) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).delete(deckId);
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });
    } catch (_) {}
  }

  function isPptxDoc(doc) {
    return !!(doc && doc.type === 'pptx');
  }

  function getSlideVideosForDisplay(d) {
    if (!d || !d.deckId) return [];
    const doc = pdfDocs.get(d.deckId);
    return isPptxDoc(doc) ? doc.getSlideVideos(d.page) : [];
  }

  // ================= BROADCAST SYNC =================
  function getVisibleStrokesForDisplay(d) {
    if (!d || !d.deckId) return [];
    const list = state.strokes[strokeKey(d)] || [];
    if (state.showReviewerStrokes) return list;
    return list.filter((st) => !st.isReviewer);
  }

  function serializeDisplay(d) {
    const deck = getDeckById(d.deckId);
    return {
      id: d.id,
      label: d.label,
      deckId: d.deckId,
      deckType: deck ? (deck.type || 'pdf') : 'pdf',
      deckName: deck ? deck.name : '',
      page: d.page,
      total: deck ? deck.pageCount : 0,
      zoom: d.zoom,
      panX: d.panX,
      panY: d.panY,
      locked: d.locked,
      black: d.black,
      white: d.white,
      strokes: getVisibleStrokesForDisplay(d),
      laser: state.laser[d.id] || null
    };
  }

  function syncProjector(d) {
    if (!bc || !d) return;
    bc.postMessage({
      type: 'STATE_SYNC',
      displayId: d.id,
      state: serializeDisplay(d)
    });
  }

  function syncLaserToProjector(displayId) {
    if (!bc) return;
    bc.postMessage({
      type: 'LASER_UPDATE',
      displayId,
      laser: state.laser[displayId] || null
    });
  }

  function syncVideoToProjector(displayId, payload) {
    if (!bc) return;
    bc.postMessage({
      type: 'VIDEO_SYNC',
      displayId,
      ...payload
    });
  }

  function setupBroadcast() {
    if (!bc) return;
    bc.onmessage = (ev) => {
      const msg = ev.data || {};
      if (msg.type === 'PROJECTOR_READY') {
        onlineProjectors.add(msg.displayId);
        const d = getDisplayById(msg.displayId);
        if (d) syncProjector(d);
        renderDisplayCards();
      } else if (msg.type === 'PROJECTOR_CLOSED') {
        onlineProjectors.delete(msg.displayId);
        renderDisplayCards();
      } else if (msg.type === 'PROJECTOR_ACTION') {
        const d = getDisplayById(msg.displayId);
        if (!d) return;
        const p = msg.payload || {};
        switch (msg.action) {
          case 'STEP':
            stepDisplay(d, p.delta || 1);
            break;
          case 'SET_ZOOM':
            if (p.deckId && p.deckId !== d.deckId) break;
            if (typeof p.page === 'number' && p.page !== d.page) break;
            d.zoom = clamp(p.zoom || 1, 1, 4);
            d.panX = d.zoom <= 1.005 ? 0 : (p.panX || 0);
            d.panY = d.zoom <= 1.005 ? 0 : (p.panY || 0);
            onDisplayChanged(d, true, false);
            break;
          case 'SET_PAN':
            if (p.deckId && p.deckId !== d.deckId) break;
            if (typeof p.page === 'number' && p.page !== d.page) break;
            d.panX = p.panX || 0;
            d.panY = p.panY || 0;
            onDisplayChanged(d, true, false);
            break;
          case 'TOGGLE_LOCK':
            d.locked = !d.locked;
            onDisplayChanged(d, false, false);
            break;
          case 'VIDEO_SYNC':
            d.videoPlaying = !!p.playing;
            applyIncomingVideoSync(d, p);
            sendRemoteState(d.id);
            break;
        }
      }
    };
  }

  // ================= DECK MANAGEMENT (PDF + PPTX) =================
  async function addPdfFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => (
      f.type === 'application/pdf' ||
      /\.pdf$/i.test(f.name) ||
      /\.pptx$/i.test(f.name) ||
      f.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ));
    if (!files.length) {
      showToast('กรุณาเลือกไฟล์ PDF หรือ PPTX เท่านั้น');
      return;
    }

    for (const file of files) {
      const isPptx = /\.pptx$/i.test(file.name) || file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
      try {
        const raw = await file.arrayBuffer();
        let doc;
        if (isPptx) {
          await waitForGlobal('JSZip');
          const pptxEngine = await waitForGlobal('SlideDeckPptx');
          doc = await pptxEngine.loadPptx(raw.slice(0));
        } else {
          const lib = await ensurePdfLib();
          doc = await lib.getDocument({
            data: raw.slice(0),
            cMapUrl: `${PDF_CDN}cmaps/`,
            cMapPacked: true,
            standardFontDataUrl: `${PDF_CDN}standard_fonts/`,
            useSystemFonts: true
          }).promise;
        }

        const id = `deck_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const deckType = isPptx ? 'pptx' : 'pdf';
        const rec = { id, name: file.name, type: deckType, size: file.size, pageCount: doc.numPages, buffer: raw };
        await dbPutDeck(rec);
        pdfDocs.set(id, doc);
        state.decks.push({ id, name: file.name, type: deckType, size: file.size, pageCount: doc.numPages });

        // Import embedded speaker notes from PPTX if present
        if (isPptx && doc.slides) {
          let notesImported = false;
          doc.slides.forEach((s, idx) => {
            if (s.notes) {
              const key = `${id}:${idx + 1}`;
              if (!state.notes[key]) {
                state.notes[key] = s.notes;
                notesImported = true;
              }
            }
          });
          if (notesImported) saveNotes();
        }

        // Auto-assign to displays that have no deck yet
        let assignedActive = false;
        for (const d of state.displays) {
          if (!d.deckId) {
            d.deckId = id;
            d.page = 1;
            d.total = doc.numPages;
            d.zoom = 1;
            d.panX = 0;
            d.panY = 0;
            d.videoPlaying = false;
            if (d.id === state.activeDisplayId) assignedActive = true;
            syncProjector(d);
          }
        }
        if (!assignedActive && files.length === 1) {
          const ad = getActiveDisplay();
          ad.deckId = id;
          ad.page = 1;
          ad.total = doc.numPages;
          ad.zoom = 1;
          ad.panX = 0;
          ad.panY = 0;
          ad.videoPlaying = false;
          syncProjector(ad);
        }
        const vidCount = isPptx ? doc.slides.reduce((acc, s) => acc + (s.videos?.length || 0), 0) : 0;
        showToast(vidCount > 0
          ? `เพิ่ม ${file.name} (${doc.numPages} หน้า · พบวิดีโอ ${vidCount} คลิป)`
          : `เพิ่มไฟล์ ${file.name} (${doc.numPages} หน้า)`);
      } catch (err) {
        console.error(err);
        showToast(`เปิดไฟล์ ${file.name} ไม่ได้`);
      }
    }

    renderDeckList();
    renderDisplayCards();
    refreshActiveViews();
    renderSlidePlaylist();
  }

  async function deleteDeck(deckId) {
    const idx = state.decks.findIndex((d) => d.id === deckId);
    if (idx === -1) return;
    const removed = state.decks.splice(idx, 1)[0];

    const doc = pdfDocs.get(deckId);
    if (doc) {
      try { doc.destroy(); } catch (_) {}
      pdfDocs.delete(deckId);
    }
    await dbDeleteDeck(deckId);

    // Clear strokes & caches for removed deck
    for (const key of Object.keys(state.strokes)) {
      if (key.startsWith(`${deckId}:`)) delete state.strokes[key];
    }
    for (const [k, v] of stageSlideCache.entries()) {
      if (v.deckId === deckId) {
        v.canvas.width = 0;
        v.canvas.height = 0;
        stageSlideCache.delete(k);
      }
    }
    for (const k of remotePreviewCache.keys()) {
      if (k.startsWith(`${deckId}:`)) remotePreviewCache.delete(k);
    }
    for (const k of reviewerPreviewCache.keys()) {
      if (k.startsWith(`${deckId}:`)) reviewerPreviewCache.delete(k);
    }

    // Reset any displays pointing to the deleted deck (supports deleting down to 0 files)
    for (const d of state.displays) {
      if (d.deckId === deckId) {
        d.deckId = null;
        d.page = 1;
        d.total = 0;
        d.zoom = 1;
        d.panX = 0;
        d.panY = 0;
        syncProjector(d);
      }
    }
    if (bc) bc.postMessage({ type: 'DECK_REMOVED', deckId });

    renderDeckList();
    renderDisplayCards();
    renderSlidePlaylist();
    refreshActiveViews();
    showToast(`ลบไฟล์ ${removed.name} แล้ว`);
  }

  function assignDeckToDisplay(display, deckId) {
    clearTimeout(wheelTimer);
    const deck = getDeckById(deckId);
    display.deckId = deck ? deck.id : null;
    display.page = 1;
    display.total = deck ? deck.pageCount : 0;
    display.zoom = 1;
    display.panX = 0;
    display.panY = 0;
    onDisplayChanged(display);
    if (display.id === state.activeDisplayId) renderSlidePlaylist();
    renderDeckList();
    renderDisplayCards();
  }

  // ================= VECTOR RENDERING & LASER =================
  function putStageSlideCache(key, entry) {
    if (stageSlideCache.has(key)) {
      const old = stageSlideCache.get(key);
      if (old.canvas !== entry.canvas) {
        old.canvas.width = 0;
        old.canvas.height = 0;
      }
    }
    stageSlideCache.set(key, { ...entry, ts: Date.now() });
    while (stageSlideCache.size > MAX_STAGE_CACHE) {
      let oldestKey = null;
      let oldestTs = Infinity;
      for (const [k, v] of stageSlideCache.entries()) {
        if (v.ts < oldestTs) {
          oldestTs = v.ts;
          oldestKey = k;
        }
      }
      if (!oldestKey) break;
      const victim = stageSlideCache.get(oldestKey);
      victim.canvas.width = 0;
      victim.canvas.height = 0;
      stageSlideCache.delete(oldestKey);
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#ef4444').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0');
    const n = parseInt(full.slice(0, 6), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function recordLaserPoint(displayId, laserObj) {
    if (!laserObj || !laserObj.active) {
      if (laserObj === null) {
        // Let existing trail fade naturally instead of abrupt vanish
        return;
      }
      return;
    }
    if (laserObj.style === 'trail') {
      if (!state.laserTrails[displayId]) state.laserTrails[displayId] = [];
      const arr = state.laserTrails[displayId];
      arr.push({ x: laserObj.x, y: laserObj.y, t: performance.now(), color: laserObj.color || '#ef4444' });
      if (arr.length > 40) arr.splice(0, arr.length - 40);
    } else if (state.laserTrails[displayId]?.length) {
      state.laserTrails[displayId] = [];
    }
  }

  function drawLaserEffect(ctx, rect, laser, trailArr) {
    const now = performance.now();
    let hasLiveTrail = false;

    if (trailArr && trailArr.length > 0) {
      let writeIdx = 0;
      for (let i = 0; i < trailArr.length; i++) {
        if (now - trailArr[i].t < TRAIL_TTL_MS) {
          trailArr[writeIdx++] = trailArr[i];
        }
      }
      trailArr.length = writeIdx;

      if (trailArr.length >= 2) {
        hasLiveTrail = true;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trailArr.length; i++) {
          const p0 = trailArr[i - 1];
          const p1 = trailArr[i];
          const age = (now - p1.t) / TRAIL_TTL_MS;
          const alpha = clamp(1 - age, 0, 1);
          const x0 = rect.left + p0.x * rect.drawW;
          const y0 = rect.top + p0.y * rect.drawH;
          const x1 = rect.left + p1.x * rect.drawW;
          const y1 = rect.top + p1.y * rect.drawH;
          ctx.strokeStyle = hexToRgba(p1.color || '#ef4444', alpha * 0.85);
          ctx.lineWidth = Math.max(2, alpha * 9);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        ctx.restore();
      } else if (trailArr.length === 1) {
        hasLiveTrail = true;
      }
    }

    if (laser && laser.active) {
      const lx = rect.left + laser.x * rect.drawW;
      const ly = rect.top + laser.y * rect.drawH;
      const color = laser.color || '#ef4444';
      const style = laser.style || 'dot';

      if (style === 'ring') {
        const radius = Math.max(14, Math.min(28, rect.drawW * 0.022));
        ctx.save();
        ctx.fillStyle = hexToRgba(color, 0.14);
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = hexToRgba(color, 0.85);
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        const outerR = style === 'trail' ? 10 : 12;
        const grad = ctx.createRadialGradient(lx, ly, 1, lx, ly, outerR);
        grad.addColorStop(0, 'rgba(255,255,255,0.96)');
        grad.addColorStop(0.28, hexToRgba(color, 0.95));
        grad.addColorStop(0.62, hexToRgba(color, 0.35));
        grad.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, outerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(lx, ly, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return hasLiveTrail;
  }

  function scheduleActiveOverlayDraw() {
    if (overlayRafId) return;
    overlayRafId = requestAnimationFrame(() => {
      overlayRafId = 0;
      const d = getActiveDisplay();
      const needMoreMain = drawOverlayLayer(dom.overlayCanvas, dom.stageWrap, stageRect, d);
      let needMoreFs = false;
      if (!dom.fsModal.classList.contains('hidden')) {
        needMoreFs = drawOverlayLayer(dom.fsOverlayCanvas, dom.fsWrap, fsRect, d);
      }
      if (needMoreMain || needMoreFs) {
        scheduleActiveOverlayDraw();
      }
    });
  }

  // ================= EMBEDDED PPTX VIDEO OVERLAYS & SYNC =================
  let suppressVideoSync = false;

  function clearVideoLayer(layerEl) {
    if (!layerEl) return;
    layerEl.querySelectorAll('video').forEach((v) => {
      try { v.pause(); } catch (_) {}
    });
    layerEl.innerHTML = '';
    delete layerEl.dataset.slideKey;
  }

  function updateVideoButtons(d) {
    const videos = getSlideVideosForDisplay(d);
    const hasVideo = videos.length > 0;
    const playing = !!d?.videoPlaying;
    if (dom.btnVideoPlay) {
      dom.btnVideoPlay.classList.toggle('hidden', !hasVideo);
      dom.btnVideoPlay.textContent = playing ? '⏸ หยุดวิดีโอ' : '▶ เล่นวิดีโอ';
      dom.btnVideoPlay.classList.toggle('is-active', playing);
    }
    if (dom.fsVideoPlay) {
      dom.fsVideoPlay.classList.toggle('hidden', !hasVideo);
      dom.fsVideoPlay.textContent = playing ? '⏸ หยุดวิดีโอ' : '▶ วิดีโอ';
      dom.fsVideoPlay.classList.toggle('is-active', playing);
    }
  }

  function positionVideosInLayer(layerEl, rect) {
    if (!layerEl || !rect) return;
    layerEl.querySelectorAll('video.slide-video').forEach((vEl) => {
      const nx = parseFloat(vEl.dataset.nx || '0');
      const ny = parseFloat(vEl.dataset.ny || '0');
      const nw = parseFloat(vEl.dataset.nw || '0.5');
      const nh = parseFloat(vEl.dataset.nh || '0.5');
      vEl.style.left = `${rect.left + nx * rect.drawW}px`;
      vEl.style.top = `${rect.top + ny * rect.drawH}px`;
      vEl.style.width = `${Math.max(20, nw * rect.drawW)}px`;
      vEl.style.height = `${Math.max(20, nh * rect.drawH)}px`;
    });
  }

  function syncVideoLayer(layerEl, doc, deckId, pageNum, rect, display) {
    if (!layerEl) return;
    const videos = (doc && isPptxDoc(doc) && rect) ? doc.getSlideVideos(pageNum) : [];
    const slideKey = videos.length ? `${display.id}:${deckId}:${pageNum}` : '';

    if (!videos.length) {
      clearVideoLayer(layerEl);
      if (display) display.videoPlaying = false;
      updateVideoButtons(display);
      return;
    }

    if (layerEl.dataset.slideKey === slideKey) {
      positionVideosInLayer(layerEl, rect);
      updateVideoButtons(display);
      return;
    }

    clearVideoLayer(layerEl);
    layerEl.dataset.slideKey = slideKey;
    if (display) display.videoPlaying = false;

    videos.forEach((v, idx) => {
      const vid = document.createElement('video');
      vid.className = 'slide-video';
      vid.src = v.src;
      if (v.posterUrl) vid.poster = v.posterUrl;
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      vid.dataset.videoIndex = String(idx);
      vid.dataset.nx = String(v.nx);
      vid.dataset.ny = String(v.ny);
      vid.dataset.nw = String(v.nw);
      vid.dataset.nh = String(v.nh);

      // Keep stage gestures from interfering with native video controls
      vid.addEventListener('pointerdown', (e) => e.stopPropagation());
      vid.addEventListener('dblclick', (e) => e.stopPropagation());

      const emitSync = (playing) => {
        if (suppressVideoSync) return;
        display.videoPlaying = playing;
        updateVideoButtons(display);
        const payload = {
          deckId: display.deckId,
          page: display.page,
          videoIndex: idx,
          playing,
          currentTime: vid.currentTime || 0,
          muted: !!vid.muted
        };
        syncVideoToProjector(display.id, payload);
        // Mirror between main stage and fullscreen modal if both open
        const otherLayer = layerEl === dom.stageVideoLayer ? dom.fsVideoLayer : dom.stageVideoLayer;
        applyVideoStateToLayer(otherLayer, payload);
        sendRemoteState(display.id);
      };

      vid.addEventListener('play', () => emitSync(true));
      vid.addEventListener('pause', () => emitSync(false));
      vid.addEventListener('ended', () => emitSync(false));
      vid.addEventListener('seeked', () => emitSync(!vid.paused));
      vid.addEventListener('volumechange', () => emitSync(!vid.paused));

      layerEl.appendChild(vid);
    });

    positionVideosInLayer(layerEl, rect);
    updateVideoButtons(display);
  }

  function applyVideoStateToLayer(layerEl, payload) {
    if (!layerEl) return;
    const vid = layerEl.querySelector(`video[data-video-index="${payload.videoIndex || 0}"]`) || layerEl.querySelector('video');
    if (!vid) return;
    suppressVideoSync = true;
    try {
      if (typeof payload.currentTime === 'number' && Math.abs((vid.currentTime || 0) - payload.currentTime) > 0.35) {
        vid.currentTime = payload.currentTime;
      }
      if (typeof payload.muted === 'boolean') vid.muted = payload.muted;
      if (payload.playing) {
        const p = vid.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        vid.pause();
      }
    } finally {
      setTimeout(() => { suppressVideoSync = false; }, 60);
    }
  }

  function applyIncomingVideoSync(d, payload) {
    if (d.id === state.activeDisplayId) {
      applyVideoStateToLayer(dom.stageVideoLayer, payload);
      if (!dom.fsModal.classList.contains('hidden')) {
        applyVideoStateToLayer(dom.fsVideoLayer, payload);
      }
      updateVideoButtons(d);
    }
  }

  function toggleDisplayVideo(d, videoIndex = 0) {
    if (!d) return;
    const videos = getSlideVideosForDisplay(d);
    if (!videos.length) return;

    const nextPlaying = !d.videoPlaying;
    let currentTime = 0;
    let muted = false;

    if (d.id === state.activeDisplayId) {
      const layer = !dom.fsModal.classList.contains('hidden') ? dom.fsVideoLayer : dom.stageVideoLayer;
      const vid = layer?.querySelector(`video[data-video-index="${videoIndex}"]`) || layer?.querySelector('video');
      if (vid) {
        currentTime = vid.currentTime || 0;
        muted = !!vid.muted;
        if (nextPlaying) {
          const p = vid.play();
          if (p && p.catch) p.catch(() => { vid.muted = true; vid.play().catch(() => {}); });
        } else {
          vid.pause();
        }
        return; // play/pause event listener handles syncing projector & remote
      }
    }

    // Non-active display (e.g. Display B controlled directly from phone!)
    d.videoPlaying = nextPlaying;
    syncVideoToProjector(d.id, {
      deckId: d.deckId,
      page: d.page,
      videoIndex,
      playing: nextPlaying,
      currentTime,
      muted
    });
    sendRemoteState(d.id);
    if (d.id === state.activeDisplayId) updateVideoButtons(d);
  }

  async function renderPdfToCanvas({ doc, deckId, pageNum, canvas, overlayCanvas, videoLayer, display, wrap, zoom, panX, panY, surround, genRef, taskRef, setRect, setOrig, drawOverlayFn, onPainted }) {
    if (!doc || !wrap) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      clearVideoLayer(videoLayer);
      setRect(null);
      if (drawOverlayFn) drawOverlayFn();
      return;
    }

    const stageW = Math.max(1, wrap.clientWidth);
    const stageH = Math.max(1, wrap.clientHeight);
    if (stageW < 10 || stageH < 10) return;

    const myGen = genRef.next();
    taskRef.cancel();

    try {
      const clampedPage = clamp(pageNum, 1, doc.numPages);
      const effDpr = computeEffDpr(stageW, stageH);
      const bw = Math.max(1, Math.round(stageW * effDpr));
      const bh = Math.max(1, Math.round(stageH * effDpr));
      const isBaseZoom = Math.abs(zoom - 1) < 0.01;

      // Instant 0ms cache blit at 100% zoom if exact size is already cached
      if (isBaseZoom && deckId) {
        for (const entry of stageSlideCache.values()) {
          if (entry.deckId === deckId && entry.page === clampedPage) {
            const rect = computeRect(stageW, stageH, entry.origW, entry.origH, 1, 0, 0);
            const rw = Math.max(1, Math.round(rect.drawW * effDpr));
            const rh = Math.max(1, Math.round(rect.drawH * effDpr));
            if (entry.w === rw && entry.h === rh) {
              entry.ts = Date.now();
              setOrig({ w: entry.origW, h: entry.origH });
              if (canvas.width !== bw || canvas.height !== bh) {
                canvas.width = bw;
                canvas.height = bh;
              }
              const bctx = canvas.getContext('2d');
              bctx.fillStyle = surround;
              bctx.fillRect(0, 0, bw, bh);
              bctx.imageSmoothingEnabled = false;
              bctx.drawImage(entry.canvas, Math.round(rect.left * effDpr), Math.round(rect.top * effDpr));
              canvas.style.transform = '';
              if (overlayCanvas) overlayCanvas.style.transform = '';
              setRect(rect);
              syncVideoLayer(videoLayer, doc, deckId, clampedPage, rect, display);
              if (drawOverlayFn) drawOverlayFn();
              if (onPainted) onPainted();
              return;
            }
          }
        }
      }

      // ---- PPTX RENDER PATH ----
      if (isPptxDoc(doc)) {
        const origW = doc.slideWidth || 1280;
        const origH = doc.slideHeight || 720;
        setOrig({ w: origW, h: origH });
        const rect = computeRect(stageW, stageH, origW, origH, zoom, panX, panY);
        const rx = Math.round(rect.left * effDpr);
        const ry = Math.round(rect.top * effDpr);
        const rw = Math.max(1, Math.round(rect.drawW * effDpr));
        const rh = Math.max(1, Math.round(rect.drawH * effDpr));

        const slideCanvas = document.createElement('canvas');
        slideCanvas.width = rw;
        slideCanvas.height = rh;
        const sctx = slideCanvas.getContext('2d', { alpha: false });
        doc.renderSlideToCanvas(clampedPage, sctx, rw, rh);

        if (myGen === genRef.current()) {
          if (isBaseZoom && deckId) {
            putStageSlideCache(`${deckId}:${clampedPage}:${rw}x${rh}`, {
              canvas: slideCanvas,
              w: rw,
              h: rh,
              deckId,
              page: clampedPage,
              origW,
              origH
            });
          }
          if (canvas.width !== bw || canvas.height !== bh) {
            canvas.width = bw;
            canvas.height = bh;
          }
          const bctx = canvas.getContext('2d');
          bctx.fillStyle = surround;
          bctx.fillRect(0, 0, bw, bh);
          bctx.imageSmoothingEnabled = false;
          bctx.drawImage(slideCanvas, rx, ry);
          canvas.style.transform = '';
          if (overlayCanvas) overlayCanvas.style.transform = '';
          setRect(rect);
          syncVideoLayer(videoLayer, doc, deckId, clampedPage, rect, display);
          if (drawOverlayFn) drawOverlayFn();
          if (onPainted) onPainted();
          if (!isBaseZoom) { slideCanvas.width = 0; slideCanvas.height = 0; }
        } else {
          slideCanvas.width = 0;
          slideCanvas.height = 0;
        }
        return;
      }

      // ---- PDF RENDER PATH ----
      const page = await doc.getPage(clampedPage);
      if (myGen !== genRef.current()) return;

      const baseVp = page.getViewport({ scale: 1 });
      setOrig({ w: baseVp.width, h: baseVp.height });
      const rect = computeRect(stageW, stageH, baseVp.width, baseVp.height, zoom, panX, panY);
      const rx = Math.round(rect.left * effDpr);
      const ry = Math.round(rect.top * effDpr);
      const rw = Math.max(1, Math.round(rect.drawW * effDpr));
      const rh = Math.max(1, Math.round(rect.drawH * effDpr));
      const vp = page.getViewport({ scale: rect.fitScale * zoom * effDpr });

      if (isBaseZoom && deckId) {
        // Render cleanly at (0,0) with no transform shift & store in LRU cache
        const slideCanvas = document.createElement('canvas');
        slideCanvas.width = rw;
        slideCanvas.height = rh;
        const sctx = slideCanvas.getContext('2d', { alpha: false });
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, rw, rh);
        const task = page.render({ canvasContext: sctx, viewport: vp, intent: 'display', background: '#ffffff' });
        taskRef.set(task);
        await task.promise;

        if (myGen === genRef.current()) {
          const cacheKey = `${deckId}:${clampedPage}:${rw}x${rh}`;
          putStageSlideCache(cacheKey, {
            canvas: slideCanvas,
            w: rw,
            h: rh,
            deckId,
            page: clampedPage,
            origW: baseVp.width,
            origH: baseVp.height
          });
          if (canvas.width !== bw || canvas.height !== bh) {
            canvas.width = bw;
            canvas.height = bh;
          }
          const bctx = canvas.getContext('2d');
          bctx.fillStyle = surround;
          bctx.fillRect(0, 0, bw, bh);
          bctx.imageSmoothingEnabled = false;
          bctx.drawImage(slideCanvas, rx, ry);
          canvas.style.transform = '';
          if (overlayCanvas) overlayCanvas.style.transform = '';
          setRect(rect);
          syncVideoLayer(videoLayer, doc, deckId, clampedPage, rect, display);
          if (drawOverlayFn) drawOverlayFn();
          if (onPainted) onPainted();
        } else {
          slideCanvas.width = 0;
          slideCanvas.height = 0;
        }
      } else {
        const tmp = document.createElement('canvas');
        tmp.width = bw;
        tmp.height = bh;
        const tctx = tmp.getContext('2d', { alpha: false });
        tctx.fillStyle = surround;
        tctx.fillRect(0, 0, bw, bh);
        tctx.fillStyle = '#ffffff';
        tctx.fillRect(rx, ry, rw, rh);

        tctx.save();
        tctx.beginPath();
        tctx.rect(rx, ry, rw, rh);
        tctx.clip();
        const task = page.render({
          canvasContext: tctx,
          viewport: vp,
          transform: [1, 0, 0, 1, rx, ry]
        });
        taskRef.set(task);
        await task.promise;
        tctx.restore();

        if (myGen === genRef.current()) {
          if (canvas.width !== bw || canvas.height !== bh) {
            canvas.width = bw;
            canvas.height = bh;
          }
          const bctx = canvas.getContext('2d');
          bctx.imageSmoothingEnabled = false;
          bctx.drawImage(tmp, 0, 0);
          canvas.style.transform = '';
          if (overlayCanvas) overlayCanvas.style.transform = '';
          setRect(rect);
          syncVideoLayer(videoLayer, doc, deckId, clampedPage, rect, display);
          if (drawOverlayFn) drawOverlayFn();
          if (onPainted) onPainted();
        }
        tmp.width = 0;
        tmp.height = 0;
      }
    } catch (err) {
      if (err && err.name === 'RenderingCancelledException') return;
      console.error('[Render]', err);
    } finally {
      if (myGen === genRef.current()) taskRef.clear();
    }
  }

  function drawStrokesList(ctx, rect, list) {
    if (!Array.isArray(list) || !list.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.left, rect.top, rect.drawW, rect.drawH);
    ctx.clip();

    // Draw stroke paths & shapes first
    for (const st of list) {
      if (!st.points || st.points.length < 2) continue;
      ctx.save();
      ctx.globalAlpha = typeof st.alpha === 'number' ? st.alpha : 1;
      ctx.strokeStyle = st.color || '#ef4444';
      const lw = Math.max(1.5, (st.width || 0.004) * rect.drawW);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const shape = st.shape || 'free';
      const p0 = st.points[0];
      const pEnd = st.points[st.points.length - 1];
      const x0 = rect.left + p0.x * rect.drawW;
      const y0 = rect.top + p0.y * rect.drawH;
      const x1 = rect.left + pEnd.x * rect.drawW;
      const y1 = rect.top + pEnd.y * rect.drawH;

      if (shape === 'arrow') {
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        const angle = Math.atan2(y1 - y0, x1 - x0);
        const headLen = Math.max(11, lw * 3.4);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - headLen * Math.cos(angle - Math.PI / 6), y1 - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - headLen * Math.cos(angle + Math.PI / 6), y1 - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      } else if (shape === 'ellipse') {
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        const rx = Math.max(1, Math.abs(x1 - x0) / 2);
        const ry = Math.max(1, Math.abs(y1 - y0) / 2);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (shape === 'rect') {
        const rx = Math.min(x0, x1);
        const ry = Math.min(y0, y1);
        const rw = Math.abs(x1 - x0);
        const rh = Math.abs(y1 - y0);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rh, Math.min(6, rw * 0.15, rh * 0.15));
        else ctx.rect(rx, ry, rw, rh);
        ctx.stroke();
      } else {
        // Smooth quadratic curve interpolation for natural Note-App ink
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        if (st.points.length === 2) {
          ctx.lineTo(x1, y1);
        } else {
          for (let i = 1; i < st.points.length - 1; i++) {
            const xc = rect.left + st.points[i].x * rect.drawW;
            const yc = rect.top + st.points[i].y * rect.drawH;
            const xn = rect.left + st.points[i + 1].x * rect.drawW;
            const yn = rect.top + st.points[i + 1].y * rect.drawH;
            ctx.quadraticCurveTo(xc, yc, (xc + xn) / 2, (yc + yn) / 2);
          }
          ctx.lineTo(x1, y1);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw compact, translucent author name badge on reviewer strokes (deduplicated nearby per author)
    ctx.font = '600 9px "Noto Sans Thai", "Inter", sans-serif';
    ctx.textBaseline = 'middle';
    const placedBadges = [];
    for (const st of list) {
      if (!st.isReviewer || !st.authorName || !st.points || !st.points.length) continue;
      const anchorPt = st.points[0];
      const px = rect.left + anchorPt.x * rect.drawW;
      const py = rect.top + anchorPt.y * rect.drawH;
      const label = st.authorName;
      const tw = ctx.measureText(label).width;
      const padX = 4.5;
      const bw = tw + padX * 2;
      const bh = 13;
      const bx = clamp(px - bw / 2, rect.left + 4, rect.left + rect.drawW - bw - 4);
      const by = clamp(py - bh - 4, rect.top + 4, rect.top + rect.drawH - bh - 4);

      const authorKey = st.authorId || label;
      const tooClose = placedBadges.some((b) => b.author === authorKey && Math.hypot(b.x - bx, b.y - by) < 64);
      if (tooClose) continue;
      placedBadges.push({ author: authorKey, x: bx, y: by });

      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.fillStyle = st.color || '#2563eb';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 6.5);
      else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, bx + padX, by + bh / 2 + 0.3);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawOverlayLayer(canvas, wrap, rect, display) {
    const stageW = Math.max(1, wrap.clientWidth);
    const stageH = Math.max(1, wrap.clientHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ow = Math.round(stageW * dpr);
    const oh = Math.round(stageH * dpr);
    if (canvas.width !== ow || canvas.height !== oh) {
      canvas.width = ow;
      canvas.height = oh;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ow, oh);
    if (!display || !display.deckId || !rect) return false;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStrokesList(ctx, rect, getVisibleStrokesForDisplay(display));

    const laser = state.laser[display.id];
    const trail = state.laserTrails[display.id];
    return drawLaserEffect(ctx, rect, laser, trail);
  }

  function updateStageToolbar() {
    const d = getActiveDisplay();
    const deck = getDeckById(d.deckId);
    dom.stageDisplayLabel.textContent = d.label;
    dom.stageDeckLabel.textContent = deck ? deck.name : 'ยังไม่ได้เลือกไฟล์';
    dom.stageLockBadge.classList.toggle('hidden', !d.locked);
    dom.emptyStage.classList.toggle('hidden', !!deck);
    dom.pageCounter.textContent = deck ? `${d.page} / ${deck.pageCount}` : '0 / 0';
    dom.btnZoomReset.textContent = `${Math.round(d.zoom * 100)}%`;
    dom.btnLock.classList.toggle('is-active', d.locked);
    dom.btnLaser.classList.toggle('is-active', state.tool === 'laser');
    dom.desktopLaserStyle?.classList.toggle('hidden', state.tool !== 'laser');
    dom.btnPen.classList.toggle('is-active', state.tool === 'pen');
    dom.stageWrap.classList.toggle('can-pan', state.tool === 'none' && d.zoom > 1.001);
    dom.stageWrap.classList.toggle('tool-pen', state.tool === 'pen');
    dom.stageWrap.classList.toggle('tool-laser', state.tool === 'laser');
    updateVideoButtons(d);
    if (document.activeElement !== dom.noteInput) {
      dom.noteInput.value = deck ? (state.notes[strokeKey(d)] || '') : '';
    }
    if (!dom.fsModal.classList.contains('hidden')) {
      dom.fsPageInfo.textContent = deck ? `${d.page} / ${deck.pageCount}` : '0 / 0';
      dom.fsZoomReset.textContent = `${Math.round(d.zoom * 100)}%`;
      dom.fsLock.classList.toggle('is-active', d.locked);
    }
  }

  function triggerFluidSlide(el, dir = 0) {
    if (!el) return;
    const cls = dir > 0 ? 'is-slide-next' : (dir < 0 ? 'is-slide-prev' : 'is-slide-entering');
    el.classList.remove('is-slide-entering', 'is-slide-next', 'is-slide-prev');
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._fluidTimer);
    const cleanup = () => {
      el.classList.remove('is-slide-entering', 'is-slide-next', 'is-slide-prev');
      el.removeEventListener('animationend', cleanup);
    };
    el.addEventListener('animationend', cleanup, { once: true });
    el._fluidTimer = setTimeout(cleanup, 300);
  }

  let lastMainStageKey = '';
  let lastMainStageDeck = '';
  let lastMainStagePage = 0;
  function renderMainStage() {
    const d = getActiveDisplay();
    const deck = getDeckById(d.deckId);
    updateStageToolbar();

    const deckSig = deck ? `${d.id}:${deck.id}` : '';
    const slideSig = deck ? `${deckSig}:${d.page}` : '';
    const didSlideChange = !!(slideSig && slideSig !== lastMainStageKey);
    let slideDir = 0;
    if (didSlideChange) {
      if (deckSig === lastMainStageDeck && lastMainStagePage > 0) {
        slideDir = d.page > lastMainStagePage ? 1 : (d.page < lastMainStagePage ? -1 : 0);
      }
      lastMainStageKey = slideSig;
      lastMainStageDeck = deckSig;
      lastMainStagePage = d.page;
    }

    const doc = deck ? pdfDocs.get(deck.id) : null;
    renderPdfToCanvas({
      doc,
      deckId: deck ? deck.id : null,
      pageNum: d.page,
      canvas: dom.baseCanvas,
      overlayCanvas: dom.overlayCanvas,
      videoLayer: dom.stageVideoLayer,
      display: d,
      wrap: dom.stageWrap,
      zoom: d.zoom,
      panX: d.panX,
      panY: d.panY,
      surround: '#f4f4f5',
      genRef: { next: () => ++stageGen, current: () => stageGen },
      taskRef: {
        cancel: () => { if (stageTask) { try { stageTask.cancel(); } catch (_) {} stageTask = null; } },
        set: (t) => { stageTask = t; },
        clear: () => { stageTask = null; }
      },
      setRect: (r) => {
        stageRect = r;
        if (r) { d.panX = r.panX; d.panY = r.panY; }
      },
      setOrig: (o) => { stageOrig = o; },
      drawOverlayFn: () => drawOverlayLayer(dom.overlayCanvas, dom.stageWrap, stageRect, d),
      onPainted: () => {
        if (didSlideChange) triggerFluidSlide(dom.baseCanvas, slideDir);
      }
    });

    renderNextPreview(d, doc);
    if (!dom.fsModal.classList.contains('hidden')) renderFullscreenStage();
  }

  function renderFullscreenStage() {
    const d = getActiveDisplay();
    const deck = getDeckById(d.deckId);
    dom.fsPageInfo.textContent = deck ? `${d.page} / ${deck.pageCount}` : '0 / 0';
    dom.fsZoomReset.textContent = `${Math.round(d.zoom * 100)}%`;
    dom.fsLock.classList.toggle('is-active', d.locked);
    updateVideoButtons(d);

    const doc = deck ? pdfDocs.get(deck.id) : null;
    renderPdfToCanvas({
      doc,
      deckId: deck ? deck.id : null,
      pageNum: d.page,
      canvas: dom.fsBaseCanvas,
      overlayCanvas: dom.fsOverlayCanvas,
      videoLayer: dom.fsVideoLayer,
      display: d,
      wrap: dom.fsWrap,
      zoom: d.zoom,
      panX: d.panX,
      panY: d.panY,
      surround: '#111111',
      genRef: { next: () => ++fsGen, current: () => fsGen },
      taskRef: {
        cancel: () => { if (fsTask) { try { fsTask.cancel(); } catch (_) {} fsTask = null; } },
        set: (t) => { fsTask = t; },
        clear: () => { fsTask = null; }
      },
      setRect: (r) => { fsRect = r; },
      setOrig: (o) => { fsOrig = o; },
      drawOverlayFn: () => drawOverlayLayer(dom.fsOverlayCanvas, dom.fsWrap, fsRect, d)
    });
  }

  async function renderNextPreview(d, doc) {
    const canvas = dom.nextPreviewCanvas;
    const ctx = canvas.getContext('2d');
    const nextGenId = ++nextGen;
    if (nextTask) { try { nextTask.cancel(); } catch (_) {} nextTask = null; }
    if (!doc || d.page >= doc.numPages) {
      dom.nextPreviewLabel.textContent = doc ? 'หน้าสุดท้าย' : '—';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    dom.nextPreviewLabel.textContent = `หน้า ${d.page + 1}`;
    try {
      const box = canvas.getBoundingClientRect();
      if (box.width < 10 || box.height < 10) return;
      const w = Math.max(240, Math.round(box.width * 2));
      const h = Math.max(135, Math.round(box.height * 2));
      canvas.width = w;
      canvas.height = h;
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(0, 0, w, h);

      if (isPptxDoc(doc)) {
        const scale = Math.min(w / Math.max(1, doc.slideWidth), h / Math.max(1, doc.slideHeight));
        const rw = Math.max(1, Math.round(doc.slideWidth * scale));
        const rh = Math.max(1, Math.round(doc.slideHeight * scale));
        const tx = Math.round((w - rw) / 2);
        const ty = Math.round((h - rh) / 2);
        const tmp = document.createElement('canvas');
        tmp.width = rw;
        tmp.height = rh;
        doc.renderSlideToCanvas(d.page + 1, tmp.getContext('2d', { alpha: false }), rw, rh);
        ctx.drawImage(tmp, tx, ty);
        tmp.width = 0;
        tmp.height = 0;
        return;
      }

      const page = await doc.getPage(d.page + 1);
      if (nextGenId !== nextGen) return;
      const vp0 = page.getViewport({ scale: 1 });
      const scale = Math.min(w / vp0.width, h / vp0.height);
      const vp = page.getViewport({ scale });
      const tx = Math.round((w - vp.width) / 2);
      const ty = Math.round((h - vp.height) / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx, ty, Math.ceil(vp.width), Math.ceil(vp.height));
      const task = page.render({ canvasContext: ctx, viewport: vp, transform: [1, 0, 0, 1, tx, ty] });
      nextTask = task;
      await task.promise;
    } catch (_) {} finally {
      if (nextGenId === nextGen) nextTask = null;
    }
  }

  // Thumbnail queue (keeps RAM low & defers slightly so main stage always renders first)
  let thumbStartTimer = null;
  function enqueueThumb(canvas, doc, pageNum, maxWidth = 180) {
    thumbQueue.push({ canvas, doc, pageNum, maxWidth });
    if (!thumbRunning && !thumbStartTimer) {
      thumbStartTimer = setTimeout(() => {
        thumbStartTimer = null;
        if (!thumbRunning && thumbQueue.length > 0) pumpThumbs();
      }, 180);
    }
  }

  async function pumpThumbs() {
    thumbRunning = true;
    while (thumbQueue.length > 0) {
      const job = thumbQueue.shift();
      if (!job.canvas.isConnected) continue;
      try {
        if (isPptxDoc(job.doc)) {
          const scale = job.maxWidth / Math.max(1, job.doc.slideWidth);
          job.canvas.width = Math.max(1, Math.round(job.doc.slideWidth * scale));
          job.canvas.height = Math.max(1, Math.round(job.doc.slideHeight * scale));
          const ctx = job.canvas.getContext('2d', { alpha: false });
          job.doc.renderSlideToCanvas(job.pageNum, ctx, job.canvas.width, job.canvas.height);
        } else {
          const page = await job.doc.getPage(job.pageNum);
          const vp0 = page.getViewport({ scale: 1 });
          const scale = job.maxWidth / vp0.width;
          const vp = page.getViewport({ scale });
          job.canvas.width = Math.round(vp.width);
          job.canvas.height = Math.round(vp.height);
          const ctx = job.canvas.getContext('2d', { alpha: false });
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, job.canvas.width, job.canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 8));
    }
    thumbRunning = false;
  }

  // ================= UI LISTS =================
  function renderDeckList() {
    dom.deckCount.textContent = state.decks.length;
    if (!state.decks.length) {
      dom.deckList.innerHTML = '<div class="muted-empty">ยังไม่มีไฟล์ — กด “+ เพิ่มไฟล์ PDF / PPTX” หรือลากไฟล์มาวางบนพื้นที่สไลด์</div>';
      return;
    }
    const ad = getActiveDisplay();
    dom.deckList.innerHTML = '';
    state.decks.forEach((deck) => {
      const item = document.createElement('div');
      item.className = `deck-item${ad.deckId === deck.id ? ' active' : ''}`;
      const typeLabel = deck.type === 'pptx' ? 'PPTX' : 'PDF';
      item.innerHTML = `
        <div class="deck-item-info">
          <div class="deck-item-name" title="${escapeHtml(deck.name)}">${escapeHtml(deck.name)}</div>
          <div class="deck-item-meta">${typeLabel} · ${deck.pageCount} หน้า</div>
        </div>
        <button class="btn-danger-icon" type="button" title="ลบไฟล์นี้">✕</button>
      `;
      item.addEventListener('click', (e) => {
        if (e.target.closest('.btn-danger-icon')) {
          deleteDeck(deck.id);
          return;
        }
        assignDeckToDisplay(getActiveDisplay(), deck.id);
      });
      dom.deckList.appendChild(item);
    });
  }

  function renderSlidePlaylist() {
    const d = getActiveDisplay();
    const deck = getDeckById(d.deckId);
    dom.slideListTitle.textContent = deck ? `สไลด์ (${deck.pageCount} หน้า)` : 'รายการสไลด์';
    if (!deck) {
      dom.slideList.innerHTML = '<div class="muted-empty">เลือกไฟล์ PDF เพื่อดูรายการหน้า</div>';
      return;
    }
    const doc = pdfDocs.get(deck.id);
    if (!doc) return;

    // Fast path: if already built for same deckId, only toggle active highlight
    if (dom.slideList.dataset.deckId === deck.id && dom.slideList.children.length === deck.pageCount) {
      Array.from(dom.slideList.children).forEach((el, idx) => {
        el.classList.toggle('active', idx + 1 === d.page);
      });
      return;
    }

    thumbQueue = [];
    dom.slideList.dataset.deckId = deck.id;
    dom.slideList.innerHTML = '';
    for (let p = 1; p <= deck.pageCount; p++) {
      const row = document.createElement('div');
      row.className = `slide-item${p === d.page ? ' active' : ''}`;
      const thumbBox = document.createElement('div');
      thumbBox.className = 'slide-thumb';
      const c = document.createElement('canvas');
      thumbBox.appendChild(c);
      const info = document.createElement('div');
      info.innerHTML = `<div class="slide-item-title">หน้า ${p}</div><div class="slide-item-sub">${escapeHtml(deck.name)}</div>`;
      row.append(thumbBox, info);
      row.addEventListener('click', () => {
        const cur = getActiveDisplay();
        if (cur.locked) {
          showToast(`${cur.label} ถูกปักหมุดค้างอยู่`);
          return;
        }
        clearTimeout(wheelTimer);
        cur.page = p;
        cur.zoom = 1;
        cur.panX = 0;
        cur.panY = 0;
        onDisplayChanged(cur);
      });
      dom.slideList.appendChild(row);
      enqueueThumb(c, doc, p, 160);
    }
  }

  function removeDisplay(displayId) {
    if (state.displays.length <= 1) {
      showToast('ต้องมีอย่างน้อย 1 หน้าจอ');
      return;
    }
    const idx = state.displays.findIndex((d) => d.id === displayId);
    if (idx === -1) return;
    const removed = state.displays.splice(idx, 1)[0];

    const win = popWins.get(displayId);
    if (win && !win.closed) {
      try { win.close(); } catch (_) {}
    }
    popWins.delete(displayId);
    onlineProjectors.delete(displayId);
    delete state.laser[displayId];
    delete state.laserTrails[displayId];
    const t = previewTimers.get(displayId);
    if (t) { clearTimeout(t); previewTimers.delete(displayId); }

    if (state.activeDisplayId === displayId) {
      state.activeDisplayId = state.displays[0].id;
      renderMainStage();
      renderSlidePlaylist();
    }
    if (state.remoteTarget === displayId) {
      state.remoteTarget = state.displays[0].id;
    }
    renderDisplayCards();
    renderDeckList();
    sendHostMeta();
    showToast(`ลบ${removed.label}แล้ว`);
  }

  function renderDisplayCards() {
    dom.displayCards.innerHTML = '';
    const canRemove = state.displays.length > 1;
    state.displays.forEach((d) => {
      const deck = getDeckById(d.deckId);
      const online = onlineProjectors.has(d.id) || (popWins.get(d.id) && !popWins.get(d.id).closed);
      const card = document.createElement('div');
      card.className = `display-card${d.id === state.activeDisplayId ? ' active' : ''}`;

      const deckOptions = [
        `<option value="">— ยังไม่เลือกไฟล์ —</option>`,
        ...state.decks.map((dk) => `<option value="${dk.id}"${d.deckId === dk.id ? ' selected' : ''}>${escapeHtml(dk.name)}</option>`)
      ].join('');

      const screenOptions = state.screens.length > 0
        ? `<select class="select dc-screen" title="เลือกจอจริง">${['<option value="">ตำแหน่งอัตโนมัติ</option>', ...state.screens.map((sc, i) => `<option value="${i}"${String(d.screenIndex) === String(i) ? ' selected' : ''}>${escapeHtml(sc.label || `จอที่ ${i + 1}`)} (${sc.width}×${sc.height})</option>`)].join('')}</select>`
        : '';

      card.innerHTML = `
        <div class="dc-head">
          <div class="dc-title"><span class="dc-dot${online ? ' online' : ''}"></span>${d.label}</div>
          <div class="dc-controls">
            <button class="btn btn-xs dc-lock${d.locked ? ' is-active' : ''}" type="button" title="ปักหมุดค้าง">${d.locked ? 'ปลดหมุด' : 'ปักหมุด'}</button>
            <button class="btn btn-xs btn-primary dc-pop" type="button" title="เปิดหน้าต่างจอแยกอิสระ">↗ แยกจอ</button>
            ${canRemove ? '<button class="btn-danger-icon dc-remove" type="button" title="ลดจอนี้">✕</button>' : ''}
          </div>
        </div>
        <select class="select dc-deck">${deckOptions}</select>
        ${screenOptions}
        <div class="dc-meta">
          <span>${deck ? `หน้า ${d.page} / ${deck.pageCount} · ${Math.round(d.zoom * 100)}%` : 'ไม่มีไฟล์'}</span>
          <div class="tool-group">
            <button class="btn btn-xs dc-prev" type="button">◀</button>
            <button class="btn btn-xs dc-next" type="button">▶</button>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('button, select')) return;
        state.activeDisplayId = d.id;
        renderDisplayCards();
        renderDeckList();
        renderSlidePlaylist();
        renderMainStage();
      });
      card.querySelector('.dc-deck').addEventListener('change', (e) => assignDeckToDisplay(d, e.target.value));
      const scSel = card.querySelector('.dc-screen');
      if (scSel) scSel.addEventListener('change', (e) => { d.screenIndex = e.target.value; });
      card.querySelector('.dc-lock').addEventListener('click', () => {
        d.locked = !d.locked;
        onDisplayChanged(d, false, false);
      });
      card.querySelector('.dc-pop').addEventListener('click', () => openProjector(d));
      card.querySelector('.dc-remove')?.addEventListener('click', (e) => {
        e.stopPropagation();
        removeDisplay(d.id);
      });
      card.querySelector('.dc-prev').addEventListener('click', () => stepDisplay(d, -1));
      card.querySelector('.dc-next').addEventListener('click', () => stepDisplay(d, 1));

      dom.displayCards.appendChild(card);
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ================= DISPLAY ACTIONS =================
  function onDisplayChanged(d, reRenderStage = true, imageChanged = true) {
    syncProjector(d);
    renderDisplayCards();
    if (d.id === state.activeDisplayId) {
      if (reRenderStage) renderMainStage();
      else updateStageToolbar();
      renderSlidePlaylist();
    }
    if (imageChanged) scheduleRemotePreview(d.id);
    else sendRemoteState(d.id);
  }

  function refreshActiveViews() {
    renderMainStage();
    state.displays.forEach((d) => {
      syncProjector(d);
      scheduleRemotePreview(d.id);
    });
  }

  function stepDisplay(d, delta) {
    clearTimeout(wheelTimer);
    const deck = getDeckById(d.deckId);
    if (!deck) return;
    if (d.locked) {
      showToast(`${d.label} ถูกปักหมุดค้างอยู่ — กดปลดหมุดก่อนเลื่อน`);
      return;
    }
    const next = clamp(d.page + delta, 1, deck.pageCount);
    if (next === d.page) return;
    d.page = next;
    d.zoom = 1;
    d.panX = 0;
    d.panY = 0;
    onDisplayChanged(d, true, true);
  }

  function setZoomAt(d, newZoom, focusClientX, focusClientY, wrapEl, rectObj, origObj) {
    const z = clamp(newZoom, 1, 4);
    if (!d.deckId || !rectObj || !wrapEl) {
      d.zoom = z;
      d.panX = 0;
      d.panY = 0;
      onDisplayChanged(d, true, false);
      return;
    }
    const stageW = Math.max(1, wrapEl.clientWidth);
    const stageH = Math.max(1, wrapEl.clientHeight);
    let nx = 0.5;
    let ny = 0.5;
    const box = wrapEl.getBoundingClientRect();
    if (typeof focusClientX === 'number' && typeof focusClientY === 'number') {
      nx = clamp((focusClientX - box.left - rectObj.left) / Math.max(1, rectObj.drawW), 0, 1);
      ny = clamp((focusClientY - box.top - rectObj.top) / Math.max(1, rectObj.drawH), 0, 1);
    }
    const fitScale = Math.min(stageW / origObj.w, stageH / origObj.h);
    const fitW = origObj.w * fitScale;
    const fitH = origObj.h * fitScale;
    const newDrawW = fitW * z;
    const newDrawH = fitH * z;
    const maxPan = Math.max(0, (z - 1) / 2);

    let panX = 0;
    let panY = 0;
    if (z > 1.001) {
      const lx = typeof focusClientX === 'number' ? focusClientX - box.left : stageW / 2;
      const ly = typeof focusClientY === 'number' ? focusClientY - box.top : stageH / 2;
      panX = clamp(((lx - nx * newDrawW) - (stageW - newDrawW) / 2) / Math.max(1, fitW), -maxPan, maxPan);
      panY = clamp(((ly - ny * newDrawH) - (stageH - newDrawH) / 2) / Math.max(1, fitH), -maxPan, maxPan);
    }
    d.zoom = z;
    d.panX = panX;
    d.panY = panY;
    dom.btnZoomReset.textContent = `${Math.round(z * 100)}%`;

    const targetDeckId = d.deckId;
    const targetPage = d.page;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      if (d.deckId === targetDeckId && d.page === targetPage) {
        onDisplayChanged(d, true, false);
      }
    }, 45);
  }

  function openProjector(d) {
    let features = 'popup=yes,width=1280,height=720,left=80,top=80';
    if (d.screenIndex !== '' && state.screens[Number(d.screenIndex)]) {
      const sc = state.screens[Number(d.screenIndex)];
      features = `popup=yes,left=${sc.availLeft},top=${sc.availTop},width=${sc.availWidth},height=${sc.availHeight}`;
    }
    const url = `./projector.html?display=${encodeURIComponent(d.id)}`;
    const win = window.open(url, `slidedeck_proj_${d.id}`, features);
    if (!win) {
      showToast('เบราว์เซอร์บล็อกหน้าต่างป๊อปอัป — กรุณาอนุญาต Pop-up');
      return;
    }
    popWins.set(d.id, win);
    win.focus();
    setTimeout(() => syncProjector(d), 500);
    renderDisplayCards();
  }

  async function detectScreens() {
    if (!('getScreenDetails' in window)) {
      showToast('เบราว์เซอร์นี้ยังไม่รองรับ Window Management API (ใช้ Chrome/Edge)');
      return;
    }
    try {
      const details = await window.getScreenDetails();
      state.screens = details.screens || [];
      renderDisplayCards();
      showToast(`ตรวจพบ ${state.screens.length} หน้าจอ`);
    } catch (_) {
      showToast('ไม่ได้รับสิทธิ์อ่านข้อมูลหลายหน้าจอ');
    }
  }

  async function toggleWakeLock() {
    if (state.wakeLock) {
      try { await state.wakeLock.release(); } catch (_) {}
      state.wakeLock = null;
      dom.btnWakeLock.classList.remove('is-active');
      showToast('ปิดกันจอดับแล้ว');
      return;
    }
    if (!('wakeLock' in navigator)) {
      showToast('เบราว์เซอร์นี้ไม่รองรับ Wake Lock');
      return;
    }
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      dom.btnWakeLock.classList.add('is-active');
      state.wakeLock.addEventListener('release', () => {
        state.wakeLock = null;
        dom.btnWakeLock.classList.remove('is-active');
      });
      showToast('เปิดกันจอดับแล้ว');
    } catch (_) {
      showToast('เปิดกันจอดับไม่สำเร็จ');
    }
  }

  // ================= STAGE INTERACTION (PAN, PEN, LASER) =================
  function bindStagePointers(wrapEl, overlayEl, baseEl, getRect, getOrig, isFullscreen) {
    let draggingPan = null;
    let drawing = null;
    let cachedBox = null;
    let lastLaserTs = 0;

    wrapEl.addEventListener('wheel', (e) => {
      const d = getActiveDisplay();
      if (!d.deckId) return;
      e.preventDefault();
      setZoomAt(d, d.zoom + (e.deltaY < 0 ? 0.25 : -0.25), e.clientX, e.clientY, wrapEl, getRect(), getOrig());
    }, { passive: false });

    wrapEl.addEventListener('dblclick', (e) => {
      const d = getActiveDisplay();
      if (!d.deckId || state.tool === 'pen') return;
      if (d.zoom > 1.05) setZoomAt(d, 1, undefined, undefined, wrapEl, getRect(), getOrig());
      else setZoomAt(d, 2, e.clientX, e.clientY, wrapEl, getRect(), getOrig());
    });

    wrapEl.addEventListener('pointerdown', (e) => {
      const d = getActiveDisplay();
      const rect = getRect();
      if (!d.deckId || !rect) return;
      cachedBox = wrapEl.getBoundingClientRect();

      if (state.tool === 'pen' && !isFullscreen) {
        const x = clamp((e.clientX - cachedBox.left - rect.left) / rect.drawW, 0, 1);
        const y = clamp((e.clientY - cachedBox.top - rect.top) / rect.drawH, 0, 1);
        const key = strokeKey(d);
        if (!state.strokes[key]) state.strokes[key] = [];
        drawing = { color: '#ef4444', width: 0.004, points: [{ x, y }] };
        state.strokes[key].push(drawing);
        wrapEl.setPointerCapture?.(e.pointerId);
        scheduleActiveOverlayDraw();
        return;
      }

      if (d.zoom > 1.001 && state.tool === 'none') {
        draggingPan = { x: e.clientX, y: e.clientY, panX: d.panX, panY: d.panY, fitW: rect.fitW, fitH: rect.fitH };
        wrapEl.classList.add('panning');
        wrapEl.setPointerCapture?.(e.pointerId);
      }
    });

    wrapEl.addEventListener('pointermove', (e) => {
      const d = getActiveDisplay();
      const rect = getRect();
      if (!d.deckId || !rect) return;

      if (drawing) {
        const box = cachedBox || wrapEl.getBoundingClientRect();
        const x = clamp((e.clientX - box.left - rect.left) / rect.drawW, 0, 1);
        const y = clamp((e.clientY - box.top - rect.top) / rect.drawH, 0, 1);
        drawing.points.push({ x, y });
        scheduleActiveOverlayDraw();
        return;
      }

      if (draggingPan) {
        const dx = e.clientX - draggingPan.x;
        const dy = e.clientY - draggingPan.y;
        const maxPan = Math.max(0, (d.zoom - 1) / 2);
        const newX = clamp(draggingPan.panX + dx / Math.max(1, draggingPan.fitW), -maxPan, maxPan);
        const newY = clamp(draggingPan.panY + dy / Math.max(1, draggingPan.fitH), -maxPan, maxPan);
        const vdx = (newX - draggingPan.panX) * draggingPan.fitW;
        const vdy = (newY - draggingPan.panY) * draggingPan.fitH;
        baseEl.style.transform = `translate3d(${vdx}px, ${vdy}px, 0)`;
        overlayEl.style.transform = `translate3d(${vdx}px, ${vdy}px, 0)`;
        d.panX = newX;
        d.panY = newY;
        return;
      }

      if (state.tool === 'laser') {
        const box = wrapEl.getBoundingClientRect();
        const x = clamp((e.clientX - box.left - rect.left) / rect.drawW, 0, 1);
        const y = clamp((e.clientY - box.top - rect.top) / rect.drawH, 0, 1);
        const laserObj = {
          active: true,
          x,
          y,
          style: state.desktopLaserStyle,
          color: state.desktopLaserColor
        };
        state.laser[d.id] = laserObj;
        recordLaserPoint(d.id, laserObj);
        scheduleActiveOverlayDraw();
        const now = performance.now();
        if (now - lastLaserTs > 28) {
          lastLaserTs = now;
          syncLaserToProjector(d.id);
        }
      }
    });

    function finishPointer() {
      const d = getActiveDisplay();
      cachedBox = null;
      if (drawing) {
        drawing = null;
        syncProjector(d);
        broadcastStrokesToReviewers(d);
      }
      if (draggingPan) {
        draggingPan = null;
        wrapEl.classList.remove('panning');
        onDisplayChanged(d, true, false);
      }
    }
    wrapEl.addEventListener('pointerup', finishPointer);
    wrapEl.addEventListener('pointercancel', finishPointer);
    wrapEl.addEventListener('pointerleave', () => {
      if (state.tool === 'laser') {
        const d = getActiveDisplay();
        state.laser[d.id] = null;
        scheduleActiveOverlayDraw();
        syncLaserToProjector(d.id);
      }
    });
  }

  // ================= SLIDE SORTER & TIMER =================
  function openSlideSorter() {
    const d = getActiveDisplay();
    const deck = getDeckById(d.deckId);
    if (!deck) { showToast('ยังไม่มีไฟล์ PDF'); return; }
    const doc = pdfDocs.get(deck.id);
    if (!doc) return;
    dom.sorterTitle.textContent = `ภาพรวมสไลด์ — ${deck.name} (${deck.pageCount} หน้า)`;
    dom.sorterGrid.innerHTML = '';
    for (let p = 1; p <= deck.pageCount; p++) {
      const card = document.createElement('div');
      card.className = `sorter-item${p === d.page ? ' active' : ''}`;
      const c = document.createElement('canvas');
      const label = document.createElement('span');
      label.textContent = `หน้า ${p}`;
      card.append(c, label);
      card.addEventListener('click', () => {
        if (d.locked) { showToast(`${d.label} ถูกปักหมุดค้างอยู่`); return; }
        clearTimeout(wheelTimer);
        d.page = p;
        d.zoom = 1;
        d.panX = 0;
        d.panY = 0;
        dom.sorterModal.classList.add('hidden');
        onDisplayChanged(d);
      });
      dom.sorterGrid.appendChild(card);
      enqueueThumb(c, doc, p, 300);
    }
    dom.sorterModal.classList.remove('hidden');
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // ================= PEERJS HOST & QR =================
  function getDefaultBaseUrl() {
    const saved = localStorage.getItem(BASE_URL_KEY);
    if (saved) return saved;
    return `${window.location.origin}${window.location.pathname}`;
  }

  function buildRemoteUrl() {
    const base = (dom.customBaseUrl.value.trim() || getDefaultBaseUrl()).split('#')[0].split('?')[0];
    return `${base}?remote=${encodeURIComponent(state.roomCode)}`;
  }

  async function renderQrCode() {
    const url = buildRemoteUrl();
    dom.remoteUrlPreview.textContent = url;
    dom.roomCodeText.textContent = state.roomCode;
    dom.qrBox.innerHTML = '';
    try {
      const QR = await waitForGlobal('QRCode');
      new QR(dom.qrBox, { text: url, width: 174, height: 174, colorDark: '#111111', colorLight: '#ffffff', correctLevel: QR.CorrectLevel.M });
    } catch (_) {
      dom.qrBox.textContent = 'สร้าง QR ไม่สำเร็จ';
    }
  }

  function putRemotePreviewCache(key, dataUrl) {
    remotePreviewCache.set(key, { dataUrl, ts: Date.now() });
    while (remotePreviewCache.size > MAX_REMOTE_PREVIEW_CACHE) {
      let oldestKey = null;
      let oldestTs = Infinity;
      for (const [k, v] of remotePreviewCache.entries()) {
        if (v.ts < oldestTs) {
          oldestTs = v.ts;
          oldestKey = k;
        }
      }
      if (!oldestKey) break;
      remotePreviewCache.delete(oldestKey);
    }
  }

  function putReviewerPreviewCache(key, dataUrl) {
    reviewerPreviewCache.set(key, { dataUrl, ts: Date.now() });
    const MAX_RV_CACHE = 24;
    while (reviewerPreviewCache.size > MAX_RV_CACHE) {
      let oldestKey = null;
      let oldestTs = Infinity;
      for (const [k, v] of reviewerPreviewCache.entries()) {
        if (v.ts < oldestTs) {
          oldestTs = v.ts;
          oldestKey = k;
        }
      }
      if (!oldestKey) break;
      reviewerPreviewCache.delete(oldestKey);
    }
  }

  async function renderSlidePreviewDataUrl(deck, pageNum, { hd = false } = {}) {
    if (!deck) return null;
    const p = clamp(parseInt(pageNum, 10) || 1, 1, deck.pageCount || 1);
    const cache = hd ? reviewerPreviewCache : remotePreviewCache;
    const cacheKey = `${deck.id}:${p}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      cached.ts = Date.now();
      return cached.dataUrl;
    }
    const doc = pdfDocs.get(deck.id);
    if (!doc) return null;
    try {
      const maxDim = hd ? 2048 : 900;
      const c = document.createElement('canvas');
      if (isPptxDoc(doc)) {
        const scale = Math.min(maxDim / Math.max(1, doc.slideWidth), maxDim / Math.max(1, doc.slideHeight));
        c.width = Math.max(1, Math.round(doc.slideWidth * scale));
        c.height = Math.max(1, Math.round(doc.slideHeight * scale));
        const ctx = c.getContext('2d', { alpha: false });
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        doc.renderSlideToCanvas(p, ctx, c.width, c.height);
      } else {
        const page = await doc.getPage(p);
        const vp0 = page.getViewport({ scale: 1 });
        const scale = Math.min(maxDim / vp0.width, maxDim / vp0.height);
        const vp = page.getViewport({ scale });
        c.width = Math.max(1, Math.round(vp.width));
        c.height = Math.max(1, Math.round(vp.height));
        const ctx = c.getContext('2d', { alpha: false });
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
      }
      let dataUrl = c.toDataURL('image/webp', hd ? 0.90 : 0.80);
      if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
        dataUrl = c.toDataURL('image/jpeg', hd ? 0.92 : 0.80);
      }
      c.width = 0;
      c.height = 0;
      if (hd) putReviewerPreviewCache(cacheKey, dataUrl);
      else putRemotePreviewCache(cacheKey, dataUrl);
      return dataUrl;
    } catch (_) {
      return null;
    }
  }

  function buildReviewerUrl() {
    const base = (dom.customBaseUrl.value.trim() || getDefaultBaseUrl()).split('#')[0].split('?')[0];
    return `${base}?review=${encodeURIComponent(state.roomCode)}`;
  }

  async function renderReviewerQrCode() {
    const url = buildReviewerUrl();
    dom.rvUrlPreview.textContent = url;
    dom.rvRoomCodeText.textContent = state.roomCode;
    dom.rvQrBox.innerHTML = '';
    try {
      const QR = await waitForGlobal('QRCode');
      new QR(dom.rvQrBox, { text: url, width: 174, height: 174, colorDark: '#111111', colorLight: '#ffffff', correctLevel: QR.CorrectLevel.M });
    } catch (_) {
      dom.rvQrBox.textContent = 'สร้าง QR ไม่สำเร็จ';
    }
  }

  function assignReviewerProfile(rawName) {
    state.reviewerSeq++;
    const usedColors = new Set();
    const usedNames = new Set();
    state.reviewerConns.forEach((info) => {
      usedColors.add(info.color);
      usedNames.add(info.name);
    });

    let color = REVIEWER_COLORS.find((c) => !usedColors.has(c));
    if (!color) {
      const hue = Math.round((state.reviewerSeq * 137.508) % 360);
      color = `hsl(${hue}, 78%, 45%)`;
    }

    const baseName = String(rawName || '').trim().slice(0, 22) || `อาจารย์ ${state.reviewerSeq}`;
    let name = baseName;
    let suffix = 2;
    while (usedNames.has(name)) {
      name = `${baseName} (${suffix++})`;
    }

    return {
      id: `rv_${Date.now()}_${state.reviewerSeq}`,
      name,
      color
    };
  }

  function getReviewerUsersList() {
    const users = [];
    state.reviewerConns.forEach((info) => users.push({ id: info.id, name: info.name, color: info.color }));
    return users;
  }

  function renderReviewerUsersUi() {
    const users = getReviewerUsersList();
    const count = users.length;

    dom.reviewerCountBadge.textContent = String(count);
    dom.reviewerCountBadge.classList.toggle('hidden', count === 0);
    dom.rvPeerStatusText.textContent = count
      ? `อาจารย์เชื่อมต่อแล้ว ${count} ท่าน`
      : (state.peerHost && !state.peerHost.destroyed ? 'พร้อมรับอาจารย์สแกนเข้าห้อง' : 'กำลังเตรียมห้อง...');

    // Desktop Stage Legend Bar
    dom.stageReviewerBar.classList.toggle('hidden', count === 0);
    dom.stageReviewerLegend.innerHTML = users.map((u) => (
      `<span class="rv-user-pill"><span class="rv-dot" style="background:${escapeHtml(u.color)}"></span>${escapeHtml(u.name)}</span>`
    )).join('');

    // Reviewer Modal User List
    if (!count) {
      dom.reviewerUserList.innerHTML = '<div class="muted-empty">ยังไม่มีอาจารย์สแกนเข้าห้อง — สแกน QR ด้านบนเพื่อเริ่มวงแก้บนสไลด์</div>';
    } else {
      dom.reviewerUserList.innerHTML = '';
      users.forEach((u) => {
        const row = document.createElement('div');
        row.className = 'rv-user-row';
        row.innerHTML = `
          <div class="rv-user-row-left">
            <span class="rv-dot" style="background:${escapeHtml(u.color)}"></span>
            <span>${escapeHtml(u.name)}</span>
          </div>
          <button class="btn btn-xs rv-clear-one" type="button">ล้างเส้นท่านนี้</button>
        `;
        row.querySelector('.rv-clear-one').addEventListener('click', () => {
          const d = getActiveDisplay();
          const key = strokeKey(d);
          if (key && state.strokes[key]) {
            state.strokes[key] = state.strokes[key].filter((st) => st.authorId !== u.id);
            scheduleActiveOverlayDraw();
            syncProjector(d);
            broadcastStrokesToReviewers(d);
          }
        });
        dom.reviewerUserList.appendChild(row);
      });
    }

    // Broadcast updated user list to all connected reviewers
    const payload = { type: 'REVIEWER_USERS', users };
    state.reviewerConns.forEach((_, c) => { if (c.open) c.send(payload); });
  }

  function broadcastStrokesToReviewers(d, targetConn, pageOverride) {
    if (!d) return;
    if (!state.reviewerConns.size && !targetConn) return;
    const p = pageOverride || d.page;
    const key = d.deckId ? `${d.deckId}:${p}` : null;
    const msg = {
      type: 'STROKES_SYNC',
      displayId: d.id,
      page: p,
      strokes: key ? (state.strokes[key] || []) : []
    };
    if (targetConn) {
      if (targetConn.open) targetConn.send(msg);
    } else {
      state.reviewerConns.forEach((_, c) => { if (c.open) c.send(msg); });
    }
  }

  async function handleReviewerCmd(conn, cmd) {
    const user = state.reviewerConns.get(conn);
    if (!user || !cmd || !cmd.type) return;

    // STRICT ROLE GUARD: Reviewers can ONLY browse slides locally on their own device and draw/undo/clear their own strokes — NEVER change presenter's slides/zoom/black/lock!
    const d = getDisplayById(cmd.displayId) || getActiveDisplay();
    if (!d || !d.deckId) return;
    const deck = getDeckById(d.deckId);
    if (!deck) return;

    // Independent slide browsing on the teacher's own screen (NEVER changes d.page on presenter/projector!)
    if (cmd.type === 'RV_REQUEST_SLIDE') {
      const reqPage = clamp(parseInt(cmd.page, 10) || d.page, 1, deck.pageCount || 1);
      const dataUrl = await renderSlidePreviewDataUrl(deck, reqPage, { hd: true });
      const key = `${d.deckId}:${reqPage}`;
      if (conn.open) {
        conn.send({
          type: 'RV_SLIDE_DATA',
          displayId: d.id,
          deckId: d.deckId,
          page: reqPage,
          hostPage: d.page,
          total: deck.pageCount || 0,
          dataUrl,
          strokes: state.strokes[key] || []
        });
      }
      return;
    }

    const targetPage = clamp(parseInt(cmd.page, 10) || d.page, 1, deck.pageCount || 1);
    const key = `${d.deckId}:${targetPage}`;
    const isPresenterCurrentPage = targetPage === d.page;

    if (cmd.type === 'RV_STROKE_UPDATE' || cmd.type === 'RV_STROKE_DONE') {
      if (!Array.isArray(cmd.points) || cmd.points.length < 2) return;
      if (!state.strokes[key]) state.strokes[key] = [];
      const list = state.strokes[key];
      const strokeId = String(cmd.strokeId || `${user.id}_${Date.now()}`);
      const cleanPoints = cmd.points.slice(0, 600).map((pt) => ({
        x: clamp(Number(pt.x) || 0, 0, 1),
        y: clamp(Number(pt.y) || 0, 0, 1)
      }));
      const allowedShapes = new Set(['free', 'arrow', 'ellipse', 'rect']);
      const shape = allowedShapes.has(cmd.shape) ? cmd.shape : 'free';
      const strokeObj = {
        id: strokeId,
        authorId: user.id,
        authorName: user.name,
        isReviewer: true,
        shape,
        color: user.color,
        width: clamp(Number(cmd.width) || 0.0052, 0.002, 0.03),
        alpha: clamp(Number(cmd.alpha) || 1, 0.2, 1),
        points: cleanPoints
      };
      const existingIdx = list.findIndex((st) => st.id === strokeId && st.authorId === user.id);
      if (existingIdx >= 0) list[existingIdx] = strokeObj;
      else list.push(strokeObj);

      if (isPresenterCurrentPage) {
        if (d.id === state.activeDisplayId) scheduleActiveOverlayDraw();
        syncProjector(d);
      }
      broadcastStrokesToReviewers(d, null, targetPage);
    } else if (cmd.type === 'RV_ERASE_STROKE') {
      const list = state.strokes[key];
      if (!list || !cmd.strokeId) return;
      const before = list.length;
      state.strokes[key] = list.filter((st) => !(st.id === cmd.strokeId && st.authorId === user.id));
      if (state.strokes[key].length !== before) {
        if (isPresenterCurrentPage) {
          if (d.id === state.activeDisplayId) scheduleActiveOverlayDraw();
          syncProjector(d);
        }
        broadcastStrokesToReviewers(d, null, targetPage);
      }
    } else if (cmd.type === 'RV_UNDO') {
      const list = state.strokes[key];
      if (!list || !list.length) return;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].authorId === user.id) {
          list.splice(i, 1);
          break;
        }
      }
      if (isPresenterCurrentPage) {
        if (d.id === state.activeDisplayId) scheduleActiveOverlayDraw();
        syncProjector(d);
      }
      broadcastStrokesToReviewers(d, null, targetPage);
    } else if (cmd.type === 'RV_CLEAR_MINE') {
      if (!state.strokes[key]) return;
      state.strokes[key] = state.strokes[key].filter((st) => st.authorId !== user.id);
      if (isPresenterCurrentPage) {
        if (d.id === state.activeDisplayId) scheduleActiveOverlayDraw();
        syncProjector(d);
      }
      broadcastStrokesToReviewers(d, null, targetPage);
    }
  }

  async function ensureHostPeer() {
    if (state.peerHost && !state.peerHost.destroyed) return;
    dom.peerStatusText.textContent = 'กำลังเชื่อมต่อ PeerJS...';
    dom.rvPeerStatusText.textContent = 'กำลังเชื่อมต่อ PeerJS...';
    try {
      const PeerLib = await waitForGlobal('Peer');
      const peer = new PeerLib(`slidedeck-${state.roomCode}`, { debug: 0 });
      state.peerHost = peer;

      peer.on('open', () => {
        dom.peerStatusText.textContent = 'พร้อมรับการเชื่อมต่อจากมือถือ';
        dom.peerStatusText.classList.add('ok');
        dom.rvPeerStatusText.textContent = 'พร้อมรับอาจารย์สแกนเข้าห้อง';
        dom.rvPeerStatusText.classList.add('ok');
      });
      peer.on('connection', (conn) => {
        const isReviewer = conn.metadata && conn.metadata.role === 'reviewer';

        if (isReviewer) {
          const profile = assignReviewerProfile(conn.metadata.name);
          state.reviewerConns.set(conn, profile);
          conn.on('open', () => {
            renderReviewerUsersUi();
            conn.send({
              type: 'REVIEWER_WELCOME',
              me: profile,
              displays: state.displays.map((d) => d.id),
              users: getReviewerUsersList()
            });
            state.displays.forEach((d) => {
              sendRemotePreview(d.id, conn);
              broadcastStrokesToReviewers(d, conn);
            });
            showToast(`${profile.name} เข้าร่วมวงแก้สไลด์แล้ว`);
          });
          conn.on('data', (data) => handleReviewerCmd(conn, data));
          conn.on('close', () => {
            state.reviewerConns.delete(conn);
            renderReviewerUsersUi();
          });
          return;
        }

        // Presenter Remote Control connection
        state.remoteConns.add(conn);
        conn.on('open', () => {
          dom.peerStatusText.textContent = `มือถือเชื่อมต่อแล้ว (${state.remoteConns.size})`;
          sendHostMeta(conn);
          state.displays.forEach((d) => sendRemotePreview(d.id, conn));
        });
        conn.on('data', (data) => handleRemoteCmd(data));
        conn.on('close', () => {
          state.remoteConns.delete(conn);
          state.displays.forEach((d) => {
            if (state.laser[d.id]) {
              state.laser[d.id] = null;
              syncLaserToProjector(d.id);
            }
          });
          scheduleActiveOverlayDraw();
          dom.peerStatusText.textContent = state.remoteConns.size
            ? `มือถือเชื่อมต่อแล้ว (${state.remoteConns.size})`
            : 'พร้อมรับการเชื่อมต่อจากมือถือ';
        });
      });
      peer.on('error', (err) => {
        dom.peerStatusText.textContent = `เชื่อมต่อไม่ได้: ${err.type || 'error'}`;
        dom.peerStatusText.classList.remove('ok');
        dom.rvPeerStatusText.textContent = `เชื่อมต่อไม่ได้: ${err.type || 'error'}`;
        dom.rvPeerStatusText.classList.remove('ok');
      });
    } catch (_) {
      dom.peerStatusText.textContent = 'โหลด PeerJS ไม่สำเร็จ';
      dom.rvPeerStatusText.textContent = 'โหลด PeerJS ไม่สำเร็จ';
    }
  }

  function sendHostMeta(conn) {
    const payload = {
      type: 'META',
      displays: state.displays.map((d) => d.id),
      activeTarget: state.remoteTarget
    };
    if (conn) {
      if (conn.open) conn.send(payload);
    } else {
      state.remoteConns.forEach((c) => { if (c.open) c.send(payload); });
      state.reviewerConns.forEach((_, c) => { if (c.open) c.send(payload); });
    }
  }

  function buildRemoteStatePayload(d) {
    const deck = getDeckById(d.deckId);
    const hasVideo = getSlideVideosForDisplay(d).length > 0;
    return {
      type: 'STATE',
      displayId: d.id,
      page: deck ? d.page : 0,
      total: deck ? deck.pageCount : 0,
      zoom: d.zoom,
      panX: d.panX,
      panY: d.panY,
      locked: d.locked,
      black: d.black,
      hasVideo,
      videoPlaying: hasVideo && !!d.videoPlaying,
      note: deck ? (state.notes[strokeKey(d)] || '') : ''
    };
  }

  function sendRemoteState(displayId, targetConn) {
    if (!state.remoteConns.size && !targetConn) return;
    const d = getDisplayById(displayId);
    if (!d) return;
    const msg = buildRemoteStatePayload(d);
    if (targetConn) {
      if (targetConn.open) targetConn.send(msg);
    } else {
      state.remoteConns.forEach((c) => { if (c.open) c.send(msg); });
    }
  }

  function scheduleRemotePreview(displayId) {
    if (!state.remoteConns.size && !state.reviewerConns.size) return;
    const prev = previewTimers.get(displayId);
    if (prev) clearTimeout(prev);
    previewTimers.set(displayId, setTimeout(() => {
      previewTimers.delete(displayId);
      sendRemotePreview(displayId);
    }, 45));
  }

  async function sendRemotePreview(displayId, targetConn) {
    if (!state.remoteConns.size && !state.reviewerConns.size && !targetConn) return;
    const d = getDisplayById(displayId) || getActiveDisplay();
    if (!d) return;
    const deck = getDeckById(d.deckId);
    const note = deck ? (state.notes[strokeKey(d)] || '') : '';
    const gen = (previewGen.get(d.id) || 0) + 1;
    previewGen.set(d.id, gen);

    const targetIsReviewer = !!(targetConn && state.reviewerConns.has(targetConn));
    const needRemote = targetConn ? !targetIsReviewer : state.remoteConns.size > 0;
    const needReviewer = targetConn ? targetIsReviewer : state.reviewerConns.size > 0;

    const [remoteDataUrl, reviewerDataUrl] = await Promise.all([
      needRemote && deck ? renderSlidePreviewDataUrl(deck, d.page, { hd: false }) : Promise.resolve(null),
      needReviewer && deck ? renderSlidePreviewDataUrl(deck, d.page, { hd: true }) : Promise.resolve(null)
    ]);

    if (!targetConn && previewGen.get(d.id) !== gen) return;

    const hasVideo = getSlideVideosForDisplay(d).length > 0;
    const baseMsg = {
      type: 'PREVIEW',
      displayId: d.id,
      deckId: deck ? deck.id : null,
      page: deck ? d.page : 0,
      hostPage: deck ? d.page : 0,
      total: deck ? deck.pageCount : 0,
      zoom: d.zoom,
      panX: d.panX,
      panY: d.panY,
      locked: d.locked,
      black: d.black,
      hasVideo,
      videoPlaying: hasVideo && !!d.videoPlaying,
      strokes: deck ? (state.strokes[strokeKey(d)] || []) : [],
      note
    };

    if (targetConn) {
      if (targetConn.open) {
        targetConn.send({ ...baseMsg, dataUrl: targetIsReviewer ? reviewerDataUrl : remoteDataUrl });
      }
    } else {
      if (needRemote) {
        const remoteMsg = { ...baseMsg, dataUrl: remoteDataUrl };
        state.remoteConns.forEach((c) => { if (c.open) c.send(remoteMsg); });
      }
      if (needReviewer) {
        const reviewerMsg = { ...baseMsg, dataUrl: reviewerDataUrl };
        state.reviewerConns.forEach((_, c) => { if (c.open) c.send(reviewerMsg); });
      }
    }
  }

  function handleRemoteCmd(cmd) {
    if (!cmd || !cmd.type) return;
    const targets = cmd.target === 'ALL'
      ? state.displays
      : [getDisplayById(cmd.target || state.remoteTarget)].filter(Boolean);

    if (cmd.type === 'SELECT_TARGET') {
      state.remoteTarget = cmd.target === 'ALL' ? 'ALL' : (cmd.target || state.activeDisplayId);
      if (cmd.target === 'ALL') {
        state.displays.forEach((d) => sendRemoteState(d.id));
      } else {
        sendRemoteState(state.remoteTarget);
      }
      return;
    }

    if (cmd.type === 'REQUEST_ALL_PREVIEWS') {
      state.displays.forEach((d) => sendRemotePreview(d.id));
      return;
    }

    targets.forEach((d) => {
      switch (cmd.type) {
        case 'STEP':
          stepDisplay(d, cmd.delta || 1);
          break;
        case 'LOCK':
          d.locked = !d.locked;
          onDisplayChanged(d, false, false);
          break;
        case 'VIDEO_TOGGLE':
          toggleDisplayVideo(d, cmd.videoIndex || 0);
          break;
        case 'ZOOM': {
          const z = Math.abs((cmd.zoom || 1) - 1) < 0.02 ? 1 : clamp(cmd.zoom || 1, 1, 4);
          const maxPan = Math.max(0, (z - 1) / 2);
          d.zoom = z;
          d.panX = z === 1 ? 0 : clamp(cmd.panX || 0, -maxPan, maxPan);
          d.panY = z === 1 ? 0 : clamp(cmd.panY || 0, -maxPan, maxPan);
          onDisplayChanged(d, true, false);
          break;
        }
        case 'PAN': {
          if (d.zoom <= 1.005) break;
          const maxPan = Math.max(0, (d.zoom - 1) / 2);
          d.panX = clamp(cmd.panX || 0, -maxPan, maxPan);
          d.panY = clamp(cmd.panY || 0, -maxPan, maxPan);
          onDisplayChanged(d, true, false);
          break;
        }
        case 'LASER': {
          const laserObj = cmd.active
            ? {
              active: true,
              x: clamp(cmd.x || 0.5, 0, 1),
              y: clamp(cmd.y || 0.5, 0, 1),
              style: cmd.style || 'dot',
              color: cmd.color || '#ef4444'
            }
            : null;
          state.laser[d.id] = laserObj;
          recordLaserPoint(d.id, laserObj);
          syncLaserToProjector(d.id);
          if (d.id === state.activeDisplayId) {
            scheduleActiveOverlayDraw();
          }
          break;
        }
      }
    });
  }

  // ================= MOBILE / IPAD REMOTE CLIENT =================
  function ensureRemoteScreenState(id) {
    const rc = state.remoteClient;
    if (!rc.screens[id]) {
      rc.screens[id] = {
        id,
        dataUrl: null,
        page: 0,
        total: 0,
        zoom: 1,
        panX: 0,
        panY: 0,
        locked: false,
        black: false,
        note: '',
        interacting: false,
        laser: null,
        trail: [],
        laserRafId: 0
      };
    }
    return rc.screens[id];
  }

  function getRemoteNoteDisplayId() {
    const rc = state.remoteClient;
    if (state.remoteTarget && state.remoteTarget !== 'ALL' && rc.displays.includes(state.remoteTarget)) {
      return state.remoteTarget;
    }
    if (rc.activeCardTarget && rc.displays.includes(rc.activeCardTarget)) {
      return rc.activeCardTarget;
    }
    return rc.displays[0] || 'A';
  }

  function sendRemote(msg, explicitTarget) {
    const c = state.remoteClient.conn;
    if (c && c.open) {
      c.send({ ...msg, target: explicitTarget || state.remoteTarget });
    }
  }

  function clearAllRemoteLasers() {
    const rc = state.remoteClient;
    rc.displays.forEach((id) => {
      const scr = rc.screens[id];
      if (scr && scr.laser) {
        scr.laser = null;
        const refs = remoteCardEls.get(id);
        refs?.viewport.classList.remove('is-pointing');
        scheduleCardLaserDraw(id);
        sendRemote({ type: 'LASER', active: false }, id);
      }
    });
  }

  function updateRemoteModeUi() {
    const rc = state.remoteClient;
    const isLaser = rc.mode === 'laser';
    const isNote = rc.mode === 'note';

    dom.remoteApp.classList.toggle('mode-laser', isLaser);
    dom.remoteApp.classList.toggle('mode-control', rc.mode === 'control');

    dom.rmModeControl.classList.toggle('active', rc.mode === 'control');
    dom.rmModeControl.setAttribute('aria-selected', String(rc.mode === 'control'));

    dom.rmModeLaser.classList.toggle('active', isLaser);
    dom.rmModeLaser.classList.toggle('laser-active', isLaser);
    dom.rmModeLaser.setAttribute('aria-selected', String(isLaser));

    dom.rmModeNote.classList.toggle('active', isNote);
    dom.rmModeNote.setAttribute('aria-selected', String(isNote));

    dom.rmLaserBar.classList.toggle('hidden', !isLaser);
    dom.rmPreviewScroll.classList.toggle('hidden', isNote);
    dom.rmNotePanel.classList.toggle('hidden', !isNote);

    if (!isLaser) clearAllRemoteLasers();

    // Update hint text on all cards
    remoteCardEls.forEach((refs, id) => {
      const scr = ensureRemoteScreenState(id);
      updateCardHint(refs, scr);
    });
    updateRemoteNoteView();
  }

  function updateRemoteLayoutUi() {
    const rc = state.remoteClient;
    const isDual = rc.layout === 'dual';
    dom.rmLayoutToggle.textContent = isDual ? '2 จอ' : '1 จอ';
    dom.rmLayoutToggle.classList.toggle('is-active', isDual);
    dom.rmScreenStack.classList.toggle('single-view', !isDual);
    updateRemoteCardHighlights();
    // Re-apply transforms after layout switch settles
    requestAnimationFrame(() => {
      rc.displays.forEach((id) => applyCardPreviewTransform(id));
    });
  }

  function updateRemoteNoteView() {
    const rc = state.remoteClient;
    const noteId = getRemoteNoteDisplayId();
    const scr = ensureRemoteScreenState(noteId);
    dom.rmNoteScreenLabel.textContent = `โน้ตผู้บรรยาย — จอ ${noteId}${scr.total > 0 ? ` (หน้า ${scr.page}/${scr.total})` : ''}`;
    dom.rmNoteText.textContent = scr.note || 'ไม่มีโน้ตสำหรับหน้านี้';
    const anyNote = rc.displays.some((id) => !!(rc.screens[id]?.note || '').trim());
    dom.rmNoteDot.classList.toggle('hidden', !anyNote);
  }

  function updateRemoteBottomButtons() {
    const targetId = getRemoteNoteDisplayId();
    const scr = ensureRemoteScreenState(targetId);
    dom.rmLock.classList.toggle('is-active', !!scr.locked);
  }

  function updateRemoteCardHighlights() {
    const singleId = getRemoteNoteDisplayId();
    remoteCardEls.forEach((refs, id) => {
      const isActive = state.remoteTarget === 'ALL' || state.remoteTarget === id;
      refs.card.classList.toggle('active', isActive);
      refs.card.classList.toggle('is-single-target', id === singleId);
    });
    updateRemoteBottomButtons();
    updateRemoteNoteView();
  }

  function updateCardHint(refs, scr) {
    const rc = state.remoteClient;
    if (!scr.dataUrl) {
      refs.hint.classList.add('hidden');
      return;
    }
    if (rc.mode === 'laser') {
      refs.hint.textContent = 'แตะหรือลากบนสไลด์เพื่อชี้เลเซอร์';
      refs.hint.classList.remove('hidden');
    } else if (scr.zoom > 1.01) {
      refs.hint.textContent = 'ลากเพื่อเลื่อนภาพ · ถ่าง 2 นิ้วซูม';
      refs.hint.classList.remove('hidden');
    } else {
      refs.hint.classList.add('hidden');
    }
  }

  function applyCardPreviewTransform(id) {
    const refs = remoteCardEls.get(id);
    const scr = ensureRemoteScreenState(id);
    if (!refs) return;
    const isZoomed = Number.isFinite(scr.zoom) && scr.zoom > 1.005;
    refs.viewport.classList.toggle('is-zoomed', isZoomed);
    refs.zoomReset.textContent = `${Math.round((isZoomed ? scr.zoom : 1) * 100)}%`;

    if (!isZoomed) {
      scr.zoom = 1;
      scr.panX = 0;
      scr.panY = 0;
      refs.img.style.transform = '';
      updateCardHint(refs, scr);
      return;
    }

    const box = refs.viewport.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const natW = refs.img.naturalWidth || 16;
    const natH = refs.img.naturalHeight || 9;
    const fitScale = Math.min(box.width / natW, box.height / natH);
    const fitW = natW * fitScale;
    const fitH = natH * fitScale;
    const maxPan = Math.max(0, (scr.zoom - 1) / 2);
    scr.panX = clamp(scr.panX || 0, -maxPan, maxPan);
    scr.panY = clamp(scr.panY || 0, -maxPan, maxPan);
    const tx = scr.panX * fitW;
    const ty = scr.panY * fitH;
    refs.img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scr.zoom})`;
    updateCardHint(refs, scr);
  }

  function scheduleCardLaserDraw(id) {
    const scr = ensureRemoteScreenState(id);
    if (scr.laserRafId) return;
    scr.laserRafId = requestAnimationFrame(() => {
      scr.laserRafId = 0;
      const refs = remoteCardEls.get(id);
      if (!refs) return;
      const w = Math.max(1, refs.viewport.clientWidth);
      const h = Math.max(1, refs.viewport.clientHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (refs.laserCanvas.width !== cw || refs.laserCanvas.height !== ch) {
        refs.laserCanvas.width = cw;
        refs.laserCanvas.height = ch;
      }
      const ctx = refs.laserCanvas.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      const hasImg = !refs.img.classList.contains('hidden') && refs.img.naturalWidth > 0;
      const rect = hasImg
        ? computeRect(w, h, refs.img.naturalWidth, refs.img.naturalHeight, scr.zoom || 1, scr.panX || 0, scr.panY || 0)
        : { left: 0, top: 0, drawW: w, drawH: h };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const needMore = drawLaserEffect(ctx, rect, scr.laser, scr.trail);
      if (needMore) scheduleCardLaserDraw(id);
    });
  }

  function updateRemoteCardView(id, dataUrlChanged = false) {
    const refs = remoteCardEls.get(id);
    const scr = ensureRemoteScreenState(id);
    if (!refs) return;

    refs.pageInfo.textContent = scr.total > 0 ? `${scr.page} / ${scr.total}` : '0 / 0';
    refs.lockFlag.classList.toggle('hidden', !scr.locked);
    if (refs.videoBtn) {
      refs.videoBtn.classList.toggle('hidden', !scr.hasVideo);
      refs.videoBtn.classList.toggle('is-playing', !!scr.videoPlaying);
      refs.videoBtn.textContent = scr.videoPlaying ? '⏸ หยุดวิดีโอ' : '▶ วิดีโอ';
    }

    if (dataUrlChanged) {
      if (scr.dataUrl) {
        refs.img.onload = () => applyCardPreviewTransform(id);
        refs.img.classList.remove('hidden');
        refs.empty.classList.add('hidden');
        refs.img.src = scr.dataUrl;
        triggerFluidSlide(refs.img);
        if (refs.img.complete && refs.img.naturalWidth > 0) {
          applyCardPreviewTransform(id);
        }
      } else {
        refs.img.classList.add('hidden');
        refs.img.removeAttribute('src');
        refs.empty.classList.remove('hidden');
      }
    } else {
      applyCardPreviewTransform(id);
    }

    updateCardHint(refs, scr);
    updateRemoteBottomButtons();
    updateRemoteNoteView();
  }

  function createRemoteScreenCard(id) {
    const card = document.createElement('section');
    card.className = 'rm-screen-card';
    card.dataset.displayId = id;
    card.innerHTML = `
      <div class="rm-card-head">
        <div class="rm-card-head-left">
          <span class="rm-card-pill">จอ ${escapeHtml(id)}</span>
          <span class="rm-card-page">0 / 0</span>
          <div class="rm-card-flags">
            <span class="rm-flag rm-flag-lock hidden">ปักหมุด</span>
          </div>
        </div>
        <div class="rm-card-zoom">
          <button class="rm-video-btn hidden" type="button">▶ วิดีโอ</button>
          <button class="rm-mini-btn rm-c-zout" type="button" aria-label="ซูมออก">−</button>
          <button class="rm-mini-btn rm-c-zreset" type="button" aria-label="รีเซ็ตซูม">100%</button>
          <button class="rm-mini-btn rm-c-zin" type="button" aria-label="ซูมเข้า">+</button>
        </div>
      </div>
      <div class="rm-card-viewport">
        <img class="rm-card-img hidden" alt="พรีวิวจอ ${escapeHtml(id)}" draggable="false" />
        <div class="rm-card-empty">รอภาพสไลด์จอ ${escapeHtml(id)}...</div>
        <canvas class="rm-card-laser-canvas"></canvas>
        <div class="rm-card-hint hidden"></div>
      </div>
    `;

    const refs = {
      card,
      head: card.querySelector('.rm-card-head'),
      pageInfo: card.querySelector('.rm-card-page'),
      lockFlag: card.querySelector('.rm-flag-lock'),
      videoBtn: card.querySelector('.rm-video-btn'),
      zoomOut: card.querySelector('.rm-c-zout'),
      zoomReset: card.querySelector('.rm-c-zreset'),
      zoomIn: card.querySelector('.rm-c-zin'),
      viewport: card.querySelector('.rm-card-viewport'),
      img: card.querySelector('.rm-card-img'),
      empty: card.querySelector('.rm-card-empty'),
      laserCanvas: card.querySelector('.rm-card-laser-canvas'),
      hint: card.querySelector('.rm-card-hint')
    };

    const buzz = () => navigator.vibrate?.(10);

    const selectThisCard = () => {
      state.remoteClient.activeCardTarget = id;
      if (state.remoteTarget !== 'ALL' && state.remoteTarget !== id) {
        state.remoteTarget = id;
        renderRemoteTargets();
        sendRemote({ type: 'SELECT_TARGET', target: id }, id);
      }
      updateRemoteCardHighlights();
    };

    const sendCardZoom = (newZ) => {
      const scr = ensureRemoteScreenState(id);
      scr.zoom = Math.abs(newZ - 1) < 0.02 ? 1 : clamp(newZ, 1, 4);
      if (scr.zoom <= 1.005) { scr.panX = 0; scr.panY = 0; }
      const maxPan = Math.max(0, (scr.zoom - 1) / 2);
      scr.panX = clamp(scr.panX, -maxPan, maxPan);
      scr.panY = clamp(scr.panY, -maxPan, maxPan);
      applyCardPreviewTransform(id);
      sendRemote({ type: 'ZOOM', zoom: scr.zoom, panX: scr.panX, panY: scr.panY }, id);
    };

    refs.head.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      selectThisCard();
    });
    refs.videoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectThisCard();
      buzz();
      sendRemote({ type: 'VIDEO_TOGGLE' }, id);
    });
    refs.zoomOut.addEventListener('click', (e) => { e.stopPropagation(); selectThisCard(); sendCardZoom(ensureRemoteScreenState(id).zoom - 0.25); });
    refs.zoomReset.addEventListener('click', (e) => { e.stopPropagation(); selectThisCard(); sendCardZoom(1); });
    refs.zoomIn.addEventListener('click', (e) => { e.stopPropagation(); selectThisCard(); sendCardZoom(ensureRemoteScreenState(id).zoom + 0.25); });

    // ---- LASER MODE POINTER EVENTS (Direct on Slide Preview!) ----
    let laserActivePointer = null;
    let laserCachedBox = null;
    let lastLaserSendTs = 0;

    const handleLaserPointer = (e) => {
      const rc = state.remoteClient;
      const scr = ensureRemoteScreenState(id);
      const box = laserCachedBox || refs.viewport.getBoundingClientRect();
      if (!box.width || !box.height) return;

      const hasImg = !refs.img.classList.contains('hidden') && refs.img.naturalWidth > 0;
      let x;
      let y;
      if (hasImg) {
        const rect = computeRect(box.width, box.height, refs.img.naturalWidth, refs.img.naturalHeight, scr.zoom || 1, scr.panX || 0, scr.panY || 0);
        x = clamp((e.clientX - box.left - rect.left) / Math.max(1, rect.drawW), 0, 1);
        y = clamp((e.clientY - box.top - rect.top) / Math.max(1, rect.drawH), 0, 1);
      } else {
        x = clamp((e.clientX - box.left) / box.width, 0, 1);
        y = clamp((e.clientY - box.top) / box.height, 0, 1);
      }

      const laserObj = {
        active: true,
        x,
        y,
        style: rc.laserStyle,
        color: rc.laserColor
      };
      scr.laser = laserObj;
      if (rc.laserStyle === 'trail') {
        scr.trail.push({ x, y, t: performance.now(), color: rc.laserColor });
        if (scr.trail.length > 40) scr.trail.splice(0, scr.trail.length - 40);
      } else if (scr.trail.length) {
        scr.trail.length = 0;
      }
      refs.viewport.classList.add('is-pointing');
      scheduleCardLaserDraw(id);

      const now = performance.now();
      if (now - lastLaserSendTs > 28) {
        lastLaserSendTs = now;
        sendRemote({ type: 'LASER', active: true, x, y, style: rc.laserStyle, color: rc.laserColor }, id);
      }
    };

    const endLaserPointer = () => {
      if (laserActivePointer === null) return;
      laserActivePointer = null;
      laserCachedBox = null;
      const scr = ensureRemoteScreenState(id);
      scr.laser = null;
      refs.viewport.classList.remove('is-pointing');
      scheduleCardLaserDraw(id);
      sendRemote({ type: 'LASER', active: false }, id);
    };

    refs.viewport.addEventListener('pointerdown', (e) => {
      if (state.remoteClient.mode !== 'laser') return;
      e.preventDefault();
      selectThisCard();
      laserActivePointer = e.pointerId;
      laserCachedBox = refs.viewport.getBoundingClientRect();
      refs.viewport.setPointerCapture?.(e.pointerId);
      handleLaserPointer(e);
    });
    refs.viewport.addEventListener('pointermove', (e) => {
      if (state.remoteClient.mode !== 'laser' || laserActivePointer !== e.pointerId) return;
      e.preventDefault();
      handleLaserPointer(e);
    });
    refs.viewport.addEventListener('pointerup', (e) => {
      if (laserActivePointer === e.pointerId) endLaserPointer();
    });
    refs.viewport.addEventListener('pointercancel', (e) => {
      if (laserActivePointer === e.pointerId) endLaserPointer();
    });

    // ---- CONTROL MODE TOUCH EVENTS (Scroll Up/Down 2 Screens + Swipe Left/Right + Pinch + Pan + Double-Tap) ----
    let panStart = null;
    let swipeStart = null;
    let pinchStart = null;
    let lastTap = { ts: 0, x: 0, y: 0 };
    let lastPanSendTs = 0;
    let didMove = false;

    refs.viewport.addEventListener('touchstart', (e) => {
      if (state.remoteClient.mode !== 'control') return;
      const scr = ensureRemoteScreenState(id);
      didMove = false;

      if (e.touches.length === 2) {
        selectThisCard();
        scr.interacting = true;
        pinchStart = {
          dist: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY),
          zoom: scr.zoom
        };
        panStart = null;
        swipeStart = null;
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        const now = Date.now();
        const distTap = Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y);
        if (now - lastTap.ts < 270 && distTap < 28) {
          selectThisCard();
          sendCardZoom(scr.zoom > 1.05 ? 1 : 2);
          lastTap = { ts: 0, x: 0, y: 0 };
          return;
        }
        lastTap = { ts: now, x: t.clientX, y: t.clientY };

        if (scr.zoom > 1.01) {
          selectThisCard();
          scr.interacting = true;
          const box = refs.viewport.getBoundingClientRect();
          const natW = refs.img.naturalWidth || 16;
          const natH = refs.img.naturalHeight || 9;
          const fitScale = Math.min(box.width / natW, box.height / natH);
          panStart = {
            x: t.clientX,
            y: t.clientY,
            panX: scr.panX,
            panY: scr.panY,
            fitW: natW * fitScale,
            fitH: natH * fitScale
          };
          swipeStart = null;
        } else {
          swipeStart = { x: t.clientX, y: t.clientY };
          panStart = null;
        }
      }
    }, { passive: true });

    refs.viewport.addEventListener('touchmove', (e) => {
      if (state.remoteClient.mode !== 'control') return;
      const scr = ensureRemoteScreenState(id);

      if (e.touches.length === 2 && pinchStart) {
        e.preventDefault();
        didMove = true;
        const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        scr.zoom = clamp(pinchStart.zoom * (dist / Math.max(1, pinchStart.dist)), 1, 4);
        const maxPan = Math.max(0, (scr.zoom - 1) / 2);
        scr.panX = clamp(scr.panX, -maxPan, maxPan);
        scr.panY = clamp(scr.panY, -maxPan, maxPan);
        applyCardPreviewTransform(id);
        return;
      }

      if (panStart && e.touches.length === 1) {
        e.preventDefault();
        didMove = true;
        const t = e.touches[0];
        const maxPan = Math.max(0, (scr.zoom - 1) / 2);
        scr.panX = clamp(panStart.panX + (t.clientX - panStart.x) / Math.max(1, panStart.fitW), -maxPan, maxPan);
        scr.panY = clamp(panStart.panY + (t.clientY - panStart.y) / Math.max(1, panStart.fitH), -maxPan, maxPan);
        applyCardPreviewTransform(id);
        const now = performance.now();
        if (now - lastPanSendTs > 50) {
          lastPanSendTs = now;
          sendRemote({ type: 'PAN', panX: scr.panX, panY: scr.panY }, id);
        }
      } else if (swipeStart && e.touches.length === 1) {
        const dx = Math.abs(e.touches[0].clientX - swipeStart.x);
        const dy = Math.abs(e.touches[0].clientY - swipeStart.y);
        if (dx > 12 || dy > 12) didMove = true;
      }
    }, { passive: false });

    refs.viewport.addEventListener('touchend', (e) => {
      if (state.remoteClient.mode !== 'control') return;
      const scr = ensureRemoteScreenState(id);

      if (pinchStart && e.touches.length < 2) {
        pinchStart = null;
        scr.interacting = false;
        sendCardZoom(scr.zoom);
        return;
      }

      if (panStart && e.touches.length === 0) {
        panStart = null;
        scr.interacting = false;
        sendRemote({ type: 'PAN', panX: scr.panX, panY: scr.panY }, id);
        return;
      }

      if (swipeStart && e.changedTouches[0]) {
        const dx = e.changedTouches[0].clientX - swipeStart.x;
        const dy = e.changedTouches[0].clientY - swipeStart.y;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          selectThisCard();
          buzz();
          sendRemote({ type: 'STEP', delta: dx < 0 ? 1 : -1 }, id);
        } else if (!didMove) {
          selectThisCard();
        }
        swipeStart = null;
      }
    }, { passive: true });

    // Desktop click fallback on viewport when testing in browser
    refs.viewport.addEventListener('click', () => {
      if (state.remoteClient.mode === 'control') selectThisCard();
    });

    return refs;
  }

  function syncRemoteScreenCards() {
    const rc = state.remoteClient;
    const validIds = new Set(rc.displays);

    // Remove stale cards
    for (const [id, refs] of remoteCardEls.entries()) {
      if (!validIds.has(id)) {
        refs.card.remove();
        remoteCardEls.delete(id);
      }
    }

    // Add missing cards in display order
    rc.displays.forEach((id) => {
      ensureRemoteScreenState(id);
      let refs = remoteCardEls.get(id);
      if (!refs) {
        refs = createRemoteScreenCard(id);
        remoteCardEls.set(id, refs);
        dom.rmScreenStack.appendChild(refs.card);
      }
      updateRemoteCardView(id, false);
    });

    updateRemoteLayoutUi();
    updateRemoteCardHighlights();
  }

  function enterRemoteMode(prefillCode) {
    dom.desktopApp.classList.add('hidden');
    dom.remoteApp.classList.remove('hidden');
    document.documentElement.classList.add('mode-remote-html');
    document.body.classList.add('mode-remote');

    syncRemoteScreenCards();
    updateRemoteModeUi();
    renderRemoteTargets();

    if (prefillCode) {
      dom.rmJoinInput.value = prefillCode.toUpperCase();
      connectRemoteClient(prefillCode.toUpperCase());
    } else {
      dom.rmJoinBox.classList.remove('hidden');
    }
  }

  function renderRemoteTargets() {
    const rc = state.remoteClient;
    const list = [...(rc.displays || ['A', 'B']), 'ALL'];
    dom.rmTargets.innerHTML = '';
    list.forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `rm-target-btn${state.remoteTarget === id ? ' active' : ''}`;
      b.textContent = id === 'ALL' ? 'ทุกจอ' : `จอ ${id}`;
      b.addEventListener('click', () => {
        state.remoteTarget = id;
        if (id !== 'ALL') rc.activeCardTarget = id;
        renderRemoteTargets();
        updateRemoteCardHighlights();
        sendRemote({ type: 'SELECT_TARGET', target: id }, id);
        // Smooth scroll to the chosen screen card in dual view
        if (id !== 'ALL' && rc.layout === 'dual' && rc.mode !== 'note') {
          remoteCardEls.get(id)?.card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      dom.rmTargets.appendChild(b);
    });
  }

  async function connectRemoteClient(code) {
    const room = (code || '').trim().toUpperCase();
    if (room.length < 4) {
      dom.rmJoinError.textContent = 'กรุณากรอกรหัสห้องให้ครบ';
      return;
    }
    state.remoteClient.lastRoom = room;
    dom.rmJoinError.textContent = '';
    dom.rmRoomStatus.textContent = 'กำลังเชื่อมต่อ...';
    dom.rmRoomStatus.classList.remove('ok');
    dom.rmReconnectBtn.classList.add('hidden');

    try {
      const PeerLib = await waitForGlobal('Peer');
      if (state.remoteClient.peer) {
        try { state.remoteClient.peer.destroy(); } catch (_) {}
      }
      const peer = new PeerLib({ debug: 0 });
      state.remoteClient.peer = peer;

      peer.on('open', () => {
        const conn = peer.connect(`slidedeck-${room}`, { reliable: true });
        state.remoteClient.conn = conn;
        conn.on('open', () => {
          dom.rmJoinBox.classList.add('hidden');
          dom.rmRoomStatus.textContent = `เชื่อม ${room}`;
          dom.rmRoomStatus.classList.add('ok');
          dom.rmReconnectBtn.classList.add('hidden');
        });
        conn.on('data', (msg) => {
          if (!msg || !msg.type) return;
          if (msg.type === 'META') {
            state.remoteClient.displays = msg.displays && msg.displays.length ? msg.displays : ['A', 'B'];
            if (!state.remoteTarget || (!state.remoteClient.displays.includes(state.remoteTarget) && state.remoteTarget !== 'ALL')) {
              state.remoteTarget = state.remoteClient.displays[0] || 'A';
              state.remoteClient.activeCardTarget = state.remoteTarget;
            }
            renderRemoteTargets();
            syncRemoteScreenCards();
          } else if (msg.type === 'PREVIEW' || msg.type === 'STATE') {
            const id = msg.displayId || state.remoteClient.displays[0] || 'A';
            if (!state.remoteClient.displays.includes(id)) {
              state.remoteClient.displays.push(id);
              renderRemoteTargets();
              syncRemoteScreenCards();
            }
            const scr = ensureRemoteScreenState(id);
            scr.page = msg.page || 0;
            scr.total = msg.total || 0;
            scr.locked = !!msg.locked;
            scr.black = !!msg.black;
            scr.hasVideo = !!msg.hasVideo;
            scr.videoPlaying = !!msg.videoPlaying;
            scr.note = msg.note || '';

            // Avoid rubber-banding while user is actively pinching or panning this card
            if (!scr.interacting) {
              scr.zoom = Number.isFinite(msg.zoom)
                ? (Math.abs(msg.zoom - 1) < 0.01 ? 1 : clamp(msg.zoom, 1, 4))
                : 1;
              const maxPan = Math.max(0, (scr.zoom - 1) / 2);
              scr.panX = scr.zoom === 1 ? 0 : clamp(msg.panX || 0, -maxPan, maxPan);
              scr.panY = scr.zoom === 1 ? 0 : clamp(msg.panY || 0, -maxPan, maxPan);
            }

            const hasNewImage = msg.type === 'PREVIEW';
            if (hasNewImage) {
              scr.dataUrl = msg.dataUrl || null;
            }
            updateRemoteCardView(id, hasNewImage);
          }
        });
        conn.on('close', () => {
          dom.rmRoomStatus.textContent = 'การเชื่อมต่อหลุด';
          dom.rmRoomStatus.classList.remove('ok');
          dom.rmReconnectBtn.classList.remove('hidden');
        });
      });

      peer.on('error', () => {
        dom.rmJoinError.textContent = 'เชื่อมต่อห้องไม่ได้ — ตรวจสอบรหัสห้องและอินเทอร์เน็ต';
        dom.rmRoomStatus.textContent = 'เชื่อมต่อไม่สำเร็จ';
        dom.rmRoomStatus.classList.remove('ok');
        dom.rmReconnectBtn.classList.remove('hidden');
      });
    } catch (_) {
      dom.rmJoinError.textContent = 'โหลดระบบเชื่อมต่อไม่สำเร็จ';
    }
  }

  function bindRemoteControls() {
    const buzz = () => navigator.vibrate?.(12);
    dom.rmJoinBtn.addEventListener('click', () => connectRemoteClient(dom.rmJoinInput.value));
    dom.rmJoinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') connectRemoteClient(dom.rmJoinInput.value);
    });
    dom.rmReconnectBtn.addEventListener('click', () => {
      const code = state.remoteClient.lastRoom || dom.rmJoinInput.value;
      if (code) connectRemoteClient(code);
      else dom.rmJoinBox.classList.remove('hidden');
    });

    dom.rmBackToHost.addEventListener('click', () => {
      clearAllRemoteLasers();
      document.documentElement.classList.remove('mode-remote-html');
      document.body.classList.remove('mode-remote');
      dom.remoteApp.classList.add('hidden');
      dom.desktopApp.classList.remove('hidden');
      renderMainStage();
    });

    dom.rmLayoutToggle.addEventListener('click', () => {
      state.remoteClient.layout = state.remoteClient.layout === 'dual' ? 'single' : 'dual';
      updateRemoteLayoutUi();
    });

    dom.rmModeControl.addEventListener('click', () => {
      state.remoteClient.mode = 'control';
      updateRemoteModeUi();
    });
    dom.rmModeLaser.addEventListener('click', () => {
      state.remoteClient.mode = 'laser';
      updateRemoteModeUi();
    });
    dom.rmModeNote.addEventListener('click', () => {
      state.remoteClient.mode = 'note';
      updateRemoteModeUi();
    });

    // Laser Style Chips (จุด / วงแหวน / หางแสง)
    dom.rmLaserBar.querySelectorAll('[data-laser-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.remoteClient.laserStyle = btn.dataset.laserStyle || 'dot';
        dom.rmLaserBar.querySelectorAll('[data-laser-style]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    // Laser Color Dots
    dom.rmLaserBar.querySelectorAll('[data-laser-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.remoteClient.laserColor = btn.dataset.laserColor || '#ef4444';
        dom.rmLaserBar.querySelectorAll('[data-laser-color]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    dom.rmPrev.addEventListener('click', () => { buzz(); sendRemote({ type: 'STEP', delta: -1 }); });
    dom.rmNext.addEventListener('click', () => { buzz(); sendRemote({ type: 'STEP', delta: 1 }); });
    dom.rmLock.addEventListener('click', () => { buzz(); sendRemote({ type: 'LOCK' }); });

    // Re-apply preview transforms cleanly on orientation/viewport resize
    let rmResizeTimer = null;
    const onRmResize = () => {
      if (dom.remoteApp.classList.contains('hidden')) return;
      clearTimeout(rmResizeTimer);
      rmResizeTimer = setTimeout(() => {
        state.remoteClient.displays.forEach((id) => applyCardPreviewTransform(id));
      }, 80);
    };
    window.addEventListener('resize', onRmResize);
    window.addEventListener('orientationchange', onRmResize);
  }

  // ================= TEACHER / REVIEWER CLIENT APP (NOTE-APP UX + LOCAL ZOOM + MULTI-USER PEN) =================
  function ensureReviewerScreen(id) {
    const rv = state.reviewerClient;
    if (!rv.screens[id]) {
      rv.screens[id] = {
        deckId: null,
        dataUrl: null,
        page: 0,
        hostPage: 0,
        total: 0,
        followHost: true,
        strokes: [],
        pageCache: new Map() // pageNum -> { dataUrl, strokes }
      };
    }
    return rv.screens[id];
  }

  function cacheReviewerPage(scr, pageNum, dataUrl, strokes) {
    if (!scr || !pageNum || !dataUrl) return;
    scr.pageCache.set(pageNum, { dataUrl, strokes: Array.isArray(strokes) ? strokes : [] });
    if (scr.pageCache.size > 12) {
      const firstKey = scr.pageCache.keys().next().value;
      if (firstKey !== undefined) scr.pageCache.delete(firstKey);
    }
  }

  function requestReviewerSlide(displayId, targetPage, { followHost = false } = {}) {
    const rv = state.reviewerClient;
    const scr = ensureReviewerScreen(displayId);
    if (!scr.total || scr.total <= 0) return;
    const p = clamp(parseInt(targetPage, 10) || 1, 1, scr.total);
    scr.followHost = followHost;
    scr.page = p;
    rv.redoStack = [];
    if (rv.localDraft && rv.localDraft.displayId === displayId) rv.localDraft = null;
    rv.zoom = 1;
    rv.panX = 0;
    rv.panY = 0;

    // Show cached HD slide immediately while fetching fresh strokes from host
    const cached = scr.pageCache.get(p);
    if (cached) {
      scr.dataUrl = cached.dataUrl;
      scr.strokes = cached.strokes;
    }
    if (displayId === rv.viewDisplay) renderReviewerStage();

    if (rv.conn && rv.conn.open) {
      rv.conn.send({ type: 'RV_REQUEST_SLIDE', displayId, page: p });
    }
  }

  function renderReviewerDisplayTabs() {
    const rv = state.reviewerClient;
    dom.rvDisplayTabs.innerHTML = '';
    (rv.displays || ['A', 'B']).forEach((id) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `rm-target-btn${rv.viewDisplay === id ? ' active' : ''}`;
      b.textContent = `จอ ${id}`;
      b.addEventListener('click', () => {
        // Strictly local view switch — NEVER changes the presenter's display!
        rv.viewDisplay = id;
        rv.localDraft = null;
        rv.zoom = 1;
        rv.panX = 0;
        rv.panY = 0;
        renderReviewerDisplayTabs();
        renderReviewerStage();
      });
      dom.rvDisplayTabs.appendChild(b);
    });
  }

  function renderReviewerClientUsers() {
    const rv = state.reviewerClient;
    dom.rvUsersBar.innerHTML = (rv.users || []).map((u) => (
      `<span class="rv-user-pill"><span class="rv-dot" style="background:${escapeHtml(u.color)}"></span>${escapeHtml(u.name)}</span>`
    )).join('');
  }

  function getReviewerImageRect() {
    const rv = state.reviewerClient;
    const w = Math.max(1, dom.rvStageWrap.clientWidth);
    const h = Math.max(1, dom.rvStageWrap.clientHeight);
    if (!dom.rvSlideImg.classList.contains('hidden') && dom.rvSlideImg.naturalWidth > 0) {
      return computeRect(w, h, dom.rvSlideImg.naturalWidth, dom.rvSlideImg.naturalHeight, rv.zoom || 1, rv.panX || 0, rv.panY || 0);
    }
    return computeRect(w, h, 16, 9, rv.zoom || 1, rv.panX || 0, rv.panY || 0);
  }

  function applyReviewerTransform() {
    const rv = state.reviewerClient;
    const z = Math.abs((rv.zoom || 1) - 1) < 0.01 ? 1 : clamp(rv.zoom || 1, 1, 4);
    rv.zoom = z;
    const maxPan = Math.max(0, (z - 1) / 2);
    rv.panX = z === 1 ? 0 : clamp(rv.panX || 0, -maxPan, maxPan);
    rv.panY = z === 1 ? 0 : clamp(rv.panY || 0, -maxPan, maxPan);

    dom.rvZoomReset.textContent = `${Math.round(z * 100)}%`;

    if (z <= 1.005) {
      dom.rvSlideImg.style.transform = '';
    } else {
      const box = dom.rvStageWrap.getBoundingClientRect();
      const natW = dom.rvSlideImg.naturalWidth || 16;
      const natH = dom.rvSlideImg.naturalHeight || 9;
      const fitScale = Math.min(Math.max(1, box.width) / natW, Math.max(1, box.height) / natH);
      const tx = rv.panX * (natW * fitScale);
      const ty = rv.panY * (natH * fitScale);
      dom.rvSlideImg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${z})`;
    }
    updateReviewerHint();
    drawReviewerCanvas();
  }

  function setReviewerZoom(newZ) {
    const rv = state.reviewerClient;
    rv.zoom = Math.abs(newZ - 1) < 0.02 ? 1 : clamp(newZ, 1, 4);
    if (rv.zoom <= 1.005) { rv.panX = 0; rv.panY = 0; }
    applyReviewerTransform();
  }

  function updateReviewerHint() {
    const rv = state.reviewerClient;
    if (dom.rvSlideImg.classList.contains('hidden')) {
      dom.rvHintPill.classList.add('hidden');
      return;
    }
    if (rv.tool === 'hand') {
      dom.rvHintPill.textContent = rv.zoom > 1.01 ? 'ลากเพื่อเลื่อนดูภาพ · ดับเบิลแตะรีเซ็ต 100%' : 'กด + หรือถ่าง 2 นิ้วเพื่อซูมดูรายละเอียด';
      dom.rvHintPill.classList.remove('hidden');
    } else if (rv.tool === 'eraser') {
      dom.rvHintPill.textContent = 'แตะหรือถูบนเส้นของคุณเพื่อลบทีละเส้น';
      dom.rvHintPill.classList.remove('hidden');
    } else if (rv.zoom > 1.01) {
      dom.rvHintPill.textContent = `ซูม ${Math.round(rv.zoom * 100)}% (เฉพาะเครื่องคุณ) · ใช้ 2 นิ้วเลื่อนภาพได้`;
      dom.rvHintPill.classList.remove('hidden');
    } else {
      dom.rvHintPill.classList.add('hidden');
    }
  }

  function updateReviewerToolUi() {
    const rv = state.reviewerClient;
    dom.rvStageWrap.classList.toggle('tool-hand', rv.tool === 'hand');
    dom.rvStageWrap.classList.toggle('tool-eraser', rv.tool === 'eraser');
    document.querySelectorAll('[data-rv-tool]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rvTool === rv.tool);
    });
    updateReviewerHint();
  }

  let rvCanvasRafId = 0;
  function drawReviewerCanvasNow() {
    rvCanvasRafId = 0;
    if (dom.reviewerApp.classList.contains('hidden')) return;
    const rv = state.reviewerClient;
    const scr = ensureReviewerScreen(rv.viewDisplay);
    const w = Math.max(1, dom.rvStageWrap.clientWidth);
    const h = Math.max(1, dom.rvStageWrap.clientHeight);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const cw = Math.round(w * dpr);
    const ch = Math.round(h * dpr);
    if (dom.rvDrawCanvas.width !== cw || dom.rvDrawCanvas.height !== ch) {
      dom.rvDrawCanvas.width = cw;
      dom.rvDrawCanvas.height = ch;
    }
    const ctx = dom.rvDrawCanvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rect = getReviewerImageRect();
    const list = [...(scr.strokes || [])];
    if (rv.localDraft && rv.localDraft.displayId === rv.viewDisplay && rv.localDraft.page === scr.page) {
      const idx = list.findIndex((st) => st.id === rv.localDraft.id);
      if (idx >= 0) list[idx] = rv.localDraft;
      else list.push(rv.localDraft);
    }
    drawStrokesList(ctx, rect, list);
  }

  function drawReviewerCanvas() {
    if (rvCanvasRafId) return;
    rvCanvasRafId = requestAnimationFrame(drawReviewerCanvasNow);
  }

  let lastRvDisplay = '';
  let lastRvPage = 0;
  function renderReviewerStage() {
    const rv = state.reviewerClient;
    const scr = ensureReviewerScreen(rv.viewDisplay);
    dom.rvSlideMeta.textContent = `จอ ${rv.viewDisplay} · ${scr.total > 0 ? `${scr.page} / ${scr.total}` : '0 / 0'}`;
    dom.rvPrevSlide.disabled = scr.total <= 1 || scr.page <= 1;
    dom.rvNextSlide.disabled = scr.total <= 1 || scr.page >= scr.total;

    if (scr.total > 0) {
      const isFollowing = scr.followHost !== false && scr.page === scr.hostPage;
      dom.rvFollowBtn.disabled = isFollowing;
      dom.rvFollowBtn.classList.toggle('is-following', isFollowing);
      dom.rvFollowBtn.classList.toggle('is-detached', !isFollowing);
      dom.rvFollowBtn.textContent = isFollowing
        ? '● ตามจอจริง'
        : `↩ ตามจอจริง (${scr.hostPage || 1})`;
    } else {
      dom.rvFollowBtn.disabled = true;
      dom.rvFollowBtn.classList.add('is-following');
      dom.rvFollowBtn.classList.remove('is-detached');
      dom.rvFollowBtn.textContent = '● ตามจอจริง';
    }

    if (scr.dataUrl) {
      dom.rvSlideImg.onload = () => applyReviewerTransform();
      dom.rvSlideImg.classList.remove('hidden');
      dom.rvSlideEmpty.classList.add('hidden');
      if (dom.rvSlideImg.src !== scr.dataUrl) {
        let dir = 0;
        if (rv.viewDisplay === lastRvDisplay && lastRvPage > 0 && scr.page !== lastRvPage) {
          dir = scr.page > lastRvPage ? 1 : -1;
        }
        lastRvDisplay = rv.viewDisplay;
        lastRvPage = scr.page;
        dom.rvSlideImg.src = scr.dataUrl;
        triggerFluidSlide(dom.rvSlideImg, dir);
      }
      if (dom.rvSlideImg.complete && dom.rvSlideImg.naturalWidth > 0) applyReviewerTransform();
    } else {
      dom.rvSlideImg.classList.add('hidden');
      dom.rvSlideImg.removeAttribute('src');
      dom.rvSlideEmpty.classList.remove('hidden');
      applyReviewerTransform();
    }
  }

  function enterReviewerMode(prefillCode) {
    dom.desktopApp.classList.add('hidden');
    dom.remoteApp.classList.add('hidden');
    dom.reviewerApp.classList.remove('hidden');
    document.documentElement.classList.add('mode-remote-html');
    document.body.classList.add('mode-remote');

    renderReviewerDisplayTabs();
    updateReviewerToolUi();
    renderReviewerStage();

    if (prefillCode) {
      dom.rvJoinInput.value = prefillCode.toUpperCase();
    }
    dom.rvJoinBox.classList.remove('hidden');
    dom.rvNameInput.focus();
  }

  async function connectReviewerClient(code, teacherName) {
    const room = (code || '').trim().toUpperCase();
    if (room.length < 4) {
      dom.rvJoinError.textContent = 'กรุณากรอกรหัสห้องให้ครบ';
      return;
    }
    const rv = state.reviewerClient;
    rv.lastRoom = room;
    dom.rvJoinError.textContent = '';
    dom.rvStatus.textContent = 'กำลังเชื่อมต่อ...';
    dom.rvStatus.classList.remove('ok');
    dom.rvReconnectBtn.classList.add('hidden');

    try {
      const PeerLib = await waitForGlobal('Peer');
      if (rv.peer) {
        try { rv.peer.destroy(); } catch (_) {}
      }
      const peer = new PeerLib({ debug: 0 });
      rv.peer = peer;

      peer.on('open', () => {
        const conn = peer.connect(`slidedeck-${room}`, {
          reliable: true,
          metadata: { role: 'reviewer', name: String(teacherName || '').trim() }
        });
        rv.conn = conn;

        conn.on('open', () => {
          dom.rvJoinBox.classList.add('hidden');
          dom.rvStatus.textContent = `ตรวจแก้ ${room}`;
          dom.rvStatus.classList.add('ok');
          dom.rvReconnectBtn.classList.add('hidden');
        });

        conn.on('data', (msg) => {
          if (!msg || !msg.type) return;
          if (msg.type === 'REVIEWER_WELCOME') {
            rv.me = msg.me || null;
            rv.displays = msg.displays && msg.displays.length ? msg.displays : ['A', 'B'];
            if (!rv.displays.includes(rv.viewDisplay)) rv.viewDisplay = rv.displays[0];
            rv.users = msg.users || [];
            if (rv.me) {
              dom.reviewerApp.style.setProperty('--rv-color', rv.me.color);
              dom.rvMyColorDot.style.background = rv.me.color;
              dom.rvMyNameText.textContent = rv.me.name;
              dom.rvMyBadge.classList.remove('hidden');
            }
            renderReviewerDisplayTabs();
            renderReviewerClientUsers();
            renderReviewerStage();
          } else if (msg.type === 'REVIEWER_USERS') {
            rv.users = msg.users || [];
            renderReviewerClientUsers();
          } else if (msg.type === 'META') {
            rv.displays = msg.displays && msg.displays.length ? msg.displays : ['A', 'B'];
            if (!rv.displays.includes(rv.viewDisplay)) rv.viewDisplay = rv.displays[0];
            renderReviewerDisplayTabs();
            renderReviewerStage();
          } else if (msg.type === 'PREVIEW') {
            const id = msg.displayId || rv.displays[0] || 'A';
            const scr = ensureReviewerScreen(id);
            const deckChanged = (msg.deckId || null) !== scr.deckId;
            if (deckChanged) {
              scr.deckId = msg.deckId || null;
              scr.pageCache.clear();
              scr.followHost = true;
            }
            scr.hostPage = msg.hostPage || msg.page || 0;
            scr.total = msg.total || 0;
            if (msg.dataUrl && scr.hostPage > 0) {
              cacheReviewerPage(scr, scr.hostPage, msg.dataUrl, msg.strokes);
            }
            // Only auto-switch the teacher's view if they are following live (or deck changed / not yet loaded)
            if (scr.followHost !== false || deckChanged || !scr.page || !scr.dataUrl) {
              const pageChanged = scr.page !== scr.hostPage;
              scr.page = scr.hostPage;
              scr.dataUrl = msg.dataUrl || null;
              if (Array.isArray(msg.strokes)) scr.strokes = msg.strokes;
              if (pageChanged) {
                rv.redoStack = [];
                if (rv.localDraft && rv.localDraft.displayId === id) rv.localDraft = null;
              }
            }
            if (id === rv.viewDisplay) renderReviewerStage();
          } else if (msg.type === 'RV_SLIDE_DATA') {
            const id = msg.displayId || rv.displays[0] || 'A';
            const scr = ensureReviewerScreen(id);
            if (msg.deckId) scr.deckId = msg.deckId;
            scr.hostPage = msg.hostPage || scr.hostPage;
            scr.total = msg.total || scr.total;
            if (msg.dataUrl && msg.page > 0) {
              cacheReviewerPage(scr, msg.page, msg.dataUrl, msg.strokes);
            }
            if (msg.page === scr.page) {
              scr.dataUrl = msg.dataUrl || scr.dataUrl;
              if (Array.isArray(msg.strokes)) scr.strokes = msg.strokes;
              if (id === rv.viewDisplay) renderReviewerStage();
            }
          } else if (msg.type === 'STROKES_SYNC') {
            const id = msg.displayId || rv.displays[0] || 'A';
            const scr = ensureReviewerScreen(id);
            const incomingStrokes = Array.isArray(msg.strokes) ? msg.strokes : [];
            const cached = msg.page ? scr.pageCache.get(msg.page) : null;
            if (cached) cached.strokes = incomingStrokes;
            if (!msg.page || msg.page === scr.page) {
              scr.strokes = incomingStrokes;
              if (id === rv.viewDisplay) drawReviewerCanvas();
            }
          }
        });

        conn.on('close', () => {
          dom.rvStatus.textContent = 'การเชื่อมต่อหลุด';
          dom.rvStatus.classList.remove('ok');
          dom.rvReconnectBtn.classList.remove('hidden');
        });
      });

      peer.on('error', () => {
        dom.rvJoinError.textContent = 'เชื่อมต่อห้องไม่ได้ — ตรวจสอบรหัสห้องและอินเทอร์เน็ต';
        dom.rvStatus.textContent = 'เชื่อมต่อไม่สำเร็จ';
        dom.rvStatus.classList.remove('ok');
        dom.rvReconnectBtn.classList.remove('hidden');
      });
    } catch (_) {
      dom.rvJoinError.textContent = 'โหลดระบบเชื่อมต่อไม่สำเร็จ';
    }
  }

  function findMyStrokeNearPoint(scr, authorId, nx, ny, threshold = 0.028) {
    const list = scr.strokes || [];
    for (let i = list.length - 1; i >= 0; i--) {
      const st = list[i];
      if (st.authorId !== authorId || !st.points?.length) continue;
      if (st.shape === 'rect' || st.shape === 'ellipse') {
        const p0 = st.points[0];
        const p1 = st.points[st.points.length - 1];
        const minX = Math.min(p0.x, p1.x) - threshold;
        const maxX = Math.max(p0.x, p1.x) + threshold;
        const minY = Math.min(p0.y, p1.y) - threshold;
        const maxY = Math.max(p0.y, p1.y) + threshold;
        if (nx >= minX && nx <= maxX && ny >= minY && ny <= maxY) return st;
      } else {
        for (const pt of st.points) {
          if (Math.hypot(pt.x - nx, pt.y - ny) <= threshold) return st;
        }
      }
    }
    return null;
  }

  function bindReviewerControls() {
    const sendRv = (msg) => {
      const c = state.reviewerClient.conn;
      if (c && c.open) c.send(msg);
    };

    dom.rvJoinBtn.addEventListener('click', () => connectReviewerClient(dom.rvJoinInput.value, dom.rvNameInput.value));
    dom.rvJoinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') connectReviewerClient(dom.rvJoinInput.value, dom.rvNameInput.value);
    });
    dom.rvNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') connectReviewerClient(dom.rvJoinInput.value, dom.rvNameInput.value);
    });
    dom.rvReconnectBtn.addEventListener('click', () => {
      const code = state.reviewerClient.lastRoom || dom.rvJoinInput.value;
      if (code) connectReviewerClient(code, dom.rvNameInput.value);
      else dom.rvJoinBox.classList.remove('hidden');
    });

    // Local Slide Navigation (ONLY changes the teacher's own screen — NEVER moves presenter's slide!)
    dom.rvPrevSlide.addEventListener('click', () => {
      const rv = state.reviewerClient;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      if (scr.page > 1) requestReviewerSlide(rv.viewDisplay, scr.page - 1, { followHost: false });
    });
    dom.rvNextSlide.addEventListener('click', () => {
      const rv = state.reviewerClient;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      if (scr.page < scr.total) requestReviewerSlide(rv.viewDisplay, scr.page + 1, { followHost: false });
    });
    dom.rvFollowBtn.addEventListener('click', () => {
      const rv = state.reviewerClient;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      if (scr.hostPage > 0) requestReviewerSlide(rv.viewDisplay, scr.hostPage, { followHost: true });
    });

    // Local Zoom controls (only affects teacher's own screen!)
    dom.rvZoomOut.addEventListener('click', () => setReviewerZoom(state.reviewerClient.zoom - 0.25));
    dom.rvZoomReset.addEventListener('click', () => setReviewerZoom(1));
    dom.rvZoomIn.addEventListener('click', () => setReviewerZoom(state.reviewerClient.zoom + 0.25));

    // Note-App Tool Selector
    document.querySelectorAll('[data-rv-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewerClient.tool = btn.dataset.rvTool || 'pen';
        updateReviewerToolUi();
      });
    });

    // Visual Stroke Width Dots
    document.querySelectorAll('.rv-size-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewerClient.width = parseFloat(btn.dataset.rvSize || '0.0052');
        document.querySelectorAll('.rv-size-dot').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    dom.rvUndoBtn.addEventListener('click', () => {
      const rv = state.reviewerClient;
      if (!rv.me) return;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      // Save popped stroke for Redo
      for (let i = (scr.strokes || []).length - 1; i >= 0; i--) {
        if (scr.strokes[i].authorId === rv.me.id) {
          rv.redoStack.push({ displayId: rv.viewDisplay, page: scr.page, stroke: scr.strokes[i] });
          break;
        }
      }
      navigator.vibrate?.(10);
      sendRv({ type: 'RV_UNDO', displayId: rv.viewDisplay, page: scr.page });
    });

    dom.rvRedoBtn.addEventListener('click', () => {
      const rv = state.reviewerClient;
      const item = rv.redoStack.pop();
      if (!item || !item.stroke) return;
      navigator.vibrate?.(10);
      sendRv({
        type: 'RV_STROKE_DONE',
        displayId: item.displayId,
        page: item.page,
        strokeId: item.stroke.id,
        shape: item.stroke.shape || 'free',
        width: item.stroke.width,
        alpha: item.stroke.alpha,
        points: item.stroke.points
      });
    });

    dom.rvClearMineBtn.addEventListener('click', () => {
      const rv = state.reviewerClient;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      rv.redoStack = [];
      navigator.vibrate?.(12);
      sendRv({ type: 'RV_CLEAR_MINE', displayId: rv.viewDisplay, page: scr.page });
    });

    // Mouse wheel local zoom on desktop/tablet trackpad
    dom.rvStageWrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      setReviewerZoom(state.reviewerClient.zoom + (e.deltaY < 0 ? 0.25 : -0.25));
    }, { passive: false });

    // Multi-touch 2-finger pinch-to-zoom & 2-finger pan (works in ANY tool mode, just like GoodNotes!)
    const activeTouches = new Map(); // pointerId -> { x, y }
    let pinchState = null;
    let panState = null;
    let drawPointerId = null;
    let cachedBox = null;
    let cachedRect = null;
    let lastSendTs = 0;
    let lastHandTap = 0;

    const getTwoTouchMetrics = () => {
      const pts = Array.from(activeTouches.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      return { dist, cx, cy };
    };

    dom.rvDrawCanvas.addEventListener('pointerdown', (e) => {
      const rv = state.reviewerClient;
      e.preventDefault();
      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dom.rvDrawCanvas.setPointerCapture?.(e.pointerId);

      // Second finger down -> switch cleanly to 2-finger Pinch-Zoom + Pan (cancel accidental draft)
      if (activeTouches.size === 2) {
        if (rv.localDraft && rv.localDraft.points.length < 4) {
          rv.localDraft = null;
          drawReviewerCanvas();
        }
        drawPointerId = null;
        panState = null;
        const m = getTwoTouchMetrics();
        const rect = getReviewerImageRect();
        pinchState = {
          dist: Math.max(1, m.dist),
          cx: m.cx,
          cy: m.cy,
          zoom: rv.zoom,
          panX: rv.panX,
          panY: rv.panY,
          fitW: rect.fitW || dom.rvStageWrap.clientWidth,
          fitH: rect.fitH || dom.rvStageWrap.clientHeight
        };
        dom.rvSlideImg.classList.add('is-interacting');
        return;
      }

      if (activeTouches.size > 2) return;

      // Hand mode: 1-finger pan + double-tap 200%/100%
      if (rv.tool === 'hand') {
        const now = Date.now();
        if (now - lastHandTap < 270) {
          dom.rvSlideImg.classList.remove('is-interacting');
          setReviewerZoom(rv.zoom > 1.05 ? 1 : 2);
          lastHandTap = 0;
          return;
        }
        lastHandTap = now;
        const rect = getReviewerImageRect();
        panState = {
          pointerId: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          panX: rv.panX,
          panY: rv.panY,
          fitW: rect.fitW || dom.rvStageWrap.clientWidth,
          fitH: rect.fitH || dom.rvStageWrap.clientHeight
        };
        dom.rvStageWrap.classList.add('is-panning');
        dom.rvSlideImg.classList.add('is-interacting');
        return;
      }

      if (!rv.me || !rv.conn || !rv.conn.open) return;

      const scr = ensureReviewerScreen(rv.viewDisplay);
      drawPointerId = e.pointerId;
      cachedBox = dom.rvStageWrap.getBoundingClientRect();
      cachedRect = getReviewerImageRect();
      const x = clamp((e.clientX - cachedBox.left - cachedRect.left) / Math.max(1, cachedRect.drawW), 0, 1);
      const y = clamp((e.clientY - cachedBox.top - cachedRect.top) / Math.max(1, cachedRect.drawH), 0, 1);

      // Object Eraser mode: erase YOUR OWN stroke touched at (x, y)
      if (rv.tool === 'eraser') {
        const hit = findMyStrokeNearPoint(scr, rv.me.id, x, y, 0.032 / Math.max(1, rv.zoom * 0.7));
        if (hit) {
          rv.redoStack.push({ displayId: rv.viewDisplay, page: scr.page, stroke: hit });
          sendRv({ type: 'RV_ERASE_STROKE', displayId: rv.viewDisplay, page: scr.page, strokeId: hit.id });
        }
        return;
      }

      // Drawing mode (pen / highlighter / arrow / ellipse / rect)
      rv.redoStack = [];
      const isHigh = rv.tool === 'highlighter';
      const shape = (rv.tool === 'arrow' || rv.tool === 'ellipse' || rv.tool === 'rect') ? rv.tool : 'free';
      rv.localDraft = {
        id: `${rv.me.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        displayId: rv.viewDisplay,
        page: scr.page,
        authorId: rv.me.id,
        authorName: rv.me.name,
        isReviewer: true,
        shape,
        color: rv.me.color,
        width: isHigh ? rv.width * 2.8 : rv.width,
        alpha: isHigh ? 0.34 : 1,
        points: shape === 'free' ? [{ x, y }] : [{ x, y }, { x, y }]
      };
      drawReviewerCanvas();
    });

    dom.rvDrawCanvas.addEventListener('pointermove', (e) => {
      const rv = state.reviewerClient;
      if (activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      // 2-finger Pinch-Zoom + Pan
      if (pinchState && activeTouches.size === 2) {
        e.preventDefault();
        const m = getTwoTouchMetrics();
        rv.zoom = clamp(pinchState.zoom * (m.dist / pinchState.dist), 1, 4);
        const maxPan = Math.max(0, (rv.zoom - 1) / 2);
        rv.panX = clamp(pinchState.panX + (m.cx - pinchState.cx) / Math.max(1, pinchState.fitW), -maxPan, maxPan);
        rv.panY = clamp(pinchState.panY + (m.cy - pinchState.cy) / Math.max(1, pinchState.fitH), -maxPan, maxPan);
        applyReviewerTransform();
        return;
      }

      // 1-finger Hand Pan
      if (panState && panState.pointerId === e.pointerId) {
        e.preventDefault();
        const maxPan = Math.max(0, (rv.zoom - 1) / 2);
        rv.panX = clamp(panState.panX + (e.clientX - panState.x) / Math.max(1, panState.fitW), -maxPan, maxPan);
        rv.panY = clamp(panState.panY + (e.clientY - panState.y) / Math.max(1, panState.fitH), -maxPan, maxPan);
        applyReviewerTransform();
        return;
      }

      if (drawPointerId !== e.pointerId) return;
      e.preventDefault();
      const box = cachedBox || dom.rvStageWrap.getBoundingClientRect();
      const rect = cachedRect || getReviewerImageRect();
      const x = clamp((e.clientX - box.left - rect.left) / Math.max(1, rect.drawW), 0, 1);
      const y = clamp((e.clientY - box.top - rect.top) / Math.max(1, rect.drawH), 0, 1);

      if (rv.tool === 'eraser' && rv.me) {
        const scr = ensureReviewerScreen(rv.viewDisplay);
        const hit = findMyStrokeNearPoint(scr, rv.me.id, x, y, 0.032 / Math.max(1, rv.zoom * 0.7));
        if (hit) {
          rv.redoStack.push({ displayId: rv.viewDisplay, page: scr.page, stroke: hit });
          sendRv({ type: 'RV_ERASE_STROKE', displayId: rv.viewDisplay, page: scr.page, strokeId: hit.id });
        }
        return;
      }

      if (!rv.localDraft) return;
      const pts = rv.localDraft.points;
      if (rv.localDraft.shape !== 'free') {
        pts[1] = { x, y };
        drawReviewerCanvas();
        const now = performance.now();
        if (now - lastSendTs > 55) {
          lastSendTs = now;
          sendRv({
            type: 'RV_STROKE_UPDATE',
            displayId: rv.localDraft.displayId,
            page: rv.localDraft.page,
            strokeId: rv.localDraft.id,
            shape: rv.localDraft.shape,
            width: rv.localDraft.width,
            alpha: rv.localDraft.alpha,
            points: pts
          });
        }
        return;
      }

      const last = pts[pts.length - 1];
      if (!last || Math.hypot(x - last.x, y - last.y) > 0.002) {
        pts.push({ x, y });
        drawReviewerCanvas();
        const now = performance.now();
        if (now - lastSendTs > 55 && pts.length >= 2) {
          lastSendTs = now;
          sendRv({
            type: 'RV_STROKE_UPDATE',
            displayId: rv.localDraft.displayId,
            page: rv.localDraft.page,
            strokeId: rv.localDraft.id,
            shape: 'free',
            width: rv.localDraft.width,
            alpha: rv.localDraft.alpha,
            points: pts
          });
        }
      }
    });

    const finishRvPointer = (e) => {
      const rv = state.reviewerClient;
      activeTouches.delete(e.pointerId);
      if (activeTouches.size < 2) pinchState = null;

      if (panState && panState.pointerId === e.pointerId) {
        panState = null;
        dom.rvStageWrap.classList.remove('is-panning');
      }
      if (!pinchState && !panState) {
        dom.rvSlideImg.classList.remove('is-interacting');
      }

      if (drawPointerId !== e.pointerId) return;
      drawPointerId = null;
      cachedBox = null;
      cachedRect = null;
      if (rv.localDraft) {
        const draft = rv.localDraft;
        rv.localDraft = null;
        const moved = draft.points.length >= 2 && (
          draft.shape === 'free' ||
          Math.hypot(draft.points[1].x - draft.points[0].x, draft.points[1].y - draft.points[0].y) > 0.008
        );
        if (moved) {
          sendRv({
            type: 'RV_STROKE_DONE',
            displayId: draft.displayId,
            page: draft.page,
            strokeId: draft.id,
            shape: draft.shape,
            width: draft.width,
            alpha: draft.alpha,
            points: draft.points
          });
        } else {
          drawReviewerCanvas();
        }
      }
    };
    dom.rvDrawCanvas.addEventListener('pointerup', finishRvPointer);
    dom.rvDrawCanvas.addEventListener('pointercancel', finishRvPointer);

    let rvResizeTimer = null;
    const onRvResize = () => {
      if (dom.reviewerApp.classList.contains('hidden')) return;
      clearTimeout(rvResizeTimer);
      rvResizeTimer = setTimeout(applyReviewerTransform, 80);
    };
    window.addEventListener('resize', onRvResize);
    window.addEventListener('orientationchange', onRvResize);

    // Desktop / iPad hardware-keyboard shortcuts for Teacher/Reviewer mode
    window.addEventListener('keydown', (e) => {
      if (dom.reviewerApp.classList.contains('hidden')) return;
      if (!dom.rvJoinBox.classList.contains('hidden')) return;
      if (e.target.closest('input, textarea, select')) return;

      const rv = state.reviewerClient;
      const scr = ensureReviewerScreen(rv.viewDisplay);
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        if (e.shiftKey) dom.rvRedoBtn.click();
        else dom.rvUndoBtn.click();
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'PageDown') {
        e.preventDefault();
        if (scr.page < scr.total) requestReviewerSlide(rv.viewDisplay, scr.page + 1, { followHost: false });
      } else if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        e.preventDefault();
        if (scr.page > 1) requestReviewerSlide(rv.viewDisplay, scr.page - 1, { followHost: false });
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        setReviewerZoom(rv.zoom + 0.25);
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        setReviewerZoom(rv.zoom - 0.25);
      } else if (e.code === 'Digit0' || e.code === 'Numpad0') {
        e.preventDefault();
        setReviewerZoom(1);
      }
    });
  }

  // ================= EVENT BINDINGS =================
  function bindDesktopEvents() {
    dom.btnAddFiles.addEventListener('click', () => dom.fileInput.click());
    dom.fileInput.addEventListener('change', (e) => {
      addPdfFiles(e.target.files);
      e.target.value = '';
    });

    // Drag & drop PDF/PPTX files onto stage
    dom.stageWrap.addEventListener('dragover', (e) => {
      e.preventDefault();
      dom.dropHint.classList.remove('hidden');
    });
    dom.stageWrap.addEventListener('dragleave', (e) => {
      if (!dom.stageWrap.contains(e.relatedTarget)) dom.dropHint.classList.add('hidden');
    });
    dom.stageWrap.addEventListener('drop', (e) => {
      e.preventDefault();
      dom.dropHint.classList.add('hidden');
      addPdfFiles(e.dataTransfer.files);
    });

    dom.btnDetectScreens.addEventListener('click', detectScreens);
    dom.btnWakeLock.addEventListener('click', toggleWakeLock);
    dom.btnSlideSorter.addEventListener('click', openSlideSorter);
    dom.sorterClose.addEventListener('click', () => closeAnimated(dom.sorterModal));

    dom.btnMobileModal.addEventListener('click', () => {
      dom.customBaseUrl.value = getDefaultBaseUrl();
      renderQrCode();
      ensureHostPeer();
      openAnimated(dom.mobileModal);
    });
    dom.mobileClose.addEventListener('click', () => closeAnimated(dom.mobileModal));

    // Separate Teacher / Reviewer QR Modal
    dom.btnReviewerModal.addEventListener('click', () => {
      dom.customBaseUrl.value = getDefaultBaseUrl();
      renderReviewerQrCode();
      renderReviewerUsersUi();
      ensureHostPeer();
      openAnimated(dom.reviewerModal);
    });
    dom.reviewerClose.addEventListener('click', () => closeAnimated(dom.reviewerModal));
    dom.btnCopyRvUrl.addEventListener('click', async () => {
      const url = buildReviewerUrl();
      try {
        await navigator.clipboard.writeText(url);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('คัดลอกลิงก์สำหรับอาจารย์แล้ว');
    });
    dom.btnOpenRvSelf.addEventListener('click', () => {
      const url = buildReviewerUrl();
      window.open(url, '_blank');
    });
    dom.btnClearAllRvStrokes.addEventListener('click', () => {
      const d = getActiveDisplay();
      const key = strokeKey(d);
      if (key && state.strokes[key]) {
        state.strokes[key] = state.strokes[key].filter((st) => !st.isReviewer);
        scheduleActiveOverlayDraw();
        syncProjector(d);
        broadcastStrokesToReviewers(d);
        showToast('ล้างเส้นวงแก้ของอาจารย์หน้านี้แล้ว');
      }
    });
    dom.btnToggleReviewerStrokes.addEventListener('click', () => {
      state.showReviewerStrokes = !state.showReviewerStrokes;
      dom.btnToggleReviewerStrokes.textContent = state.showReviewerStrokes ? 'ซ่อนเส้นอาจารย์' : 'แสดงเส้นอาจารย์';
      dom.btnToggleReviewerStrokes.classList.toggle('is-active', !state.showReviewerStrokes);
      scheduleActiveOverlayDraw();
      state.displays.forEach((d) => syncProjector(d));
    });

    dom.btnApplyUrl.addEventListener('click', () => {
      const val = dom.customBaseUrl.value.trim();
      if (val) localStorage.setItem(BASE_URL_KEY, val);
      renderQrCode();
      renderReviewerQrCode();
      showToast('อัปเดตลิงก์ QR Code แล้ว');
    });
    dom.btnCopyUrl.addEventListener('click', async () => {
      const url = buildRemoteUrl();
      try {
        await navigator.clipboard.writeText(url);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('คัดลอกลิงก์แล้ว');
    });
    dom.btnOpenRemoteSelf.addEventListener('click', () => {
      dom.mobileModal.classList.add('hidden');
      enterRemoteMode(state.roomCode);
    });
    dom.btnEnterRemote.addEventListener('click', () => enterRemoteMode(''));

    // Main stage controls
    dom.btnPrev.addEventListener('click', () => stepDisplay(getActiveDisplay(), -1));
    dom.btnNext.addEventListener('click', () => stepDisplay(getActiveDisplay(), 1));
    dom.btnZoomOut.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, d.zoom - 0.25, undefined, undefined, dom.stageWrap, stageRect, stageOrig); });
    dom.btnZoomReset.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, 1, undefined, undefined, dom.stageWrap, stageRect, stageOrig); });
    dom.btnZoomIn.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, d.zoom + 0.25, undefined, undefined, dom.stageWrap, stageRect, stageOrig); });

    dom.btnVideoPlay?.addEventListener('click', () => toggleDisplayVideo(getActiveDisplay(), 0));
    dom.btnLaser.addEventListener('click', () => {
      state.tool = state.tool === 'laser' ? 'none' : 'laser';
      updateStageToolbar();
    });
    dom.desktopLaserStyle?.addEventListener('change', (e) => {
      state.desktopLaserStyle = e.target.value || 'dot';
    });
    dom.btnPen.addEventListener('click', () => {
      state.tool = state.tool === 'pen' ? 'none' : 'pen';
      updateStageToolbar();
    });
    dom.btnUndo.addEventListener('click', () => {
      const d = getActiveDisplay();
      const key = strokeKey(d);
      if (state.strokes[key]?.length) {
        state.strokes[key].pop();
        scheduleActiveOverlayDraw();
        syncProjector(d);
        broadcastStrokesToReviewers(d);
      }
    });
    dom.btnClearDraw.addEventListener('click', () => {
      const d = getActiveDisplay();
      delete state.strokes[strokeKey(d)];
      scheduleActiveOverlayDraw();
      syncProjector(d);
      broadcastStrokesToReviewers(d);
    });

    dom.btnLock.addEventListener('click', () => { const d = getActiveDisplay(); d.locked = !d.locked; onDisplayChanged(d, false, false); });

    dom.btnFullModal.addEventListener('click', () => {
      openAnimated(dom.fsModal);
      dom.fsModal.focus();
      requestAnimationFrame(renderFullscreenStage);
    });
    dom.fsClose.addEventListener('click', () => {
      clearVideoLayer(dom.fsVideoLayer);
      closeAnimated(dom.fsModal);
    });
    dom.fsPrev.addEventListener('click', () => stepDisplay(getActiveDisplay(), -1));
    dom.fsNext.addEventListener('click', () => stepDisplay(getActiveDisplay(), 1));
    dom.fsVideoPlay?.addEventListener('click', () => toggleDisplayVideo(getActiveDisplay(), 0));
    dom.fsZoomOut.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, d.zoom - 0.25, undefined, undefined, dom.fsWrap, fsRect, fsOrig); });
    dom.fsZoomReset.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, 1, undefined, undefined, dom.fsWrap, fsRect, fsOrig); });
    dom.fsZoomIn.addEventListener('click', () => { const d = getActiveDisplay(); setZoomAt(d, d.zoom + 0.25, undefined, undefined, dom.fsWrap, fsRect, fsOrig); });
    dom.fsLock.addEventListener('click', () => { const d = getActiveDisplay(); d.locked = !d.locked; onDisplayChanged(d, false, false); });

    dom.btnAddDisplay.addEventListener('click', () => {
      if (state.displays.length >= 8) {
        showToast('รองรับสูงสุด 8 หน้าจอ');
        return;
      }
      const used = new Set(state.displays.map((d) => d.id));
      let nextChar = 'A';
      for (let i = 0; i < 26; i++) {
        const ch = String.fromCharCode(65 + i);
        if (!used.has(ch)) { nextChar = ch; break; }
      }
      const newDisp = makeDisplay(nextChar);
      state.displays.push(newDisp);
      renderDisplayCards();
      sendHostMeta();
      scheduleRemotePreview(newDisp.id);
    });

    dom.noteInput.addEventListener('input', () => {
      const d = getActiveDisplay();
      const key = strokeKey(d);
      if (!key) return;
      state.notes[key] = dom.noteInput.value;
      saveNotes();
      clearTimeout(noteSyncTimer);
      noteSyncTimer = setTimeout(() => sendRemoteState(d.id), 250);
    });

    dom.btnTimerToggle.addEventListener('click', () => {
      if (state.timer.running) {
        clearInterval(state.timer.iv);
        state.timer.running = false;
        dom.btnTimerToggle.textContent = 'เริ่ม';
      } else {
        state.timer.running = true;
        dom.btnTimerToggle.textContent = 'พัก';
        state.timer.iv = setInterval(() => {
          state.timer.sec++;
          dom.timerText.textContent = formatTimer(state.timer.sec);
        }, 1000);
      }
    });
    dom.btnTimerReset.addEventListener('click', () => {
      clearInterval(state.timer.iv);
      state.timer.running = false;
      state.timer.sec = 0;
      dom.timerText.textContent = '00:00';
      dom.btnTimerToggle.textContent = 'เริ่ม';
    });

    // Global tactile button motion feedback (smooth press pulse on every button click/tap)
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('button:not(:disabled)');
      if (!btn) return;
      btn.classList.remove('is-tapped');
      void btn.offsetWidth;
      btn.classList.add('is-tapped');
      clearTimeout(btn._tapTimer);
      btn._tapTimer = setTimeout(() => btn.classList.remove('is-tapped'), 240);
    }, { passive: true });

    // Mobile Presenter bottom tab switcher (< 768px) with smooth panel reveal
    const mobileTabs = document.querySelectorAll('#mobilePanelTabs [data-mobile-tab]');
    if (mobileTabs.length) {
      dom.desktopApp.dataset.mobileView = 'stage';
      mobileTabs.forEach((btn) => {
        btn.addEventListener('click', () => {
          const view = btn.dataset.mobileTab || 'stage';
          dom.desktopApp.dataset.mobileView = view;
          mobileTabs.forEach((b) => b.classList.toggle('active', b === btn));
          const panelSel = view === 'slides' ? '.panel-left' : (view === 'displays' ? '.panel-right' : '.stage-column');
          const activePanel = dom.desktopApp.querySelector(panelSel);
          if (activePanel) {
            activePanel.classList.remove('is-panel-entering');
            void activePanel.offsetWidth;
            activePanel.classList.add('is-panel-entering');
            clearTimeout(activePanel._panelTimer);
            activePanel._panelTimer = setTimeout(() => activePanel.classList.remove('is-panel-entering'), 260);
          }
          if (view === 'stage') {
            requestAnimationFrame(() => renderMainStage());
          }
        });
      });
    }

    // Global keyboard shortcuts (e.code works on Thai keyboard)
    window.addEventListener('keydown', (e) => {
      if (!dom.remoteApp.classList.contains('hidden') || !dom.reviewerApp.classList.contains('hidden')) return;
      if (e.target.closest('input, textarea, select')) return;

      const d = getActiveDisplay();
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        dom.btnUndo.click();
        return;
      }
      if (e.code === 'Escape') {
        clearVideoLayer(dom.fsVideoLayer);
        closeAnimated(dom.fsModal);
        closeAnimated(dom.sorterModal);
        closeAnimated(dom.mobileModal);
        closeAnimated(dom.reviewerModal);
        return;
      }
      if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'PageDown') {
        e.preventDefault();
        stepDisplay(d, 1);
      } else if (e.code === 'ArrowLeft' || e.code === 'PageUp') {
        e.preventDefault();
        stepDisplay(d, -1);
      } else if (e.code === 'KeyV') {
        e.preventDefault();
        toggleDisplayVideo(d, 0);
      } else if (e.code === 'KeyL') {
        d.locked = !d.locked;
        onDisplayChanged(d, false, false);
      } else if (e.code === 'KeyP') {
        state.tool = state.tool === 'laser' ? 'none' : 'laser';
        updateStageToolbar();
      } else if (e.code === 'KeyC') {
        dom.btnClearDraw.click();
      } else if (e.code === 'KeyG') {
        openSlideSorter();
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        setZoomAt(d, d.zoom + 0.25, undefined, undefined, dom.stageWrap, stageRect, stageOrig);
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        setZoomAt(d, d.zoom - 0.25, undefined, undefined, dom.stageWrap, stageRect, stageOrig);
      } else if (e.code === 'Digit0' || e.code === 'Numpad0') {
        setZoomAt(d, 1, undefined, undefined, dom.stageWrap, stageRect, stageOrig);
      }
    });

    bindStagePointers(dom.stageWrap, dom.overlayCanvas, dom.baseCanvas, () => stageRect, () => stageOrig, false);
    bindStagePointers(dom.fsWrap, dom.fsOverlayCanvas, dom.fsBaseCanvas, () => fsRect, () => fsOrig, true);

    let lastStageW = 0;
    let lastStageH = 0;
    const scheduleStageResize = (force = false) => {
      if (!dom.remoteApp.classList.contains('hidden') || !dom.reviewerApp.classList.contains('hidden')) return;
      const w = dom.stageWrap.clientWidth;
      const h = dom.stageWrap.clientHeight;
      if (!force && w > 0 && h > 0 && Math.abs(w - lastStageW) < 2 && Math.abs(h - lastStageH) < 2) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nw = dom.stageWrap.clientWidth;
        const nh = dom.stageWrap.clientHeight;
        if (!force && nw > 0 && nh > 0 && Math.abs(nw - lastStageW) < 2 && Math.abs(nh - lastStageH) < 2) return;
        lastStageW = nw;
        lastStageH = nh;
        renderMainStage();
        if (!dom.fsModal.classList.contains('hidden')) renderFullscreenStage();
      }, 100);
    };

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => scheduleStageResize(false)).observe(dom.stageWrap);
      new ResizeObserver(() => {
        if (!dom.fsModal.classList.contains('hidden')) scheduleStageResize(true);
      }).observe(dom.fsWrap);
    } else {
      window.addEventListener('resize', () => scheduleStageResize(false));
    }
  }

  // ================= INIT =================
  function init() {
    setupBroadcast();
    bindDesktopEvents();
    bindRemoteControls();
    bindReviewerControls();
    renderDeckList();
    renderDisplayCards();
    renderSlidePlaylist();

    const params = new URLSearchParams(window.location.search);
    const reviewRoom = params.get('review');
    const remoteRoom = params.get('remote');
    if (reviewRoom) {
      enterReviewerMode(reviewRoom);
    } else if (remoteRoom) {
      enterRemoteMode(remoteRoom);
    } else {
      renderMainStage();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
