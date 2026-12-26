(function (global) {
  'use strict';

  const AT = (global.AstralTarot = global.AstralTarot || {});

  // ==================== Helpers ====================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatDateTime(ts) {
    const d = new Date(ts);
    const pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // ==================== Subtle Web Audio Chimes ====================
  const SoundFX = (function () {
    let ctx = null;
    function getCtx() {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, duration, gainVal, delay) {
      try {
        if (!state.settings.soundEnabled) return;
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime + (delay || 0);
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal || 0.045, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (e) {
        // Ignore audio errors
      }
    }
    return {
      pick: function () {
        tone(528, 0.28, 0.04, 0);
        tone(792, 0.36, 0.025, 0.06);
      },
      shuffle: function () {
        tone(330, 0.14, 0.025, 0);
        tone(392, 0.14, 0.025, 0.07);
        tone(494, 0.18, 0.025, 0.14);
      },
      reveal: function () {
        tone(440, 0.35, 0.035, 0);
        tone(554.37, 0.4, 0.03, 0.08);
        tone(659.25, 0.55, 0.03, 0.16);
      }
    };
  })();

  // ==================== App State ====================
  const state = {
    step: 1,
    maxVisitedStep: 1,
    categoryId: 'love',
    question: '',
    spreadId: 'timeflow',
    userManuallyPickedSpread: false,
    drawMode: 'auto', // 'auto' | 'manual'
    options: { optionA: '', optionB: '', freeMainCount: 3 },
    deck: [], // shuffled 78 card objects
    deckUsedIndices: {}, // deckIdx -> true
    slots: [], // array of { cardId, reversed, flipped } or null
    picker: {
      open: false,
      slotIndex: 0,
      orient: 'upright',
      suit: 'all',
      query: ''
    },
    currentReading: null,
    settings: AT.Storage.getSettings(),
    isAutoDrawing: false
  };

  // Always generate fresh unique SVG <defs> IDs per card instance so hidden steps never break url(#...) gradients
  function getCardFrontSVG(card) {
    return AT.renderCardFrontSVG(card);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 2600);
  }

  function getSelectedCategory() {
    return AT.CATEGORIES.find(function (c) { return c.id === state.categoryId; }) || AT.CATEGORIES[0];
  }

  function getSelectedSpread() {
    return AT.SPREADS.find(function (s) { return s.id === state.spreadId; }) || AT.SPREADS[0];
  }

  function getActivePositions(spread) {
    const target = spread || getSelectedSpread();
    return AT.getSpreadPositions ? AT.getSpreadPositions(target, state.options) : target.positions;
  }

  function getActiveCardCount(spread) {
    return getActivePositions(spread).length;
  }

  function getPositionDisplayTitle(spread, pos) {
    if (spread.id === 'choice') {
      const a = state.options.optionA.trim();
      const b = state.options.optionB.trim();
      if (a && pos.role === 'optionA_process') return a + '・過程';
      if (a && pos.role === 'optionA_outcome') return a + '・結果';
      if (b && pos.role === 'optionB_process') return b + '・過程';
      if (b && pos.role === 'optionB_outcome') return b + '・結果';
    }
    return pos.title;
  }

  const THEMES = [
    { id: 'parchment', name: '晨曦羊皮紙', desc: '溫潤米白・暖金柔和', swatch: 'linear-gradient(135deg,#fffaf0 0%,#e5cfa6 100%)', metaColor: '#f5efe4', isLight: true },
    { id: 'rose', name: '玫瑰星霧', desc: '柔粉珍珠・浪漫清透', swatch: 'linear-gradient(135deg,#fff5f8 0%,#d9a4b8 100%)', metaColor: '#f6edf2', isLight: true },
    { id: 'dusk', name: '柔霧暮紫', desc: '莫蘭迪紫・靜謐微光', swatch: 'linear-gradient(135deg,#483e70 0%,#26203d 100%)', metaColor: '#242038', isLight: false },
    { id: 'midnight', name: '星夜曜石', desc: '經典深空・鎏金星辰', swatch: 'linear-gradient(135deg,#1f2342 0%,#0b0d17 100%)', metaColor: '#0b0d17', isLight: false }
  ];

  function getThemeMeta(themeId) {
    return THEMES.find(function (t) { return t.id === themeId; }) || THEMES[0];
  }

  function applyTheme(themeId, persist) {
    const meta = getThemeMeta(themeId);
    if (meta.id === 'parchment') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', meta.id);
    }
    const metaTag = $('metaThemeColor');
    if (metaTag) metaTag.setAttribute('content', meta.metaColor);
    if (persist) {
      state.settings = AT.Storage.saveSettings({ theme: meta.id });
    }
    renderThemePicker();
  }

  function renderThemePicker() {
    const grid = $('themePickerGrid');
    if (!grid) return;
    const current = (state.settings && state.settings.theme) || 'parchment';
    grid.innerHTML = THEMES.map(function (t) {
      const selected = t.id === current;
      return (
        '<button type="button" class="theme-card' + (selected ? ' is-selected' : '') + '" data-theme-id="' + t.id + '" role="radio" aria-checked="' + selected + '">' +
        '<span class="theme-swatch" style="background:' + t.swatch + '"></span>' +
        '<span class="theme-meta">' +
        '<span class="theme-name">' + t.name + '</span>' +
        '<span class="theme-desc">' + t.desc + '</span>' +
        '</span>' +
        '</button>'
      );
    }).join('');
  }

  // ==================== Ambient Starfield Canvas ====================
  function initStarfield() {
    const canvas = $('starfieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let stars = [];

    function resize() {
      width = canvas.width = global.innerWidth;
      height = canvas.height = global.innerHeight;
      const count = Math.min(72, Math.max(36, Math.floor((width * height) / 14000)));
      stars = [];
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.45 + 0.35,
          alpha: Math.random() * 0.65 + 0.2,
          speed: Math.random() * 0.015 + 0.004,
          phase: Math.random() * Math.PI * 2,
          gold: Math.random() > 0.55
        });
      }
      draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, width, height);
      const isLight = getThemeMeta(state.settings.theme).isLight;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const flicker = reducedMotion ? 1 : (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, isLight ? s.r * 1.35 : s.r, 0, Math.PI * 2);
        if (isLight) {
          ctx.fillStyle = s.gold
            ? 'rgba(186, 138, 66, ' + (s.alpha * flicker * 0.45).toFixed(3) + ')'
            : 'rgba(176, 128, 158, ' + (s.alpha * flicker * 0.36).toFixed(3) + ')';
        } else {
          ctx.fillStyle = s.gold
            ? 'rgba(244, 220, 160, ' + (s.alpha * flicker).toFixed(3) + ')'
            : 'rgba(220, 224, 255, ' + (s.alpha * flicker * 0.85).toFixed(3) + ')';
        }
        ctx.fill();
      }
      if (!reducedMotion) {
        global.requestAnimationFrame(draw);
      }
    }

    resize();
    global.addEventListener('resize', resize);
  }

  // ==================== Step 1 Rendering ====================
  function renderStep1() {
    const grid = $('categoryGrid');
    const selectedCat = getSelectedCategory();
    $('selectedCatHint').textContent = selectedCat.name;

    grid.innerHTML = AT.CATEGORIES.map(function (cat) {
      const isSelected = cat.id === state.categoryId;
      return (
        '<button type="button" class="cat-btn' + (isSelected ? ' is-selected' : '') + '" data-cat-id="' + cat.id + '" style="--cat-accent:' + cat.accent + '" role="radio" aria-checked="' + isSelected + '">' +
        '<span class="cat-icon" aria-hidden="true">' + cat.icon + '</span>' +
        '<span class="cat-meta">' +
        '<span class="cat-name">' + cat.name + '</span>' +
        '<span class="cat-sub">' + cat.description + '</span>' +
        '</span>' +
        '</button>'
      );
    }).join('');

    renderSampleChips();
    $('includeReversedToggle').checked = Boolean(state.settings.includeReversed);
  }

  function renderSampleChips() {
    const cat = getSelectedCategory();
    const wrap = $('sampleChips');
    wrap.innerHTML = cat.sampleQuestions.map(function (q, idx) {
      return '<button type="button" class="sample-chip" data-sample-idx="' + idx + '">' + escapeHtml(q) + '</button>';
    }).join('');
  }

  function updateQuestionMeta() {
    const val = $('questionInput').value;
    state.question = val;
    $('questionCharCount').textContent = val.length + ' / 180';
    $('clearQuestionBtn').hidden = val.length === 0;
  }

  // ==================== Step 2 Rendering ====================
  function renderSpreadDiagram(spread) {
    if (spread.layoutType === 'single') {
      return '<div class="diag-single"><span class="mini-card"></span></div>';
    }
    if (spread.layoutType === 'row-3') {
      return '<div class="diag-row-3"><span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span></div>';
    }
    if (spread.layoutType === 'triangle') {
      return '<div class="diag-triangle"><span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span></div>';
    }
    if (spread.layoutType === 'v-choice') {
      return (
        '<div class="diag-v-choice">' +
        '<span class="mini-card"></span><span></span><span class="mini-card"></span>' +
        '<span class="mini-card"></span><span></span><span class="mini-card"></span>' +
        '<span></span><span class="mini-card"></span><span></span>' +
        '</div>'
      );
    }
    if (spread.layoutType === 'mirror') {
      return (
        '<div class="diag-mirror">' +
        '<span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span>' +
        '<span></span><span class="mini-card"></span><span></span>' +
        '<span></span><span class="mini-card"></span><span></span>' +
        '</div>'
      );
    }
    if (spread.layoutType === 'freeform') {
      return (
        '<div class="diag-freeform">' +
        '<div class="diag-freeform-top"><span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span><span class="diag-freeform-plus">+</span></div>' +
        '<span class="diag-freeform-bottom" title="底牌"></span>' +
        '</div>'
      );
    }
    // Celtic Cross
    return (
      '<div class="diag-celtic">' +
      '<div class="diag-celtic-cross">' +
      '<span class="mini-card" style="left:14px;top:16px"></span>' +
      '<span class="mini-card" style="left:14px;top:16px;transform:rotate(90deg);opacity:.85"></span>' +
      '<span class="mini-card" style="left:14px;top:0"></span>' +
      '<span class="mini-card" style="left:14px;top:32px"></span>' +
      '<span class="mini-card" style="left:1px;top:16px"></span>' +
      '<span class="mini-card" style="left:27px;top:16px"></span>' +
      '</div>' +
      '<div class="diag-celtic-staff">' +
      '<span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span><span class="mini-card"></span>' +
      '</div>' +
      '</div>'
    );
  }

  function renderStep2() {
    // Sync mode buttons
    document.querySelectorAll('[data-draw-mode]').forEach(function (btn) {
      const active = btn.getAttribute('data-draw-mode') === state.drawMode;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    const cat = getSelectedCategory();
    const list = $('spreadList');
    list.innerHTML = AT.SPREADS.map(function (spread) {
      const isSelected = spread.id === state.spreadId;
      const isRec = cat.recommendedSpreads && cat.recommendedSpreads.indexOf(spread.id) === 0;
      const countBadge = spread.isFreeform ? '自訂 ＋ 底牌' : (spread.count + ' 張');
      const previewTags = spread.isFreeform
        ? '<span class="pos-tag">任意 1~12 張主牌</span><span class="pos-tag">＋ 1 張底牌</span><span class="pos-tag">全盤綜合解讀</span>'
        : (spread.positions.slice(0, 5).map(function (p) {
            return '<span class="pos-tag">' + (p.index + 1) + '. ' + p.shortTitle + '</span>';
          }).join('') + (spread.positions.length > 5 ? '<span class="pos-tag">+' + (spread.positions.length - 5) + '位</span>' : ''));

      return (
        '<button type="button" class="spread-card' + (isSelected ? ' is-selected' : '') + '" data-spread-id="' + spread.id + '">' +
        '<div class="spread-diagram">' + renderSpreadDiagram(spread) + '</div>' +
        '<div class="spread-info">' +
        '<div class="spread-top">' +
        '<span class="spread-name">' + spread.name + '</span>' +
        '<span class="badge badge--gold">' + countBadge + '</span>' +
        (isRec ? '<span class="badge badge--rec">推薦</span>' : '') +
        '</div>' +
        '<p class="spread-desc">' + spread.description + '</p>' +
        '<div class="spread-positions-preview">' + previewTags + '</div>' +
        '</div>' +
        '</button>'
      );
    }).join('');

    const showChoiceInputs = state.spreadId === 'choice';
    $('choiceOptionsPanel').hidden = !showChoiceInputs;
    $('optionAInput').value = state.options.optionA;
    $('optionBInput').value = state.options.optionB;

    const showFreeform = state.spreadId === 'freeform';
    $('freeformOptionsPanel').hidden = !showFreeform;
    if (showFreeform) {
      syncFreeformStep2Controls();
    }
  }

  function syncFreeformStep2Controls() {
    const n = state.options.freeMainCount || 3;
    $('freeMainCountVal').textContent = String(n);
    $('freeformTotalHint').textContent = '共 ' + (n + 1) + ' 張（' + n + ' 主牌 ＋ 1 底牌）';
    $('freeMainDecBtn').disabled = n <= 1;
    $('freeMainIncBtn').disabled = n >= 12;
    document.querySelectorAll('#freePresetRow .preset-pill').forEach(function (btn) {
      btn.classList.toggle('is-active', Number(btn.getAttribute('data-free-preset')) === n);
    });
  }

  function setFreeformMainCount(nextCount, liveAdjust) {
    const clamped = Math.max(1, Math.min(12, Math.round(nextCount)));
    const prev = state.options.freeMainCount || 3;
    if (clamped === prev) return;

    state.options.freeMainCount = clamped;

    if (liveAdjust && state.spreadId === 'freeform' && state.slots.length >= 2) {
      const diff = clamped - prev;
      if (diff > 0) {
        // Insert new empty main card slot(s) right before the bottom card slot
        for (let k = 0; k < diff; k++) {
          state.slots.splice(state.slots.length - 1, 0, null);
        }
      } else {
        // Remove last main card slot(s), preserving the bottom card slot at the end
        for (let k = 0; k < Math.abs(diff); k++) {
          if (state.slots.length > 2) {
            state.slots.splice(state.slots.length - 2, 1);
          }
        }
      }
      renderStep3();
      showToast('自由牌陣已調整為 ' + clamped + ' 張主牌 ＋ 1 張底牌');
    } else {
      state.slots = [];
      syncFreeformStep2Controls();
      updateFooter();
    }
  }

  // ==================== Step 3: Draw & Manual Entry ====================
  function prepareDrawStage(preserveExisting) {
    const spread = getSelectedSpread();
    const totalCount = getActiveCardCount(spread);
    if (!preserveExisting || state.slots.length !== totalCount) {
      state.slots = new Array(totalCount).fill(null);
      state.deck = shuffleArray(AT.ALL_CARDS);
      state.deckUsedIndices = {};
    }
    renderStep3();
  }

  function renderStep3() {
    const cat = getSelectedCategory();
    const spread = getSelectedSpread();
    const totalCount = getActiveCardCount(spread);

    // Context ribbon
    const ribbon = $('drawContextRibbon');
    const qDisplay = state.question.trim()
      ? '<div class="context-q">「' + escapeHtml(state.question.trim()) + '」</div>'
      : '<div class="context-q">（本次進行整體直覺能量指引）</div>';
    const spreadMeta = spread.isFreeform
      ? '自由牌陣（' + (totalCount - 1) + ' 張主牌 ＋ 1 張底牌）'
      : (spread.name + '（' + totalCount + ' 張）');
    ribbon.innerHTML = '<div><strong>' + cat.name + '</strong> · ' + spreadMeta + '</div>' + qDisplay;

    // Mode switch banner
    const isManual = state.drawMode === 'manual';
    $('drawModeLabel').textContent = isManual ? '◈ 實體自抽後錄入模式' : '✦ 線上洗牌互動 / 自動抽牌';
    $('switchDrawModeBtn').textContent = isManual ? '切換為線上抽牌' : '切換為實體自抽';

    // Live freeform count adjust bar
    const isFree = Boolean(spread.isFreeform);
    $('freeformLiveBar').hidden = !isFree;
    if (isFree) {
      const mainN = state.options.freeMainCount || 3;
      $('freeformLiveSub').textContent = mainN + ' 張主牌 ＋ 1 張底牌（共 ' + (mainN + 1) + ' 張）';
      $('liveRemoveMainBtn').disabled = mainN <= 1 || state.isAutoDrawing;
      $('liveAddMainBtn').disabled = mainN >= 12 || state.isAutoDrawing;
    }

    $('autoDrawStage').hidden = isManual;
    $('manualDrawStage').hidden = !isManual;

    if (isManual) {
      renderManualStage();
    } else {
      renderAutoStage();
    }
    updateFooter();
  }

  function getNextEmptySlotIndex() {
    return state.slots.findIndex(function (s) { return !s; });
  }

  function areAllSlotsFilled() {
    return state.slots.length > 0 && state.slots.every(function (s) { return Boolean(s && s.cardId); });
  }

  function renderAutoStage() {
    const spread = getSelectedSpread();
    const positions = getActivePositions(spread);
    const totalCount = positions.length;
    const nextIdx = getNextEmptySlotIndex();
    const filledCount = state.slots.filter(Boolean).length;
    const allFilled = filledCount === totalCount;

    if (!allFilled) {
      const pos = positions[nextIdx];
      $('ritualStatus').textContent = pos.isBottomCard
        ? '最後一步：請抽取整副牌的「底牌（隱藏基調）」'
        : ('請靜心聚焦問題，抽取第 ' + (nextIdx + 1) + ' / ' + totalCount + ' 張牌');
      $('ritualSub').textContent = '牌位：' + getPositionDisplayTitle(spread, pos) + ' — ' + pos.meaning;
    } else {
      const allFlipped = state.slots.every(function (s) { return s && s.flipped; });
      $('ritualStatus').textContent = allFlipped ? '✨ 全部牌面已揭曉，準備生成深度解析' : '已抽完所有牌位，請輕觸牌面翻牌檢視';
      $('ritualSub').textContent = allFlipped ? '點擊任一張牌可放大預覽，或點擊下方按鈕生成完整分析報告' : '點擊單張牌或按「全部翻開牌面」揭曉結果';
    }

    // Slots Tray
    const tray = $('autoSlotsTray');
    const trayCls = totalCount === 1
      ? ' is-single'
      : (totalCount >= 9 ? ' is-celtic' : (totalCount >= 6 ? ' is-dense' : ''));
    tray.className = 'slots-tray' + trayCls;
    tray.innerHTML = positions.map(function (pos, i) {
      const slot = state.slots[i];
      const isCurrent = i === nextIdx;
      const isBottom = Boolean(pos.isBottomCard);
      const posLabel = getPositionDisplayTitle(spread, pos);
      const bottomCls = isBottom ? ' is-bottom-slot' : '';

      if (!slot) {
        return (
          '<div class="draw-slot' + (isCurrent ? ' is-current' : '') + bottomCls + '">' +
          '<div class="slot-card-frame"><span class="slot-empty-num">' + (isBottom ? '☽' : (i + 1)) + '</span></div>' +
          '<div class="slot-caption">' + (isBottom ? '☽ 底牌' : escapeHtml(pos.shortTitle)) + '</div>' +
          '</div>'
        );
      }

      const card = AT.CARD_BY_ID[slot.cardId];
      const flippedCls = slot.flipped ? ' is-flipped' : '';
      const revCls = slot.reversed ? ' is-reversed' : '';
      const orientBadge = slot.flipped
        ? '<span class="orient-pill ' + (slot.reversed ? 'orient-pill--rev' : 'orient-pill--up') + '">' + (slot.reversed ? '逆位' : '正位') + '</span>'
        : '';

      return (
        '<div class="draw-slot' + bottomCls + '">' +
        '<div class="slot-card-frame" style="border:none;background:transparent;">' +
        '<div class="flip-card' + flippedCls + '" data-flip-slot="' + i + '" role="button" tabindex="0" aria-label="' + escapeHtml(posLabel) + '：' + (slot.flipped ? card.name : '點擊翻開') + '">' +
        '<div class="flip-face flip-face--back">' + AT.renderCardBackSVG() + '</div>' +
        '<div class="flip-face flip-face--front' + revCls + '">' + getCardFrontSVG(card) + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="slot-caption">' + (isBottom ? '☽ ' : '') + (slot.flipped ? '<strong>' + card.name + '</strong>' : escapeHtml(pos.shortTitle)) + '</div>' +
        orientBadge +
        '</div>'
      );
    }).join('');

    // Deck Ribbon (hide once all filled to keep screen clean)
    $('deckStage').hidden = allFilled;
    $('revealBar').hidden = !allFilled;

    if (allFilled) {
      const anyUnflipped = state.slots.some(function (s) { return s && !s.flipped; });
      $('revealAllBtn').hidden = !anyUnflipped;
    } else {
      renderDeckRibbon();
    }
  }

  function renderDeckRibbon() {
    const ribbon = $('deckRibbon');
    // Render 42 interactive touchable cards from the shuffled 78-card deck (full 78 shuffled underneath so every card has equal probability)
    // Even better: show all 78 cards cleanly with lightweight shared CSS+mini-sigil card back for buttery 60fps scrolling!
    if (!ribbon.dataset.built || ribbon.children.length !== state.deck.length) {
      let html = '';
      for (let i = 0; i < state.deck.length; i++) {
        html +=
          '<button type="button" class="deck-card-btn" data-deck-idx="' + i + '" aria-label="抽取第 ' + (i + 1) + ' 張塔羅牌">' +
          '<svg class="tarot-svg" viewBox="0 0 100 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<rect x="1.5" y="1.5" width="97" height="157" rx="9" fill="#231c3d" stroke="#dbb768" stroke-width="2"/>' +
          '<rect x="6.5" y="6.5" width="87" height="147" rx="6" fill="none" stroke="#f5d996" stroke-width="0.8" opacity="0.72"/>' +
          '<path d="M18 80 Q50 16 82 80 Q50 144 18 80 Z" fill="none" stroke="#dbb768" stroke-width="1" opacity="0.7"/>' +
          '<circle cx="50" cy="80" r="17" fill="rgba(245,217,150,0.12)" stroke="#f5d996" stroke-width="1.1"/>' +
          '<path d="M50 60 L53.5 76.5 L70 80 L53.5 83.5 L50 100 L46.5 83.5 L30 80 L46.5 76.5 Z" fill="#f5d996"/>' +
          '<circle cx="50" cy="80" r="3" fill="#231c3d"/>' +
          '</svg>' +
          '</button>';
      }
      ribbon.innerHTML = html;
      ribbon.dataset.built = '1';
      // Center scroll initially so the ribbon feels lush in both directions
      setTimeout(function () {
        ribbon.scrollLeft = Math.max(0, (ribbon.scrollWidth - ribbon.clientWidth) / 2);
      }, 20);
    }

    // Update picked visual state
    const btns = ribbon.children;
    for (let i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('is-picked', Boolean(state.deckUsedIndices[i]));
    }
  }

  function pickFromDeck(deckIdx) {
    if (state.isAutoDrawing) return;
    if (state.deckUsedIndices[deckIdx]) return;
    const nextIdx = getNextEmptySlotIndex();
    if (nextIdx < 0) return;

    const card = state.deck[deckIdx];
    const reversed = state.settings.includeReversed ? Math.random() < 0.34 : false;
    state.deckUsedIndices[deckIdx] = true;
    state.slots[nextIdx] = {
      cardId: card.id,
      reversed: reversed,
      flipped: false
    };

    SoundFX.pick();
    renderAutoStage();
    updateFooter();

    // Smooth auto-flip shortly after card lands in slot
    setTimeout(function () {
      if (state.slots[nextIdx] && state.slots[nextIdx].cardId === card.id) {
        state.slots[nextIdx].flipped = true;
        renderAutoStage();
        updateFooter();
      }
    }, 240);
  }

  function autoDrawRemaining() {
    if (state.isAutoDrawing) return;
    const totalCount = getActiveCardCount();
    const emptySlots = [];
    for (let i = 0; i < totalCount; i++) {
      if (!state.slots[i]) emptySlots.push(i);
    }
    if (emptySlots.length === 0) return;

    state.isAutoDrawing = true;
    SoundFX.shuffle();

    // Collect available deck indices
    const available = [];
    for (let i = 0; i < state.deck.length; i++) {
      if (!state.deckUsedIndices[i]) available.push(i);
    }
    const chosen = shuffleArray(available).slice(0, emptySlots.length);

    emptySlots.forEach(function (slotIdx, stepIdx) {
      const deckIdx = chosen[stepIdx];
      const card = state.deck[deckIdx];
      const reversed = state.settings.includeReversed ? Math.random() < 0.34 : false;

      setTimeout(function () {
        state.deckUsedIndices[deckIdx] = true;
        state.slots[slotIdx] = {
          cardId: card.id,
          reversed: reversed,
          flipped: false
        };
        SoundFX.pick();
        renderAutoStage();

        setTimeout(function () {
          if (state.slots[slotIdx]) {
            state.slots[slotIdx].flipped = true;
            renderAutoStage();
            if (stepIdx === emptySlots.length - 1) {
              state.isAutoDrawing = false;
              renderStep3();
              showToast('已自動抽出全部 ' + totalCount + ' 張塔羅牌 ✨');
            }
          }
        }, 210);
      }, stepIdx * 170);
    });
  }

  function shuffleCurrentDeck() {
    if (state.isAutoDrawing) return;
    const totalCount = getActiveCardCount();
    state.slots = new Array(totalCount).fill(null);
    state.deck = shuffleArray(AT.ALL_CARDS);
    state.deckUsedIndices = {};
    SoundFX.shuffle();
    renderAutoStage();
    const ribbon = $('deckRibbon');
    ribbon.classList.remove('is-shuffling');
    void ribbon.offsetWidth;
    ribbon.classList.add('is-shuffling');
    showToast('已完成 78 張塔羅牌重新洗牌');
    updateFooter();
  }

  // ==================== Manual / Physical Deck Stage & 78-Card Picker ====================
  function renderManualStage() {
    const spread = getSelectedSpread();
    const positions = getActivePositions(spread);
    const totalCount = positions.length;
    const filledCount = state.slots.filter(Boolean).length;
    $('manualProgressText').textContent = '已完成 ' + filledCount + ' / ' + totalCount + ' 張';
    $('manualStatus').textContent = filledCount === totalCount
      ? '✨ 所有牌位已錄入完成，點擊下方按鈕生成分析'
      : '請依序點選牌位，選擇你實體抽出的塔羅牌';

    const list = $('manualSlotsList');
    list.innerHTML = positions.map(function (pos, i) {
      const slot = state.slots[i];
      const posTitle = getPositionDisplayTitle(spread, pos);
      const isBottom = Boolean(pos.isBottomCard);
      const bottomCls = isBottom ? ' is-bottom-card' : '';
      const posHeader = isBottom
        ? '<span class="bottom-tag">☽ 底牌</span> ' + escapeHtml(posTitle)
        : ('位置 ' + (i + 1) + ' · ' + escapeHtml(posTitle));

      if (!slot) {
        return (
          '<div class="manual-slot-card' + bottomCls + '" data-open-picker="' + i + '">' +
          '<button type="button" class="manual-thumb" data-open-picker="' + i + '" aria-label="為' + escapeHtml(posTitle) + '選牌">' +
          '<span class="manual-thumb-plus">' + (isBottom ? '☽' : '＋') + '</span>' +
          '</button>' +
          '<div class="manual-slot-info" data-open-picker="' + i + '">' +
          '<div class="manual-pos-title">' + posHeader + '</div>' +
          '<div class="manual-card-placeholder">' + (isBottom ? '點擊選擇牌堆最底部的底牌…' : '點擊選擇你抽到的牌…') + '</div>' +
          '<div class="manual-pos-desc">' + escapeHtml(pos.meaning) + '</div>' +
          '</div>' +
          '<div class="manual-slot-actions">' +
          '<button type="button" class="mini-pick-btn" data-open-picker="' + i + '">選牌</button>' +
          '</div>' +
          '</div>'
        );
      }

      const card = AT.CARD_BY_ID[slot.cardId];
      return (
        '<div class="manual-slot-card is-filled' + bottomCls + '">' +
        '<button type="button" class="manual-thumb' + (slot.reversed ? ' is-reversed' : '') + '" data-open-picker="' + i + '" aria-label="更換' + escapeHtml(posTitle) + '的牌">' +
        getCardFrontSVG(card) +
        '</button>' +
        '<div class="manual-slot-info" data-open-picker="' + i + '">' +
        '<div class="manual-pos-title">' + posHeader + '</div>' +
        '<div class="manual-card-title">' + card.name + ' <span class="orient-pill ' + (slot.reversed ? 'orient-pill--rev' : 'orient-pill--up') + '">' + (slot.reversed ? '逆位' : '正位') + '</span></div>' +
        '<div class="manual-pos-desc">' + card.en + '</div>' +
        '</div>' +
        '<div class="manual-slot-actions">' +
        '<button type="button" class="mini-orient-btn' + (slot.reversed ? ' is-rev' : '') + '" data-toggle-orient="' + i + '">' + (slot.reversed ? '逆位 ⇄' : '正位 ⇄') + '</button>' +
        '<button type="button" class="mini-pick-btn" data-open-picker="' + i + '">更換</button>' +
        '</div>' +
        '</div>'
      );
    }).join('');
  }

  function openCardPicker(slotIndex) {
    const spread = getSelectedSpread();
    const existing = state.slots[slotIndex];
    state.picker.open = true;
    state.picker.slotIndex = slotIndex;
    state.picker.orient = existing && existing.reversed ? 'reversed' : 'upright';

    updatePickerHeader(spread);
    syncPickerControls();
    renderPickerGrid();

    $('pickerBackdrop').hidden = false;
    $('pickerGridWrap').scrollTop = 0;
  }

  function closeCardPicker() {
    state.picker.open = false;
    $('pickerBackdrop').hidden = true;
  }

  function updatePickerHeader(spread) {
    const positions = getActivePositions(spread);
    const pos = positions[state.picker.slotIndex] || positions[0];
    $('pickerSlotKicker').textContent = pos.isBottomCard
      ? '正在錄入最後 1 張 · 底牌（隱藏基調）'
      : ('正在錄入位置 ' + (state.picker.slotIndex + 1) + ' / ' + positions.length);
    $('pickerSheetTitle').textContent = getPositionDisplayTitle(spread, pos);
  }

  function syncPickerControls() {
    $('pickUprightBtn').classList.toggle('is-active', state.picker.orient === 'upright');
    $('pickReversedBtn').classList.toggle('is-active', state.picker.orient === 'reversed');
    $('cardSearchInput').value = state.picker.query;
    $('cardSearchClear').hidden = state.picker.query.length === 0;
    document.querySelectorAll('#suitTabs .suit-tab').forEach(function (tab) {
      tab.classList.toggle('is-active', tab.getAttribute('data-suit') === state.picker.suit);
    });
  }

  function renderPickerGrid() {
    const q = state.picker.query.trim().toLowerCase();
    const suit = state.picker.suit;

    // Build map of already-used cards in other slots
    const usedMap = {};
    state.slots.forEach(function (s, idx) {
      if (s && s.cardId) usedMap[s.cardId] = idx;
    });

    const filtered = AT.ALL_CARDS.filter(function (card) {
      if (suit !== 'all' && card.suit !== suit) return false;
      if (!q) return true;
      const hay = (
        card.name + ' ' +
        card.en + ' ' +
        card.roman + ' ' +
        String(card.number) + ' ' +
        (card.suitZh || '大阿爾克那')
      ).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    const grid = $('pickerGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div style="grid-column:span 3;text-align:center;padding:34px 12px;color:var(--ink-dim);">找不到符合「' + escapeHtml(state.picker.query) + '」的塔羅牌</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (card) {
      const usedIdx = usedMap[card.id];
      const isCurrent = usedIdx === state.picker.slotIndex;
      const isUsedElsewhere = usedIdx !== undefined && !isCurrent;
      const cls = 'picker-card-btn' + (isCurrent ? ' is-current-slot' : '') + (isUsedElsewhere ? ' is-used' : '');
      const tag = isCurrent
        ? '<span class="picker-used-tag">目前</span>'
        : (isUsedElsewhere ? '<span class="picker-used-tag">位 ' + (usedIdx + 1) + '</span>' : '');

      return (
        '<button type="button" class="' + cls + '" data-pick-card-id="' + card.id + '">' +
        tag +
        '<div class="picker-card-art">' + getCardFrontSVG(card) + '</div>' +
        '<span class="picker-card-name">' + card.name + '</span>' +
        '<span class="picker-card-en">' + card.en + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function selectCardInPicker(cardId) {
    const spread = getSelectedSpread();
    // Guard duplicate across slots
    const dupIdx = state.slots.findIndex(function (s, idx) {
      return s && s.cardId === cardId && idx !== state.picker.slotIndex;
    });
    if (dupIdx >= 0) {
      showToast('這張牌已用於位置 ' + (dupIdx + 1) + '，同一副牌不能重複選取');
      return;
    }

    const card = AT.CARD_BY_ID[cardId];
    const isRev = state.picker.orient === 'reversed';
    state.slots[state.picker.slotIndex] = {
      cardId: card.id,
      reversed: isRev,
      flipped: true
    };
    SoundFX.pick();
    renderManualStage();
    updateFooter();

    // Auto-advance to next empty slot for super fluid mobile UX!
    const totalCount = getActiveCardCount(spread);
    const nextEmpty = getNextEmptySlotIndex();
    if (nextEmpty >= 0) {
      const prevNum = state.picker.slotIndex + 1;
      state.picker.slotIndex = nextEmpty;
      state.picker.orient = 'upright';
      state.picker.query = '';
      updatePickerHeader(spread);
      syncPickerControls();
      renderPickerGrid();
      $('pickerGridWrap').scrollTop = 0;
      const nextPos = getActivePositions(spread)[nextEmpty];
      const nextLabel = nextPos && nextPos.isBottomCard ? '底牌' : ('位置 ' + (nextEmpty + 1));
      showToast('已選位置 ' + prevNum + '：' + card.name + (isRev ? '（逆位）' : '（正位）') + ' → 請繼續選' + nextLabel);
    } else {
      closeCardPicker();
      showToast('已完成全部 ' + totalCount + ' 張牌的錄入 ✨');
    }
  }

  // ==================== Step 4: Generate & Render Analysis ====================
  function generateAndShowAnalysis() {
    const spread = getSelectedSpread();
    if (!areAllSlotsFilled()) {
      showToast('請先完成所有牌位的抽牌或選牌');
      return;
    }

    // Ensure all slots marked flipped
    state.slots.forEach(function (s) {
      if (s) s.flipped = true;
    });

    const overlay = $('loadingOverlay');
    overlay.hidden = false;
    SoundFX.reveal();

    const payload = {
      categoryId: state.categoryId,
      spreadId: state.spreadId,
      drawMode: state.drawMode,
      question: state.question.trim(),
      options: {
        optionA: state.options.optionA.trim(),
        optionB: state.options.optionB.trim(),
        freeMainCount: state.options.freeMainCount || 3
      },
      drawn: state.slots.map(function (s) {
        return { cardId: s.cardId, reversed: Boolean(s.reversed) };
      })
    };

    let reading;
    try {
      if (!AT.AnalysisEngine || typeof AT.AnalysisEngine.generate !== 'function') {
        throw new Error('分析引擎尚未載入完成，請重新整理頁面後再試');
      }
      reading = AT.AnalysisEngine.generate(payload);
      state.currentReading = reading;
      AT.Storage.saveReading(reading);
      updateHistoryBadge();
    } catch (err) {
      overlay.hidden = true;
      console.error('Tarot analysis generation error:', err);
      showToast('生成分析時發生錯誤：' + (err && err.message ? err.message : '請重試'));
      return;
    }

    setTimeout(function () {
      try {
        renderAnalysisReport(reading);
        goToStep(4);
      } catch (err) {
        console.error('Tarot report render error:', err);
        showToast('顯示報告時發生錯誤：' + (err && err.message ? err.message : '請重試'));
      } finally {
        overlay.hidden = true;
      }
    }, 760);
  }

  function renderAnalysisReport(reading) {
    const spread = AT.SPREADS.find(function (s) { return s.id === reading.spreadId; }) || AT.SPREADS[0];
    const showcaseClass = {
      single: 'showcase-single',
      'row-3': 'showcase-row-3',
      triangle: 'showcase-triangle',
      'v-choice': 'showcase-choice',
      mirror: 'showcase-mirror',
      celtic: 'showcase-celtic',
      freeform: 'showcase-freeform'
    }[spread.layoutType] || 'showcase-row-3';

    const showcaseHtml = reading.positions.map(function (p, i) {
      const card = AT.CARD_BY_ID[p.cardId];
      const isBottom = Boolean(p.isBottomCard);
      return (
        '<button type="button" class="showcase-card' + (isBottom ? ' is-bottom-card' : '') + '" data-inspect-pos="' + i + '">' +
        '<div class="showcase-art' + (p.reversed ? ' is-reversed' : '') + '">' + getCardFrontSVG(card) + '</div>' +
        '<span class="showcase-pos">' + (isBottom ? '☽ 底牌・隱藏基調' : ((i + 1) + '. ' + escapeHtml(p.positionTitle))) + '</span>' +
        '<span class="showcase-name">' + card.name + '</span>' +
        '<span class="orient-pill ' + (p.reversed ? 'orient-pill--rev' : 'orient-pill--up') + '">' + (p.reversed ? '逆位' : '正位') + '</span>' +
        '</button>'
      );
    }).join('');

    const elementsHtml = reading.energy.breakdown.map(function (el) {
      return (
        '<div class="el-row">' +
        '<span class="el-name"><span>' + el.meta.icon + '</span> ' + el.meta.name + '</span>' +
        '<div class="el-track"><div class="el-fill" style="width:' + Math.max(el.pct, el.count > 0 ? 12 : 0) + '%;background:' + el.meta.color + '"></div></div>' +
        '<span class="el-val">' + el.count + ' 張</span>' +
        '</div>'
      );
    }).join('');

    const patternsHtml = reading.patterns && reading.patterns.length > 0
      ? '<div class="pattern-list">' + reading.patterns.map(function (pt) {
          return (
            '<div class="pattern-item">' +
            '<div class="pattern-tag">✧ ' + escapeHtml(pt.tag) + '</div>' +
            '<p class="pattern-text">' + escapeHtml(pt.text) + '</p>' +
            '</div>'
          );
        }).join('') + '</div>'
      : '';

    const synthesisHtml = reading.synthesis.map(function (block) {
      return (
        '<div class="synthesis-block">' +
        '<h4 class="synthesis-heading">' + escapeHtml(block.heading) + '</h4>' +
        '<p class="synthesis-body">' + escapeHtml(block.body) + '</p>' +
        '</div>'
      );
    }).join('');

    const posCardsHtml = reading.positions.map(function (p, i) {
      const card = AT.CARD_BY_ID[p.cardId];
      const kws = p.keywords.map(function (k) {
        return '<span class="kw-pill">' + escapeHtml(k) + '</span>';
      }).join('');

      const isBottom = Boolean(p.isBottomCard);
      return (
        '<article class="pos-detail-card' + (isBottom ? ' is-bottom-card' : '') + '" id="posDetail-' + i + '">' +
        '<div class="pos-detail-head">' +
        '<button type="button" class="pos-detail-thumb' + (p.reversed ? ' is-reversed' : '') + '" data-inspect-pos="' + i + '" aria-label="檢視' + card.name + '放大圖">' +
        getCardFrontSVG(card) +
        '</button>' +
        '<div class="pos-detail-meta">' +
        '<div class="pos-step-tag">' + (isBottom ? '<span class="bottom-tag">☽ 底牌</span> 隱藏基調' : ('位置 ' + (i + 1) + ' · ' + escapeHtml(p.positionTitle))) + '</div>' +
        '<h4 class="pos-card-heading">' + card.name +
        ' <span class="orient-pill ' + (p.reversed ? 'orient-pill--rev' : 'orient-pill--up') + '">' + (p.reversed ? '逆位' : '正位') + '</span>' +
        ' <span class="badge">' + p.element.icon + ' ' + p.element.short + '</span>' +
        '</h4>' +
        '<div class="kw-row">' + kws + '</div>' +
        '</div>' +
        '</div>' +
        '<p class="pos-reading-text">' + escapeHtml(p.coreReading) + '</p>' +
        '<div class="pos-cat-box"><strong>針對「' + escapeHtml(reading.categoryName) + '」：</strong>' + escapeHtml(p.categoryReading) + '</div>' +
        '<p class="pos-reflection">✦ 內在提問：' + escapeHtml(p.reflection) + '</p>' +
        '</article>'
      );
    }).join('');

    const actionsHtml = reading.actionSteps.map(function (step, idx) {
      return (
        '<li class="action-item">' +
        '<span class="action-num">' + (idx + 1) + '</span>' +
        '<span>' + escapeHtml(step) + '</span>' +
        '</li>'
      );
    }).join('');

    const hasAiKey = Boolean(state.settings.aiApiKey && state.settings.aiApiKey.trim());
    const aiBlockHtml = reading.aiReading
      ? '<div class="ai-output-box" id="aiOutputBox">' + escapeHtml(reading.aiReading) + '</div>'
      : '<div id="aiOutputBox" hidden class="ai-output-box"></div>';

    const questionTitle = reading.question
      ? '「' + escapeHtml(reading.question) + '」'
      : '關於「' + escapeHtml(reading.categoryName) + '」的星諭指引';

    $('analysisContent').innerHTML =
      // 1. Hero Summary
      '<div class="report-hero">' +
      '<div class="report-pills">' +
      '<span class="badge badge--gold">' + escapeHtml(reading.categoryName) + '</span>' +
      '<span class="badge">' + escapeHtml(reading.spreadName) + '</span>' +
      '<span class="badge">' + (reading.drawMode === 'manual' ? '實體自抽' : '線上抽牌') + '</span>' +
      '</div>' +
      '<h2 class="report-question">' + questionTitle + '</h2>' +
      '<div class="report-score-row">' +
      '<div>' +
      '<div class="tone-label">' + escapeHtml(reading.energy.toneTitle) + '</div>' +
      '<div class="tone-meta">' + formatDateTime(reading.createdAt) + ' · 大牌 ' + reading.energy.majorCount + ' 張 / 逆位 ' + reading.energy.revCount + ' 張</div>' +
      '</div>' +
      '<div class="score-ring" style="--pct:' + reading.energy.avgScore + '" title="整體能量順暢指數">' +
      '<div class="score-ring-inner">' + reading.energy.avgScore + '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      // 2. Visual Spread Showcase
      '<div class="card-panel">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">牌陣總覽</h3>' +
      '<span class="panel-hint">點擊牌面檢視大圖</span>' +
      '</div>' +
      '<div class="spread-showcase ' + showcaseClass + '">' + showcaseHtml + '</div>' +
      '</div>' +

      // 3. Synthesized Reading
      '<div class="card-panel">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">綜合深度解析</h3>' +
      '<span class="panel-hint">' + escapeHtml(reading.energy.toneBadge) + '</span>' +
      '</div>' +
      synthesisHtml +
      '</div>' +

      // 4. Elemental Balance & Patterns
      '<div class="card-panel">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">元素能量與特殊訊號</h3>' +
      '<span class="panel-hint">主導：' + reading.energy.dominant.name + '</span>' +
      '</div>' +
      '<div class="element-bars">' + elementsHtml + '</div>' +
      '<p class="section-desc">' + escapeHtml(reading.energy.dominant.highDesc) + '</p>' +
      patternsHtml +
      '</div>' +

      // 5. Position-by-Position Deep Dive
      '<div class="panel-header standalone-header">' +
      '<h3 class="panel-title">逐張牌位詳解</h3>' +
      '<span class="panel-hint">共 ' + reading.positions.length + ' 張</span>' +
      '</div>' +
      '<div class="pos-detail-list">' + posCardsHtml + '</div>' +

      // 6. Concrete Action Steps & Blessing
      '<div class="card-panel" style="margin-top:14px;">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">具體行動指引</h3>' +
      '</div>' +
      '<ul class="action-list">' + actionsHtml + '</ul>' +
      '<div class="blessing-box">✧ ' + escapeHtml(reading.blessing) + ' ✧</div>' +
      '</div>' +

      // 7. AI Deep Reading & Export Tools
      '<div class="card-panel">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">延伸 AI 解讀與分享</h3>' +
      '</div>' +
      '<button type="button" class="secondary-btn full-width" id="runAiReadingBtn">' +
      (hasAiKey ? '✨ 呼叫 AI 生成客製深度解讀' : '✨ 設定 AI API Key 啟用客製延伸解讀（選配）') +
      '</button>' +
      aiBlockHtml +
      '<div class="utility-grid">' +
      '<button type="button" class="ghost-btn" id="copyReportBtn">複製完整報告</button>' +
      '<button type="button" class="ghost-btn" id="copyPromptBtn">複製 AI 提問指令</button>' +
      '</div>' +
      '</div>' +

      // 8. Personal Reflection Journal Note
      '<div class="card-panel">' +
      '<div class="panel-header">' +
      '<h3 class="panel-title">占卜心得與驗證筆記</h3>' +
      '<span class="panel-hint">自動保存在本機紀錄</span>' +
      '</div>' +
      '<textarea id="journalNoteInput" class="text-area" rows="3" placeholder="記下當下的直覺聯想，或日後回來寫下這副牌的應驗情況…">' + escapeHtml(reading.userNote || '') + '</textarea>' +
      '<div class="note-save-row">' +
      '<button type="button" class="secondary-btn" id="saveNoteBtn">儲存筆記</button>' +
      '</div>' +
      '</div>';

    bindAnalysisEvents();
  }

  function bindAnalysisEvents() {
    const copyReportBtn = $('copyReportBtn');
    if (copyReportBtn) {
      copyReportBtn.addEventListener('click', function () {
        if (!state.currentReading) return;
        copyTextToClipboard(AT.AnalysisEngine.formatShareText(state.currentReading), '已複製完整塔羅分析報告');
      });
    }

    const copyPromptBtn = $('copyPromptBtn');
    if (copyPromptBtn) {
      copyPromptBtn.addEventListener('click', function () {
        if (!state.currentReading) return;
        copyTextToClipboard(AT.AnalysisEngine.formatAIPrompt(state.currentReading), '已複製結構化 AI 提問指令');
      });
    }

    const saveNoteBtn = $('saveNoteBtn');
    if (saveNoteBtn) {
      saveNoteBtn.addEventListener('click', function () {
        if (!state.currentReading) return;
        const text = $('journalNoteInput').value.trim();
        state.currentReading.userNote = text;
        AT.Storage.updateNote(state.currentReading.id, text);
        showToast('已儲存你的占卜筆記');
      });
    }

    const runAiBtn = $('runAiReadingBtn');
    if (runAiBtn) {
      runAiBtn.addEventListener('click', async function () {
        if (!state.currentReading) return;
        if (!state.settings.aiApiKey || !state.settings.aiApiKey.trim()) {
          openSettingsSheet();
          return;
        }
        runAiBtn.disabled = true;
        runAiBtn.textContent = '正在連線 AI 塔羅師撰寫深度解讀…';
        try {
          const text = await AT.AnalysisEngine.generateAIReading(state.currentReading, state.settings);
          state.currentReading.aiReading = text;
          AT.Storage.saveReading(state.currentReading);
          const out = $('aiOutputBox');
          out.textContent = text;
          out.hidden = false;
          runAiBtn.textContent = '↻ 重新生成 AI 延伸解讀';
          showToast('AI 深度解讀已完成 ✨');
        } catch (err) {
          showToast(err.message || 'AI 解讀請求失敗');
          runAiBtn.textContent = '✨ 呼叫 AI 生成客製深度解讀';
        } finally {
          runAiBtn.disabled = false;
        }
      });
    }
  }

  function copyTextToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('瀏覽器未允許自動複製，請手動選取內容');
    }
    document.body.removeChild(ta);
  }

  // ==================== Card Detail Modal ====================
  function openCardModal(cardId, reversed, posTitle) {
    const card = AT.CARD_BY_ID[cardId];
    if (!card) return;
    const el = AT.ELEMENTS[card.element];
    const kws = reversed ? card.keywordsRev : card.keywordsUp;
    const desc = reversed ? card.reversed : card.upright;
    const advice = reversed ? card.adviceRev : card.adviceUp;

    $('cardModalKicker').textContent = (posTitle ? posTitle + ' · ' : '') + (card.arcana === 'major' ? '大阿爾克那' : card.suitZh + '牌組') + ' · ' + el.icon + ' ' + el.name;
    $('cardModalTitle').textContent = card.name + (reversed ? '（逆位）' : '（正位）');

    $('cardModalBody').innerHTML =
      '<div class="modal-card-hero">' +
      '<div class="modal-card-art' + (reversed ? ' is-reversed' : '') + '">' + getCardFrontSVG(card) + '</div>' +
      '<div class="kw-row" style="justify-content:center;">' +
      kws.map(function (k) { return '<span class="kw-pill">' + escapeHtml(k) + '</span>'; }).join('') +
      '</div>' +
      '</div>' +
      '<p class="pos-reading-text">' + escapeHtml(desc) + '</p>' +
      '<div class="pos-cat-box"><strong>行動建議：</strong>' + escapeHtml(advice) + '</div>' +
      '<p class="pos-reflection">✦ 反思提問：' + escapeHtml(card.reflection) + '</p>';

    $('cardModalBackdrop').hidden = false;
  }

  function closeCardModal() {
    $('cardModalBackdrop').hidden = true;
  }

  // ==================== History Drawer ====================
  function updateHistoryBadge() {
    const count = AT.Storage.getHistory().length;
    const badge = $('historyCountBadge');
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function openHistorySheet() {
    const list = AT.Storage.getHistory();
    const importBtn = $('importLocalBtn');
    if (importBtn) importBtn.hidden = !AT.Storage.getUser() || AT.Storage.getLocalHistory().length === 0;
    $('clearHistoryBtn').hidden = list.length === 0;
    const body = $('historyBody');

    if (list.length === 0) {
      body.innerHTML = '<div class="history-empty"><p>尚未有任何占卜紀錄</p><p style="font-size:12.5px;">完成占卜後會自動儲存在這裡，方便你隨時回顧與驗證。</p></div>';
    } else {
      body.innerHTML = list.map(function (item) {
        const cardsSummary = (item.positions || []).map(function (p) {
          return p.cardName + (p.reversed ? '↓' : '');
        }).join(' · ');
        const q = item.question ? '「' + escapeHtml(item.question) + '」' : '整體能量指引';
        return (
          '<div class="history-item">' +
          '<div class="history-top">' +
          '<div><span class="badge badge--gold">' + escapeHtml(item.categoryName) + '</span> <span class="badge">' + escapeHtml(item.spreadName) + '</span></div>' +
          '<span class="history-date">' + formatDateTime(item.createdAt) + '</span>' +
          '</div>' +
          '<div class="history-q" data-open-history="' + item.id + '">' + q + '</div>' +
          '<div class="history-cards-row">' + escapeHtml(cardsSummary) + '</div>' +
          '<div class="history-actions">' +
          '<button type="button" class="mini-pick-btn" data-open-history="' + item.id + '">查看完整解析</button>' +
          '<button type="button" class="text-danger-btn" data-delete-history="' + item.id + '">刪除</button>' +
          '</div>' +
          '</div>'
        );
      }).join('');
    }
    $('historyBackdrop').hidden = false;
  }

  function closeHistorySheet() {
    $('historyBackdrop').hidden = true;
  }

  // ==================== Settings Drawer ====================
  function renderModelPresetChips(provider, customList) {
    const wrap = $('aiModelPresets');
    const detectBtn = $('detectModelsBtn');
    const hint = $('aiModelHint');
    if (!wrap) return;
    const isGemini = provider === 'gemini';
    if (detectBtn) detectBtn.hidden = !isGemini;
    if (hint) {
      hint.innerHTML = isGemini
        ? '請使用支援文字生成的模型（含 <code>-live</code> 的模型僅支援即時語音 WebSocket，無法用於解牌）'
        : '請輸入該相容 API 支援的模型名稱（例如 gpt-4o-mini、gpt-4o）';
    }
    const list = customList && customList.length
      ? customList
      : (isGemini ? ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'] : ['gpt-4o-mini', 'gpt-4o']);
    const current = ($('aiModelInput').value || '').trim();
    wrap.innerHTML = list.map(function (m) {
      return '<button type="button" class="preset-pill' + (m === current ? ' is-active' : '') + '" data-model-preset="' + escapeHtml(m) + '">' + escapeHtml(m) + '</button>';
    }).join('');
  }

  function openSettingsSheet() {
    const s = state.settings;
    $('settingSoundToggle').checked = Boolean(s.soundEnabled);
    $('aiProviderSelect').value = s.aiProvider || 'gemini';
    $('aiEndpointInput').value = s.aiEndpoint || 'https://api.openai.com/v1/chat/completions';
    $('aiModelInput').value = s.aiModel || (s.aiProvider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash');
    $('aiApiKeyInput').value = s.aiApiKey || '';
    $('aiEndpointGroup').hidden = $('aiProviderSelect').value !== 'openai';
    renderThemePicker();
    renderModelPresetChips($('aiProviderSelect').value);
    $('settingsBackdrop').hidden = false;
  }

  function closeSettingsSheet() {
    $('settingsBackdrop').hidden = true;
  }

  // ==================== Navigation & Footer Controller ====================
  function goToStep(stepNum) {
    state.step = stepNum;
    if (stepNum > state.maxVisitedStep) {
      state.maxVisitedStep = stepNum;
    }

    document.querySelectorAll('.view-section').forEach(function (sec) {
      const target = Number(sec.getAttribute('data-step-view'));
      const active = target === stepNum;
      sec.hidden = !active;
      sec.classList.toggle('is-active', active);
    });

    document.querySelectorAll('#stepperNav .step-pill').forEach(function (pill) {
      const num = Number(pill.getAttribute('data-step'));
      pill.classList.toggle('is-active', num === stepNum);
      pill.classList.toggle('is-done', num < stepNum);
    });

    if (stepNum === 1) renderStep1();
    if (stepNum === 2) renderStep2();
    if (stepNum === 3) renderStep3();

    updateFooter();
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateFooter() {
    const backBtn = $('footerBackBtn');
    const nextBtn = $('footerNextBtn');
    const nextLabel = $('footerNextLabel');

    if (state.step === 1) {
      backBtn.hidden = true;
      nextBtn.disabled = false;
      nextLabel.textContent = '下一步：選擇牌陣';
    } else if (state.step === 2) {
      backBtn.hidden = false;
      nextBtn.disabled = false;
      const totalCount = getActiveCardCount();
      nextLabel.textContent = state.drawMode === 'manual'
        ? '開始錄入 ' + totalCount + ' 張自抽牌'
        : '進入抽牌儀式（' + totalCount + ' 張）';
    } else if (state.step === 3) {
      backBtn.hidden = false;
      const ready = areAllSlotsFilled() && !state.isAutoDrawing;
      nextBtn.disabled = !ready;
      const totalCount = getActiveCardCount();
      const filled = state.slots.filter(Boolean).length;
      nextLabel.textContent = ready
        ? '生成深度塔羅分析 ✨'
        : '尚需完成 ' + (totalCount - filled) + ' 張牌';
    } else if (state.step === 4) {
      backBtn.hidden = false;
      backBtn.textContent = '重看牌面';
      nextBtn.disabled = false;
      nextLabel.textContent = '開啟全新占卜 ✦';
    }

    if (state.step !== 4) {
      backBtn.textContent = '返回';
    }
  }

  function startNewReading() {
    state.question = '';
    $('questionInput').value = '';
    updateQuestionMeta();
    state.options = { optionA: '', optionB: '', freeMainCount: 3 };
    state.slots = [];
    state.deckUsedIndices = {};
    state.currentReading = null;
    state.maxVisitedStep = 1;
    goToStep(1);
    showToast('已重置牌桌，開始新的占卜');
  }

  // ==================== Event Wiring ====================
  function refreshAccountUI() {
    const user = AT.Storage.getUser();
    const btn = $('accountBtn');
    if (btn) { btn.textContent = user ? '帳戶 ✓' : '帳戶'; btn.setAttribute('aria-label', user ? '帳戶，已登入' : '帳戶登入'); btn.setAttribute('title', user ? '帳戶，已登入' : '帳戶登入'); }
    $('accountStatusText').textContent = user ? ('已登入：' + user.email + '。塔羅紀錄會保存至你的私人雲端。') : '登入後可將塔羅紀錄保存至雲端，並與其他玄應工具共用登入狀態。';
    $('signOutBtn').hidden = !user;
    $('emailSignInBtn').hidden = Boolean(user); $('emailSignUpBtn').hidden = Boolean(user); $('googleSignInBtn').hidden = Boolean(user);
    $('accountEmail').hidden = Boolean(user); $('accountPassword').hidden = Boolean(user);
    updateHistoryBadge();
  }
  async function initAccount() {
    try {
      if (!global.supabase || !global.supabase.createClient) throw new Error('Supabase SDK 未能載入');
      const sb = global.supabase.createClient('https://onwdgvtfcduxbwkykqzg.supabase.co','sb_publishable_JHFxydmKtJxEvQZsUiLbiA_v1ndPJb-',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      await AT.Storage.initCloud(sb); refreshAccountUI();
      document.addEventListener('tarot-cloud-ready',function(){refreshAccountUI();});
      document.addEventListener('tarot-cloud-error',function(e){showToast('雲端保存失敗：'+(e.detail||'請稍後重試'));});
    } catch(e) { console.error('Supabase initialization failed',e); showToast('雲端帳戶暫時未能連線；本機紀錄仍可使用'); }
  }
  async function accountAction(action) {
    const sb=AT.Storage.getClient(); if(!sb){showToast('Supabase 尚未連線');return;}
    const email=$('accountEmail').value.trim(), password=$('accountPassword').value;
    try {
      if(action==='signin'){const r=await sb.auth.signInWithPassword({email,password});if(r.error)throw r.error;}
      if(action==='signup'){const r=await sb.auth.signUp({email,password});if(r.error)throw r.error;showToast('註冊請求已提交；如需驗證請查看 Email');}
      if(action==='google'){const r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:global.location.href}});if(r.error)throw r.error;return;}
      if(action==='signout'){const r=await sb.auth.signOut();if(r.error)throw r.error;}
      await AT.Storage.refreshCloud(); refreshAccountUI(); openHistorySheet();
      if(action==='signin') showToast('登入成功，已載入你的雲端塔羅紀錄');
      if(action==='signout') showToast('已登出；本機紀錄仍保留在此裝置');
    } catch(e){showToast(e.message||'帳戶操作失敗');}
  }

  function bindEvents() {
    $('accountBtn').addEventListener('click', function(){ refreshAccountUI(); $('accountBackdrop').hidden=false; });
    $('closeAccountBtn').addEventListener('click', function(){ $('accountBackdrop').hidden=true; });
    $('accountBackdrop').addEventListener('click', function(e){ if(e.target===$('accountBackdrop')) $('accountBackdrop').hidden=true; });
    $('emailSignInBtn').addEventListener('click', function(){accountAction('signin');});
    $('emailSignUpBtn').addEventListener('click', function(){accountAction('signup');});
    $('googleSignInBtn').addEventListener('click', function(){accountAction('google');});
    $('signOutBtn').addEventListener('click', function(){accountAction('signout');});
    $('importLocalBtn').addEventListener('click', async function(){ if(!AT.Storage.getUser())return; if(!global.confirm('將本機尚未匯入的塔羅紀錄複製到目前登入帳戶的雲端？原本本機紀錄會保留。'))return; try{const n=await AT.Storage.importLocalToCloud();updateHistoryBadge();openHistorySheet();showToast('已匯入 '+n+' 筆本機紀錄');}catch(e){showToast('匯入失敗：'+(e.message||'請重試'));}});

    // Brand home button
    $('brandHomeBtn').addEventListener('click', function () {
      goToStep(1);
    });

    // Stepper navigation (allow jumping back to visited steps)
    $('stepperNav').addEventListener('click', function (e) {
      const btn = e.target.closest('.step-pill');
      if (!btn) return;
      const target = Number(btn.getAttribute('data-step'));
      if (target === state.step) return;
      if (target === 4 && !state.currentReading) {
        showToast('請先完成抽牌並生成解析');
        return;
      }
      if (target <= state.maxVisitedStep || target === 2) {
        if (target === 3) {
          prepareDrawStage(true);
        }
        goToStep(target);
      }
    });

    // Step 1: Categories
    $('categoryGrid').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-cat-id]');
      if (!btn) return;
      state.categoryId = btn.getAttribute('data-cat-id');
      if (!state.userManuallyPickedSpread) {
        const cat = getSelectedCategory();
        if (cat.recommendedSpreads && cat.recommendedSpreads[0]) {
          state.spreadId = cat.recommendedSpreads[0];
        }
      }
      renderStep1();
    });

    // Step 1: Question input & samples
    $('questionInput').addEventListener('input', updateQuestionMeta);
    $('clearQuestionBtn').addEventListener('click', function () {
      $('questionInput').value = '';
      updateQuestionMeta();
      $('questionInput').focus();
    });
    $('sampleChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-sample-idx]');
      if (!chip) return;
      const idx = Number(chip.getAttribute('data-sample-idx'));
      const cat = getSelectedCategory();
      if (cat.sampleQuestions[idx]) {
        $('questionInput').value = cat.sampleQuestions[idx];
        updateQuestionMeta();
        showToast('已帶入靈感問題，可自由修改');
      }
    });
    $('includeReversedToggle').addEventListener('change', function (e) {
      state.settings = AT.Storage.saveSettings({ includeReversed: e.target.checked });
    });

    // Step 2: Draw Mode & Spread selection
    document.querySelectorAll('[data-draw-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-draw-mode');
        if (nextMode !== state.drawMode) {
          state.drawMode = nextMode;
          state.slots = [];
        }
        renderStep2();
        updateFooter();
      });
    });

    $('spreadList').addEventListener('click', function (e) {
      const card = e.target.closest('[data-spread-id]');
      if (!card) return;
      const newId = card.getAttribute('data-spread-id');
      if (newId !== state.spreadId) {
        state.spreadId = newId;
        state.slots = []; // reset slots when spread changes
      }
      state.userManuallyPickedSpread = true;
      renderStep2();
      updateFooter();
    });

    $('optionAInput').addEventListener('input', function (e) { state.options.optionA = e.target.value; });
    $('optionBInput').addEventListener('input', function (e) { state.options.optionB = e.target.value; });

    // Step 2: Freeform count controls
    $('freeMainDecBtn').addEventListener('click', function () {
      setFreeformMainCount((state.options.freeMainCount || 3) - 1, false);
    });
    $('freeMainIncBtn').addEventListener('click', function () {
      setFreeformMainCount((state.options.freeMainCount || 3) + 1, false);
    });
    $('freePresetRow').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-free-preset]');
      if (!btn) return;
      setFreeformMainCount(Number(btn.getAttribute('data-free-preset')), false);
    });

    // Step 3: Live Freeform add/remove main card
    $('liveAddMainBtn').addEventListener('click', function () {
      if (state.isAutoDrawing) return;
      setFreeformMainCount((state.options.freeMainCount || 3) + 1, true);
    });
    $('liveRemoveMainBtn').addEventListener('click', function () {
      if (state.isAutoDrawing) return;
      setFreeformMainCount((state.options.freeMainCount || 3) - 1, true);
    });

    // Step 3: Mode quick switcher
    $('switchDrawModeBtn').addEventListener('click', function () {
      if (state.isAutoDrawing) return;
      state.drawMode = state.drawMode === 'manual' ? 'auto' : 'manual';
      prepareDrawStage(false);
      showToast(state.drawMode === 'manual' ? '已切換為實體自抽選牌模式' : '已切換為線上互動抽牌模式');
    });

    // Step 3: Auto Draw deck & actions
    $('deckRibbon').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-deck-idx]');
      if (!btn) return;
      pickFromDeck(Number(btn.getAttribute('data-deck-idx')));
    });

    $('shuffleDeckBtn').addEventListener('click', shuffleCurrentDeck);
    $('autoDrawAllBtn').addEventListener('click', autoDrawRemaining);

    $('autoSlotsTray').addEventListener('click', function (e) {
      const flip = e.target.closest('[data-flip-slot]');
      if (!flip) return;
      const idx = Number(flip.getAttribute('data-flip-slot'));
      const slot = state.slots[idx];
      if (!slot) return;
      if (!slot.flipped) {
        slot.flipped = true;
        SoundFX.pick();
        renderAutoStage();
        updateFooter();
      } else {
        const spread = getSelectedSpread();
        const pos = getActivePositions(spread)[idx];
        openCardModal(slot.cardId, slot.reversed, pos ? getPositionDisplayTitle(spread, pos) : '');
      }
    });

    $('autoSlotsTray').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const flip = e.target.closest('[data-flip-slot]');
      if (!flip) return;
      e.preventDefault();
      flip.click();
    });

    $('revealAllBtn').addEventListener('click', function () {
      state.slots.forEach(function (s) { if (s) s.flipped = true; });
      SoundFX.reveal();
      renderAutoStage();
      updateFooter();
    });

    $('redrawAllBtn').addEventListener('click', function () {
      prepareDrawStage(false);
      SoundFX.shuffle();
      showToast('已重置，請重新抽牌');
    });

    // Step 3: Manual slots list
    $('manualSlotsList').addEventListener('click', function (e) {
      const toggleBtn = e.target.closest('[data-toggle-orient]');
      if (toggleBtn) {
        e.stopPropagation();
        const idx = Number(toggleBtn.getAttribute('data-toggle-orient'));
        if (state.slots[idx]) {
          state.slots[idx].reversed = !state.slots[idx].reversed;
          SoundFX.pick();
          renderManualStage();
        }
        return;
      }
      const openTarget = e.target.closest('[data-open-picker]');
      if (openTarget) {
        openCardPicker(Number(openTarget.getAttribute('data-open-picker')));
      }
    });

    $('manualClearAllBtn').addEventListener('click', function () {
      const totalCount = getActiveCardCount();
      state.slots = new Array(totalCount).fill(null);
      renderManualStage();
      updateFooter();
      showToast('已清空所有已選牌位');
    });

    // Manual 78-Card Picker Sheet events
    $('closePickerBtn').addEventListener('click', closeCardPicker);
    $('pickerBackdrop').addEventListener('click', function (e) {
      if (e.target === $('pickerBackdrop')) closeCardPicker();
    });
    $('pickUprightBtn').addEventListener('click', function () {
      state.picker.orient = 'upright';
      syncPickerControls();
    });
    $('pickReversedBtn').addEventListener('click', function () {
      state.picker.orient = 'reversed';
      syncPickerControls();
    });
    $('cardSearchInput').addEventListener('input', function (e) {
      state.picker.query = e.target.value;
      $('cardSearchClear').hidden = e.target.value.length === 0;
      renderPickerGrid();
    });
    $('cardSearchClear').addEventListener('click', function () {
      state.picker.query = '';
      syncPickerControls();
      renderPickerGrid();
      $('cardSearchInput').focus();
    });
    $('suitTabs').addEventListener('click', function (e) {
      const tab = e.target.closest('[data-suit]');
      if (!tab) return;
      state.picker.suit = tab.getAttribute('data-suit');
      syncPickerControls();
      renderPickerGrid();
      $('pickerGridWrap').scrollTop = 0;
    });
    $('pickerGrid').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-pick-card-id]');
      if (!btn) return;
      selectCardInPicker(btn.getAttribute('data-pick-card-id'));
    });

    // Step 4: Inspect cards in report
    $('analysisContent').addEventListener('click', function (e) {
      const inspectEl = e.target.closest('[data-inspect-pos]');
      if (!inspectEl || !state.currentReading) return;
      const idx = Number(inspectEl.getAttribute('data-inspect-pos'));
      const pos = state.currentReading.positions[idx];
      if (pos) {
        openCardModal(pos.cardId, pos.reversed, pos.positionTitle);
      }
    });

    // Card Modal
    $('closeCardModalBtn').addEventListener('click', closeCardModal);
    $('cardModalBackdrop').addEventListener('click', function (e) {
      if (e.target === $('cardModalBackdrop')) closeCardModal();
    });

    // History Drawer
    $('openHistoryBtn').addEventListener('click', openHistorySheet);
    $('closeHistoryBtn').addEventListener('click', closeHistorySheet);
    $('historyBackdrop').addEventListener('click', function (e) {
      if (e.target === $('historyBackdrop')) closeHistorySheet();
    });
    $('clearHistoryBtn').addEventListener('click', function () {
      if (global.confirm('確定要清空全部占卜紀錄嗎？此動作無法復原。')) {
        AT.Storage.clearHistory();
        updateHistoryBadge();
        openHistorySheet();
        showToast('已清空所有占卜紀錄');
      }
    });
    $('historyBody').addEventListener('click', function (e) {
      const delBtn = e.target.closest('[data-delete-history]');
      if (delBtn) {
        AT.Storage.deleteReading(delBtn.getAttribute('data-delete-history'));
        updateHistoryBadge();
        openHistorySheet();
        showToast('已刪除該筆紀錄');
        return;
      }
      const openBtn = e.target.closest('[data-open-history]');
      if (openBtn) {
        const id = openBtn.getAttribute('data-open-history');
        const found = AT.Storage.getHistory().find(function (item) { return item.id === id; });
        if (found) {
          state.currentReading = found;
          state.categoryId = found.categoryId;
          state.spreadId = found.spreadId;
          state.drawMode = found.drawMode;
          state.question = found.question || '';
          $('questionInput').value = state.question;
          updateQuestionMeta();
          state.options = Object.assign(
            { optionA: '', optionB: '', freeMainCount: Math.max(1, (found.drawn ? found.drawn.length : 4) - 1) },
            found.options || {}
          );
          state.slots = (found.drawn || []).map(function (d) {
            return { cardId: d.cardId, reversed: Boolean(d.reversed), flipped: true };
          });
          closeHistorySheet();
          renderAnalysisReport(found);
          goToStep(4);
        }
      }
    });

    // Quick Theme Cycle button in Header
    $('quickThemeBtn').addEventListener('click', function () {
      const curId = (state.settings && state.settings.theme) || 'parchment';
      const idx = THEMES.findIndex(function (t) { return t.id === curId; });
      const next = THEMES[(idx + 1) % THEMES.length];
      applyTheme(next.id, true);
      showToast('已切換為「' + next.name + '」主題 ✦');
    });

    // Settings Drawer Theme Picker
    $('themePickerGrid').addEventListener('click', function (e) {
      const card = e.target.closest('[data-theme-id]');
      if (!card) return;
      const id = card.getAttribute('data-theme-id');
      applyTheme(id, true);
      showToast('已套用「' + getThemeMeta(id).name + '」主題');
    });

    // Settings Drawer
    $('openSettingsBtn').addEventListener('click', openSettingsSheet);
    $('closeSettingsBtn').addEventListener('click', closeSettingsSheet);
    $('settingsBackdrop').addEventListener('click', function (e) {
      if (e.target === $('settingsBackdrop')) closeSettingsSheet();
    });
    $('settingSoundToggle').addEventListener('change', function (e) {
      state.settings = AT.Storage.saveSettings({ soundEnabled: e.target.checked });
      if (e.target.checked) SoundFX.pick();
    });
    $('aiProviderSelect').addEventListener('change', function (e) {
      const provider = e.target.value;
      $('aiEndpointGroup').hidden = provider !== 'openai';
      if (provider === 'openai' && (!$('aiModelInput').value || $('aiModelInput').value.indexOf('gemini') === 0)) {
        $('aiModelInput').value = 'gpt-4o-mini';
      } else if (provider === 'gemini' && (!$('aiModelInput').value || $('aiModelInput').value.indexOf('gpt') === 0)) {
        $('aiModelInput').value = 'gemini-2.5-flash';
      }
      renderModelPresetChips(provider);
    });
    $('aiModelPresets').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-model-preset]');
      if (!btn) return;
      $('aiModelInput').value = btn.getAttribute('data-model-preset');
      document.querySelectorAll('#aiModelPresets .preset-pill').forEach(function (el) {
        el.classList.toggle('is-active', el === btn);
      });
    });
    $('detectModelsBtn').addEventListener('click', async function () {
      const key = $('aiApiKeyInput').value.replace(/\s+/g, '');
      $('aiApiKeyInput').value = key;
      if (!key) {
        showToast('請先在下方填入 Gemini API Key，再點偵測');
        $('aiApiKeyInput').focus();
        return;
      }
      const btn = $('detectModelsBtn');
      btn.disabled = true;
      btn.textContent = '偵測中…';
      try {
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key));
        if (!res.ok) {
          let detail = '';
          try {
            const errJson = await res.json();
            detail = (errJson && errJson.error && errJson.error.message) || '';
          } catch (e) {}
          throw new Error('驗證失敗 (' + res.status + ')' + (detail ? '：' + detail.slice(0, 120) : '，請檢查 API Key 是否有效'));
        }
        const data = await res.json();
        const valid = (data.models || [])
          .filter(function (m) {
            const methods = m.supportedGenerationMethods || [];
            const id = (m.name || '').replace(/^models\//, '');
            return methods.indexOf('generateContent') !== -1 &&
              id.indexOf('gemini') === 0 &&
              id.indexOf('live') === -1 &&
              id.indexOf('tts') === -1 &&
              id.indexOf('image') === -1 &&
              id.indexOf('embedding') === -1;
          })
          .map(function (m) { return m.name.replace(/^models\//, ''); })
          .slice(0, 8);
        if (valid.length === 0) throw new Error('未找到支援文字生成的 Gemini 模型');
        renderModelPresetChips('gemini', valid);
        $('aiModelInput').value = valid[0];
        renderModelPresetChips('gemini', valid);
        showToast('已偵測到 ' + valid.length + ' 個可用模型，已自動帶入 ' + valid[0]);
      } catch (err) {
        showToast(err.message || '偵測模型失敗，請檢查 API Key');
      } finally {
        btn.disabled = false;
        btn.textContent = '偵測可用模型';
      }
    });
    $('saveSettingsBtn').addEventListener('click', function () {
      state.settings = AT.Storage.saveSettings({
        soundEnabled: $('settingSoundToggle').checked,
        aiProvider: $('aiProviderSelect').value,
        aiEndpoint: $('aiEndpointInput').value.trim() || 'https://api.openai.com/v1/chat/completions',
        aiModel: $('aiModelInput').value.trim() || ($('aiProviderSelect').value === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash'),
        aiApiKey: $('aiApiKeyInput').value.replace(/\s+/g, '')
      });
      closeSettingsSheet();
      if (state.step === 4 && state.currentReading) {
        renderAnalysisReport(state.currentReading);
      }
      showToast('設定已儲存');
    });

    // Footer Back / Next CTAs
    $('footerBackBtn').addEventListener('click', function () {
      if (state.step === 2) goToStep(1);
      else if (state.step === 3) goToStep(2);
      else if (state.step === 4) {
        prepareDrawStage(true);
        goToStep(3);
      }
    });

    $('footerNextBtn').addEventListener('click', function () {
      if (state.step === 1) {
        goToStep(2);
      } else if (state.step === 2) {
        prepareDrawStage(true);
        goToStep(3);
      } else if (state.step === 3) {
        generateAndShowAnalysis();
      } else if (state.step === 4) {
        startNewReading();
      }
    });

    // Global Escape key closes modals/sheets
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('pickerBackdrop').hidden) closeCardPicker();
      else if (!$('cardModalBackdrop').hidden) closeCardModal();
      else if (!$('historyBackdrop').hidden) closeHistorySheet();
      else if (!$('settingsBackdrop').hidden) closeSettingsSheet();
    });
  }

  // ==================== Boot ====================
  function init() {
    applyTheme(state.settings.theme || 'parchment', false);
    initStarfield();
    bindEvents();
    updateHistoryBadge();
    renderStep1();
    updateQuestionMeta();
    updateFooter();
    initAccount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
