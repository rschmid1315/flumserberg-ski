/* Flumserberg Ski App — Interaktive Logik (iPhone Safari PWA) */
(function () {
  'use strict';

  const D = window.FLUMSERBERG_DATA || FLUMSERBERG_DATA;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MAP_W = (D.mapConfig && D.mapConfig.width) || 2000;
  const MAP_H = (D.mapConfig && D.mapConfig.height) || 1281;

  const state = {
    tab: 'map',
    layer: 'all',
    mapScale: 1,
    mapTx: 0,
    mapTy: 0,
    mapInitialized: false,
    suppressClick: false,
    focusTimer: null,
    gpsWatchId: null,
    gpsActive: false,
    gpsDemo: false,
    gpsDemoTimer: null,
    gpsDemoStep: 0,
    weatherStation: 'berg',
    weatherData: {},
    priceTab: 'weekday',
    calc: { adult: 1, youth: 0, child: 0 },
    dayType: new Date().getDay() === 0 || new Date().getDay() === 6 ? 'weekend' : 'weekday',
    timeHour: clampHour(new Date().getHours() + (new Date().getMinutes() >= 30 ? 0.5 : 0))
  };

  function clampHour(h) {
    if (h < 8 || h > 16.5) return 10.5;
    return Math.round(h * 2) / 2;
  }

  function svgEl(tag, attrs = {}, parent = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (parent) parent.appendChild(el);
    return el;
  }

  function formatCHF(val) {
    return val.toFixed(2);
  }

  function formatHour(h) {
    const hh = Math.floor(h);
    const mm = h % 1 >= 0.5 ? '30' : '00';
    return `${String(hh).padStart(2, '0')}:${mm}`;
  }

  function getLandmark(id) {
    return D.landmarks.find((lm) => lm.id === id);
  }

  // ---------- TAB NAVIGATION ----------
  function switchTab(target) {
    state.tab = target;
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const active = b.dataset.tab === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${target}`);
    });
    closeSheet();
    if (target === 'map') {
      requestAnimationFrame(() => {
        if (!state.mapInitialized) {
          resetMapToCore(false);
        } else {
          clampPan();
          updateMapTransform(false);
        }
      });
    }
  }

  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
  }

  // ---------- BOTTOM SHEET ----------
  const sheetBackdrop = document.getElementById('sheetBackdrop');
  const detailSheet = document.getElementById('detailSheet');
  const sheetTitle = document.getElementById('sheetTitle');
  const sheetSubtitle = document.getElementById('sheetSubtitle');
  const sheetBody = document.getElementById('sheetBody');

  function openSheet(title, subtitle, bodyHtml) {
    sheetTitle.textContent = title;
    sheetSubtitle.textContent = subtitle;
    sheetBody.innerHTML = bodyHtml;
    sheetBackdrop.classList.add('open');
    detailSheet.classList.add('open');
  }

  function closeSheet() {
    sheetBackdrop.classList.remove('open');
    detailSheet.classList.remove('open');
  }

  sheetBackdrop.addEventListener('click', closeSheet);
  document.getElementById('sheetClose').addEventListener('click', closeSheet);

  function showEmergencySheet() {
    const items = (D.resort.emergency || [
      { label: 'Pistenrettung Flumserberg (SOS)', number: '+41 81 720 15 19', tel: 'tel:+41817201519', note: 'Direktwahl Rettungsdienst der Bergbahnen', primary: true },
      { label: 'Sanitätsnotruf Schweiz', number: '144', tel: 'tel:144', note: 'Medizinische Notfälle (24/7)', primary: true },
      { label: 'Rega Luftrettung', number: '1414', tel: 'tel:1414', note: 'Helikopter-Rettung im Gelände', primary: false },
      { label: 'Europäischer Notruf', number: '112', tel: 'tel:112', note: 'Allgemeiner Notruf', primary: false },
      { label: 'Bergbahnen Auskunft', number: '+41 81 720 15 15', tel: 'tel:+41817201515', note: 'Allgemeine Info (kein Notruf)', primary: false }
    ]).map((e) => `
      <a href="${e.tel}" class="sos-row ${e.primary ? 'sos-primary' : ''}">
        <div style="min-width:0;">
          <div class="sos-label">${e.label}</div>
          <div class="sos-note">${e.note}</div>
        </div>
        <div class="sos-num tabular">${e.number}</div>
      </a>`).join('');

    openSheet(
      'Notfallnummern & Disclaimer',
      'Flumserberg · Wichtige Kontakte & Hinweise',
      `
      <div class="sos-list">${items}</div>
      <div class="sos-checklist">
        <strong>Im Notfall (5 W-Regel):</strong>
        <span>Wo genau? (Pisten-Nr. / Lift) · Was ist passiert? · Wie viele Verletzte? · Wer ruft an? · Rückrufnummer angeben.</span>
      </div>
      <div class="disclaimer-box">
        <strong>Disclaimer / Haftungsausschluss</strong>
        <p>Dies ist eine <strong>inoffizielle, private Web-App</strong> und steht in keiner Verbindung zur Bergbahnen Flumserberg AG.</p>
        <p>Alle Angaben (Tarife, Wetter, geöffnete Anlagen, Pistenplan-Overlays und Auslastung) erfolgen <strong>ohne Gewähr</strong> auf Richtigkeit, Vollständigkeit oder Aktualität. Verbindliche Daten findest du auf <a href="https://www.flumserberg.ch/de" target="_blank" rel="noopener noreferrer">flumserberg.ch</a>.</p>
        <p>Die interaktiven Overlays und die GPS-Position auf dem Flumserberg-Pistenplan dienen der Orientierung. Bitte beachte vor Ort immer die offizielle Signalisation, Absperrungen und Weisungen des Pistendienstes. Die Auslastung / Wartezeiten sind Schätzwerte (keine offiziellen Live-Daten).</p>
      </div>
      `
    );
  }

  // ---------- CROWD / WAIT-TIME MODEL ----------
  function timeCurve(hour, hub) {
    if (hub === 'Talzubringer') {
      if (hour <= 9.5) return 0.95;
      if (hour <= 11.0) return 0.72;
      if (hour <= 13.5) return 0.38;
      if (hour <= 15.0) return 0.45;
      return 0.85;
    }
    if (hub === 'Hauptachse') {
      if (hour <= 9.0) return 0.78;
      if (hour <= 11.5) return 1.0;
      if (hour <= 13.0) return 0.56;
      if (hour <= 15.0) return 0.82;
      return 0.48;
    }
    if (hub === 'Gipfel') {
      if (hour <= 9.5) return 0.45;
      if (hour <= 11.5) return 0.92;
      if (hour <= 13.0) return 0.62;
      if (hour <= 15.0) return 0.85;
      return 0.35;
    }
    if (hub === 'Beginner') {
      if (hour <= 10.0) return 0.55;
      if (hour <= 12.0) return 0.90;
      if (hour <= 13.5) return 0.42;
      if (hour <= 15.0) return 0.75;
      return 0.25;
    }
    if (hour <= 9.5) return 0.38;
    if (hour <= 11.5) return 0.78;
    if (hour <= 13.0) return 0.46;
    if (hour <= 15.0) return 0.68;
    return 0.30;
  }

  function getDayFactor() {
    if (state.dayType === 'weekday') return 0.56;
    if (state.dayType === 'holiday') return 1.18;
    return 0.95;
  }

  function computeLiftCrowd(lift) {
    if (lift.status !== 'open') {
      return { score: 0, waitMin: 0, waitText: 'Geschlossen', cls: 'wait-closed', level: 'closed' };
    }
    const factor = getDayFactor() * timeCurve(state.timeHour, lift.hub);
    const raw = Math.min(1, Math.max(0.08, lift.baseLoad * factor));
    const waitMin = Math.max(1, Math.round(raw * 18));
    if (raw >= 0.68) {
      return { score: Math.round(raw * 100), waitMin, waitText: `${waitMin - 2}–${waitMin + 2} Min`, cls: 'wait-high', level: 'high' };
    }
    if (raw >= 0.38) {
      return { score: Math.round(raw * 100), waitMin, waitText: `${Math.max(2, waitMin - 1)}–${waitMin + 1} Min`, cls: 'wait-mid', level: 'mid' };
    }
    return { score: Math.round(raw * 100), waitMin, waitText: `< ${Math.max(3, waitMin + 1)} Min`, cls: 'wait-low', level: 'low' };
  }

  function renderCrowdTab() {
    const openLifts = D.lifts.filter((l) => l.status === 'open');
    const metrics = D.lifts.map((l) => ({ lift: l, crowd: computeLiftCrowd(l) }));
    const avgScore = Math.round(
      metrics.filter((m) => m.lift.status === 'open').reduce((s, m) => s + m.crowd.score, 0) / openLifts.length
    );

    const scoreEl = document.getElementById('crowdScoreLabel');
    const badgeEl = document.getElementById('crowdTimeBadge');
    const barEl = document.getElementById('crowdBarFill');
    const tLabel = `${formatHour(state.timeHour)} Uhr`;

    document.getElementById('timeSliderReadout').textContent = tLabel;
    badgeEl.textContent = tLabel;

    let label = 'Ruhig';
    let color = 'var(--open)';
    badgeEl.className = 'wait-badge wait-low';
    if (avgScore >= 62) {
      label = 'Hoch';
      color = 'var(--busy)';
      badgeEl.className = 'wait-badge wait-high';
    } else if (avgScore >= 38) {
      label = 'Mittel';
      color = 'var(--warn)';
      badgeEl.className = 'wait-badge wait-mid';
    }
    scoreEl.textContent = `${label} · ${avgScore} %`;
    barEl.style.width = `${avgScore}%`;
    barEl.style.background = color;

    metrics.sort((a, b) => b.crowd.waitMin - a.crowd.waitMin);

    const listEl = document.getElementById('crowdLiftList');
    listEl.innerHTML = '';
    metrics.forEach(({ lift, crowd }) => {
      const row = document.createElement('div');
      row.className = 'lift-row';
      row.innerHTML = `
        <div class="lift-left">
          <div class="lift-code ${lift.status !== 'open' ? 'closed' : ''}">${lift.code}</div>
          <div style="min-width:0;">
            <div class="lift-name">${lift.name}</div>
            <div class="lift-meta">${lift.sub} · ${lift.type}</div>
          </div>
        </div>
        <div class="wait-badge ${crowd.cls} tabular">${crowd.waitText}</div>
      `;
      row.addEventListener('click', () => showLiftSheet(lift, { fromCrowd: true }));
      listEl.appendChild(row);
    });

    renderMapCrowdBubbles();
  }

  function initCrowdControls() {
    const slider = document.getElementById('timeSlider');
    slider.value = state.timeHour;
    slider.addEventListener('input', () => {
      state.timeHour = parseFloat(slider.value);
      renderCrowdTab();
    });

    document.querySelectorAll('#dayTypeControl button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.daytype === state.dayType);
      btn.addEventListener('click', () => {
        state.dayType = btn.dataset.daytype;
        document.querySelectorAll('#dayTypeControl button').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderCrowdTab();
      });
    });

    const camGrid = document.getElementById('webcamGrid');
    camGrid.innerHTML = D.webcams
      .map(
        (c) => `
      <a class="webcam-card" href="${c.url}" target="_blank" rel="noopener noreferrer">
        <div class="webcam-top"><span>● LIVE</span><span>${c.ele}</span></div>
        <div class="webcam-name">${c.name}</div>
        <div class="webcam-note">${c.note}</div>
      </a>`
      )
      .join('');
  }

  // ---------- INTERACTIVE PISTENPLAN (1:1 OFFICIAL MAP + SVG OVERLAYS + GPS) ----------
  function pointsToPath(pts) {
    return pts.map((pt, idx) => (idx === 0 ? `M${pt[0]},${pt[1]}` : `L${pt[0]},${pt[1]}`)).join(' ');
  }

  function pisteColor(level) {
    if (level === 'blue') return '#1b6fe0';
    if (level === 'red') return '#d92d3a';
    if (level === 'yellow') return '#eab308';
    return '#18222e';
  }

  function renderPistes() {
    const g = document.getElementById('layerPistes');
    g.innerHTML = '';

    D.pistes.forEach((p) => {
      const pathStr = pointsToPath(p.points);
      const color = pisteColor(p.level);
      const textFill = p.level === 'yellow' ? '#18222e' : '#ffffff';
      const [bx, by] = p.badge;

      const grp = svgEl('g', { class: 'piste-item', style: 'cursor:pointer' }, g);

      // Visual route highlight (shown in "Pisten" filter mode, hidden in "Alle" so official map stays crisp)
      const visGroup = svgEl('g', { class: 'piste-visual' }, grp);
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'rgba(255,255,255,0.88)', 'stroke-width': 11,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }, visGroup);
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: color, 'stroke-width': 6.5,
        'stroke-dasharray': p.level === 'yellow' ? '14 9' : 'none',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }, visGroup);

      // Badge right over the official piste number circle
      svgEl('circle', {
        cx: bx, cy: by, r: 17, fill: color, stroke: '#ffffff', 'stroke-width': 3
      }, visGroup);
      const num = svgEl('text', {
        x: bx, y: by + 5.5, 'text-anchor': 'middle',
        fill: textFill, 'font-size': 15, 'font-weight': 800, 'pointer-events': 'none'
      }, visGroup);
      num.textContent = p.label || p.id;

      // Invisible generous tap targets (active in "Alle" and "Pisten")
      svgEl('circle', {
        cx: bx, cy: by, r: 26, fill: 'transparent', class: 'piste-hit'
      }, grp);
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'transparent', 'stroke-width': 26,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'piste-hit-path'
      }, grp);

      grp.addEventListener('click', (e) => {
        if (state.suppressClick) return;
        e.stopPropagation();
        showPisteSheet(p);
      });
    });
  }

  function renderLifts() {
    const g = document.getElementById('layerLifts');
    g.innerHTML = '';

    D.lifts.forEach((l) => {
      const open = l.status === 'open';
      const pathStr = pointsToPath(l.path);
      const startPt = l.path[0];
      const endPt = l.path[l.path.length - 1];
      const [lx, ly] = l.labelPos;

      const grp = svgEl('g', { class: 'lift-item', style: 'cursor:pointer' }, g);

      // Generous transparent tap target along the entire cable
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'transparent', 'stroke-width': 38,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }, grp);

      // Cable & station highlight (prominent in "Lifte" mode)
      const lineVis = svgEl('g', { class: 'lift-line-vis', 'pointer-events': 'none' }, grp);
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'rgba(255,255,255,0.9)', 'stroke-width': 10,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }, lineVis);
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: open ? '#0e243d' : '#64748b',
        'stroke-width': l.type.includes('Gondel') ? 6 : 4.5,
        'stroke-dasharray': l.type === 'Skilift' ? '10 7' : open ? 'none' : '8 7',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      }, lineVis);
      svgEl('circle', { cx: startPt[0], cy: startPt[1], r: 8, fill: open ? '#169a55' : '#64748b', stroke: '#ffffff', 'stroke-width': 2.5 }, lineVis);
      svgEl('circle', { cx: endPt[0], cy: endPt[1], r: 8.5, fill: open ? '#c81e2b' : '#64748b', stroke: '#ffffff', 'stroke-width': 2.5 }, lineVis);

      // Compact interactive status pill sitting directly over the printed code badge (A1..D4)
      const badgeG = svgEl('g', { class: 'lift-badge-vis' }, grp);
      svgEl('rect', {
        x: lx - 24, y: ly - 14, width: 48, height: 28, rx: 7,
        fill: open ? '#0e243d' : '#64748b',
        stroke: '#ffffff', 'stroke-width': 2.4
      }, badgeG);
      // Tiny status indicator dot on left inside badge
      svgEl('circle', {
        cx: lx - 14, cy: ly, r: 4,
        fill: open ? '#34d399' : '#cbd5e1'
      }, badgeG);
      const t = svgEl('text', {
        x: lx + 4, y: ly + 5, 'text-anchor': 'middle',
        fill: '#ffffff', 'font-size': 14.5, 'font-weight': 800, 'pointer-events': 'none'
      }, badgeG);
      t.textContent = l.code;

      grp.addEventListener('click', (e) => {
        if (state.suppressClick) return;
        e.stopPropagation();
        showLiftSheet(l);
      });
    });
  }

  function renderMapCrowdBubbles() {
    const g = document.getElementById('layerCrowd');
    if (!g) return;
    g.innerHTML = '';

    D.lifts.forEach((l) => {
      if (l.status !== 'open') return;
      const crowd = computeLiftCrowd(l);
      const color = crowd.level === 'high' ? '#c81e2b' : crowd.level === 'mid' ? '#d98218' : '#169a55';
      const startPt = l.path[0];
      const [bx, by] = l.crowdPos || [startPt[0], startPt[1] - 28];

      const grp = svgEl('g', { style: 'cursor:pointer' }, g);
      svgEl('circle', { cx: startPt[0], cy: startPt[1], r: crowd.level === 'high' ? 30 : 22, fill: color, opacity: 0.28 }, grp);
      svgEl('circle', { cx: startPt[0], cy: startPt[1], r: 7, fill: color, stroke: '#ffffff', 'stroke-width': 2 }, grp);
      svgEl('rect', {
        x: bx - 40, y: by - 16, width: 80, height: 32, rx: 16,
        fill: color, stroke: '#ffffff', 'stroke-width': 2.5
      }, grp);
      const t = svgEl('text', {
        x: bx, y: by + 5.5, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 14.5, 'font-weight': 800
      }, grp);
      t.textContent = `${l.code} · ${crowd.waitMin}m`;
      grp.addEventListener('click', (e) => {
        if (state.suppressClick) return;
        e.stopPropagation();
        showLiftSheet(l, { fromCrowd: true });
      });
    });
  }

  function renderRestaurants() {
    const g = document.getElementById('layerRestaurants');
    g.innerHTML = '';

    D.restaurants.forEach((r) => {
      const grp = svgEl('g', { class: 'rest-item', style: 'cursor:pointer' }, g);
      // Generous invisible tap hit circle
      svgEl('circle', { cx: r.x, cy: r.y, r: 26, fill: 'transparent' }, grp);

      // Visible orange pin right over official restaurant square/icon
      svgEl('circle', {
        cx: r.x, cy: r.y, r: 15, fill: '#d98218', stroke: '#ffffff', 'stroke-width': 3
      }, grp);
      const ico = svgEl('text', {
        x: r.x, y: r.y + 5.5, 'text-anchor': 'middle', 'font-size': 15, fill: '#ffffff', 'pointer-events': 'none'
      }, grp);
      ico.textContent = '🍴';

      // Crisp name label (shown in "Restaurants" filter mode)
      const shortName = r.name
        .replace(/^Panoramarestaurant /, '')
        .replace(/^Bergrestaurant /, '')
        .replace(/^Berggasthaus /, '')
        .replace(/^Alprestaurant /, '')
        .replace(/^Restaurant /, '');
      const lbl = svgEl('text', {
        x: r.x, y: r.y + 32, 'text-anchor': 'middle',
        fill: '#0e1f33', stroke: '#ffffff', 'stroke-width': 5, 'paint-order': 'stroke',
        'font-size': 14, 'font-weight': 800, class: 'rest-label', 'pointer-events': 'none'
      }, grp);
      lbl.textContent = shortName;

      grp.addEventListener('click', (e) => {
        if (state.suppressClick) return;
        e.stopPropagation();
        showRestaurantSheet(r);
      });
    });
  }

  function applyLayerFilter(layer) {
    state.layer = layer;
    let activeChip = null;
    document.querySelectorAll('#mapFilters .chip').forEach((c) => {
      const isMatch = c.dataset.layer === layer;
      c.classList.toggle('active', isMatch);
      if (isMatch) activeChip = c;
    });
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      activeChip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    const lLifts = document.getElementById('layerLifts');
    const lPistes = document.getElementById('layerPistes');
    const lRest = document.getElementById('layerRestaurants');
    const lCrowd = document.getElementById('layerCrowd');

    const isOriginal = layer === 'original';
    const isAll = layer === 'all';
    const isLifts = layer === 'lifts';
    const isPistes = layer === 'pistes';
    const isRest = layer === 'restaurants';
    const isCrowd = layer === 'crowd';

    // Lifts layer: show badges in All & Lifts; show highlighted cables only in Lifts
    lLifts.style.display = (isAll || isLifts) ? 'inline' : 'none';
    lLifts.querySelectorAll('.lift-line-vis').forEach((el) => {
      el.style.display = isLifts ? 'inline' : 'none';
    });

    // Pistes layer: invisible tap targets in All; full colorful routes + badges in Pisten
    lPistes.style.display = (isAll || isPistes) ? 'inline' : 'none';
    lPistes.querySelectorAll('.piste-visual').forEach((el) => {
      el.style.display = isPistes ? 'inline' : 'none';
    });
    lPistes.querySelectorAll('.piste-hit-path').forEach((el) => {
      el.style.pointerEvents = isPistes ? 'stroke' : 'none';
    });

    // Restaurants layer: compact pins in All; pins + labels in Restaurants
    lRest.style.display = (isAll || isRest) ? 'inline' : 'none';
    lRest.querySelectorAll('.rest-label').forEach((el) => {
      el.style.display = isRest ? 'inline' : 'none';
    });

    // Crowd bubbles: exclusively in Wartezeit mode
    lCrowd.style.display = isCrowd ? 'inline' : 'none';

    if (isOriginal) {
      clearFocusRing();
    }
  }

  // ---------- FOCUS / CROSS-TAB JUMP TO MAP ----------
  function clearFocusRing() {
    clearTimeout(state.focusTimer);
    const fg = document.getElementById('layerFocus');
    if (fg) fg.innerHTML = '';
  }

  function showFocusRing(x, y, label) {
    clearFocusRing();
    const fg = document.getElementById('layerFocus');
    if (!fg) return;
    svgEl('circle', {
      cx: x, cy: y, r: 22, fill: 'none', stroke: '#c81e2b', 'stroke-width': 6, class: 'focus-pulse'
    }, fg);
    svgEl('circle', {
      cx: x, cy: y, r: 12, fill: 'rgba(200,30,43,0.22)', stroke: '#ffffff', 'stroke-width': 3
    }, fg);
    if (label) {
      const txt = svgEl('text', {
        x, y: y - 26, 'text-anchor': 'middle',
        fill: '#0e1f33', stroke: '#ffffff', 'stroke-width': 5.5, 'paint-order': 'stroke',
        'font-size': 18, 'font-weight': 800
      }, fg);
      txt.textContent = label;
    }
    state.focusTimer = setTimeout(clearFocusRing, 4200);
  }

  function focusOnMap(x, y, opts = {}) {
    const targetLayer = opts.layer || (state.layer === 'original' ? 'all' : state.layer);
    switchTab('map');
    applyLayerFilter(targetLayer);
    requestAnimationFrame(() => {
      const { coverScale, maxScale } = getMapMetrics();
      const targetScale = Math.min(maxScale, Math.max(coverScale * 1.25, opts.scale || 0.72));
      centerOnPoint(x, y, targetScale, true);
      showFocusRing(x, y, opts.label || '');
    });
  }

  // ---------- DETAIL SHEETS ----------
  function showLegendSheet() {
    const routes = [
      { label: 'Leichte Piste', style: 'background:#1b6fe0;' },
      { label: 'Mittelschwere Piste', style: 'background:#d92d3a;' },
      { label: 'Schwere Piste', style: 'background:#18222e;' },
      { label: 'Abfahrtsroute', style: 'background:#eab308;' },
      { label: 'Schlittelpiste', style: 'background:#8b2671;' },
      { label: 'Winterwanderweg', style: 'background:repeating-linear-gradient(90deg,#c8507a 0 6px,transparent 6px 10px);' },
      { label: 'Schneeschuhroute', style: 'background:repeating-linear-gradient(90deg,#d84b76 0 3px,transparent 3px 6px);' },
      { label: 'Langlauf (Skat./Kl.)', style: 'background:#1c7c8c;' },
      { label: 'Skitourenroute', style: 'background:repeating-linear-gradient(90deg,#c9643b 0 4px,transparent 4px 7px);' },
      { label: 'Beleuchtete Piste', style: 'background:#eab308;box-shadow:0 0 0 1px #18222e;' }
    ];
    const routeHtml = routes
      .map(
        (r) => `
      <div class="legend-route-item">
        <span class="legend-swatch-line" style="${r.style}"></span>
        <span>${r.label}</span>
      </div>`
      )
      .join('');

    openSheet(
      'Legende · Was befindet sich wo?',
      'Offizielle Pistenplan-Legende Flumserberg',
      `
      <div class="legend-sheet-scroll">
        <img src="./assets/pistenplan-legende.jpg" alt="Offizielle Legende Flumserberg Pistenplan" class="legend-sheet-img" />
      </div>
      <div class="legend-scroll-hint">← Nach links/rechts wischen für alle Symbole &amp; Anlagen →</div>
      <div class="legend-route-grid">${routeHtml}</div>
      <div class="legend-footnotes">
        <div><strong>¹ Fussgängertransport:</strong> A1, A2, B1, B2, B8, C1, C2</div>
        <div><strong>² Schlittentransport:</strong> A1, A2, C1 sowie B1 &amp; B8 (nur Kleinkinder)</div>
        <div style="margin-top:4px;"><strong>⚠ Gelb/Schwarz gestrichelt:</strong> Achtung – keine Abfahrtspiste, Absturzgefahr!</div>
      </div>
      `
    );
  }

  function showLiftSheet(lift, opts = {}) {
    const c = computeLiftCrowd(lift);
    const statusLabel = lift.status === 'open' ? 'Geöffnet' : 'Geschlossen';
    const statusCls = lift.status === 'open' ? 'wait-low' : 'wait-closed';
    const showMapBtn = opts.fromCrowd || state.tab !== 'map';
    const transportBadges = [
      lift.pedestrian ? `<span class="wait-badge" style="background:var(--surface-subtle);color:var(--text);">🚶 Fussgänger</span>` : '',
      lift.sled ? `<span class="wait-badge" style="background:var(--surface-subtle);color:var(--text);">🛷 Schlitten${lift.sled !== 'Ja' ? ` (${lift.sled})` : ''}</span>` : ''
    ].filter(Boolean).join('');

    openSheet(
      `${lift.code} · ${lift.name}`,
      `${lift.sub} · ${lift.type}`,
      `
      <div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
        <span class="wait-badge ${statusCls}">${statusLabel}</span>
        <span class="wait-badge ${c.cls} tabular">Wartezeit ca. ${c.waitText}</span>
        ${transportBadges}
      </div>
      <div class="sheet-facts">
        <div class="sheet-fact"><div class="sheet-fact-lbl">Höhe</div><div class="sheet-fact-val tabular">${lift.eleFrom} → ${lift.eleTo} m</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Länge</div><div class="sheet-fact-val tabular">${lift.lengthM} m</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Kapazität</div><div class="sheet-fact-val tabular">${lift.capacity} P/Std.</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Bereich</div><div class="sheet-fact-val">${lift.hub}</div></div>
      </div>
      <p style="font-size:13px;line-height:1.45;color:var(--text-muted);margin:10px 0 14px;"><strong>Tipp:</strong> ${lift.tip}</p>
      <div class="sheet-actions">
        ${showMapBtn ? `<button class="btn-primary" id="btnSheetJumpMap" type="button">Auf Pistenplan zeigen →</button>` : ''}
        <a href="${D.resort.links.webcams}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Live-Webcams öffnen ↗</a>
      </div>
      `
    );
    const jumpBtn = document.getElementById('btnSheetJumpMap');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        const [lx, ly] = lift.labelPos;
        focusOnMap(lx, ly, {
          layer: opts.fromCrowd ? 'crowd' : 'lifts',
          label: `${lift.code} ${lift.name}`
        });
      });
    }
  }

  function showPisteSheet(p) {
    const levelLabel =
      p.level === 'blue' ? 'Leicht (Blau)'
        : p.level === 'red' ? 'Mittel (Rot)'
          : p.level === 'yellow' ? 'Abfahrtsroute (Gelb)'
            : 'Schwierig (Schwarz)';
    const badgeStyle =
      p.level === 'blue' ? 'background:rgba(27,111,224,.14);color:#1b6fe0;'
        : p.level === 'red' ? 'background:rgba(217,45,58,.14);color:#d92d3a;'
          : p.level === 'yellow' ? 'background:rgba(234,179,8,.22);color:#92400e;'
            : 'background:rgba(24,34,46,.14);color:var(--text);';
    const prepLabel = p.level === 'yellow' ? 'Unpräpariert (Route)' : 'Präpariert & offen';
    const noteHtml = p.note
      ? `<p style="font-size:13px;line-height:1.45;color:var(--text-muted);margin:8px 0 14px;"><strong>Hinweis:</strong> ${p.note}</p>`
      : '';
    openSheet(
      `Piste ${p.label || p.id} · ${p.name}`,
      'Offizieller Pistenplan Flumserberg',
      `
      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <span class="wait-badge" style="${badgeStyle}">${levelLabel}</span>
        <span class="wait-badge wait-low">Geöffnet</span>
      </div>
      <div class="sheet-facts">
        <div class="sheet-fact"><div class="sheet-fact-lbl">Länge</div><div class="sheet-fact-val tabular">${p.lengthKm.toFixed(1)} km</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Zustand</div><div class="sheet-fact-val">${prepLabel}</div></div>
      </div>
      ${noteHtml}
      <a href="${D.resort.links.status}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Offizieller Wintersportbericht ↗</a>
      `
    );
  }

  function showRestaurantSheet(r) {
    const mapBadge = r.mapNo ? `<span class="wait-badge" style="background:var(--surface-subtle);color:var(--text);">Plan-Nr. ${r.mapNo}</span>` : '';
    openSheet(
      r.name,
      `${r.ele} m ü. M. · ${r.tag}`,
      `
      <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
        <span class="wait-badge wait-low">Geöffnet</span>
        <span class="wait-badge wait-mid">${r.tag}</span>
        ${mapBadge}
      </div>
      <p style="font-size:13.5px;line-height:1.5;color:var(--text-muted);margin:8px 0 14px;">${r.note}</p>
      <a href="${D.resort.links.restaurants}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Mehr Infos auf flumserberg.ch ↗</a>
      `
    );
  }

  // ---------- MAP PAN & ZOOM ENGINE (2000 x 1281) ----------
  function getMapMetrics() {
    const stage = document.getElementById('mapStage');
    const stageW = stage.clientWidth || 390;
    const stageH = stage.clientHeight || 560;
    const fitScale = Math.min(stageW / MAP_W, stageH / MAP_H);
    const coverScale = Math.max(stageW / MAP_W, stageH / MAP_H);
    const minScale = fitScale;
    const maxScale = Math.max(2.6, fitScale * 6.5);
    return { stage, stageW, stageH, fitScale, coverScale, minScale, maxScale };
  }

  function clampPan() {
    const { stageW, stageH } = getMapMetrics();
    const scaledW = MAP_W * state.mapScale;
    const scaledH = MAP_H * state.mapScale;

    if (scaledW <= stageW) {
      state.mapTx = (stageW - scaledW) / 2;
    } else {
      state.mapTx = Math.min(0, Math.max(stageW - scaledW, state.mapTx));
    }

    if (scaledH <= stageH) {
      state.mapTy = (stageH - scaledH) / 2;
    } else {
      state.mapTy = Math.min(0, Math.max(stageH - scaledH, state.mapTy));
    }
  }

  function updateMapTransform(animate = false) {
    const svg = document.getElementById('pisteSvg');
    if (!svg) return;
    svg.classList.toggle('animating', animate);
    svg.style.transform = `translate3d(${state.mapTx}px, ${state.mapTy}px, 0) scale(${state.mapScale})`;
  }

  function centerOnPoint(x, y, scale, animate = false) {
    const { stageW, stageH, minScale, maxScale } = getMapMetrics();
    state.mapScale = Math.min(maxScale, Math.max(minScale, scale));
    state.mapTx = stageW / 2 - x * state.mapScale;
    state.mapTy = stageH / 2 - y * state.mapScale;
    clampPan();
    updateMapTransform(animate);
    state.mapInitialized = true;
  }

  function resetMapToCore(animate = false) {
    const { coverScale } = getMapMetrics();
    const focus = (D.mapConfig && D.mapConfig.initialFocus) || { x: 1050, y: 560 };
    centerOnPoint(focus.x, focus.y, coverScale, animate);
  }

  function resetMapToggle() {
    const { fitScale, coverScale } = getMapMetrics();
    // Toggle cleanly between full panoramic overview (fitScale) and full-bleed core ski area (coverScale)
    if (Math.abs(state.mapScale - fitScale) < 0.025 && coverScale > fitScale * 1.05) {
      resetMapToCore(true);
    } else {
      centerOnPoint(MAP_W / 2, MAP_H / 2, fitScale, true);
    }
  }

  function initMapInteractions() {
    const stage = document.getElementById('mapStage');

    function zoomBy(factor, cx, cy, animate = false) {
      const { stageW, stageH, minScale, maxScale } = getMapMetrics();
      const px = cx ?? stageW / 2;
      const py = cy ?? stageH / 2;
      const next = Math.min(maxScale, Math.max(minScale, state.mapScale * factor));
      const ratio = next / state.mapScale;
      state.mapTx = px - (px - state.mapTx) * ratio;
      state.mapTy = py - (py - state.mapTy) * ratio;
      state.mapScale = next;
      clampPan();
      updateMapTransform(animate);
    }

    let dragging = false;
    let startX = 0, startY = 0, origTx = 0, origTy = 0;
    let movedPx = 0;
    let pinchDist = null;
    let lastTapTime = 0;

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.map-fab-stack') || e.target.closest('.gps-banner') || e.target.closest('.map-legend')) return;
      dragging = true;
      movedPx = 0;
      startX = e.clientX;
      startY = e.clientY;
      origTx = state.mapTx;
      origTy = state.mapTy;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedPx = Math.max(movedPx, Math.hypot(dx, dy));
      state.mapTx = origTx + dx;
      state.mapTy = origTy + dy;
      clampPan();
      updateMapTransform(false);
    });

    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (movedPx > 8) {
        state.suppressClick = true;
        setTimeout(() => { state.suppressClick = false; }, 120);
      }
    });

    // Double-tap / double-click zoom
    stage.addEventListener('click', (e) => {
      if (state.suppressClick) return;
      if (e.target.closest('.map-fab-stack') || e.target.closest('.gps-banner') || e.target.closest('.map-legend')) return;
      if (e.target.closest('.lift-item') || e.target.closest('.rest-item') || e.target.closest('.piste-item')) return;
      const now = Date.now();
      if (now - lastTapTime < 300) {
        const rect = stage.getBoundingClientRect();
        const { coverScale } = getMapMetrics();
        if (state.mapScale > coverScale * 2.1) {
          resetMapToCore(true);
        } else {
          zoomBy(1.75, e.clientX - rect.left, e.clientY - rect.top, true);
        }
        lastTapTime = 0;
      } else {
        lastTapTime = now;
      }
    });

    // Touch pinch zoom for iPhone
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        dragging = false;
        pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    stage.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchDist) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const rect = stage.getBoundingClientRect();
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
        zoomBy(d / pinchDist, cx, cy, false);
        pinchDist = d;
      }
    }, { passive: true });

    stage.addEventListener('touchend', () => { pinchDist = null; });

    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      zoomBy(e.deltaY < 0 ? 1.15 : 0.87, e.clientX - rect.left, e.clientY - rect.top, false);
    }, { passive: false });

    document.getElementById('btnZoomIn').addEventListener('click', () => zoomBy(1.38, null, null, true));
    document.getElementById('btnZoomOut').addEventListener('click', () => zoomBy(0.72, null, null, true));
    document.getElementById('btnResetMap').addEventListener('click', resetMapToggle);

    document.querySelectorAll('#mapFilters .chip').forEach((chip) => {
      chip.addEventListener('click', () => applyLayerFilter(chip.dataset.layer));
    });

    window.addEventListener('resize', () => {
      if (state.tab === 'map') {
        clampPan();
        updateMapTransform(false);
      }
    });

    requestAnimationFrame(() => resetMapToCore(false));
  }

  // ---------- CALIBRATED GPS TRACKING (THIN-PLATE SPLINE OVER LANDMARKS + ANCHORS) ----------
  function solveLinearSystem(A, b) {
    const n = b.length;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let i = 0; i < n; i++) {
      let maxRow = i;
      for (let r = i + 1; r < n; r++) {
        if (Math.abs(M[r][i]) > Math.abs(M[maxRow][i])) maxRow = r;
      }
      [M[i], M[maxRow]] = [M[maxRow], M[i]];
      const piv = Math.abs(M[i][i]) > 1e-18 ? M[i][i] : 1e-18;
      for (let c = i; c <= n; c++) M[i][c] /= piv;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = M[r][i];
        if (f === 0) continue;
        for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
      }
    }
    return M.map((row) => row[n]);
  }

  function tpsKernel(r2) {
    return r2 < 1e-18 ? 0 : r2 * Math.log(r2);
  }

  const gpsCalibration = (function buildGpsCalibration() {
    const pts = [...D.landmarks, ...(D.gpsAnchors || [])];
    const n = pts.length;
    const cosLat = Math.cos((47.08 * Math.PI) / 180);
    const lat0 = pts.reduce((s, p) => s + p.lat, 0) / n;
    const lon0 = pts.reduce((s, p) => s + p.lon, 0) / n;
    const reg = 1e-5; // leichte Glättung gegen lokale Knicke der handgezeichneten Panoramakarte

    const uPts = pts.map((p) => [p.lat - lat0, (p.lon - lon0) * cosLat]);
    const dim = n + 3;
    const M = Array.from({ length: dim }, () => new Array(dim).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) {
          M[i][j] = reg;
        } else {
          const du = uPts[i][0] - uPts[j][0];
          const dv = uPts[i][1] - uPts[j][1];
          M[i][j] = tpsKernel(du * du + dv * dv);
        }
      }
      M[i][n] = 1;
      M[n][i] = 1;
      M[i][n + 1] = uPts[i][0];
      M[n + 1][i] = uPts[i][0];
      M[i][n + 2] = uPts[i][1];
      M[n + 2][i] = uPts[i][1];
    }

    const vx = [...pts.map((p) => p.x), 0, 0, 0];
    const vy = [...pts.map((p) => p.y), 0, 0, 0];
    const wx = solveLinearSystem(M, vx);
    const wy = solveLinearSystem(M, vy);

    return { n, lat0, lon0, cosLat, uPts, wx, wy };
  })();

  function latLonToSvg(lat, lon) {
    const { n, lat0, lon0, cosLat, uPts, wx, wy } = gpsCalibration;
    const u0 = lat - lat0;
    const u1 = (lon - lon0) * cosLat;
    let sx = wx[n] + wx[n + 1] * u0 + wx[n + 2] * u1;
    let sy = wy[n] + wy[n + 1] * u0 + wy[n + 2] * u1;

    for (let i = 0; i < n; i++) {
      const du = u0 - uPts[i][0];
      const dv = u1 - uPts[i][1];
      const k = tpsKernel(du * du + dv * dv);
      sx += wx[i] * k;
      sy += wy[i] * k;
    }

    const x = Math.max(0, Math.min(MAP_W, sx));
    const y = Math.max(0, Math.min(MAP_H, sy));
    return { x, y };
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function drawGpsDot(x, y, accLabel) {
    const g = document.getElementById('layerGps');
    g.style.display = 'inline';
    g.innerHTML = '';
    svgEl('circle', { cx: x, cy: y, r: 16, fill: '#2d7ff9', class: 'gps-pulse' }, g);
    svgEl('circle', { cx: x, cy: y, r: 24, fill: 'rgba(45,127,249,0.24)' }, g);
    svgEl('circle', { cx: x, cy: y, r: 13, fill: '#2d7ff9', stroke: '#ffffff', 'stroke-width': 4.2 }, g);

    let nearest = D.landmarks[0];
    let bestD = Infinity;
    D.landmarks.forEach((lm) => {
      const d = Math.hypot(lm.x - x, lm.y - y);
      if (d < bestD) { bestD = d; nearest = lm; }
    });
    document.getElementById('gpsBannerSub').textContent = `Nähe ${nearest.name} (${nearest.ele} m) · ${accLabel}`;
  }

  function toggleGps() {
    const btn = document.getElementById('btnGps');
    const banner = document.getElementById('gpsBanner');
    const title = document.getElementById('gpsBannerTitle');
    const sub = document.getElementById('gpsBannerSub');

    if (state.gpsActive || state.gpsDemo) {
      if (state.gpsWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(state.gpsWatchId);
      }
      clearInterval(state.gpsDemoTimer);
      state.gpsActive = false;
      state.gpsDemo = false;
      state.gpsWatchId = null;
      btn.classList.remove('gps-active');
      banner.classList.remove('visible');
      document.getElementById('layerGps').style.display = 'none';
      return;
    }

    state.gpsActive = true;
    btn.classList.add('gps-active');
    banner.classList.add('visible');
    title.textContent = 'GPS wird gesucht …';
    sub.textContent = 'Standortfreigabe im iPhone-Browser bestätigen';

    if (!navigator.geolocation) {
      title.textContent = 'GPS nicht verfügbar';
      sub.textContent = 'Nutze „Demo-GPS“ zum Testen im Skigebiet.';
      return;
    }

    state.gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const b = D.mapBounds;
        const inside =
          latitude >= b.latSouth - 0.01 &&
          latitude <= b.latNorth + 0.01 &&
          longitude >= b.lonWest - 0.01 &&
          longitude <= b.lonEast + 0.01;

        if (inside) {
          const p = latLonToSvg(latitude, longitude);
          title.textContent = 'GPS aktiv im Skigebiet';
          drawGpsDot(p.x, p.y, `±${Math.round(accuracy)} m`);
        } else {
          const km = haversineKm(latitude, longitude, 47.0921, 9.2805);
          title.textContent = `Ausserhalb (${km < 1 ? '< 1' : Math.round(km)} km entfernt)`;
          sub.textContent = 'Für Test-Pin auf der Karte „Demo-GPS“ tippen.';
          document.getElementById('layerGps').style.display = 'none';
        }
      },
      () => {
        title.textContent = 'Standort nicht freigegeben';
        sub.textContent = 'Aktiviere GPS oder starte „Demo-GPS“.';
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  function startDemoGps() {
    if (state.gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(state.gpsWatchId);
      state.gpsWatchId = null;
    }
    state.gpsDemo = true;
    state.gpsActive = true;
    document.getElementById('btnGps').classList.add('gps-active');
    document.getElementById('gpsBanner').classList.add('visible');
    document.getElementById('gpsBannerTitle').textContent = 'Demo-GPS (Tannenboden → Leist)';

    const routeIds = ['tannenboden', 'chruez', 'stelli', 'maschgenkamm', 'grueb', 'leist'];
    const route = routeIds.map((id) => getLandmark(id)).filter(Boolean);
    state.gpsDemoStep = 0;
    drawGpsDot(route[0].x, route[0].y, 'Simuliert');
    centerOnPoint(route[0].x, route[0].y, Math.max(state.mapScale, getMapMetrics().coverScale), true);

    clearInterval(state.gpsDemoTimer);
    state.gpsDemoTimer = setInterval(() => {
      state.gpsDemoStep = (state.gpsDemoStep + 1) % route.length;
      const pt = route[state.gpsDemoStep];
      drawGpsDot(pt.x, pt.y, 'Simuliert');
    }, 2600);
  }

  // ---------- WEATHER (OPEN-METEO LIVE + FALLBACK) ----------
  const FALLBACK_WEATHER = {
    berg: { temp: -2, feels: -6, cond: 'Leicht bewölkt · Gute Sicht', icon: '⛅', wind: '14 km/h NW', fresh: 0, precip: 10 },
    mitte: { temp: 0, feels: -3, cond: 'Teilweise sonnig', icon: '🌤️', wind: '9 km/h W', fresh: 0, precip: 10 },
    tal: { temp: 2, feels: -1, cond: 'Aufgelockert · Trocken', icon: '🌤️', wind: '6 km/h W', fresh: 0, precip: 5 },
    hourly: [
      { t: '10:00', ico: '🌤️', temp: -3, snow: '0%' },
      { t: '11:00', ico: '⛅', temp: -2, snow: '10%' },
      { t: '12:00', ico: '⛅', temp: -1, snow: '15%' },
      { t: '13:00', ico: '☀️', temp: -1, snow: '5%' },
      { t: '14:00', ico: '🌤️', temp: -2, snow: '5%' },
      { t: '15:00', ico: '⛅', temp: -3, snow: '10%' },
      { t: '16:00', ico: '☁️', temp: -4, snow: '15%' },
      { t: '17:00', ico: '☁️', temp: -5, snow: '20%' }
    ],
    daily: [
      { d: 'Heute', ico: '⛅', desc: 'Leicht bewölkt', max: 1, min: -5 },
      { d: 'Mo', ico: '🌤️', desc: 'Aufhellungen', max: 0, min: -6 },
      { d: 'Di', ico: '☁️', desc: 'Stark bewölkt', max: -1, min: -6 },
      { d: 'Mi', ico: '🌨️', desc: 'Leichter Schneefall', max: -2, min: -7 },
      { d: 'Do', ico: '🌨️', desc: 'Schneefall (ca. 10 cm)', max: -3, min: -8 },
      { d: 'Fr', ico: '❄️', desc: 'Kalt, Neuschnee', max: -4, min: -9 },
      { d: 'Sa', ico: '☀️', desc: 'Sonniges Skiwetter', max: -2, min: -8 }
    ]
  };

  function wmoToInfo(code) {
    if (code === 0) return { icon: '☀️', label: 'Sonnig · Klare Sicht' };
    if (code <= 2) return { icon: '🌤️', label: 'Leicht bewölkt' };
    if (code === 3) return { icon: '☁️', label: 'Bedeckt' };
    if (code <= 48) return { icon: '🌫️', label: 'Nebel / Hochnebel' };
    if (code <= 67) return { icon: '🌧️', label: 'Niederschlag' };
    if (code <= 77) return { icon: '🌨️', label: 'Schneefall' };
    return { icon: '❄️', label: 'Winterlich / Schauer' };
  }

  function renderWeatherUI() {
    const st = D.weatherStations.find((s) => s.id === state.weatherStation);
    const live = state.weatherData[state.weatherStation];

    if (live) {
      document.getElementById('wTemp').textContent = `${live.temp}°`;
      document.getElementById('wCond').textContent = live.cond;
      document.getElementById('wMeta').textContent = `${st.name} (${st.ele}) · Gefühlt ${live.feels}°`;
      document.getElementById('wIcon').textContent = live.icon;
      document.getElementById('wWind').textContent = live.wind;
      document.getElementById('wFresh').textContent = `${live.fresh} cm`;
      document.getElementById('wPrecip').textContent = `${live.precip} %`;
      document.getElementById('wSourceBadge').textContent = 'Live · Open-Meteo';
      document.getElementById('headerTemp').textContent = `${live.temp}° / 80 cm`;

      document.getElementById('hourlyStrip').innerHTML = live.hourly
        .map(
          (h) => `
        <div class="hour-item">
          <div class="hour-time tabular">${h.t}</div>
          <div class="hour-ico">${h.ico}</div>
          <div class="hour-temp tabular">${h.temp}°</div>
          <div class="hour-snow tabular">${h.snow}</div>
        </div>`
        )
        .join('');

      document.getElementById('dailyList').innerHTML = live.daily
        .map(
          (d) => `
        <div class="day-row">
          <span class="day-name">${d.d}</span>
          <span class="day-ico">${d.ico}</span>
          <span class="day-desc">${d.desc}</span>
          <span class="day-temps tabular">${d.max}°<span class="day-min">${d.min}°</span></span>
        </div>`
        )
        .join('');
    } else {
      const fb = FALLBACK_WEATHER[state.weatherStation];
      document.getElementById('wTemp').textContent = `${fb.temp}°`;
      document.getElementById('wCond').textContent = fb.cond;
      document.getElementById('wMeta').textContent = `${st.name} (${st.ele}) · Gefühlt ${fb.feels}°`;
      document.getElementById('wIcon').textContent = fb.icon;
      document.getElementById('wWind').textContent = fb.wind;
      document.getElementById('wFresh').textContent = `${fb.fresh} cm`;
      document.getElementById('wPrecip').textContent = `${fb.precip} %`;
      document.getElementById('wSourceBadge').textContent = 'Stand 27. Dez. 2026';

      document.getElementById('hourlyStrip').innerHTML = FALLBACK_WEATHER.hourly
        .map(
          (h) => `
        <div class="hour-item">
          <div class="hour-time tabular">${h.t}</div>
          <div class="hour-ico">${h.ico}</div>
          <div class="hour-temp tabular">${h.temp}°</div>
          <div class="hour-snow tabular">${h.snow}</div>
        </div>`
        )
        .join('');

      document.getElementById('dailyList').innerHTML = FALLBACK_WEATHER.daily
        .map(
          (d) => `
        <div class="day-row">
          <span class="day-name">${d.d}</span>
          <span class="day-ico">${d.ico}</span>
          <span class="day-desc">${d.desc}</span>
          <span class="day-temps tabular">${d.max}°<span class="day-min">${d.min}°</span></span>
        </div>`
        )
        .join('');
    }
  }

  async function fetchLiveWeather(stationId) {
    const cacheKey = `flumserberg_weather_${stationId}`;
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
        state.weatherData[stationId] = cached.data;
        if (state.weatherStation === stationId) renderWeatherUI();
        return;
      }
    } catch {}
    const st = D.weatherStations.find((s) => s.id === stationId);
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lon}` +
      `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,snowfall` +
      `&hourly=temperature_2m,precipitation_probability,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum` +
      `&timezone=Europe/Zurich&forecast_days=7`;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      const json = await res.json();
      const cur = json.current;
      const info = wmoToInfo(cur.weather_code);
      const nowHour = new Date().getHours();
      const startIdx = Math.max(0, json.hourly.time.findIndex((t) => Number(t.slice(11, 13)) >= nowHour));
      const hourly = json.hourly.time.slice(startIdx, startIdx + 10).map((t, i) => {
        const idx = startIdx + i;
        return {
          t: t.slice(11, 16),
          ico: wmoToInfo(json.hourly.weather_code[idx]).icon,
          temp: Math.round(json.hourly.temperature_2m[idx]),
          snow: `${json.hourly.precipitation_probability[idx] || 0}%`
        };
      });
      const dayNames = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      const daily = json.daily.time.map((dt, i) => {
        const w = wmoToInfo(json.daily.weather_code[i]);
        const dObj = new Date(dt + 'T12:00:00');
        return {
          d: i === 0 ? 'Heute' : dayNames[dObj.getDay()],
          ico: w.icon,
          desc: json.daily.snowfall_sum[i] >= 1 ? `${w.label} (${Math.round(json.daily.snowfall_sum[i])} cm)` : w.label,
          max: Math.round(json.daily.temperature_2m_max[i]),
          min: Math.round(json.daily.temperature_2m_min[i])
        };
      });
      const dataObj = {
        temp: Math.round(cur.temperature_2m),
        feels: Math.round(cur.apparent_temperature),
        cond: info.label,
        icon: info.icon,
        wind: `${Math.round(cur.wind_speed_10m)} km/h`,
        fresh: Math.round(json.daily.snowfall_sum[0] || 0),
        precip: json.hourly.precipitation_probability[startIdx] || 0,
        hourly,
        daily
      };
      state.weatherData[stationId] = dataObj;
      try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: dataObj })); } catch {}
      if (state.weatherStation === stationId) renderWeatherUI();
    } catch {
      // Bleibt sauber auf dem Fallback-Stand
    }
  }

  function initWeather() {
    renderWeatherUI();
    document.querySelectorAll('#weatherStations button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.weatherStation = btn.dataset.station;
        document.querySelectorAll('#weatherStations button').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderWeatherUI();
        fetchLiveWeather(state.weatherStation);
      });
    });
    document.getElementById('btnRefreshWeather').addEventListener('click', () => {
      fetchLiveWeather(state.weatherStation);
    });
    const weatherMapBtn = document.getElementById('btnWeatherOnMap');
    if (weatherMapBtn) {
      weatherMapBtn.addEventListener('click', () => {
        const st = D.weatherStations.find((s) => s.id === state.weatherStation);
        const lm = st && getLandmark(st.landmarkId);
        if (lm) {
          focusOnMap(lm.x, lm.y, { layer: 'all', label: `${lm.name} ${lm.ele} m` });
        }
      });
    }
    fetchLiveWeather('berg');
  }

  // ---------- PRICES & CALCULATOR ----------
  function renderPrices() {
    const rows = D.prices[state.priceTab];
    document.getElementById('priceTableBody').innerHTML = rows
      .map(
        (r) => `
      <div class="price-row">
        <div class="p-label">${r.label}${r.note ? `<span class="p-note">${r.note}</span>` : r.taler ? '<span class="p-note">inkl. CHF 5.– Taler (Kind)</span>' : ''}</div>
        <span class="p-val">${formatCHF(r.adult)}</span>
        <span class="p-val">${formatCHF(r.youth)}</span>
        <span class="p-val">${formatCHF(r.child)}</span>
      </div>`
      )
      .join('');
    updateCalculator();
  }

  function updateCalculator() {
    const basisKey = state.priceTab === 'weekend' ? 'weekend' : 'weekday';
    const dayRow = D.prices[basisKey][0];
    document.getElementById('calcBasisLabel').textContent =
      basisKey === 'weekend' ? '1 Tag · Sa/So' : '1 Tag · Mo–Fr';
    const total =
      state.calc.adult * dayRow.adult +
      state.calc.youth * dayRow.youth +
      state.calc.child * dayRow.child;
    document.getElementById('cntAdult').textContent = state.calc.adult;
    document.getElementById('cntYouth').textContent = state.calc.youth;
    document.getElementById('cntChild').textContent = state.calc.child;
    document.getElementById('calcTotal').textContent = `CHF ${formatCHF(total)}`;
  }

  function initPrices() {
    document.querySelectorAll('#priceTabs button').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.priceTab = btn.dataset.price;
        document.querySelectorAll('#priceTabs button').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderPrices();
      });
    });
    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.calc;
        const dir = Number(btn.dataset.dir);
        state.calc[key] = Math.max(0, Math.min(12, state.calc[key] + dir));
        updateCalculator();
      });
    });
    document.getElementById('discountList').innerHTML = D.prices.discounts
      .map((d) => `<li>${d}</li>`)
      .join('');
    renderPrices();
  }

  // ---------- INIT ----------
  function init() {
    initTabs();
    renderPistes();
    renderLifts();
    renderRestaurants();
    applyLayerFilter('all');
    initMapInteractions();
    document.getElementById('btnGps').addEventListener('click', toggleGps);
    document.getElementById('gpsDemoBtn').addEventListener('click', startDemoGps);
    const legendBar = document.getElementById('mapLegendBar');
    if (legendBar) {
      legendBar.addEventListener('click', (e) => {
        e.stopPropagation();
        showLegendSheet();
      });
      legendBar.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showLegendSheet();
        }
      });
    }

    initWeather();
    initPrices();
    initCrowdControls();
    renderCrowdTab();
    document.querySelectorAll('[data-open-sos]').forEach((el) => el.addEventListener('click', showEmergencySheet));

    // Hide install tip when already launched as standalone PWA
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      const tip = document.getElementById('installTip');
      if (tip) tip.style.display = 'none';
    }

    // Register Service Worker if supported
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  init();
})();
