/* Flumserberg Ski App — Interaktive Logik (iPhone Safari PWA) */
(function () {
  'use strict';

  const D = window.FLUMSERBERG_DATA || FLUMSERBERG_DATA;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const state = {
    tab: 'map',
    layer: 'all',
    mapScale: 1,
    mapTx: 0,
    mapTy: 0,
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

  // ---------- TAB NAVIGATION ----------
  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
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
      });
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
        <p>Alle Angaben (Tarife, Wetter, geöffnete Anlagen, Pistenplan und Auslastung) erfolgen <strong>ohne Gewähr</strong> auf Richtigkeit, Vollständigkeit oder Aktualität. Verbindliche Daten findest du auf <a href="https://www.flumserberg.ch/de" target="_blank" rel="noopener noreferrer">flumserberg.ch</a>.</p>
        <p>Der Pistenplan ist eine vereinfachte Orientierungsskizze. Bitte beachte vor Ort immer die offizielle Signalisation, Absperrungen und Weisungen des Pistendienstes. Die Auslastung / Wartezeiten sind Schätzwerte (keine offiziellen Live-Daten).</p>
      </div>
      `
    );
  }


  // ---------- CROWD / WAIT-TIME MODEL ----------
  function timeCurve(hour, hub) {
    // Realistic Swiss resort curves by lift role (0.15 .. 1.0)
    if (hub === 'Talzubringer') {
      if (hour <= 9.5) return 0.95;
      if (hour <= 11.0) return 0.72;
      if (hour <= 13.5) return 0.38;
      if (hour <= 15.0) return 0.45;
      return 0.85; // Rückfahrt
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
    // Side lifts (Seeben, Panüöl, Twärchamm, etc.)
    if (hour <= 9.5) return 0.38;
    if (hour <= 11.5) return 0.78;
    if (hour <= 13.0) return 0.46;
    if (hour <= 15.0) return 0.68;
    return 0.30;
  }

  function getDayFactor() {
    if (state.dayType === 'weekday') return 0.56;
    if (state.dayType === 'holiday') return 1.18;
    return 0.95; // weekend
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
      row.addEventListener('click', () => showLiftSheet(lift));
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

  // ---------- INTERACTIVE PISTENPLAN (SVG + TERRAIN + GPS) ----------
  function renderTerrain() {
    const g = document.getElementById('layerTerrain');
    g.innerHTML = '';

    // Base snow slope canvas
    svgEl('rect', { x: 0, y: 0, width: 1000, height: 820, fill: 'url(#snowGrad)' }, g);

    // Subtle ridge relief polygons (Gipfel-Kamm Leist – Maschgenkamm – Prodkamm)
    svgEl('path', {
      d: 'M1000,190 Q880,75 820,108 Q710,155 585,155 Q480,175 385,165 Q290,130 180,175 Q80,220 0,195 L0,0 L1000,0 Z',
      fill: '#d9e6f3'
    }, g);

    // Alpine hillshade facets (south-to-north ridges)
    const facets = [
      'M835,120 L745,285 L905,295 Z',
      'M835,120 L595,170 L680,310 Z',
      'M595,170 L475,205 L560,340 Z',
      'M285,185 L155,335 L315,375 Z',
      'M555,470 L415,560 L545,615 Z',
      'M785,455 L890,595 L755,675 Z'
    ];
    facets.forEach((d) => svgEl('path', { d, fill: 'url(#ridgeShadow)' }, g));

    // Topographic contour lines (Höhenlinien)
    const contours = [
      { y: 170, amp: 24, label: '2000 m' },
      { y: 270, amp: 32, label: '1800 m' },
      { y: 400, amp: 28, label: '1600 m' },
      { y: 545, amp: 24, label: '1400 m' },
      { y: 660, amp: 20, label: '1200 m' },
      { y: 735, amp: 14, label: '800 m' }
    ];
    contours.forEach((c) => {
      const d = `M-20,${c.y} Q180,${c.y - c.amp} 360,${c.y + 8} T700,${c.y - c.amp * 0.6} T1020,${c.y + 12}`;
      svgEl('path', {
        d,
        fill: 'none',
        stroke: 'rgba(28, 60, 92, 0.17)',
        'stroke-width': 1.2,
        'stroke-dasharray': c.label === '2000 m' ? 'none' : '4 5'
      }, g);
      const t = svgEl('text', {
        x: 24,
        y: c.y - 5,
        fill: 'rgba(28, 60, 92, 0.42)',
        'font-size': 11,
        'font-weight': 600
      }, g);
      t.textContent = c.label;
    });

    // Subtle forest patches around lower mountain / Chrüz / Prodalp / Talabfahrten
    const forests = [
      { cx: 855, cy: 560, rx: 68, ry: 32 },
      { cx: 655, cy: 515, rx: 46, ry: 22 },
      { cx: 385, cy: 545, rx: 62, ry: 28 },
      { cx: 120, cy: 525, rx: 70, ry: 36 },
      { cx: 690, cy: 665, rx: 52, ry: 24 }
    ];
    forests.forEach((f) => {
      svgEl('ellipse', {
        cx: f.cx, cy: f.cy, rx: f.rx, ry: f.ry,
        fill: 'rgba(130, 168, 138, 0.25)'
      }, g);
    });

    // Walensee hint at bottom-right (North / Unterterzen)
    svgEl('path', {
      d: 'M1000,742 Q890,730 780,762 Q665,792 540,820 L1000,820 Z',
      fill: 'url(#lakeGrad)'
    }, g);
    const lakeTxt = svgEl('text', {
      x: 750, y: 798, fill: 'rgba(255,255,255,0.88)', 'font-size': 14, 'font-weight': 700, 'letter-spacing': 2
    }, g);
    lakeTxt.textContent = 'WALENSEE · 419 m';

    // Seebenalp-Seen
    svgEl('ellipse', { cx: 804, cy: 438, rx: 14, ry: 7, fill: '#7db4de', opacity: 0.78 }, g);
    svgEl('ellipse', { cx: 770, cy: 446, rx: 11, ry: 5.5, fill: '#7db4de', opacity: 0.78 }, g);
  }

  const PISTE_LABEL_OFFSETS = {
    '43': [524, 224],
    '07': [308, 456],
    '20a': [642, 412],
    '22': [698, 520],
    '51': [410, 502]
  };

  function renderPistes() {
    const g = document.getElementById('layerPistes');
    g.innerHTML = '';

    D.pistes.forEach((p) => {
      const pathStr = p.points
        .map((pt, idx) => (idx === 0 ? `M${pt[0]},${pt[1]}` : `L${pt[0]},${pt[1]}`))
        .join(' ');
      const color =
        p.level === 'blue' ? '#1b6fe0' : p.level === 'red' ? '#d92d3a' : '#18222e';

      // Hit area
      const hit = svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'transparent', 'stroke-width': 18,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: 'cursor:pointer'
      }, g);

      // Subtle white outline for clarity
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: 'rgba(255,255,255,0.75)', 'stroke-width': 6.5,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }, g);

      // Actual slope stroke
      svgEl('path', {
        d: pathStr, fill: 'none', stroke: color, 'stroke-width': 3.6,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none'
      }, g);

      // Number badge with de-overlapped coordinates
      const mid = PISTE_LABEL_OFFSETS[p.id] || p.points[Math.floor(p.points.length / 2)];
      const badgeG = svgEl('g', { style: 'cursor:pointer' }, g);
      svgEl('rect', {
        x: mid[0] - 12, y: mid[1] - 9, width: 24, height: 18, rx: 5,
        fill: color, stroke: '#ffffff', 'stroke-width': 1.2
      }, badgeG);
      const num = svgEl('text', {
        x: mid[0], y: mid[1] + 3.5, 'text-anchor': 'middle',
        fill: '#ffffff', 'font-size': 10, 'font-weight': 800
      }, badgeG);
      num.textContent = p.id;

      const onTap = (e) => { e.stopPropagation(); showPisteSheet(p); };
      hit.addEventListener('click', onTap);
      badgeG.addEventListener('click', onTap);
    });
  }

  const LIFT_LABEL_POS = {
    B1: [580, 260],
    B2: [542, 538],
    B3: [564, 405],
    B8: [532, 258],
    C3: [316, 384],
    A1: [818, 718],
    A2: [662, 650],
    D1: [494, 594],
    D2: [452, 602],
    D3: [630, 592],
    D4: [328, 594]
  };

  function renderLifts() {
    const g = document.getElementById('layerLifts');
    g.innerHTML = '';

    D.lifts.forEach((l) => {
      const open = l.status === 'open';
      const stroke = open ? '#102a46' : '#7f92a6';
      const grp = svgEl('g', { style: 'cursor:pointer' }, g);

      // Invisible tap area
      svgEl('line', {
        x1: l.from[0], y1: l.from[1], x2: l.to[0], y2: l.to[1],
        stroke: 'transparent', 'stroke-width': 18
      }, grp);

      // Crisp backing
      svgEl('line', {
        x1: l.from[0], y1: l.from[1], x2: l.to[0], y2: l.to[1],
        stroke: 'rgba(255,255,255,0.75)', 'stroke-width': 4.8
      }, grp);

      // Cable line
      svgEl('line', {
        x1: l.from[0], y1: l.from[1], x2: l.to[0], y2: l.to[1],
        stroke, 'stroke-width': l.type.includes('Gondel') ? 3 : 2.2,
        'stroke-dasharray': l.type === 'Skilift' ? '5 4' : open ? 'none' : '4 4'
      }, grp);

      // Stations dots
      svgEl('circle', { cx: l.from[0], cy: l.from[1], r: 4, fill: stroke, stroke: '#fff', 'stroke-width': 1.2 }, grp);
      svgEl('circle', { cx: l.to[0], cy: l.to[1], r: 4.5, fill: open ? '#c81e2b' : '#7f92a6', stroke: '#fff', 'stroke-width': 1.2 }, grp);

      // De-overlapped lift code pill
      const pos = LIFT_LABEL_POS[l.code] || [(l.from[0] + l.to[0]) / 2, (l.from[1] + l.to[1]) / 2];
      const mx = pos[0];
      const my = pos[1];
      svgEl('rect', {
        x: mx - 14, y: my - 9.5, width: 28, height: 19, rx: 5,
        fill: open ? '#102a46' : '#7f92a6', stroke: '#fff', 'stroke-width': 1.3
      }, grp);
      const t = svgEl('text', {
        x: mx, y: my + 3.5, 'text-anchor': 'middle',
        fill: '#ffffff', 'font-size': 10, 'font-weight': 800
      }, grp);
      t.textContent = l.code;

      grp.addEventListener('click', (e) => { e.stopPropagation(); showLiftSheet(l); });
    });
  }

  const CROWD_BUBBLE_POS = {
    A1: [885, 728],
    A2: [755, 642],
    B1: [594, 560],
    B2: [534, 520],
    B3: [555, 434],
    B4: [660, 316],
    B5: [785, 424],
    B7: [745, 250],
    B8: [472, 286],
    B9: [396, 294],
    C1: [188, 598],
    C2: [224, 405],
    C3: [316, 412],
    D1: [466, 588],
    D2: [408, 622],
    D3: [662, 608]
  };

  function renderMapCrowdBubbles() {
    const g = document.getElementById('layerCrowd');
    if (!g) return;
    g.innerHTML = '';

    D.lifts.forEach((l) => {
      if (l.status !== 'open') return;
      const crowd = computeLiftCrowd(l);
      const color = crowd.level === 'high' ? '#c81e2b' : crowd.level === 'mid' ? '#d98218' : '#169a55';
      const bp = CROWD_BUBBLE_POS[l.code] || [l.from[0], l.from[1] - 18];
      const bx = bp[0];
      const by = bp[1];

      const grp = svgEl('g', { style: 'cursor:pointer' }, g);
      svgEl('circle', { cx: l.from[0], cy: l.from[1], r: crowd.level === 'high' ? 20 : 14, fill: color, opacity: 0.22 }, grp);
      svgEl('rect', { x: bx - 24, y: by - 11, width: 48, height: 21, rx: 10.5, fill: color, stroke: '#fff', 'stroke-width': 1.5 }, grp);
      const t = svgEl('text', {
        x: bx, y: by + 3, 'text-anchor': 'middle', fill: '#fff', 'font-size': 10, 'font-weight': 800
      }, grp);
      t.textContent = `${crowd.waitMin} Min`;
      grp.addEventListener('click', (e) => { e.stopPropagation(); showLiftSheet(l); });
    });
  }

  function renderRestaurants() {
    const g = document.getElementById('layerRestaurants');
    g.innerHTML = '';

    D.restaurants.forEach((r) => {
      const grp = svgEl('g', { style: 'cursor:pointer' }, g);
      svgEl('circle', { cx: r.x, cy: r.y, r: 11.5, fill: '#d98218', stroke: '#ffffff', 'stroke-width': 2 }, grp);
      const ico = svgEl('text', { x: r.x, y: r.y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff' }, grp);
      ico.textContent = '🍴';
      grp.addEventListener('click', (e) => { e.stopPropagation(); showRestaurantSheet(r); });
    });
  }

  function renderLandmarks() {
    const g = document.getElementById('layerLandmarks');
    g.innerHTML = '';

    D.landmarks.forEach((lm) => {
      const grp = svgEl('g', { 'pointer-events': 'none' }, g);
      if (lm.isPeak) {
        svgEl('polygon', {
          points: `${lm.x},${lm.y - 11} ${lm.x - 7},${lm.y + 1} ${lm.x + 7},${lm.y + 1}`,
          fill: '#0e1f33', stroke: '#fff', 'stroke-width': 1
        }, grp);
      }
      const labelY = lm.isPeak ? lm.y - 16 : lm.y + 19;
      // Halo text for crisp readability
      const halo = svgEl('text', {
        x: lm.x, y: labelY, 'text-anchor': 'middle',
        fill: '#ffffff', stroke: '#ffffff', 'stroke-width': 4,
        'font-size': lm.isVillage || lm.isPeak ? 12.5 : 10.5,
        'font-weight': 800
      }, grp);
      halo.textContent = lm.name;

      const txt = svgEl('text', {
        x: lm.x, y: labelY, 'text-anchor': 'middle',
        fill: '#0e1f33',
        'font-size': lm.isVillage || lm.isPeak ? 12.5 : 10.5,
        'font-weight': 800
      }, grp);
      txt.textContent = lm.name;

      if (lm.isPeak || lm.isVillage) {
        const sub = svgEl('text', {
          x: lm.x, y: labelY + 12, 'text-anchor': 'middle',
          fill: '#3c5268', stroke: '#fff', 'stroke-width': 2.5, 'paint-order': 'stroke',
          'font-size': 9.5, 'font-weight': 700
        }, grp);
        sub.textContent = `${lm.ele} m`;
      }
    });
  }

  function applyLayerFilter(layer) {
    state.layer = layer;
    document.querySelectorAll('#mapFilters .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.layer === layer);
    });
    const showLifts = layer === 'all' || layer === 'lifts' || layer === 'crowd';
    const showPistes = layer === 'all' || layer === 'pistes';
    const showRest = layer === 'all' || layer === 'restaurants';
    const showCrowd = layer === 'crowd';

    document.getElementById('layerLifts').style.opacity = showLifts ? '1' : '0.18';
    document.getElementById('layerPistes').style.opacity = showPistes ? '1' : '0.15';
    document.getElementById('layerRestaurants').style.opacity = showRest ? '1' : '0.12';
    document.getElementById('layerCrowd').style.display = showCrowd ? 'inline' : 'none';
  }

  // Detail Sheets
  function showLiftSheet(lift) {
    const c = computeLiftCrowd(lift);
    const statusLabel = lift.status === 'open' ? 'Geöffnet' : 'Geschlossen';
    const statusCls = lift.status === 'open' ? 'wait-low' : 'wait-closed';
    openSheet(
      `${lift.code} · ${lift.name}`,
      `${lift.sub} · ${lift.type}`,
      `
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <span class="wait-badge ${statusCls}">${statusLabel}</span>
        <span class="wait-badge ${c.cls} tabular">Wartezeit ca. ${c.waitText}</span>
      </div>
      <div class="sheet-facts">
        <div class="sheet-fact"><div class="sheet-fact-lbl">Höhe</div><div class="sheet-fact-val tabular">${lift.eleFrom} → ${lift.eleTo} m</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Länge</div><div class="sheet-fact-val tabular">${lift.lengthM} m</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Kapazität</div><div class="sheet-fact-val tabular">${lift.capacity} P/Std.</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Bereich</div><div class="sheet-fact-val">${lift.hub}</div></div>
      </div>
      <p style="font-size:13px;line-height:1.45;color:var(--text-muted);margin:10px 0 14px;"><strong>Tipp:</strong> ${lift.tip}</p>
      <a href="${D.resort.links.webcams}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Live-Webcams öffnen ↗</a>
      `
    );
  }

  function showPisteSheet(p) {
    const levelLabel = p.level === 'blue' ? 'Leicht (Blau)' : p.level === 'red' ? 'Mittel (Rot)' : 'Schwierig (Schwarz)';
    const badgeStyle = p.level === 'blue' ? 'background:rgba(27,111,224,.14);color:#1b6fe0;' : p.level === 'red' ? 'background:rgba(217,45,58,.14);color:#d92d3a;' : 'background:rgba(24,34,46,.14);color:var(--text);';
    openSheet(
      `Piste ${p.id} · ${p.name}`,
      'Skigebiet Flumserberg',
      `
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <span class="wait-badge" style="${badgeStyle}">${levelLabel}</span>
        <span class="wait-badge wait-low">Geöffnet</span>
      </div>
      <div class="sheet-facts">
        <div class="sheet-fact"><div class="sheet-fact-lbl">Länge</div><div class="sheet-fact-val tabular">${p.lengthKm.toFixed(1)} km</div></div>
        <div class="sheet-fact"><div class="sheet-fact-lbl">Status</div><div class="sheet-fact-val">Präpariert &amp; offen</div></div>
      </div>
      <a href="${D.resort.links.status}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Offizieller Wintersportbericht ↗</a>
      `
    );
  }

  function showRestaurantSheet(r) {
    openSheet(
      r.name,
      `${r.ele} m ü. M. · ${r.tag}`,
      `
      <div style="display:flex;gap:8px;margin-bottom:10px;">
        <span class="wait-badge wait-low">Geöffnet</span>
        <span class="wait-badge wait-mid">${r.tag}</span>
      </div>
      <p style="font-size:13.5px;line-height:1.5;color:var(--text-muted);margin:8px 0 14px;">${r.note}</p>
      <a href="${D.resort.links.restaurants}" target="_blank" rel="noopener noreferrer" class="btn-secondary">Mehr Infos auf flumserberg.ch ↗</a>
      `
    );
  }

  // ---------- MAP PAN & ZOOM ----------
  function initMapInteractions() {
    const stage = document.getElementById('mapStage');
    const svg = document.getElementById('pisteSvg');

    function updateTransform() {
      svg.style.transform = `translate(${state.mapTx}px, ${state.mapTy}px) scale(${state.mapScale})`;
    }

    function zoomBy(factor, cx, cy) {
      const rect = stage.getBoundingClientRect();
      const px = cx ?? rect.width / 2;
      const py = cy ?? rect.height / 2;
      const next = Math.min(3.2, Math.max(1, state.mapScale * factor));
      const ratio = next / state.mapScale;
      state.mapTx = px - (px - state.mapTx) * ratio;
      state.mapTy = py - (py - state.mapTy) * ratio;
      state.mapScale = next;
      clampPan();
      updateTransform();
    }

    function clampPan() {
      const rect = stage.getBoundingClientRect();
      const minX = rect.width - rect.width * state.mapScale;
      const minY = rect.height - rect.height * state.mapScale;
      state.mapTx = Math.min(0, Math.max(minX, state.mapTx));
      state.mapTy = Math.min(0, Math.max(minY, state.mapTy));
    }

    let dragging = false;
    let startX = 0, startY = 0, origTx = 0, origTy = 0;
    let pinchDist = null;

    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.map-fab-stack') || e.target.closest('.gps-banner')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origTx = state.mapTx;
      origTy = state.mapTy;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      state.mapTx = origTx + (e.clientX - startX);
      state.mapTy = origTy + (e.clientY - startY);
      clampPan();
      updateTransform();
    });

    window.addEventListener('pointerup', () => { dragging = false; });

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
        zoomBy(d / pinchDist, cx, cy);
        pinchDist = d;
      }
    }, { passive: true });

    stage.addEventListener('touchend', () => { pinchDist = null; });

    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      zoomBy(e.deltaY < 0 ? 1.14 : 0.88, e.clientX - rect.left, e.clientY - rect.top);
    }, { passive: false });

    document.getElementById('btnZoomIn').addEventListener('click', () => zoomBy(1.3));
    document.getElementById('btnZoomOut').addEventListener('click', () => zoomBy(0.75));
    document.getElementById('btnResetMap').addEventListener('click', () => {
      state.mapScale = 1; state.mapTx = 0; state.mapTy = 0; updateTransform();
    });

    document.querySelectorAll('#mapFilters .chip').forEach((chip) => {
      chip.addEventListener('click', () => applyLayerFilter(chip.dataset.layer));
    });
  }

  // ---------- GPS TRACKING ----------
  function latLonToSvg(lat, lon) {
    const b = D.mapBounds;
    const x = ((b.lonEast - lon) / (b.lonEast - b.lonWest)) * 1000;
    const y = ((lat - b.latSouth) / (b.latNorth - b.latSouth)) * 820;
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
    svgEl('circle', { cx: x, cy: y, r: 10, fill: '#2d7ff9', class: 'gps-pulse' }, g);
    svgEl('circle', { cx: x, cy: y, r: 14, fill: 'rgba(45,127,249,0.22)' }, g);
    svgEl('circle', { cx: x, cy: y, r: 7.5, fill: '#2d7ff9', stroke: '#ffffff', 'stroke-width': 2.6 }, g);

    // Find nearest landmark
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
          const km = haversineKm(latitude, longitude, 47.0942, 9.2825);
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

    const route = [
      { x: 545, y: 615 },
      { x: 555, y: 470 },
      { x: 580, y: 320 },
      { x: 595, y: 170 },
      { x: 745, y: 285 },
      { x: 835, y: 120 }
    ];
    state.gpsDemoStep = 0;
    drawGpsDot(route[0].x, route[0].y, 'Simuliert');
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
    renderTerrain();
    renderPistes();
    renderLifts();
    renderRestaurants();
    renderLandmarks();
    applyLayerFilter('all');
    initMapInteractions();
    document.getElementById('btnGps').addEventListener('click', toggleGps);
    document.getElementById('gpsDemoBtn').addEventListener('click', startDemoGps);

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
