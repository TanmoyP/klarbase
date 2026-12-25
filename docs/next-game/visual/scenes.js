/* DRIFT concept art, drawn in code (placeholder boards, not final art). Third pass: fire against frost.
   scene(id, {uid, state, blast, t, form, seed}) -> SVG markup for a 1600×900 board.
     state: 'pale' (frozen) · 'kindled' (Pip's flame thaws a circle) · 'ablaze' (the beacon is lit) · 'blast' (the Ignite, at progress `blast` 0..1)
   ignite(svgEl, p) moves a 'blast' board to progress p in place (cheap: attributes only, for the page's Ignite button).
   sparks(id, {state, t, anim}) -> an overlay of embers or snow (a separate SVG, so the page can animate it cheaply).
   blade(frame, material, slots, {uid, kinds, rank, t}) -> 640×240 · spiral({bend, s, yaw, uid}) -> 1600×900 path space
   hub(home, {uid, t}) -> Emberhold; home = how many villages are back, or [rootfolk, glassblowers, stormherds, lamplighters] booleans · skymap({uid, lit, order, flash, t}) -> the Beacon Map
   Colour rule: one hot light against cool shadow; every lit palette is saturated and complementary. */
(function () {
  const INK = '#170e26';
  const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const n1 = v => Math.round(v * 10) / 10;
  const pt = p => n1(p[0]) + ' ' + n1(p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  function smooth(pts, closed) {
    const n = pts.length;
    if (n < 3) return 'M' + pts.map(pt).join('L');
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) {
      let d = 'M' + pt(mid(pts[n - 1], pts[0]));
      for (let i = 0; i < n; i++) d += 'Q' + pt(pts[i]) + ' ' + pt(mid(pts[i], pts[(i + 1) % n]));
      return d + 'Z';
    }
    let d = 'M' + pt(pts[0]);
    for (let i = 1; i < n - 1; i++) d += 'Q' + pt(pts[i]) + ' ' + pt(mid(pts[i], pts[i + 1]));
    return d + 'L' + pt(pts[n - 1]);
  }
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circ = (x, y, r, fill, extra = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(0, r))}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill}" ${extra}/>`;
  const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
  const SCR = 'style="mix-blend-mode:screen"';
  const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${n1(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const rad = (id, stops) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

  /* ---------- shared defs: light, frost, heat ---------- */
  // The frozen look: luminance mapped from deep navy (shadow) to ice white (light), with a cyan lift.
  const PALE = (a, b) => `${n1(21.26 * a) / 100} ${n1(71.52 * a) / 100} ${n1(7.22 * a) / 100} 0 ${b}`;
  function defs(u, sky) {
    return `<defs>
${grad(u + '-sky', sky)}
${rad(u + '-hot', [[0, '#fffbe8', 1], [0.18, '#ffe066', 0.95], [0.42, '#ff8a1f', 0.55], [0.7, '#ff3d1f', 0.18], [1, '#ff2010', 0]])}
${rad(u + '-gold', [[0, '#ffe7a6', 0.9], [0.45, '#ff9b3d', 0.35], [1, '#ff5a1f', 0]])}
${rad(u + '-cold', [[0, '#ffffff', 0.9], [0.35, '#9ff0ff', 0.45], [1, '#3fb8ff', 0]])}
${rad(u + '-vig', [[0.55, '#000', 0], [1, '#05010f', 0.55]])}
${rad(u + '-thawG', [[0, '#fff', 1], [0.78, '#fff', 1], [1, '#000', 1]])}
<filter id="${u}-pale" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${PALE(0.86, 0.03)} ${PALE(1.0, 0.11)} ${PALE(1.05, 0.26)} 0 0 0 1 0"/></filter>
<filter id="${u}-sat" x="0" y="0" width="100%" height="100%"><feColorMatrix type="saturate" values="1.22"/></filter>
<filter id="${u}-heat" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.085" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${u}-bloom" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="${u}-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="${u}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>
</defs>`;
  }

  /* ---------- fire ---------- */
  const HOT = ['#ff2412', '#ff6200', '#ffab1a', '#ffe35c', '#fffbe0'];
  const BLUE = ['#1a6bff', '#2fb8ff', '#7ff0ff', '#d8fbff', '#ffffff'];
  const GOLD = ['#ff7a00', '#ffab1a', '#ffd23a', '#fff08a', '#ffffff'];
  function tongue(x, y, w, h, sway, col) {
    const L = x - w / 2, R = x + w / 2, tx = x + sway, ty = y - h;
    return `<path d="M${n1(L)} ${n1(y)}C${n1(L - w * 0.1)} ${n1(y - h * 0.42)} ${n1(x - w * 0.32 + sway * 0.35)} ${n1(y - h * 0.64)} ${n1(tx)} ${n1(ty)}C${n1(x + w * 0.3 + sway * 0.45)} ${n1(y - h * 0.6)} ${n1(R + w * 0.1)} ${n1(y - h * 0.4)} ${n1(R)} ${n1(y)}Q${n1(x)} ${n1(y + w * 0.36)} ${n1(L)} ${n1(y)}Z" fill="${col}"/>`;
  }
  /* a layered flame: side tongues, then red → orange → yellow → white core, swaying with t */
  function flame(x, y, w, h, o = {}) {
    const t = o.t || 0, sd = o.seed || 1, P = o.pal || HOT, r = rng(sd * 7 + 3);
    const sw = k => Math.sin(t * (5.5 + k * 0.7) + sd * 1.7 + k * 2.1) + 0.35 * Math.sin(t * 13 + k);
    let s = '';
    for (let i = 0; i < (o.sides ?? 3); i++) {
      const dx = (r() - 0.5) * w * 0.8, hh = h * (0.32 + r() * 0.34), ww = w * (0.26 + r() * 0.2), sway = sw(i + 3) * ww * 0.6 + (o.lean || 0) * hh;
      s += tongue(x + dx, y - h * 0.02, ww, hh, sway, P[0]) + tongue(x + dx, y - h * 0.02, ww * 0.6, hh * 0.7, sway * 0.8, P[1]);
    }
    [[1, 1, P[0]], [0.8, 0.84, P[1]], [0.6, 0.66, P[2]], [0.4, 0.46, P[3]], [0.2, 0.24, P[4]]].forEach(([a, b, c], i) => { s += tongue(x, y, w * a, h * b, (sw(i) * w * 0.22 + (o.lean || 0) * h) * b, c); });
    return `<g class="flame"${o.filter ? ` filter="url(#${o.filter})"` : ''}>${s}</g>`;
  }
  const glow = (u, x, y, r, kind = 'hot', op = 1) => circ(x, y, r, `url(#${u}-${kind})`, `opacity="${op}" ${SCR}`);
  /* a beacon brazier on a pillar (or just the basin, for a tower top); fire = where the flame sits */
  function beacon(x, base, h, c = {}) {
    let s = '';
    const top = base - h;
    if (!c.basinOnly) {
      s += path(`M${n1(x - 26)} ${n1(base)}L${n1(x - 18)} ${n1(top + 30)}H${n1(x + 18)}L${n1(x + 26)} ${n1(base)}Z`, c.stone || '#e9e2f2', ink(3.5));
      for (let i = 0; i < 2; i++) s += `<rect x="${n1(x - 22 + i * 2)}" y="${n1(base - h * (0.3 + i * 0.3))}" width="${n1(44 - i * 4)}" height="14" fill="${c.band || '#ff2e4d'}" ${ink(2.5)}/>`;
    }
    s += path(`M${n1(x - 52)} ${n1(top + 4)}Q${x} ${n1(top + 48)} ${n1(x + 52)} ${n1(top + 4)}L${n1(x + 40)} ${n1(top + 30)}H${n1(x - 40)}Z`, c.basin || '#3a2450', ink(3.5));
    s += line(`M${n1(x - 52)} ${n1(top + 4)}H${n1(x + 52)}`, INK, 5);
    return { svg: s, fire: [x, top + 6] };
  }
  /* the lit beacon fire: bloom, heat haze, a wide warm light */
  function beaconFire(u, x, y, sc = 1, t = 0, pal = HOT) {
    let s = glow(u, x, y - 60 * sc, 330 * sc, 'gold', 0.9) + glow(u, x, y - 30 * sc, 150 * sc, 'hot');
    s += `<g filter="url(#${u}-bloom)">${flame(x, y, 120 * sc, 250 * sc, { t, seed: 5, pal, filter: u + '-heat', sides: 4 })}</g>`;
    return s;
  }

  /* ---------- landscape ---------- */
  function ridge(r, x0, x1, base, amp, step, fill, bottom = 900) {
    const pts = [[x0, bottom]];
    const ph = r() * 6, ph2 = r() * 6;
    for (let x = x0; x <= x1 + step; x += step) { const t = x / 1600; pts.push([x, base - amp * (0.55 + 0.3 * Math.sin(t * 7 + ph) + 0.25 * Math.sin(t * 17 + ph2) + (r() - 0.5) * 0.35)]); }
    pts.push([x1 + step, bottom]);
    return path(smooth(pts, true), fill);
  }
  function cloudBank(r, y, h, fill, top = false) {
    let d = `M-80 ${y}`, x = -80;
    while (x < 1700) { const w = 90 + r() * 150; d += `a${n1(w / 2)} ${n1(h * (0.55 + r() * 0.6))} 0 0 1 ${n1(w)} 0`; x += w; }
    d += `L1700 ${top ? y - 400 : 960}L-80 ${top ? y - 400 : 960}Z`;
    return path(d, fill);
  }
  /* a floating isle: {svg, topAt(x), frost} — frost is the crust and icicles, drawn only while the isle is frozen */
  function isle(u, r, cx, top, w, depth, c, o = {}) {
    const L = cx - w / 2, R = cx + w / 2, tp = [], steps = 8;
    for (let i = 0; i <= steps; i++) { const t = i / steps, x = lerp(L, R, t); tp.push([x, top + Math.pow(Math.abs(t - 0.5) * 2, 6) * 14 + (i % steps ? (r() - 0.5) * 8 : 0)]); }
    const j = () => (r() - 0.5) * w * 0.06;
    const under = [[R - w * 0.05, top + depth * 0.16], [R - w * 0.16 + j(), top + depth * 0.42], [cx + w * 0.16 + j(), top + depth * 0.7], [cx + w * 0.03 + j(), top + depth], [cx - w * 0.1 + j(), top + depth * 0.74], [L + w * 0.2 + j(), top + depth * 0.46], [L + w * 0.05, top + depth * 0.15]];
    const gid = `${u}-rk${Math.round(cx)}x${Math.round(top)}`;
    let s = `<defs>${grad(gid, [c.rockTop, c.rockBot])}</defs>`;
    s += path(smooth([...tp, ...under], true), `url(#${gid})`, o.far ? '' : ink(o.line || 4));
    if (!o.far) {
      s += path(smooth([[cx + w * 0.02, top + 6], [R - w * 0.04, top + 8], ...under.slice(0, 4)], true), '#000', 'opacity=".22"');
      s += line(smooth([[L + w * 0.12, top + depth * 0.2], [cx - w * 0.06, top + depth * 0.5], [cx + w * 0.02, top + depth * 0.9]]), c.rim || '#ff9a3c', 5, 'opacity=".55"');
      for (let i = 0; i < 4; i++) { const yy = top + depth * (0.25 + i * 0.13), xx = cx + (r() - 0.6) * w * 0.4, ww = w * (0.18 - i * 0.03); s += line(`M${n1(xx)} ${n1(yy)}q${n1(ww / 2)} ${n1(-6 - r() * 6)} ${n1(ww)} ${n1(r() * 8 - 2)}`, 'rgba(23,14,38,.35)', 3); }
    }
    const cap = tp.map(p => [p[0], p[1] - 2]), capBack = tp.slice().reverse().map((p, i) => [p[0], p[1] + (o.far ? 6 : 12 + (i % 2 ? r() * 12 : 0))]);
    s += path(smooth([...cap, ...capBack], true), c.top, o.far ? '' : ink(3));
    if (!o.far) s += line(smooth(tp.slice(1, -1).map(p => [p[0], p[1] + 1])), c.lip || 'rgba(255,255,255,.6)', 4);
    let f = path(smooth([...tp.map(p => [p[0], p[1] - 5]), ...tp.slice().reverse().map((p, i) => [p[0], p[1] + 9 + (i % 2) * 6])], true), '#f4fdff', 'opacity=".95"');
    const ni = o.far ? 4 : 11;
    for (let i = 0; i < ni; i++) { const x = lerp(L + w * 0.08, R - w * 0.08, (i + r() * 0.6) / ni), y0 = top + 8 + Math.pow(Math.abs((x - cx) / (w / 2)), 4) * 30, len = (o.far ? 14 : 26) + r() * (o.far ? 20 : 54); f += path(`M${n1(x - 7)} ${n1(y0)}L${n1(x + 1)} ${n1(y0 + len)}L${n1(x + 8)} ${n1(y0)}Z`, '#dff8ff', 'opacity=".9"'); }
    const topAt = x => { const t = Math.max(0, Math.min(steps, (x - L) / (w / steps))); const i = Math.min(steps - 1, Math.floor(t)); return lerp(tp[i][1], tp[i + 1][1], t - i); };
    return { svg: s, topAt, frost: f };
  }
  function tree(r, x, y, sc, c) {
    let s = path(`M${n1(x - 7 * sc)} ${n1(y + 4)}Q${n1(x - 3 * sc)} ${n1(y - 40 * sc)} ${n1(x - 6 * sc)} ${n1(y - 80 * sc)}L${n1(x + 6 * sc)} ${n1(y - 80 * sc)}Q${n1(x + 3 * sc)} ${n1(y - 40 * sc)} ${n1(x + 8 * sc)} ${n1(y + 4)}Z`, c.trunk, ink(3));
    const blobs = [[-28, -92, 30], [26, -96, 32], [0, -120, 38], [-12, -78, 24], [18, -74, 22]];
    for (const [dx, dy, rr] of blobs) s += circ(x + dx * sc, y + dy * sc, rr * sc, c.leaf, ink(3));
    for (const [dx, dy, rr] of blobs.slice(0, 3)) s += circ(x + (dx - 8) * sc, y + (dy - 9) * sc, rr * 0.45 * sc, c.leafHi, 'opacity=".85"');
    if (c.bloom) for (let i = 0; i < 7; i++) s += circ(x + (r() - 0.5) * 80 * sc, y - (70 + r() * 70) * sc, (4 + r() * 4) * sc, c.bloom, ink(1.5));
    return s;
  }
  function rootArch(r, pts, w0, w1, fill, rim) {
    const N = 40, C = [];
    const bez = t => { let q = pts.map(p => p.slice()); while (q.length > 1) q = q.slice(1).map((p, i) => [lerp(q[i][0], p[0], t), lerp(q[i][1], p[1], t)]); return q[0]; };
    for (let i = 0; i <= N; i++) C.push(bez(i / N));
    const L = [], R = [];
    C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / N) / 2 * (1 + 0.12 * Math.sin(i * 1.3)); L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    let s = path(smooth([...L, ...R.reverse()], true), fill, ink(4));
    s += line(smooth(R.slice().reverse().slice(2, N - 2)), rim, 5, 'opacity=".7"');
    for (let i = 3; i < N - 3; i += 4) { const p = C[i], q = C[i + 2]; s += line(`M${n1(p[0])} ${n1(p[1] + (r() - 0.5) * 10)}L${n1(q[0])} ${n1(q[1] + (r() - 0.5) * 10)}`, 'rgba(23,14,38,.35)', 2.5); }
    return s;
  }
  function crystal(r, x, y, sc, fill) {
    let s = '';
    for (const [dx, h, lean] of [[0, 1.0, 0], [-22, 0.7, -0.25], [20, 0.62, 0.3], [-38, 0.45, -0.45], [36, 0.4, 0.5]]) {
      const hh = 150 * h * sc, ww = 22 * sc * (0.7 + h * 0.4), bx = x + dx * sc, tx = bx + lean * hh * 0.4;
      s += path(`M${n1(bx - ww)} ${n1(y)}L${n1(tx - ww * 0.35)} ${n1(y - hh * 0.85)}L${n1(tx)} ${n1(y - hh)}L${n1(tx + ww * 0.35)} ${n1(y - hh * 0.85)}L${n1(bx + ww)} ${n1(y)}Z`, fill, ink(3));
      s += line(`M${n1(bx - ww * 0.3)} ${n1(y - 6)}L${n1(tx - ww * 0.12)} ${n1(y - hh * 0.8)}`, '#ffffff', 3, 'opacity=".75"');
    }
    return s;
  }
  function spire(r, x, base, w, h, fill, rim) {
    const pts = [[x - w / 2, base]], n = 7;
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([x - w / 2 + w * 0.5 * t + (r() - 0.5) * w * 0.12, base - h * t]); }
    pts.push([x + (r() - 0.5) * w * 0.1, base - h]);
    for (let i = n - 1; i > 0; i--) { const t = i / n; pts.push([x + w / 2 - w * 0.5 * t + (r() - 0.5) * w * 0.12, base - h * t]); }
    pts.push([x + w / 2, base]);
    let s = path('M' + pts.map(pt).join('L') + 'Z', fill, rim ? ink(4) : '');
    if (rim) s += line('M' + pts.slice(n, 2 * n + 1).map(pt).join('L'), rim, 4, 'opacity=".85"');
    return s;
  }
  function bolt(r, x, y0, y1, w, col = '#fff35c') {
    let d = `M${x} ${y0}`, cx = x;
    for (let i = 1; i <= 7; i++) { cx += (r() - 0.5) * 90; d += `L${n1(cx)} ${n1(lerp(y0, y1, i / 7))}`; }
    return line(d, col, w + 16, `opacity=".35" ${SCR}`) + line(d, '#fffbe6', w);
  }
  const stars = (r, n, ymax) => { let s = ''; for (let i = 0; i < n; i++) s += circ(r() * 1600, r() * ymax, 0.8 + r() * 2.2, '#fff', `opacity="${n1(0.35 + r() * 0.6)}"`); return s; };
  const lanternBody = (x, y, sc, col = '#ffb43a') => path(`M${n1(x - 9 * sc)} ${n1(y - 12 * sc)}h${n1(18 * sc)}l${n1(3 * sc)} ${n1(24 * sc)}h${n1(-24 * sc)}Z`, col, ink(2.5)) + line(`M${n1(x)} ${n1(y - 12 * sc)}v${n1(-8 * sc)}`, INK, 2.5);
  function stiltHouse(x, base, sc, col, roof) {
    let s = '';
    for (const dx of [-30, 0, 30]) s += line(`M${n1(x + dx * sc)} ${n1(base)}v${n1(-70 * sc)}`, '#2a1238', 6 * sc);
    s += path(`M${n1(x - 50 * sc)} ${n1(base - 70 * sc)}h${n1(100 * sc)}v${n1(-80 * sc)}h${n1(-100 * sc)}Z`, col, ink(3));
    s += path(`M${n1(x - 62 * sc)} ${n1(base - 150 * sc)}L${x} ${n1(base - 210 * sc)}L${n1(x + 62 * sc)} ${n1(base - 150 * sc)}Z`, roof, ink(3));
    s += `<rect x="${n1(x - 30 * sc)}" y="${n1(base - 130 * sc)}" width="${n1(22 * sc)}" height="${n1(26 * sc)}" fill="#ffd25a"/><rect x="${n1(x + 8 * sc)}" y="${n1(base - 130 * sc)}" width="${n1(22 * sc)}" height="${n1(26 * sc)}" fill="#ffd25a"/>`;
    return s;
  }

  /* ---------- characters (always drawn warm, outside the frost filter) ---------- */
  const WARM = `<defs>${rad('dr-warm', [[0, '#ffc04a', 0.8], [0.45, '#ff7a1a', 0.32], [1, '#ff5a1a', 0]])}</defs>`;
  /* Pip's flame crown, by the Flame's dominant branch */
  function crown(form, t) {
    const o = { t, sides: 1 };
    if (form === 'spark') return flame(-12, -44, 22, 62, { ...o, pal: BLUE, seed: 3, lean: -0.6 }) + flame(10, -44, 20, 70, { ...o, pal: BLUE, seed: 4, lean: -0.75 });
    if (form === 'hearth') { let s = ''; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + i * 0.127); s += flame(Math.cos(a) * 26, -24 + Math.sin(a) * 26, 14, 28, { ...o, pal: GOLD, seed: 10 + i, sides: 0, lean: Math.cos(a) * 0.4 }); } return s; }
    if (form === 'blaze') return flame(-16, -40, 22, 74, { ...o, seed: 6, lean: -0.25 }) + flame(16, -40, 22, 78, { ...o, seed: 7, lean: 0.25 }) + flame(0, -44, 26, 96, { ...o, seed: 8 });
    return flame(-6, -44, 22, 44, { ...o, seed: 1, lean: -0.15 }) + flame(8, -44, 18, 36, { ...o, seed: 2, lean: 0.2 });
  }
  function pip(x, y, sc, pose = 'stand', flip = false, o = {}) {
    const t = o.t || 0, T = `translate(${n1(x)} ${n1(y)}) scale(${flip ? -sc : sc} ${sc})`;
    const lean = pose === 'run' ? 'rotate(8)' : pose === 'strike' ? 'rotate(-6)' : '';
    const eyeY = pose === 'look' ? -32 : -28;
    const tail = pose === 'run' ? 'M-16 -12Q-40 -22 -66 -14Q-50 -4 -20 -6Z' : 'M-18 -12Q-34 -2 -52 -10Q-44 6 -20 -2Z';
    const bladeA = pose === 'strike' ? 'M10 -30L22 -132L32 -130L22 -26Z' : 'M18 -16L50 -58L56 -54L24 -12Z';
    const showBlade = pose !== 'run' || o.blade;
    const bladeFx = showBlade ? (pose === 'strike'
      ? circ(26, -84, 64, 'url(#dr-warm)', SCR) + flame(26, -40, 22, 110, { t, seed: 9, sides: 1 })
      : circ(38, -38, 40, 'url(#dr-warm)', SCR)) : '';
    return `${WARM}<g transform="${T}"><g transform="${lean}">
${circ(0, -24, 86, 'url(#dr-warm)', SCR)}
<ellipse cx="0" cy="2" rx="22" ry="4" fill="#000" opacity=".25"/>
<path d="${tail}" fill="#ff2e63" ${ink(2)}/>
${showBlade ? bladeFx + `<path d="${bladeA}" fill="#ffd27a" ${ink(2.2)}/><path d="M14 -20l14 10" fill="none" ${ink(4)}/>` : ''}
${crown(o.form, t)}
<circle cx="0" cy="-24" r="24" fill="#fff8ec" ${ink(2.8)}/>
<path d="M-16 -34q4 -10 14 -12" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>
<path d="M6 -6q12 -6 16 -20" fill="none" stroke="#ffb25a" stroke-width="4" opacity=".7"/>
<circle cx="-8" cy="${eyeY}" r="3.6" fill="${INK}"/><circle cx="9" cy="${eyeY}" r="3.6" fill="${INK}"/>
<path d="M-22 -12Q0 0 22 -12L22 -4Q0 8 -22 -4Z" fill="#ff2e63" ${ink(2)}/>
</g></g>`;
  }
  /* Sol's wisp: her voice in the flame */
  function wisp(x, y, sc, o = {}) {
    const t = o.t || 0, bob = Math.sin(t * 2.4) * 6;
    return `${WARM}<g transform="translate(${n1(x)} ${n1(y + bob)}) scale(${sc})">
${circ(0, 0, 84, 'url(#dr-warm)', SCR)}
<path d="M-6 6Q-60 20 -92 -6Q-58 0 -30 -14Z" fill="#ff6a1a" opacity=".85"/>
${flame(0, 22, 46, 74, { t, seed: 21, pal: GOLD, sides: 2, lean: 0.2 })}
<ellipse cx="0" cy="-2" rx="15" ry="16" fill="#fffbe6"/>
<circle cx="-6" cy="-4" r="3" fill="${INK}"/><circle cx="6" cy="-4" r="3" fill="${INK}"/>
<path d="M-4 4q4 3 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
</g>`;
  }
  /* Sol, before the Pale: taller, a ponytail of fire, the keeper's lantern staff */
  function sol(x, y, sc, o = {}) {
    const t = o.t || 0;
    return `${WARM}<g transform="translate(${n1(x)} ${n1(y)}) scale(${sc})">
${circ(0, -40, 130, 'url(#dr-warm)', SCR)}
<ellipse cx="0" cy="2" rx="26" ry="5" fill="#000" opacity=".25"/>
${flame(-30, -56, 30, 120, { t, seed: 31, sides: 1, lean: -1.1 })}
<path d="M-18 0Q-22 -40 -16 -58H16Q22 -40 18 0Z" fill="#ff2e63" ${ink(2.6)}/>
<path d="M-16 -30H16" stroke="#ffd25a" stroke-width="5"/>
<circle cx="0" cy="-74" r="26" fill="#fff8ec" ${ink(2.8)}/>
<path d="M-26 -84Q-2 -112 24 -88Q4 -96 -26 -84Z" fill="#ff6200" ${ink(2)}/>
<circle cx="-8" cy="-76" r="3.6" fill="${INK}"/><circle cx="9" cy="-76" r="3.6" fill="${INK}"/>
<path d="M-6 -66q6 4 12 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M30 6L36 -120" stroke="#3a2450" stroke-width="6" stroke-linecap="round"/>
${circ(36, -128, 56, 'url(#dr-warm)', SCR)}${lanternBody(36, -122, 1.2, '#ffd25a')}
</g>`;
  }

  /* ---------- bosses ---------- */
  function mothgale(u, cx, cy, k) {
    const wing = (dir, up) => {
      const sx = dir, w = up ? 330 : 230, h = up ? 230 : 170, oy = up ? -30 : 40;
      const pts = up
        ? [[0, oy], [sx * w * 0.35, oy - h * 0.95], [sx * w * 0.85, oy - h * 0.75], [sx * w, oy - h * 0.2], [sx * w * 0.75, oy + h * 0.15], [sx * w * 0.3, oy + h * 0.12]]
        : [[0, oy], [sx * w * 0.6, oy + h * 0.05], [sx * w * 0.95, oy + h * 0.55], [sx * w * 0.6, oy + h * 0.95], [sx * w * 0.2, oy + h * 0.6]];
      let s = path(smooth(pts.map(p => [cx + p[0] * k, cy + p[1] * k]), true), `url(#${u}-wing)`, ink(4));
      for (let i = 1; i <= 4; i++) { const q = pts[Math.min(i, pts.length - 1)]; s += line(`M${n1(cx)} ${n1(cy + oy * k)}L${n1(cx + q[0] * k * 0.9)} ${n1(cy + q[1] * k * 0.9)}`, 'rgba(60,10,60,.45)', 3); }
      if (up) { const ex = cx + sx * w * 0.55 * k, ey = cy + (oy - h * 0.42) * k; s += circ(ex, ey, 40 * k, '#14e0ff', ink(3)) + circ(ex, ey, 24 * k, '#ffe23a', ink(2)) + circ(ex, ey, 12 * k, INK) + circ(ex + 5, ey - 5, 5 * k, '#fff'); }
      return s;
    };
    let s = `<defs>${grad(u + '-wing', ['#ffd23a', '#ff6a1a', '#ff2e8a'])}</defs>`;
    s += wing(-1, false) + wing(1, false) + wing(-1, true) + wing(1, true);
    for (let i = 0; i < 5; i++) s += ell(cx, cy + (20 + i * 34) * k, (34 - i * 4) * k, 22 * k, i % 2 ? '#4a1270' : '#6a1a8a', ink(3));
    s += ell(cx, cy - 34 * k, 40 * k, 34 * k, '#6a1a8a', ink(3.5));
    s += circ(cx - 16 * k, cy - 40 * k, 11 * k, '#ffe23a', ink(2)) + circ(cx + 16 * k, cy - 40 * k, 11 * k, '#ffe23a', ink(2));
    s += line(`M${n1(cx - 14 * k)} ${n1(cy - 66 * k)}q${n1(-40 * k)} ${n1(-70 * k)} ${n1(-110 * k)} ${n1(-80 * k)}M${n1(cx + 14 * k)} ${n1(cy - 66 * k)}q${n1(40 * k)} ${n1(-70 * k)} ${n1(110 * k)} ${n1(-80 * k)}`, INK, 4);
    s += circ(cx, cy + 4 * k, 26 * k, '#ff6a1a', ink(3)) + circ(cx, cy + 4 * k, 12 * k, '#ffe23a');
    for (let i = 0; i < 5; i++) { const gx = cx + (i - 2) * 140 * k, gy = cy + 220 * k + (i % 2) * 30; s += line(`M${n1(gx - 60)} ${n1(gy)}q40 -30 80 0t80 0q30 20 10 40`, '#e8fdff', 5, 'opacity=".7"'); }
    return s;
  }
  function glasswyrm(u, r, x0, x1, base, apex, sc) {
    const N = 26, C = [];
    for (let i = 0; i <= N; i++) { const t = i / N; C.push([lerp(x0, x1, t), base - Math.sin(Math.PI * t) * (base - apex) + Math.sin(t * 9) * 10]); }
    const W = t => (16 + 44 * Math.sin(Math.PI * Math.min(1, t * 1.25))) * sc, left = [], right = [];
    C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = W(i / N); left.push([p[0] - dy / l * w, p[1] + dx / l * w]); right.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    let s = `<defs>${grad(u + '-wyrm', ['#22f0c8', '#1aa0e8', '#7a2cff'])}</defs>`;
    for (let i = 3; i < N - 2; i += 2) {
      const p = right[i], q = C[i], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, h = (28 + 22 * Math.sin(Math.PI * i / N)) * sc;
      s += path(`M${n1(p[0] - dy / l * 14)} ${n1(p[1] + dx / l * 14)}L${n1(p[0] + dx / l * h)} ${n1(p[1] + dy / l * h)}L${n1(p[0] + dy / l * 14)} ${n1(p[1] - dx / l * 14)}Z`, `url(#${u}-glass)`, ink(3));
    }
    s += path(smooth([...left, ...right.reverse()], true), `url(#${u}-wyrm)`, ink(4.5));
    s += line(smooth(C.slice(2, N - 1).map(p => [p[0], p[1] + 10 * sc])), 'rgba(255,255,255,.65)', 6);
    const hx = C[Math.round(N * 0.82)][0], hy = C[Math.round(N * 0.82)][1];
    s += path(`M${n1(hx - 50 * sc)} ${n1(hy - 30 * sc)}L${n1(hx + 70 * sc)} ${n1(hy - 70 * sc)}L${n1(hx + 40 * sc)} ${n1(hy - 10 * sc)}L${n1(hx + 80 * sc)} ${n1(hy + 20 * sc)}L${n1(hx - 30 * sc)} ${n1(hy + 40 * sc)}Z`, `url(#${u}-wyrm)`, ink(4));
    s += path(`M${n1(hx + 40 * sc)} ${n1(hy - 10 * sc)}l${n1(10 * sc)} ${n1(10 * sc)}l${n1(8 * sc)} ${n1(-12 * sc)}l${n1(10 * sc)} ${n1(14 * sc)}`, '#fff', ink(2));
    s += circ(hx + 12 * sc, hy - 26 * sc, 10 * sc, '#ffe23a', ink(2)) + circ(hx + 12 * sc, hy - 26 * sc, 30 * sc, '#ffe23a', `opacity=".5" ${SCR}`);
    for (const ex of [x0 + 30, x1 - 30]) for (let i = 0; i < 18; i++) s += circ(ex + (r() - 0.5) * 140, base - r() * 110, 2 + r() * 5, '#ffd0a8', `opacity="${n1(0.5 + r() * 0.5)}"`);
    return s;
  }
  function stormhorn(u, r, cx, cy, sc) {
    let s = '';
    const puffs = [[-120, 10, 70], [-40, -30, 90], [60, -20, 85], [140, 20, 64], [0, 40, 80], [-90, 70, 50], [100, 76, 52]];
    for (const [dx, dy, rr] of puffs) s += circ(cx + dx * sc, cy + dy * sc, rr * sc, '#3d2a9a', ink(4));
    for (const [dx, dy, rr] of puffs.slice(0, 4)) s += circ(cx + (dx - 14) * sc, cy + (dy - 20) * sc, rr * 0.5 * sc, '#6a52e8', 'opacity=".85"');
    for (const dx of [-90, -30, 40, 100]) s += path(`M${n1(cx + (dx - 18) * sc)} ${n1(cy + 90 * sc)}h${n1(36 * sc)}l${n1(-6 * sc)} ${n1(70 * sc)}h${n1(-24 * sc)}Z`, '#24186a', ink(3));
    const hx = cx - 190 * sc, hy = cy - 10 * sc;
    s += ell(hx, hy, 70 * sc, 56 * sc, '#3d2a9a', ink(4));
    for (const d of [-1, 1]) {
      const hd = `M${n1(hx + d * 10 * sc)} ${n1(hy - 40 * sc)}c${n1(d * 60 * sc)} ${n1(-80 * sc)} ${n1(d * 150 * sc)} ${n1(-20 * sc)} ${n1(d * 110 * sc)} ${n1(40 * sc)}s${n1(d * -70 * sc)} ${n1(30 * sc)} ${n1(d * -60 * sc)} ${n1(-10 * sc)}`;
      s += line(hd, '#fff35c', 34 * sc, `opacity=".45" ${SCR}`) + line(hd, INK, 22 * sc) + line(hd, '#ffe23a', 15 * sc) + line(hd, '#fffbd0', 6 * sc);
    }
    s += circ(hx - 26 * sc, hy - 4 * sc, 9 * sc, '#49e6ff') + circ(hx - 26 * sc, hy - 4 * sc, 26 * sc, '#49e6ff', `opacity=".5" ${SCR}`);
    s += bolt(r, cx + 10, cy - 60 * sc, cy + 50 * sc, 4, '#49e6ff');
    return s;
  }
  function lampjaw(u, cx, wy, sc) {
    const lx = cx - 220 * sc, ly = wy - 420 * sc;
    let s = `<defs>${grad(u + '-fish', ['#1a6a8a', '#0a2a4a', '#04101e'])}</defs>`;
    s += line(`M${n1(cx - 40 * sc)} ${n1(wy - 250 * sc)}Q${n1(cx - 60 * sc)} ${n1(wy - 470 * sc)} ${n1(lx)} ${n1(ly - 10 * sc)}`, INK, 14 * sc) + line(`M${n1(cx - 40 * sc)} ${n1(wy - 250 * sc)}Q${n1(cx - 60 * sc)} ${n1(wy - 470 * sc)} ${n1(lx)} ${n1(ly - 10 * sc)}`, '#0e3a5a', 8 * sc);
    s += lanternBody(lx, ly + 18 * sc, 2.6 * sc, '#ffd25a');
    s += path(`M${n1(cx - 260 * sc)} ${n1(wy)}Q${n1(cx - 250 * sc)} ${n1(wy - 300 * sc)} ${n1(cx + 10 * sc)} ${n1(wy - 290 * sc)}Q${n1(cx + 260 * sc)} ${n1(wy - 280 * sc)} ${n1(cx + 300 * sc)} ${n1(wy)}Z`, `url(#${u}-fish)`, ink(5));
    for (let i = 0; i < 6; i++) s += circ(cx + (40 + i * 40) * sc, wy - (200 - (i % 2) * 40) * sc, 7 * sc, '#14e0ff', 'opacity=".9"');
    s += path(`M${n1(cx - 250 * sc)} ${n1(wy - 70 * sc)}Q${n1(cx - 80 * sc)} ${n1(wy - 40 * sc)} ${n1(cx + 40 * sc)} ${n1(wy - 110 * sc)}L${n1(cx + 40 * sc)} ${n1(wy)}L${n1(cx - 250 * sc)} ${n1(wy)}Z`, '#120626', ink(4));
    let teeth = '';
    for (let i = 0; i < 9; i++) { const tx = cx - 230 * sc + i * 30 * sc, ty = wy - 70 * sc + Math.sin(i / 8 * Math.PI) * -30 * sc + i * -2 * sc; teeth += `M${n1(tx)} ${n1(ty)}l${n1(10 * sc)} ${n1(30 * sc)}l${n1(10 * sc)} ${n1(-30 * sc)}`; }
    s += path(teeth, '#f8f4ff', ink(2));
    s += circ(cx - 60 * sc, wy - 200 * sc, 30 * sc, '#ff4d6d', ink(3)) + circ(cx - 60 * sc, wy - 200 * sc, 12 * sc, INK) + circ(cx - 60 * sc, wy - 200 * sc, 56 * sc, '#ff4d6d', `opacity=".4" ${SCR}`);
    s += path(`M${n1(cx + 120 * sc)} ${n1(wy - 260 * sc)}l${n1(60 * sc)} ${n1(-110 * sc)}l${n1(30 * sc)} ${n1(120 * sc)}Z`, '#0e5a7a', ink(3.5));
    s += ell(cx + 20 * sc, wy, 340 * sc, 26 * sc, 'none', 'stroke="#9ff0ff" stroke-width="5" opacity=".75"');
    return { svg: s, lure: [lx, ly + 18 * sc] };
  }
  /* the Pale itself, in the prologue: a wall of crystalline frost */
  function paleWave(u, r, x, sc) {
    let s = `<defs>${grad(u + '-ice', ['#ffffff', '#9ff0ff', '#3f8cff'], 1, 0)}</defs>`;
    const pts = [[-120, -40]];
    for (let i = 0; i <= 12; i++) pts.push([x + Math.sin(i * 1.7) * 50 * sc + (r() - 0.5) * 50, i * 80]);
    pts.push([-120, 960]);
    s += path(smooth(pts.map(p => [p[0] + 60, p[1]]), true), '#7ff0ff', `opacity=".35" filter="url(#${u}-blur)"`);
    s += path('M' + pts.map(pt).join('L') + 'Z', `url(#${u}-ice)`, 'stroke="#1a3a8a" stroke-width="4"');
    for (let i = 0; i < 16; i++) {
      const y = 30 + i * 56, bx = x - 10 + Math.sin(i * 1.7) * 50 * sc, len = 60 + r() * 150, a = (r() - 0.5) * 0.9;
      s += path(`M${n1(bx - 10)} ${n1(y - 16)}L${n1(bx + Math.cos(a) * len)} ${n1(y + Math.sin(a) * len)}L${n1(bx - 10)} ${n1(y + 16)}Z`, i % 2 ? '#e8fdff' : '#9fe8ff', 'stroke="#1a3a8a" stroke-width="3"');
    }
    for (let i = 0; i < 7; i++) s += line(`M${n1(r() * x * 0.8)} ${n1(r() * 900)}l${n1(40 + r() * 60)} ${n1((r() - 0.5) * 80)}l30 ${n1((r() - 0.5) * 60)}`, '#2f6aff', 3, 'opacity=".7"');
    return s;
  }
  /* Sol, worn by the Pale: huge, crystalline, cold, one ember left in her chest */
  function paleSol(u, r, cx, by, sc) {
    let s = `<defs>${grad(u + '-ps', ['#ffffff', '#bfefff', '#5aa8ff'])}${grad(u + '-psd', ['#9fdcff', '#3a6ad8', '#1a2a7a'])}</defs>`;
    s += ell(cx, by - 330 * sc, 330 * sc, 380 * sc, '#bfefff', `opacity=".25" filter="url(#${u}-blur)"`);
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + i * 0.105), len = (220 + r() * 150) * sc, bx = cx + Math.cos(a) * 60 * sc, byy = by - 520 * sc + Math.sin(a) * 50 * sc; s += path(`M${n1(bx - 26 * sc)} ${n1(byy)}L${n1(bx + Math.cos(a) * len)} ${n1(byy + Math.sin(a) * len)}L${n1(bx + 26 * sc)} ${n1(byy)}Z`, i % 2 ? `url(#${u}-ps)` : '#8fd8ff', 'stroke="#1a2a6a" stroke-width="4"'); }
    s += path(`M${n1(cx - 170 * sc)} ${n1(by)}L${n1(cx - 120 * sc)} ${n1(by - 300 * sc)}L${n1(cx - 70 * sc)} ${n1(by - 430 * sc)}L${n1(cx + 70 * sc)} ${n1(by - 430 * sc)}L${n1(cx + 120 * sc)} ${n1(by - 300 * sc)}L${n1(cx + 170 * sc)} ${n1(by)}Z`, `url(#${u}-psd)`, 'stroke="#14205a" stroke-width="5"');
    for (let i = 0; i < 7; i++) { const x0 = cx + (i - 3) * 44 * sc; s += path(`M${n1(x0)} ${n1(by - 20 * sc)}L${n1(x0 + 20 * sc)} ${n1(by - (180 + r() * 180) * sc)}L${n1(x0 + 40 * sc)} ${n1(by - 20 * sc)}Z`, '#d8f6ff', 'opacity=".55"'); }
    for (const d of [-1, 1]) s += path(`M${n1(cx + d * 100 * sc)} ${n1(by - 380 * sc)}L${n1(cx + d * 320 * sc)} ${n1(by - 300 * sc)}L${n1(cx + d * 380 * sc)} ${n1(by - 220 * sc)}L${n1(cx + d * 300 * sc)} ${n1(by - 260 * sc)}L${n1(cx + d * 110 * sc)} ${n1(by - 320 * sc)}Z`, `url(#${u}-ps)`, 'stroke="#14205a" stroke-width="4"');
    s += path(`M${n1(cx - 80 * sc)} ${n1(by - 500 * sc)}L${n1(cx - 60 * sc)} ${n1(by - 600 * sc)}L${n1(cx)} ${n1(by - 640 * sc)}L${n1(cx + 60 * sc)} ${n1(by - 600 * sc)}L${n1(cx + 80 * sc)} ${n1(by - 500 * sc)}L${n1(cx)} ${n1(by - 450 * sc)}Z`, `url(#${u}-ps)`, 'stroke="#14205a" stroke-width="5"');
    for (const d of [-1, 1]) s += ell(cx + d * 28 * sc, by - 552 * sc, 12 * sc, 18 * sc, '#14e0ff') + ell(cx + d * 28 * sc, by - 552 * sc, 34 * sc, 40 * sc, '#14e0ff', `opacity=".5" ${SCR}`);
    for (const [ry, rr, op] of [[by - 300 * sc, 300, 0.9], [by - 300 * sc, 420, 0.6]]) {
      s += ell(cx, ry, rr * sc, rr * 0.28 * sc, 'none', `stroke="#e8fdff" stroke-width="10" opacity="${op}"`);
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, x = cx + Math.cos(a) * rr * sc, y = ry + Math.sin(a) * rr * 0.28 * sc; s += path(`M${n1(x - 8)} ${n1(y)}L${n1(x)} ${n1(y - 26)}L${n1(x + 8)} ${n1(y)}Z`, '#e8fdff', `opacity="${op}"`); }
    }
    return { svg: s, heart: [cx, by - 340 * sc] };
  }

  /* ---------- the six isles ----------
     Each builder returns 4 layers (back → front), the frost overlay, lit-only FX, the always-warm characters,
     and where the beacon and Pip are (the Ignite starts at the beacon, the thaw follows Pip). */
  const PAL = {
    prologue: ['#0b0730', '#3a1270', '#c2297a'], rootshelf: ['#03404a', '#0f8a6a', '#ffcf3a'], saltglass: ['#4a0d5e', '#ff2e7a', '#ffb03a'],
    thunderspire: ['#12052e', '#3b0f86', '#1f6fe0'], lanternquay: ['#020d24', '#0a3d66', '#ff4d5e'], paleheart: ['#06103a', '#2a5ab8', '#bfe8ff']
  };
  const LEAF = { trunk: '#6a2a1a', leaf: '#0fae58', leafHi: '#8aff5a', bloom: '#ff2e8a' };
  const B = {};
  B.prologue = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += stars(r, 110, 560) + glow(u, 1200, 840, 760, 'gold', 0.7);
    L[0] += isle(u, r, 240, 430, 150, 110, { top: '#2a6a8a', rockTop: '#4a2a8a', rockBot: '#2a1258' }, { far: true }).svg;
    L[0] += isle(u, r, 700, 360, 110, 90, { top: '#2a6a8a', rockTop: '#4a2a8a', rockBot: '#2a1258' }, { far: true }).svg;
    L[0] += cloudBank(r, 790, 60, '#6a1f8a') + cloudBank(r, 845, 50, '#b0307a');
    const big = isle(u, r, 1130, 640, 540, 300, { top: '#14b08a', rockTop: '#7a3ab8', rockBot: '#2a1452', rim: '#ff7a4d' });
    const bx = 1150, bt = big.topAt(bx);
    let tw = path(`M${n1(bx - 66)} ${n1(bt + 4)}L${n1(bx - 40)} ${n1(bt - 380)}H${n1(bx + 40)}L${n1(bx + 66)} ${n1(bt + 4)}Z`, '#fff3e6', ink(4));
    for (let i = 0; i < 4; i++) { const y0 = bt - (50 + i * 86); tw += path(`M${n1(bx - 62 + i * 6)} ${n1(y0)}H${n1(bx + 62 - i * 6)}L${n1(bx + 60 - i * 6)} ${n1(y0 - 34)}H${n1(bx - 60 + i * 6)}Z`, '#ff2e4d', ink(2.5)); }
    tw += path(`M${n1(bx - 62)} ${n1(bt - 380)}h124v-16h-124Z`, '#3a2450', ink(3));
    const bc = beacon(bx, bt - 396, 30, { basinOnly: true });
    L[1] += big.svg + tw + bc.svg;
    L[2] += paleWave(u, r, 330, 1);
    const fg = isle(u, r, 480, 700, 460, 240, { top: '#14b08a', rockTop: '#7a3ab8', rockBot: '#2a1452', rim: '#ff7a4d' });
    L[3] += fg.svg;
    const px = 600, py = fg.topAt(600) + 2, sx = 440, sy = fg.topAt(440) + 2;
    // Sol pours her flame into Pip's blade
    const stream = `M${sx + 70} ${n1(sy - 230)}Q${n1((sx + px) / 2 + 30)} ${n1(sy - 330)} ${px + 50} ${n1(py - 96)}`;
    const warm = sol(sx, sy, 1.9, o) + line(stream, '#ff6200', 26, `opacity=".6" ${SCR}`) + line(stream, '#ffd23a', 12) + line(stream, '#fffbe0', 4) + pip(px, py, 2.1, 'look', true, o);
    return { L, frost: big.frost + fg.frost, lit: beaconFire(u, bc.fire[0], bc.fire[1], 1.2, o.t) + glow(u, bx, bt - 380, 900, 'gold', 0.45), warm, beacon: bc.fire, pip: [px, py] };
  };
  B.rootshelf = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += glow(u, 300, 160, 520, 'gold', 0.85);
    L[0] += ridge(r, -20, 1640, 560, 170, 80, '#0e7a62') + ridge(r, -20, 1640, 640, 120, 70, '#0a6650');
    L[0] += isle(u, r, 1380, 470, 160, 120, { top: '#18c060', rockTop: '#2a8a6a', rockBot: '#1a6a5a' }, { far: true }).svg;
    L[0] += rootArch(r, [[-60, 60], [260, 150], [560, 70], [900, 40]], 64, 10, '#8a2e1a', '#ff9a3c');
    L[0] += rootArch(r, [[-40, 330], [300, 170], [700, 250], [1040, 120], [1660, 200]], 58, 16, '#9a3a1e', '#ffb03a');
    L[0] += rootArch(r, [[1700, 40], [1420, 150], [1260, 360], [1300, 560]], 46, 8, '#8a2e1a', '#ff9a3c');
    for (let i = 0; i < 9; i++) { const vx = 80 + i * 170 + r() * 60; L[0] += line(`M${n1(vx)} ${n1(250 + r() * 40)}q14 ${n1(60 + r() * 60)} 0 ${n1(130 + r() * 90)}`, '#0a9a4a', 4) + circ(vx, 380 + r() * 60, 6, '#ff2e8a', ink(1.5)); }
    L[0] += cloudBank(r, 790, 60, '#3fd8a8') + cloudBank(r, 840, 50, '#9ff5c8');
    const m1 = isle(u, r, 980, 690, 360, 200, { top: '#16c060', rockTop: '#c2562a', rockBot: '#5a1e12' });
    const bc = beacon(870, m1.topAt(870), 150, { stone: '#ffe9d6', band: '#ff2e8a' });
    L[1] += m1.svg + tree(r, 1060, m1.topAt(1060), 1.3, LEAF) + bc.svg;
    L[1] += `<rect x="1110" y="${n1(m1.topAt(1110) + 10)}" width="34" height="260" fill="url(#${u}-fall)" opacity=".9"/>`;
    L[2] += mothgale(u, 1180, 250, 0.95);
    const fg = isle(u, r, 360, 690, 560, 260, { top: '#16c060', rockTop: '#c2562a', rockBot: '#5a1e12' });
    L[3] += fg.svg + tree(r, 200, fg.topAt(200), 1.5, LEAF);
    for (let i = 0; i < 12; i++) { const x = 120 + r() * 500; L[3] += circ(x, fg.topAt(x) - 4, 5 + r() * 4, i % 3 ? '#ff2e8a' : '#ffd23a', ink(1.5)); }
    const px = 430, py = fg.topAt(430) + 2;
    return { L, frost: m1.frost + fg.frost, lit: beaconFire(u, bc.fire[0], bc.fire[1], 0.9, o.t) + glow(u, 870, 500, 700, 'gold', 0.35),
      warm: wisp(310, py - 170, 1.1, o) + pip(px, py, 2.2, 'look', false, o), beacon: bc.fire, pip: [px, py] };
  };
  B.saltglass = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += glow(u, 1180, 560, 520, 'gold', 0.9) + circ(1180, 560, 130, '#fff3a0');
    L[0] += ridge(r, -20, 1640, 610, 90, 90, '#ff6f8a') + ridge(r, -20, 1640, 680, 80, 80, '#ff4f74');
    L[1] += glasswyrm(u, r, 560, 1500, 740, 250, 1.0);
    L[2] += ridge(r, -20, 1640, 770, 60, 80, '#e8355f') + crystal(r, 1460, 780, 0.9, `url(#${u}-glass)`) + crystal(r, 80, 770, 0.7, `url(#${u}-glass)`);
    const fg = isle(u, r, 420, 720, 520, 230, { top: '#ffb38a', rockTop: '#ff5a6e', rockBot: '#7a1f4a', rim: '#ffe23a' });
    const bc = beacon(230, fg.topAt(230), 150, { stone: '#e8fdff', band: '#2fe0e8' });
    L[3] += fg.svg + crystal(r, 640, fg.topAt(640) + 6, 0.7, `url(#${u}-glass)`) + bc.svg;
    const px = 470, py = fg.topAt(470) + 2;
    const lash = `M${px + 40} ${n1(py - 70)}Q620 ${n1(py - 320)} 760 180`;
    return { L, frost: fg.frost + path('M-20 712Q400 690 820 708T1640 700V730H-20Z', '#e8fdff', 'opacity=".8"'), lit: beaconFire(u, bc.fire[0], bc.fire[1], 1, o.t),
      warm: line(lash, '#ff6200', 16, `opacity=".55" ${SCR}`) + line(lash, '#ffd23a', 6) + circ(760, 180, 16, 'none', 'stroke="#ffd23a" stroke-width="6"') + wisp(340, py - 180, 1.1, o) + pip(px, py, 2.1, 'look', false, o),
      beacon: bc.fire, pip: [px, py] };
  };
  B.thunderspire = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += cloudBank(r, 120, 90, '#2a1470', true);
    L[0] += spire(r, 220, 900, 260, 640, '#4a3ab0') + spire(r, 1420, 900, 300, 700, '#4a3ab0') + spire(r, 760, 900, 200, 520, '#5a4ac8');
    L[0] += bolt(r, 760, 160, 380, 6) + glow(u, 760, 270, 300, 'cold', 0.5);
    L[0] += cloudBank(r, 800, 60, '#3a2aa0') + cloudBank(r, 850, 50, '#5a4ad8');
    L[1] += spire(r, 380, 960, 260, 560, '#2a1a7a', '#49e6ff') + spire(r, 1240, 960, 280, 600, '#2a1a7a', '#49e6ff');
    let bx = 430;
    while (bx < 1190) { const bw = 60 + r() * 30; L[1] += `<rect x="${n1(bx)}" y="${n1(470 + r() * 8)}" width="${n1(bw)}" height="46" rx="6" fill="#5a4ab8" ${ink(3)}/>` + line(`M${n1(bx + 6)} 474h${n1(bw - 12)}`, '#49e6ff', 3, 'opacity=".8"'); bx += bw + 6; }
    L[2] += stormhorn(u, r, 830, 350, 0.95);
    const fg = isle(u, r, 1240, 760, 520, 220, { top: '#6a5ae8', rockTop: '#3a2a9a', rockBot: '#160f3a', rim: '#49e6ff' });
    const bc = beacon(1430, fg.topAt(1430), 170, { stone: '#e8e2ff', band: '#ffe23a' });
    L[3] += fg.svg + bc.svg;
    const px = 1170, py = fg.topAt(1170) + 2;
    return { L, frost: fg.frost + path('M430 466h760v10h-760Z', '#f4fdff'), lit: beaconFire(u, bc.fire[0], bc.fire[1], 1, o.t) + glow(u, 830, 350, 420, 'cold', 0.35),
      warm: wisp(1300, py - 190, 1.1, o) + pip(px, py, 2.1, 'stand', true, o), beacon: bc.fire, pip: [px, py] };
  };
  B.lanternquay = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += glow(u, 800, 560, 640, 'gold', 0.55);
    L[0] += ridge(r, -20, 1640, 520, 60, 70, '#3a1a6a');
    for (let i = 0; i < 22; i++) L[0] += `<rect x="${n1(60 + r() * 1480)}" y="${n1(470 + r() * 40)}" width="8" height="10" fill="${['#ff7a1a', '#14e0ff', '#ff2e8a'][i % 3]}"/>`;
    L[0] += `<rect x="-20" y="540" width="1640" height="380" fill="url(#${u}-sea)"/>`;
    for (let i = 0; i < 46; i++) { const x = r() * 1600, y = 560 + r() * 330; L[0] += line(`M${n1(x)} ${n1(y)}h${n1(20 + r() * 60)}`, ['#ff7a1a', '#ff4d6d', '#14e0ff'][i % 3], 3, `opacity="${n1(0.35 + r() * 0.4)}"`); }
    const lj = lampjaw(u, 1060, 640, 1.0);
    L[2] += lj.svg;
    L[1] += stiltHouse(170, 620, 1.1, '#c2267a', '#5a1270') + stiltHouse(1480, 600, 0.9, '#6a2cc8', '#2a1270');
    L[3] += `<rect x="-20" y="700" width="780" height="34" fill="#7a2a3a" ${ink(4)}/>`;
    for (let i = 0; i < 6; i++) L[3] += `<rect x="${20 + i * 130}" y="730" width="22" height="190" fill="#4a1a2a" ${ink(3)}/>`;
    const bc = beacon(700, 700, 160, { stone: '#ffe9f0', band: '#14e0ff' });
    L[3] += bc.svg + line('M600 700q-30 -80 10 -150t-10 -140', INK, 16) + line('M600 700q-30 -80 10 -150t-10 -140', '#16c060', 10);
    let lit = beaconFire(u, bc.fire[0], bc.fire[1], 1, o.t) + glow(u, lj.lure[0], lj.lure[1], 220, 'hot', 0.8);
    for (const [x0, x1, y0, sag] of [[-20, 700, 120, 90], [640, 1640, 90, 110]]) {
      L[3] += line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 + sag * 2} ${x1} ${y0}`, '#1a0a2a', 3);
      for (let i = 1; i < 7; i++) { const t = i / 7, x = lerp(x0, x1, t), y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0; L[3] += lanternBody(x, y + 18, 1.1, i % 2 ? '#ff7a1a' : '#ff4d6d'); lit += glow(u, x, y + 18, 70, 'hot', 0.8); }
    }
    for (const [x, y] of [[610, 410], [570, 520], [628, 470]]) { L[3] += circ(x, y, 16, '#ff2e8a', ink(3)); lit += glow(u, x, y, 40, 'hot', 0.6); }
    let frost = path('M-20 702h780v8h-780Z', '#f4fdff');
    const fr = rng(77);
    for (let i = 0; i < 14; i++) frost += ell(60 + fr() * 1500, 600 + fr() * 280, 40 + fr() * 90, 6 + fr() * 8, '#e8fdff', 'opacity=".85"');
    const px = 470, py = 700;
    return { L, frost, lit, warm: wisp(340, 520, 1.1, o) + pip(px, py, 2.1, 'look', false, o), beacon: bc.fire, pip: [px, py] };
  };
  B.paleheart = (u, r, o) => {
    const L = ['', '', '', ''];
    L[0] += stars(r, 80, 420);
    for (let i = 0; i < 3; i++) L[0] += line(`M-40 ${160 + i * 50}C400 ${60 + i * 40} 900 ${260 + i * 30} 1640 ${120 + i * 60}`, ['#14e0ff', '#5affc8', '#7a8aff'][i], 40 - i * 8, `opacity=".22" ${SCR}`);
    L[0] += ridge(r, -20, 1640, 600, 120, 80, '#5a8ad8') + ridge(r, -20, 1640, 680, 90, 80, '#3a6ac8');
    const tx = 1060;
    let tw = path(`M${tx - 110} 900L${tx - 62} 210H${tx + 62}L${tx + 110} 900Z`, '#d8f0ff', 'stroke="#14205a" stroke-width="5"');
    for (let i = 0; i < 18; i++) { const y = 260 + i * 34, x = tx - 66 - i * 2.4 + r() * 6; tw += path(`M${n1(x)} ${y}l10 ${n1(30 + r() * 40)}l10 -${n1(30 + r() * 10)}Z`, '#ffffff', 'opacity=".9"'); }
    tw += path(`M${tx - 70} 210h140v-24h-140Z`, '#5a8ad8', 'stroke="#14205a" stroke-width="4"');
    const bc = beacon(tx, 186, 30, { basinOnly: true, basin: '#2a4a8a' });
    L[1] += tw + bc.svg;
    const ps = paleSol(u, r, 1060, 820, 0.95);
    L[2] += ps.svg;
    const fg = isle(u, r, 400, 730, 560, 240, { top: '#eaf8ff', rockTop: '#8fc0ec', rockBot: '#2a4a8a', rim: '#ffffff', lip: '#ffffff' });
    L[3] += fg.svg;
    const px = 420, py = fg.topAt(420) + 2, ax = 640, ay = fg.topAt(640);
    // the ember in Pale Sol's chest stays warm in every state; Flicker rings sit by Pip
    let warm = glow(u, ps.heart[0], ps.heart[1], 120, 'hot', 0.95) + flame(ps.heart[0], ps.heart[1] + 20, 34, 56, { t: o.t, seed: 41, sides: 1 });
    for (const [x, y] of [[ax, ay - 90], [ax + 200, ay - 260]]) warm += ell(x, y, 46, 80, 'none', `stroke="#ff6200" stroke-width="14" opacity=".7" ${SCR}`) + ell(x, y, 46, 80, 'none', 'stroke="#ffe35c" stroke-width="5"');
    warm += wisp(290, py - 180, 1.1, o) + pip(px, py, 2.1, 'look', false, o);
    return { L, frost: fg.frost, lit: beaconFire(u, bc.fire[0], bc.fire[1], 1.3, o.t) + glow(u, tx, 300, 1100, 'gold', 0.55), warm, beacon: bc.fire, pip: [px, py] };
  };

  /* ---------- the Ignite: one function gives every moving part at progress p, so scene() and ignite() agree ---------- */
  const SHARDS = (() => { const r = rng(9), a = []; for (let i = 0; i < 46; i++) a.push([r() * Math.PI * 2, 80 + r() * 1300, 10 + r() * 26]); return a; })();
  function blastAt(p, bx, by) {
    p = cl(p);
    const R = (1 - (1 - p) * (1 - p)) * 2100, kick = p < 0.5 ? Math.sin(p / 0.5 * Math.PI) : 0, sh = Math.pow(1 - p, 2), live = p > 0 && p < 1;
    // near layers kick and shake more than far ones: the blast travels through the parallax
    const tf = [0.25, 0.5, 0.7, 1].map((k, i) => { const sc = 1 + 0.045 * k * kick, dx = Math.sin(p * 61 + i) * sh * 24 * k, dy = Math.cos(p * 47 + i) * sh * 16 * k; return `translate(${n1(bx * (1 - sc) + dx)} ${n1(by * (1 - sc) + dy)}) scale(${sc.toFixed(4)})`; });
    const sd = SHARDS.map(([a, d0]) => { if (R < d0) return [0, `translate(${bx} ${by})`]; const k = cl((R - d0) / 600), d = d0 + (R - d0) * 0.55; return [1 - k, `translate(${n1(bx + Math.cos(a) * d)} ${n1(by + Math.sin(a) * d)}) rotate(${n1(a * 57 + k * 400)})`]; });
    return { R, tf, w: 70 * (1 - p) + 8, live, flash: live && p < 0.1 ? 0.85 * (1 - p / 0.1) : 0, sd, op: live ? [0.55 * (1 - p), 1 - p * 0.8, 0.6 * (1 - p)] : [0, 0, 0] };
  }

  /* compose a board in one of the four states */
  function scene(id, o = {}) {
    const u = o.uid || id, r = rng(o.seed || id.length * 97 + 11);
    const state = o.state || 'ablaze';
    const b = B[id](u, r, { t: o.t || 0, form: o.form });
    const [bx, by] = b.beacon, [px, py] = b.pip;
    const bl = state === 'blast' ? blastAt(o.blast ?? 0, bx, by) : null;
    const tfa = i => bl ? ` class="bL${i}" transform="${bl.tf[i]}"` : '';
    const layers = b.L.map((l, i) => `<g id="${u}-L${i}">${i === 0 ? `<rect x="-200" y="-200" width="2000" height="1300" fill="url(#${u}-sky)"/>` : ''}${l}</g>`).join('');
    const world = () => b.L.map((_, i) => `<use href="#${u}-L${i}"${tfa(i)}/>`).join('');
    let s = defs(u, PAL[id]) + `<defs>${grad(u + '-fall', ['#e8fdff', 'rgba(160,240,255,0)'])}${grad(u + '-sea', ['#0a4a6a', '#041a2e', '#020b1a'])}${grad(u + '-glass', ['#9ffff0', '#2fe0e8', '#1a7bff'])}${layers}</defs>`;
    if (state === 'ablaze') s += `<g filter="url(#${u}-sat)">${world()}</g>` + b.lit;
    else {
      const thaw = state === 'kindled' ? circ(px, py - 60, 330, `url(#${u}-thawG)`) : bl ? circ(bx, by, bl.R, `url(#${u}-thawG)`, 'class="bThaw"') : '';
      s += `<mask id="${u}-thaw" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2000" height="1300"><rect x="-200" y="-200" width="2000" height="1300" fill="#000"/>${thaw}</mask>`;
      s += `<g filter="url(#${u}-pale)">${world()}</g><g${tfa(3)}>${b.frost}</g>`;
      if (state !== 'pale') s += `<g mask="url(#${u}-thaw)"><g filter="url(#${u}-sat)">${world()}</g>${bl ? b.lit : ''}</g>`;
      if (state === 'kindled') s += circ(px, py - 60, 320, 'none', `stroke="#e8fdff" stroke-width="18" opacity=".45" filter="url(#${u}-soft)"`);
      if (bl) {
        s += circ(bx, by, bl.R, 'none', `class="bR0" stroke="#ff6200" stroke-width="${n1(bl.w * 2.2)}" opacity="${n1(bl.op[0])}" ${SCR}`);
        s += circ(bx, by, bl.R, 'none', `class="bR1" stroke="#fff3c0" stroke-width="${n1(bl.w)}" opacity="${n1(bl.op[1])}" filter="url(#${u}-soft)"`);
        s += circ(bx, by, bl.R * 0.82, 'none', `class="bR2" stroke="#ffd23a" stroke-width="${n1(bl.w * 0.5)}" opacity="${n1(bl.op[2])}" ${SCR}`);
        s += SHARDS.map(([, , sz], i) => `<path class="bS" transform="${bl.sd[i][1]}" opacity="${n1(bl.sd[i][0])}" d="M${n1(-sz)} 0L0 ${n1(-sz * 0.4)}L${n1(sz)} 0L0 ${n1(sz * 0.5)}Z" fill="#e8fdff" stroke="#3f8cff" stroke-width="2"/>`).join('');
        s += `<rect class="bFl" x="-200" y="-200" width="2000" height="1300" fill="#fff3d0" opacity="${n1(bl.flash)}"/>`;
      }
    }
    s += `<g${tfa(3)}>${b.warm}</g>`;
    s += `<rect x="-200" y="-200" width="2000" height="1300" fill="url(#${u}-vig)"/>`;
    return `<g data-bx="${n1(bx)}" data-by="${n1(by)}" data-px="${n1(px)}" data-py="${n1(py)}">${s}</g>`;
  }
  /* move a 'blast' board to progress p without re-rendering it */
  function ignite(svg, p) {
    const g = svg.querySelector('[data-bx]');
    if (!g) return;
    const bl = blastAt(p, +g.dataset.bx, +g.dataset.by), set = (sel, k, v) => svg.querySelectorAll(sel).forEach(e => e.setAttribute(k, v));
    for (let i = 0; i < 4; i++) set('.bL' + i, 'transform', bl.tf[i]);
    set('.bThaw', 'r', n1(bl.R));
    [[2.2, 1], [1, 1], [0.5, 0.82]].forEach(([m, rr], i) => { set('.bR' + i, 'r', n1(bl.R * rr)); set('.bR' + i, 'stroke-width', n1(bl.w * m)); set('.bR' + i, 'opacity', n1(bl.op[i])); });
    svg.querySelectorAll('.bS').forEach((e, i) => { e.setAttribute('opacity', n1(bl.sd[i][0])); e.setAttribute('transform', bl.sd[i][1]); });
    set('.bFl', 'opacity', n1(bl.flash));
  }

  /* ---------- the overlay: embers when lit, snow when frozen ---------- */
  function sparks(id, o = {}) {
    const r = rng(id.length * 13 + 5), t = o.t || 0, state = o.state || 'ablaze', anim = !!o.anim, p = o.blast ?? 0;
    const lit = state === 'ablaze' || (state === 'blast' && p > 0.3);
    let s = '';
    const n = lit ? 70 : state === 'kindled' ? 26 : 0;
    for (let i = 0; i < n; i++) {
      const x0 = r() * 1600, sp = 50 + r() * 120, ph = r(), sz = 2 + r() * 4, col = ['#fff3b0', '#ffd23a', '#ff8a1f', '#ff3d1f'][i % 4], d = 3 + r() * 4, dx = (r() - 0.5) * 120, dl = r() * 6;
      if (anim) { s += `<ellipse class="emb" cx="${n1(x0)}" cy="${n1(500 + ph * 420)}" rx="${n1(sz * 0.6)}" ry="${n1(sz * 1.5)}" fill="${col}" style="--d:${n1(d)}s;--dx:${n1(dx)}px;animation-delay:-${n1(dl)}s"/>`; continue; }
      const H = 1000, y = 950 - ((t * sp + ph * H) % H), x = x0 + Math.sin(t * 1.4 + i) * 24;
      s += ell(x, y, sz * 0.6, sz * 1.5, col, `opacity="${n1(cl(0.25 + (y / 900) * 0.8))}"`);
    }
    if (state === 'pale' || state === 'kindled' || (state === 'blast' && p < 0.3)) for (let i = 0; i < 90; i++) {
      const x0 = r() * 1700, sp = 30 + r() * 60, ph = r(), sz = 1.5 + r() * 3.5, d = 7 + r() * 8, dx = -60 - r() * 80, dl = r() * 14;
      if (anim) { s += `<circle class="snow" cx="${n1(x0)}" cy="${n1(-20 - ph * 200)}" r="${n1(sz)}" fill="#f4fdff" style="--d:${n1(d)}s;--dx:${n1(dx)}px;animation-delay:-${n1(dl)}s"/>`; continue; }
      const H = 1000, y = ((t * sp + ph * H) % H) - 50, x = x0 - y * 0.12 + Math.sin(t + i) * 10;
      s += circ(x, y, sz, '#f4fdff', `opacity="${n1(0.5 + ph * 0.5)}"`);
    }
    return s;
  }

  /* ---------- the forge: blades and Mauls ---------- */
  const MAT = {
    driftwood: { a: '#e0a868', b: '#8a4a22', guard: '#8a4a22', edge: 'rgba(255,240,210,.6)' },
    steel: { a: '#f4f8ff', b: '#7a8ab8', guard: '#3a3a7a', edge: '#ffffff' },
    platinum: { a: '#ffffff', b: '#c8b8ff', guard: '#8a6ae8', edge: '#ffffff' },
    lanternglass: { a: '#fff2a0', b: '#ff6a00', guard: '#c2420a', edge: '#fffbe0' }
  };
  const GEM = { ember: '#ff5a1a', frost: '#2fd8ff', storm: '#ffe23a', edge: '#e8e4ff', knack: '#3ae88a' };
  function socket(x, y, p, kind) {
    let s = circ(x, y, 15, '#20142e', ink(3));
    if (!p) return s + circ(x, y, 7, '#3a2a50');
    if (kind === 'element') s += circ(x, y, 26, GEM[p], `opacity=".55" ${SCR}`) + circ(x, y, 11, GEM[p], ink(2));
    else if (kind === 'edge') s += path(`M${x} ${y - 12}L${x + 11} ${y}L${x} ${y + 12}L${x - 11} ${y}Z`, GEM.edge, ink(2));
    else s += `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="5" fill="${GEM.knack}" ${ink(2)}/>`;
    return s;
  }
  function blade(frame, matId, slots, o = {}) {
    const u = o.uid || 'bl', m = MAT[matId] || MAT.driftwood, kinds = o.kinds || {}, rank = o.rank || 1, t = o.t || 0, r = rng(7);
    const nSlots = { driftwood: 1, steel: 2, platinum: 3, lanternglass: 4 }[matId] || 1;
    const el = slots.find(p => kinds[p] === 'element');
    const cx = frame === 'maul' ? 515 : 420;
    let s = `<defs>${grad(u + '-m', [m.a, m.b])}${rad(u + '-aura', [[0, el ? GEM[el] : '#fff', 0.7], [1, el ? GEM[el] : '#fff', 0]])}${rad(u + '-hot', [[0, '#fffbe8', 1], [0.3, '#ffb020', 0.7], [1, '#ff2010', 0]])}<filter id="${u}-heat" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.1" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></defs>`;
    if (el) s += ell(cx, 120, 300 + rank * 30, 100 + rank * 14, `url(#${u}-aura)`, SCR);
    if (matId === 'lanternglass') s += ell(cx, 120, 260, 80, `url(#${u}-hot)`, `opacity=".6" ${SCR}`);
    const x0 = frame === 'maul' ? 430 : 260, x1 = frame === 'maul' ? 600 : 590;
    if (el === 'ember') { let f = ''; const k = 4 + rank * 2; for (let i = 0; i < k; i++) f += flame(x0 + i * ((x1 - x0) / k), 112, 26 + rank * 6, 40 + rank * 18 + (i % 2) * 14, { t, seed: 50 + i, sides: 1, lean: -0.35 }); s += `<g filter="url(#${u}-heat)">${f}</g>`; }
    if (el === 'storm') for (let i = 0; i < 2 + rank; i++) s += bolt(r, x0 + 30 + i * ((x1 - x0 - 30) / (2 + rank)), 30, 210, 3, '#ffe23a');
    const sockets = [];
    if (frame === 'maul') {
      s += `<rect x="40" y="108" width="400" height="24" rx="12" fill="${matId === 'lanternglass' ? '#c2420a' : '#5a2a1a'}" ${ink(3)}/>`;
      for (let i = 0; i < 5; i++) s += line(`M${80 + i * 28} 110l14 20`, 'rgba(23,14,38,.5)', 3);
      s += `<rect x="420" y="40" width="190" height="160" rx="34" fill="url(#${u}-m)" ${ink(4)}/><rect x="440" y="100" width="150" height="40" rx="10" fill="${m.guard}" ${ink(3)}/>`;
      s += line('M440 56q80 -10 150 4', m.edge, 6, 'opacity=".85"');
      for (let i = 0; i < nSlots; i++) sockets.push([458 + i * 38, 120]);
    } else {
      s += path('M40 120q-4 -22 14 -26q16 4 14 26q-2 20 -14 22q-14 -2 -14 -22z', m.guard, ink(3));
      s += `<rect x="62" y="106" width="118" height="28" rx="12" fill="#2a1238" ${ink(3)}/>`;
      for (let i = 0; i < 6; i++) s += line(`M${74 + i * 18} 108l10 24`, '#ff2e63', 3);
      s += path('M176 56Q206 82 200 120Q206 158 176 184Q236 176 238 120Q236 64 176 56Z', m.guard, ink(3.5));
      s += path('M236 98Q420 70 620 118Q420 168 236 142Q226 120 236 98Z', `url(#${u}-m)`, ink(4));
      s += line('M250 120Q420 112 560 118', 'rgba(23,14,38,.3)', 3) + line('M252 102Q420 78 600 116', m.edge, 4, 'opacity=".95"');
      if (matId === 'driftwood') for (let i = 0; i < 4; i++) s += line(`M${270 + i * 70} ${108 + (i % 2) * 8}q30 6 60 0`, 'rgba(90,40,20,.55)', 2.5);
      if (matId === 'platinum') for (const [x, y] of [[380, 96], [520, 112], [300, 132]]) s += path(`M${x} ${y - 10}l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3z`, '#fff');
      for (const y of { 1: [120], 2: [96, 144], 3: [86, 120, 154], 4: [78, 106, 134, 162] }[nSlots]) sockets.push([210, y]);
    }
    sockets.forEach(([x, y], i) => { s += socket(x, y, slots[i], kinds[slots[i]]); });
    if (el === 'frost') { const k = 5 + rank * 2; for (let i = 0; i < k; i++) { const x = x0 + 10 + i * ((x1 - x0 - 20) / k), y = 100 + (i % 3) * 14, h = 16 + rank * 8 + r() * 10; s += path(`M${n1(x - 6)} ${y}L${n1(x)} ${n1(y - h)}L${n1(x + 6)} ${y}Z`, '#e8fdff', 'stroke="#2f8cff" stroke-width="2"'); } }
    if (el === 'ember') for (let i = 0; i < 10 * rank; i++) s += circ(x0 + r() * (x1 - x0 + 40), 20 + r() * 80, 2 + r() * 3, i % 2 ? '#ffd23a' : '#ff6200', `opacity="${n1(0.5 + r() * 0.5)}"`);
    if (rank === 3) s += ell(cx, 120, 330, 112, 'none', `stroke="${el ? GEM[el] : '#ffd23a'}" stroke-width="4" stroke-dasharray="4 14" opacity=".8"`);
    return s;
  }

  /* ---------- path space: the Uncharted-in-2.5D view ----------
     The game simulates a flat 2D lane; a room can map that lane along a 3D path. bend 0 = the lane as the 2D
     simulation sees it, bend 1 = wound round the Great Beacon as the camera sees it; s = Pip's place; yaw = orbit. */
  function spiral(o = {}) {
    const u = o.uid || 'sp', b = cl(o.bend ?? 1), sp = o.s ?? 0.3, yaw = o.yaw ?? 0;
    const CX = 800, R = 300, TR = 120, TURNS = 1.75, N = 220, e = b * b * (3 - 2 * b);
    const gaps = [[0.22, 0.245], [0.5, 0.52], [0.74, 0.765]], inGap = t => gaps.some(([a, c]) => t > a && t < c);
    const P = t => {
      const fx = lerp(110, 1490, t), fy = lerp(800, 170, t) - Math.sin(t * Math.PI * 6) * 18;
      const th = t * TURNS * Math.PI * 2 - Math.PI / 2 + yaw;
      const hx = CX + Math.sin(th) * R, hy = lerp(830, 150, t) + Math.cos(th) * R * 0.18, z = Math.cos(th);
      return { x: lerp(fx, hx, e), y: lerp(fy, hy, e), z: lerp(1, z, e), th };
    };
    const tower = e > 0.02;
    let bInk = '', bFill = '', fInk = '', fFill = '', s = '';
    s += `<defs>${grad(u + '-sky', ['#12062e', '#5a1680', '#ff5a3a'])}${grad(u + '-tw', ['#c8b8e8', '#fff8f0', '#9a88c8'], 1, 0)}${grad(u + '-fog', ['rgba(255,120,60,0)', 'rgba(255,120,60,.55)'])}
${rad(u + '-hot', [[0, '#fffbe8', 1], [0.25, '#ffd23a', 0.8], [0.6, '#ff6200', 0.3], [1, '#ff2010', 0]])}</defs>`;
    s += `<rect width="1600" height="900" fill="url(#${u}-sky)"/>`;
    const rs = rng(3);
    for (let i = 0; i < 70; i++) s += circ(rs() * 1600, rs() * 420, 1 + rs() * 2, '#fff', `opacity="${n1(0.3 + rs() * 0.6)}"`);
    if (e < 0.98) {
      let g = '';
      for (let x = 100; x <= 1500; x += 100) g += `M${x} 120V860`;
      for (let y = 140; y <= 860; y += 80) g += `M100 ${y}H1500`;
      s += `<path d="${g}" stroke="#ffffff" stroke-width="1.5" opacity="${n1(0.22 * (1 - e))}" fill="none"/>`;
    }
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N;
      if (inGap((t0 + t1) / 2)) continue;
      const a = P(t0), c = P(t1), z = (a.z + c.z) / 2, w = 30 * (0.78 + 0.22 * z), sh = (z + 1) / 2;
      const col = `rgb(${Math.round(lerp(140, 255, sh))},${Math.round(lerp(60, 150, sh))},${Math.round(lerp(40, 60, sh))})`;
      const ik = `<path d="M${n1(a.x)} ${n1(a.y)}L${n1(c.x)} ${n1(c.y)}" stroke="${INK}" stroke-width="${n1(w + 8)}" stroke-linecap="round"/>`;
      const fl = `<path d="M${n1(a.x)} ${n1(a.y)}L${n1(c.x)} ${n1(c.y)}" stroke="${col}" stroke-width="${n1(w)}" stroke-linecap="round"/>`;
      if (tower && z < 0) { bInk += ik; bFill += fl; } else { fInk += ik; fFill += fl; }
    }
    let back = bInk + bFill, front = fInk + fFill;
    for (const [g0] of gaps) { const q = P(g0 - 0.004), piece = `<path d="M${n1(q.x - 10)} ${n1(q.y + 18)}l14 22l10 -16z" fill="#c2562a" ${ink(2)}/>`; if (tower && q.z < 0) back += piece; else front += piece; }
    const pp = P(sp), pipSvg = pip(pp.x, pp.y - 16, 1.6 * (0.8 + 0.2 * pp.z), 'run', tower && Math.cos(pp.th) < 0 ? false : (e > 0.5 && Math.sin(pp.th) > 0), { blade: true });
    if (tower && pp.z < 0) back += pipSvg; else front += pipSvg;
    s += back;
    if (tower) {
      let t = `<g opacity="${n1(Math.min(1, e * 1.6))}">`;
      t += circ(CX, 60, 300, `url(#${u}-hot)`, SCR);
      t += `<path d="M${CX - TR} 900L${CX - TR * 0.82} 110H${CX + TR * 0.82}L${CX + TR} 900Z" fill="url(#${u}-tw)" ${ink(4)}/>`;
      for (let i = 0; i < 4; i++) { const y = 820 - i * 190, w0 = TR - (900 - y) / 790 * TR * 0.18; t += `<path d="M${n1(CX - w0)} ${y}Q${CX} ${y + 26} ${n1(CX + w0)} ${y}L${n1(CX + w0 * 0.99)} ${y - 70}Q${CX} ${y - 44} ${n1(CX - w0 * 0.99)} ${y - 70}Z" fill="#ff2e4d" ${ink(2.5)}/>`; }
      t += `<path d="M${CX - 112} 110h224v-26h-224Z" fill="#3a2450" ${ink(3)}/>`;
      t += flame(CX, 90, 150, 190, { seed: 5, sides: 3 });
      s += t + '</g>';
    }
    s += front + `<rect y="640" width="1600" height="260" fill="url(#${u}-fog)"/>`;
    return s;
  }

  /* ---------- Emberhold: the hub grows as villages come home ---------- */
  function hub(home, o = {}) {
    const u = o.uid || 'hb', r = rng(17), t = o.t || 0;
    let s = defs(u, ['#1a0a3a', '#7a1a6a', '#ff7a3a']) + `<rect width="1600" height="900" fill="url(#${u}-sky)"/>` + stars(r, 50, 300);
    s += glow(u, 800, 820, 900, 'gold', 0.5) + cloudBank(r, 800, 60, '#8a2a7a') + cloudBank(r, 850, 50, '#c2427a');
    const big = isle(u, r, 800, 640, 1400, 260, { top: '#14b08a', rockTop: '#7a3ab8', rockBot: '#2a1452' });
    s += big.svg;
    const y = x => big.topAt(x);
    // Cinder's forge, always lit (Sol's flame relit it)
    s += path(`M690 ${n1(y(800))}Q690 ${n1(y(800) - 190)} 800 ${n1(y(800) - 200)}Q910 ${n1(y(800) - 190)} 910 ${n1(y(800))}Z`, '#9a3a2a', ink(4));
    s += `<rect x="860" y="${n1(y(800) - 300)}" width="34" height="140" fill="#5a2a2a" ${ink(3)}/>`;
    s += path(`M760 ${n1(y(800))}v-60a40 40 0 0 1 80 0v60Z`, '#20101e', ink(3)) + glow(u, 800, y(800) - 40, 160, 'hot') + flame(800, y(800) - 4, 60, 70, { t, seed: 61, sides: 2 });
    for (let i = 0; i < 12; i++) s += circ(877 + (r() - 0.5) * 40, y(800) - 320 - r() * 200, 2 + r() * 3, i % 2 ? '#ffd23a' : '#ff6200', `opacity="${n1(0.5 + r() * 0.5)}"`);
    const quarter = (i, x, draw) => {
      const g = draw(x, y(x));
      return (Array.isArray(home) ? home[i] : home > i) ? g + glow(u, x, y(x) - 80, 220, 'gold', 0.5) : `<g filter="url(#${u}-pale)" opacity=".85">${g}</g>` + path(`M${x - 130} ${n1(y(x) - 4)}h260v10h-260Z`, '#f4fdff');
    };
    const folk = (x, yy, col) => { let f = ''; for (let k = 0; k < 3; k++) { const fx = x + (k - 1) * 46; f += path(`M${fx - 10} ${n1(yy)}Q${fx - 12} ${n1(yy - 24)} ${fx} ${n1(yy - 28)}Q${fx + 12} ${n1(yy - 24)} ${fx + 10} ${n1(yy)}Z`, col, ink(2)) + circ(fx, yy - 38, 12, '#fff8ec', ink(2)); } return f; };
    s += quarter(0, 230, (x, yy) => tree(r, x - 60, yy, 1.1, LEAF) + tree(r, x + 70, yy, 0.9, { ...LEAF, bloom: '#ffd23a' }) + folk(x, yy, '#16c060'));
    s += quarter(1, 500, (x, yy) => path(`M${x - 90} ${n1(yy)}A90 90 0 0 1 ${x + 90} ${n1(yy)}Z`, '#2fe0e8', ink(4) + ' fill-opacity=".85"') + line(`M${x - 50} ${n1(yy - 40)}q50 -40 100 0`, '#ffffff', 4, 'opacity=".8"') + folk(x, yy, '#1a9bd8'));
    s += quarter(2, 1100, (x, yy) => line(`M${x} ${n1(yy)}V${n1(yy - 300)}`, '#3a2450', 10) + [['#ffe23a', -120, -280], ['#14e0ff', 70, -330], ['#ff2e8a', 140, -230]].map(([c, dx, dy]) => path(`M${x + dx} ${n1(yy + dy)}l30 -34l30 34l-30 40Z`, c, ink(2.5)) + line(`M${x} ${n1(yy - 290)}Q${x + dx / 2} ${n1(yy + dy - 40)} ${x + dx + 30} ${n1(yy + dy + 40)}`, '#fff', 1.5, 'opacity=".7"')).join('') + folk(x + 70, yy, '#6a5ae8'));
    s += quarter(3, 1370, (x, yy) => { let m = ''; for (let k = 0; k < 3; k++) m += `<rect x="${x - 120 + k * 84}" y="${n1(yy - 70)}" width="70" height="70" fill="${['#c2267a', '#6a2cc8', '#0e8a8a'][k]}" ${ink(3)}/>` + path(`M${x - 128 + k * 84} ${n1(yy - 70)}l43 -30l43 30Z`, '#ff7a1a', ink(2.5)); m += line(`M${x - 140} ${n1(yy - 130)}Q${x} ${n1(yy - 80)} ${x + 140} ${n1(yy - 130)}`, '#1a0a2a', 3); for (let k = 1; k < 6; k++) m += lanternBody(x - 140 + k * 47, yy - 110 + Math.sin(k / 6 * Math.PI) * 18, 1, '#ffb43a'); return m + folk(x, yy, '#ff7a1a'); });
    s += wisp(800, y(800) - 300, 1.0, { t }) + pip(640, y(640) + 2, 1.5, 'stand', false, { t });
    return s + `<rect width="1600" height="900" fill="url(#${u}-vig)"/>`;
  }

  /* ---------- the Beacon Map: the route through the open middle ---------- */
  const MAP = { paleheart: [800, 150], saltglass: [470, 420], thunderspire: [1130, 420], lanternquay: [800, 640], rootshelf: [200, 700], emberhold: [1400, 740] };
  const MAPC = { rootshelf: ['#16c060', '#c2562a'], saltglass: ['#ffb38a', '#ff2e7a'], thunderspire: ['#6a5ae8', '#3a2a9a'], lanternquay: ['#c2267a', '#0a3d66'], paleheart: ['#eaf8ff', '#5a8ad8'] };
  const KEYS = [['saltglass', 'thunderspire', '#2fd8ff', 'Frost'], ['thunderspire', 'lanternquay', '#ffe23a', 'Storm'], ['lanternquay', 'saltglass', '#3ae88a', 'Charge']];
  function skymap(o = {}) {
    const u = o.uid || 'mp', r = rng(23), t = o.t || 0, lit = new Set(o.lit || []), order = o.order || [], fl = o.flash || {};
    let s = defs(u, ['#05021a', '#1a0a4a', '#3a1260']) + `<rect width="1600" height="900" fill="url(#${u}-sky)"/>` + stars(r, 160, 900);
    const route = ['rootshelf', ...order, ...(order.length === 3 ? ['paleheart'] : [])];
    for (let i = 1; i < route.length; i++) { const [x0, y0] = MAP[route[i - 1]], [x1, y1] = MAP[route[i]], d = `M${x0} ${y0}Q${(x0 + x1) / 2} ${Math.min(y0, y1) - 120} ${x1} ${y1}`; s += line(d, '#ff6200', 22, `opacity=".45" ${SCR}`) + line(d, '#ffd23a', 6); }
    // the key cycle: each arrow is a Power from one isle that beats the next isle's boss
    for (const [a, b, c, name] of KEYS) {
      const [x0, y0] = MAP[a], [x1, y1] = MAP[b], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, qx = mx + (mx - 800) * 0.5, qy = my + (my - 500) * 0.5, held = lit.has(a);
      s += line(`M${x0} ${y0}Q${n1(qx)} ${n1(qy)} ${x1} ${y1}`, c, held ? 5 : 3, `stroke-dasharray="${held ? '0' : '10 12'}" opacity="${held ? 0.95 : 0.55}"`);
      const ax = lerp(lerp(x0, qx, 0.6), lerp(qx, x1, 0.6), 0.6), ay = lerp(lerp(y0, qy, 0.6), lerp(qy, y1, 0.6), 0.6);
      s += `<g transform="translate(${n1(ax)} ${n1(ay)})"><rect x="-92" y="-24" width="184" height="48" rx="24" fill="#120626" stroke="${c}" stroke-width="4"/><text y="10" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="29" fill="${c}">${name} ×1.5</text></g>`;
    }
    const harden = id => id === 'rootshelf' ? 0 : [...lit].filter(x => x !== 'rootshelf' && x !== 'paleheart' && x !== id).length;
    for (const [id, [x, y]] of Object.entries(MAP)) {
      if (id === 'emberhold') continue;
      const on = lit.has(id), c = MAPC[id], k = id === 'paleheart' ? 1.25 : 1;
      let g = `<path d="M${-110 * k} 0Q${-100 * k} ${-18 * k} 0 ${-20 * k}Q${100 * k} ${-18 * k} ${110 * k} 0L${50 * k} ${60 * k}L0 ${96 * k}L${-50 * k} ${60 * k}Z" fill="${c[1]}" ${ink(4)}/>`;
      g += `<path d="M${-110 * k} 0Q${-100 * k} ${-18 * k} 0 ${-20 * k}Q${100 * k} ${-18 * k} ${110 * k} 0Q0 ${14 * k} ${-110 * k} 0Z" fill="${c[0]}" ${ink(3)}/>`;
      g += `<path d="M-10 -18L-7 -62H7L10 -18Z" fill="#fff3e6" ${ink(2.5)}/><path d="M-22 -62h44l-6 12h-32Z" fill="#3a2450" ${ink(2.5)}/>`;
      const f = fl[id] ?? (on ? 1 : 0);
      const warm = f > 0 ? glow(u, 0, -70, 170 * f, 'gold', 0.9) + flame(0, -60, 34 * f, 70 * f, { t, seed: x, sides: 2 }) : '';
      if (!on) {
        // the Pale hardens the isles you leave: more frost per middle beacon lit elsewhere
        const hz = harden(id);
        g = `<g filter="url(#${u}-pale)">${g}</g><path d="M${-112 * k} -2Q0 ${-26 * k} ${112 * k} -2Q0 ${10 * k} ${-112 * k} -2Z" fill="#f4fdff"/>`;
        for (let i = 0; i < 5 + hz * 4; i++) { const ix = -90 * k + i * (180 * k / (4 + hz * 4)); g += path(`M${n1(ix - 6)} 4L${n1(ix)} ${n1(20 + (i % 3) * 10 + hz * 10)}L${n1(ix + 6)} 4Z`, '#dff8ff'); }
        if (hz) g += circ(0, 10, 150 * k, `url(#${u}-cold)`, `opacity="${n1(0.2 * hz)}"`);
      }
      s += `<g transform="translate(${x} ${y})">${g}${warm}</g>`;
    }
    const [ex, ey] = MAP.emberhold, nv = Math.min(4, [...lit].filter(x => x !== 'paleheart').length);
    s += `<g transform="translate(${ex} ${ey})">${circ(0, -20, 90 + nv * 20, `url(#${u}-gold)`, `opacity="${n1(0.4 + nv * 0.1)}" ${SCR}`)}<path d="M-90 0Q0 -20 90 0L40 50L0 70L-40 50Z" fill="#7a3ab8" ${ink(3)}/>${[...Array(1 + nv)].map((_, i) => `<rect x="${-70 + i * 30}" y="-${30 + (i % 2) * 14}" width="22" height="${30 + (i % 2) * 14}" fill="${['#9a3a2a', '#16c060', '#2fe0e8', '#6a5ae8', '#ff7a1a'][i]}" ${ink(2)}/>`).join('')}</g>`;
    return s + `<rect width="1600" height="900" fill="url(#${u}-vig)"/>`;
  }

  const ART_CSS = `
.live .emb{animation:embRise var(--d) linear infinite}
.live .snow{animation:snowFall var(--d) linear infinite}
@keyframes embRise{0%{transform:translate(0,0);opacity:0}12%{opacity:1}100%{transform:translate(var(--dx),-520px);opacity:0}}
@keyframes snowFall{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(var(--dx),980px);opacity:.2}}
@media (prefers-reduced-motion:reduce){.live .emb,.live .snow{animation:none}}`;

  const api = { scene, ignite, sparks, blade, spiral, hub, skymap, pip, wisp, sol, flame, PAL, ART_CSS, GEM, MAP };
  if (typeof window !== 'undefined') window.DRIFT_ART = api;
})();
