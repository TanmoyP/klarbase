/* DRIFT concept art, drawn in code (placeholder boards, not final art).
   DRIFT_ART.scene(id, {uid, lit}) -> SVG markup for a 1600×900 viewBox.
   DRIFT_ART.blade(frame, material, slots, {uid}) -> SVG markup for a 640×240 viewBox.
   Classes drive the sketch / ink / paint states (see ART_CSS): sky, f (filled shape), far, ol (line), fx (light, paint only). */
(function () {
  const INK = '#231c33';
  const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const n1 = v => Math.round(v * 10) / 10;
  const pt = p => n1(p[0]) + ' ' + n1(p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* smooth path through points with quadratic midpoints */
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
  const path = (d, fill, cls = 'f', extra = '') => `<path class="${cls}" d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, stroke, w, cls = 'ol', extra = '') => `<path class="${cls}" d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circ = (x, y, r, fill, cls = 'f', extra = '') => `<circle class="${cls}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${fill}" ${extra}/>`;
  const ell = (x, y, rx, ry, fill, cls = 'f', extra = '') => `<ellipse class="${cls}" cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${fill}" ${extra}/>`;
  const strokeInk = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;

  /* ---------- shared defs ---------- */
  function defs(u, sky, glow) {
    return `<defs>
<linearGradient id="${u}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
<radialGradient id="${u}-glow"><stop offset="0" stop-color="${glow}" stop-opacity=".95"/><stop offset=".35" stop-color="${glow}" stop-opacity=".45"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}-warm"><stop offset="0" stop-color="#ffe3a0" stop-opacity="1"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
<filter id="${u}-wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence class="boil" type="fractalNoise" baseFrequency=".011" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${u}-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="${u}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="${u}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .14  0 0 0 0 .1  0 0 0 0 .2  0 0 0 -1.1 .62"/></filter>
</defs>`;
  }
  const grad = (u, id, a, b, vertical = true) => `<linearGradient id="${u}-${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

  /* ---------- landscape pieces ---------- */
  function ridge(r, x0, x1, base, amp, step, fill, cls = 'f far', bottom = 900) {
    const pts = [[x0, bottom]];
    const ph = r() * 6, ph2 = r() * 6;
    for (let x = x0; x <= x1 + step; x += step) {
      const t = x / 1600;
      pts.push([x, base - amp * (0.55 + 0.3 * Math.sin(t * 7 + ph) + 0.25 * Math.sin(t * 17 + ph2) + (r() - 0.5) * 0.35)]);
    }
    pts.push([x1 + step, bottom]);
    return path(smooth(pts, true), fill, cls);
  }
  function cloudBank(r, y, h, fill, cls = 'f far', top = false) {
    let d = `M-80 ${y}`;
    let x = -80;
    while (x < 1700) { const w = 90 + r() * 150; d += `a${n1(w / 2)} ${n1(h * (0.55 + r() * 0.6))} 0 0 1 ${n1(w)} 0`; x += w; }
    d += `L1700 ${top ? y + 400 : 960}L-80 ${top ? y + 400 : 960}Z`;
    return path(d, fill, cls);
  }
  /* a floating isle: returns {svg, topAt(x)} */
  function isle(u, r, cx, top, w, depth, c, opts = {}) {
    const L = cx - w / 2, R = cx + w / 2, tp = [];
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = lerp(L, R, t);
      const edge = Math.pow(Math.abs(t - 0.5) * 2, 6) * 14;
      tp.push([x, top + edge + (i % steps ? (r() - 0.5) * 8 : 0)]);
    }
    const j = () => (r() - 0.5) * w * 0.06;
    const under = [
      [R - w * 0.05, top + depth * 0.16], [R - w * 0.16 + j(), top + depth * 0.42], [cx + w * 0.16 + j(), top + depth * 0.7],
      [cx + w * 0.03 + j(), top + depth], [cx - w * 0.1 + j(), top + depth * 0.74], [L + w * 0.2 + j(), top + depth * 0.46], [L + w * 0.05, top + depth * 0.15]
    ];
    const body = [...tp, ...under];
    const gid = `${u}-rk${Math.round(cx)}${Math.round(top)}`;
    let s = `<defs>${grad(u, `rk${Math.round(cx)}${Math.round(top)}`, c.rockTop, c.rockBot)}</defs>`;
    s += path(smooth(body, true), `url(#${gid})`, 'f' + (opts.far ? ' far' : ''), opts.far ? '' : strokeInk(opts.line || 4));
    if (!opts.far) {
      // shaded side
      s += path(smooth([[cx + w * 0.02, top + 6], [R - w * 0.04, top + 8], ...under.slice(0, 4)], true), '#000', 'fx', 'opacity=".2"');
      // strata
      for (let i = 0; i < 4; i++) {
        const yy = top + depth * (0.25 + i * 0.13), xx = cx + (r() - 0.6) * w * 0.4, ww = w * (0.18 - i * 0.03);
        s += line(`M${n1(xx)} ${n1(yy)}q${n1(ww / 2)} ${n1(-6 - r() * 6)} ${n1(ww)} ${n1(r() * 8 - 2)}`, c.strata || 'rgba(35,28,51,.35)', 3);
      }
      // roots
      for (let i = 0; i < (opts.roots ?? 3); i++) {
        const xx = lerp(L + w * 0.2, R - w * 0.2, r()), yy = top + depth * (0.3 + r() * 0.3), len = 40 + r() * 90;
        s += line(`M${n1(xx)} ${n1(yy)}q${n1((r() - 0.5) * 40)} ${n1(len / 2)} ${n1((r() - 0.5) * 30)} ${n1(len)}`, c.root || '#5b3d2b', 3.5);
      }
    }
    // grass / top cap with drips
    const cap = tp.map(p => [p[0], p[1] - 2]);
    const capBack = tp.slice().reverse().map((p, i) => [p[0], p[1] + (opts.far ? 6 : 12 + (i % 2 ? r() * 12 : 0))]);
    s += path(smooth([...cap, ...capBack], true), c.top, 'f' + (opts.far ? ' far' : ''), opts.far ? '' : strokeInk(3));
    if (!opts.far) s += line(smooth(tp.slice(1, -1).map(p => [p[0], p[1] + 1])), c.rim || 'rgba(255,255,255,.55)', 4, 'fx');
    const topAt = x => { const t = Math.max(0, Math.min(steps, (x - L) / (w / steps))); const i = Math.min(steps - 1, Math.floor(t)); return lerp(tp[i][1], tp[i + 1][1], t - i); };
    return { svg: s, topAt };
  }
  function tree(r, x, y, sc, c) {
    let s = path(`M${n1(x - 7 * sc)} ${n1(y + 4)}Q${n1(x - 3 * sc)} ${n1(y - 40 * sc)} ${n1(x - 6 * sc)} ${n1(y - 80 * sc)}L${n1(x + 6 * sc)} ${n1(y - 80 * sc)}Q${n1(x + 3 * sc)} ${n1(y - 40 * sc)} ${n1(x + 8 * sc)} ${n1(y + 4)}Z`, c.trunk, 'f', strokeInk(3));
    const blobs = [[-28, -92, 30], [26, -96, 32], [0, -120, 38], [-12, -78, 24], [18, -74, 22]];
    for (const [dx, dy, rr] of blobs) s += circ(x + dx * sc, y + dy * sc, rr * sc, c.leaf, 'f', strokeInk(3));
    for (const [dx, dy, rr] of blobs.slice(0, 3)) s += circ(x + (dx - 8) * sc, y + (dy - 9) * sc, rr * 0.45 * sc, c.leafHi, 'fx', 'opacity=".8"');
    if (c.vine) for (let i = 0; i < 2; i++) { const vx = x + (r() - 0.5) * 50 * sc; s += line(`M${n1(vx)} ${n1(y - 80 * sc)}q${n1(6 * sc)} ${n1(30 * sc)} 0 ${n1(60 * sc)}`, c.vine, 2.5); }
    return s;
  }
  /* a tapering root that arches across the canopy, with bark lines and a lit top edge */
  function rootArch(r, pts, w0, w1, fill) {
    const N = 40, C = [];
    const bez = t => { let q = pts.map(p => p.slice()); while (q.length > 1) q = q.slice(1).map((p, i) => [lerp(q[i][0], p[0], t), lerp(q[i][1], p[1], t)]); return q[0]; };
    for (let i = 0; i <= N; i++) C.push(bez(i / N));
    const L = [], R = [];
    C.forEach((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / N) / 2 * (1 + 0.12 * Math.sin(i * 1.3)); L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
    let s = path(smooth([...L, ...R.reverse()], true), fill, 'f', strokeInk(4));
    s += line(smooth(R.slice().reverse().slice(2, N - 2)), 'rgba(255,230,190,.35)', 5, 'fx');
    for (let i = 3; i < N - 3; i += 4) { const p = C[i], q = C[i + 2]; s += line(`M${n1(p[0])} ${n1(p[1] + (r() - 0.5) * 10)}L${n1(q[0])} ${n1(q[1] + (r() - 0.5) * 10)}`, 'rgba(35,28,51,.35)', 2.5); }
    return s;
  }
  function deadTree(x, y, sc, col) {
    return line(`M${x} ${y}q${-6 * sc} ${-60 * sc} ${4 * sc} ${-120 * sc}m${-2 * sc} ${40 * sc}q${-30 * sc} ${-10 * sc} ${-50 * sc} ${-40 * sc}m${52 * sc} ${10 * sc}q${24 * sc} ${-10 * sc} ${40 * sc} ${-36 * sc}m${-38 * sc} ${-8 * sc}q${-4 * sc} ${-20 * sc} ${-16 * sc} ${-30 * sc}`, col, 7 * sc, 'ol');
  }
  function crystal(r, x, y, sc, u) {
    let s = '';
    const shards = [[0, 1.0, 0], [-22, 0.7, -0.25], [20, 0.62, 0.3], [-38, 0.45, -0.45], [36, 0.4, 0.5]];
    for (const [dx, h, lean] of shards) {
      const hh = 150 * h * sc, ww = 22 * sc * (0.7 + h * 0.4), bx = x + dx * sc, tipx = bx + lean * hh * 0.4;
      s += path(`M${n1(bx - ww)} ${n1(y)}L${n1(tipx - ww * 0.35)} ${n1(y - hh * 0.85)}L${n1(tipx)} ${n1(y - hh)}L${n1(tipx + ww * 0.35)} ${n1(y - hh * 0.85)}L${n1(bx + ww)} ${n1(y)}Z`, `url(#${u}-glass)`, 'f', strokeInk(3) + ' fill-opacity=".9"');
      s += line(`M${n1(bx - ww * 0.3)} ${n1(y - 6)}L${n1(tipx - ww * 0.12)} ${n1(y - hh * 0.8)}`, '#ffffff', 3, 'fx', 'opacity=".7"');
    }
    return s;
  }
  function spire(r, x, base, w, h, fill, cls = 'f') {
    const pts = [[x - w / 2, base]];
    const n = 7;
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([x - w / 2 + w * 0.5 * t + (r() - 0.5) * w * 0.12, base - h * t]); }
    pts.push([x + (r() - 0.5) * w * 0.1, base - h]);
    for (let i = n - 1; i > 0; i--) { const t = i / n; pts.push([x + w / 2 - w * 0.5 * t + (r() - 0.5) * w * 0.12, base - h * t]); }
    pts.push([x + w / 2, base]);
    let s = path('M' + pts.map(pt).join('L') + 'Z', fill, cls, cls.includes('far') ? '' : strokeInk(4));
    s += path('M' + pts.slice(0, n + 1).map(pt).join('L') + `L${n1(x)} ${n1(base)}Z`, '#ffffff', 'fx', 'opacity=".12"');
    return s;
  }
  function bolt(r, x, y0, y1, w) {
    let d = `M${x} ${y0}`, cx = x;
    const steps = 7;
    for (let i = 1; i <= steps; i++) { cx += (r() - 0.5) * 90; d += `L${n1(cx)} ${n1(lerp(y0, y1, i / steps))}`; }
    return line(d, '#fff6c4', w + 14, 'fx', 'opacity=".35"') + line(d, '#fffbe6', w, 'fx');
  }
  function stars(r, n, ymax) { let s = ''; for (let i = 0; i < n; i++) s += circ(r() * 1600, r() * ymax, 0.8 + r() * 2, '#fff', 'fx', `opacity="${n1(0.3 + r() * 0.6)}"`); return s; }
  function motes(r, n, col, y0 = 0, y1 = 900, size = 3) { let s = ''; for (let i = 0; i < n; i++) s += circ(r() * 1600, lerp(y0, y1, r()), size * (0.5 + r()), col, 'fx', `opacity="${n1(0.35 + r() * 0.5)}"`); return s; }
  function lantern(x, y, sc, u, lit = true) {
    let s = '';
    if (lit) s += circ(x, y, 46 * sc, `url(#${u}-warm)`, 'fx');
    s += path(`M${n1(x - 9 * sc)} ${n1(y - 12 * sc)}h${n1(18 * sc)}l${n1(3 * sc)} ${n1(24 * sc)}h${n1(-24 * sc)}Z`, lit ? '#ffcf6b' : '#6a6478', 'f', strokeInk(2.5));
    s += line(`M${n1(x)} ${n1(y - 12 * sc)}v${n1(-8 * sc)}`, INK, 2.5);
    return s;
  }

  /* ---------- characters ---------- */
  function pip(x, y, sc, pose = 'stand', flip = false) {
    const k = sc, T = `translate(${n1(x)} ${n1(y)}) scale(${flip ? -k : k} ${k})`;
    const lean = pose === 'run' ? 'rotate(8)' : '';
    const eyeY = pose === 'look' ? -32 : -28;
    const leaves = pose === 'glide'
      ? `<path class="f" d="M0 -48q-30 -12 -64 -4q30 16 64 4z" fill="#5cc46d" ${strokeInk(2.5)}/><path class="f" d="M0 -48q30 -12 64 -4q-30 16 -64 4z" fill="#5cc46d" ${strokeInk(2.5)}/>`
      : `<path class="f" d="M0 -46q-6 -18 -22 -22q4 16 22 22z" fill="#5cc46d" ${strokeInk(2.5)}/><path class="f" d="M0 -46q6 -20 24 -22q-4 18 -24 22z" fill="#5cc46d" ${strokeInk(2.5)}/>`;
    const tail = pose === 'run' || pose === 'glide' ? 'M-16 -12Q-40 -22 -66 -14Q-50 -4 -20 -6Z' : 'M-18 -12Q-34 -2 -52 -10Q-44 6 -20 -2Z';
    return `<g transform="${T}"><g transform="${lean}">
<ellipse class="fx" cx="0" cy="2" rx="22" ry="4" fill="#000" opacity=".22"/>
<path class="f" d="${tail}" fill="#ff8a3d" ${strokeInk(2)}/>
${pose === 'stand' || pose === 'look' ? `<path class="f" d="M18 -16L50 -58L56 -54L24 -12Z" fill="#dfe6ee" ${strokeInk(2.2)}/><path class="f" d="M14 -20l14 10" fill="none" ${strokeInk(4)}/>` : ''}
${leaves}
<circle class="f" cx="0" cy="-24" r="24" fill="#f3fbec" ${strokeInk(2.8)}/>
<path class="fx" d="M-16 -34q4 -10 14 -12" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>
<circle class="f eye" cx="-8" cy="${eyeY}" r="3.4" fill="${INK}"/><circle class="f eye" cx="9" cy="${eyeY}" r="3.4" fill="${INK}"/>
<path class="f" d="M-22 -12Q0 0 22 -12L22 -4Q0 8 -22 -4Z" fill="#ff8a3d" ${strokeInk(2)}/>
</g></g>`;
  }
  function tally(x, y, sc) {
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${sc}) rotate(-8)">
<path class="f" d="M-36 -10L0 -20L36 -8L30 30L-6 38L-40 24Z" fill="#fffaf0" ${strokeInk(2.4)}/>
<path class="ol" d="M0 -20L-6 38M-36 8L34 11" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5"/>
<path class="ol" d="M-28 22q12 -14 22 -4t26 -12" fill="none" stroke="#ff8a3d" stroke-width="2.4" stroke-dasharray="2 5"/>
<circle class="f" cx="-16" cy="6" r="3" fill="${INK}"/><circle class="f" cx="4" cy="7" r="3" fill="${INK}"/></g>`;
  }

  /* ---------- bosses ---------- */
  function mothgale(u, cx, cy, sc) {
    const k = sc;
    const wing = (dir, up) => {
      const sx = dir, w = up ? 330 : 230, h = up ? 230 : 170, oy = up ? -30 : 40;
      const pts = up
        ? [[0, oy], [sx * w * 0.35, oy - h * 0.95], [sx * w * 0.85, oy - h * 0.75], [sx * w, oy - h * 0.2], [sx * w * 0.75, oy + h * 0.15], [sx * w * 0.3, oy + h * 0.12]]
        : [[0, oy], [sx * w * 0.6, oy + h * 0.05], [sx * w * 0.95, oy + h * 0.55], [sx * w * 0.6, oy + h * 0.95], [sx * w * 0.2, oy + h * 0.6]];
      let s = path(smooth(pts.map(p => [cx + p[0] * k, cy + p[1] * k]), true), `url(#${u}-wing)`, 'f', strokeInk(4));
      for (let i = 1; i <= 4; i++) s += line(`M${n1(cx)} ${n1(cy + oy * k)}L${n1(cx + pts[Math.min(i, pts.length - 1)][0] * k * 0.9)} ${n1(cy + pts[Math.min(i, pts.length - 1)][1] * k * 0.9)}`, 'rgba(90,60,40,.45)', 2.5);
      if (up) { s += circ(cx + sx * w * 0.55 * k, cy + (oy - h * 0.42) * k, 34 * k, '#e2675f', 'f', strokeInk(3)); s += circ(cx + sx * w * 0.55 * k, cy + (oy - h * 0.42) * k, 14 * k, INK, 'f'); s += circ(cx + sx * w * 0.55 * k + 5, cy + (oy - h * 0.42) * k - 5, 5 * k, '#fff', 'fx'); }
      return s;
    };
    let s = `<defs>${grad(u, 'wing', '#fbf1dc', '#d6b48a')}</defs>`;
    s += circ(cx, cy - 40 * k, 260 * k, `url(#${u}-glow)`, 'fx', 'opacity=".55"');
    s += wing(-1, false) + wing(1, false) + wing(-1, true) + wing(1, true);
    for (let i = 0; i < 5; i++) s += ell(cx, cy + (20 + i * 34) * k, (34 - i * 4) * k, 22 * k, i % 2 ? '#6b4a35' : '#7d5841', 'f', strokeInk(3));
    s += ell(cx, cy - 34 * k, 40 * k, 34 * k, '#7d5841', 'f', strokeInk(3.5));
    s += circ(cx - 16 * k, cy - 40 * k, 11 * k, '#ffd36b', 'f', strokeInk(2)) + circ(cx + 16 * k, cy - 40 * k, 11 * k, '#ffd36b', 'f', strokeInk(2));
    s += circ(cx - 16 * k, cy - 40 * k, 22 * k, '#ffd36b', 'fx', `filter="url(#${u}-soft)" opacity=".7"`);
    s += line(`M${n1(cx - 14 * k)} ${n1(cy - 66 * k)}q${n1(-40 * k)} ${n1(-70 * k)} ${n1(-110 * k)} ${n1(-80 * k)}M${n1(cx + 14 * k)} ${n1(cy - 66 * k)}q${n1(40 * k)} ${n1(-70 * k)} ${n1(110 * k)} ${n1(-80 * k)}`, INK, 4);
    // lantern-heart on its back
    s += lantern(cx, cy + 4 * k, 1.6 * k, u);
    // gust swirls
    for (let i = 0; i < 5; i++) { const gx = cx + (i - 2) * 140 * k, gy = cy + 220 * k + (i % 2) * 30; s += line(`M${n1(gx - 60)} ${n1(gy)}q40 -30 80 0t80 0q30 20 10 40`, '#ffffff', 5, 'fx', 'opacity=".55"'); }
    return s;
  }
  function glasswyrm(u, r, x0, x1, base, apex, sc) {
    // centerline arc out of the dune and back in
    const N = 26, C = [];
    for (let i = 0; i <= N; i++) { const t = i / N; C.push([lerp(x0, x1, t), base - Math.sin(Math.PI * t) * (base - apex) + Math.sin(t * 9) * 10]); }
    const W = t => (16 + 44 * Math.sin(Math.PI * Math.min(1, t * 1.25))) * sc;
    const left = [], right = [];
    C.forEach((p, i) => {
      const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l, w = W(i / N);
      left.push([p[0] + nx * w, p[1] + ny * w]); right.push([p[0] - nx * w, p[1] - ny * w]);
    });
    let s = `<defs>${grad(u, 'glass', '#a8f0e6', '#f3a6c8')}${grad(u, 'wyrm', '#7fe0d4', '#d77fb0')}</defs>`;
    // plates on the back (outer side = right, since the arc bows up)
    for (let i = 3; i < N - 2; i += 2) {
      const p = right[i], q = C[i], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, h = (26 + 20 * Math.sin(Math.PI * i / N)) * sc;
      s += path(`M${n1(p[0] - dy / l * 14)} ${n1(p[1] + dx / l * 14)}L${n1(p[0] + dx / l * h)} ${n1(p[1] + dy / l * h)}L${n1(p[0] + dy / l * 14)} ${n1(p[1] - dx / l * 14)}Z`, `url(#${u}-glass)`, 'f', strokeInk(3));
    }
    s += path(smooth([...left, ...right.reverse()], true), `url(#${u}-wyrm)`, 'f', strokeInk(4.5));
    s += line(smooth(C.slice(2, N - 1).map(p => [p[0], p[1] + 10 * sc])), 'rgba(255,255,255,.6)', 6, 'fx');
    // head at the far end, rising
    const hx = C[Math.round(N * 0.82)][0], hy = C[Math.round(N * 0.82)][1];
    s += path(`M${n1(hx - 50 * sc)} ${n1(hy - 30 * sc)}L${n1(hx + 70 * sc)} ${n1(hy - 70 * sc)}L${n1(hx + 40 * sc)} ${n1(hy - 10 * sc)}L${n1(hx + 80 * sc)} ${n1(hy + 20 * sc)}L${n1(hx - 30 * sc)} ${n1(hy + 40 * sc)}Z`, `url(#${u}-wyrm)`, 'f', strokeInk(4));
    s += path(`M${n1(hx + 40 * sc)} ${n1(hy - 10 * sc)}l${n1(10 * sc)} ${n1(10 * sc)}l${n1(8 * sc)} ${n1(-12 * sc)}l${n1(10 * sc)} ${n1(14 * sc)}`, '#fff', 'f', strokeInk(2));
    s += circ(hx + 12 * sc, hy - 26 * sc, 9 * sc, '#fff7c2', 'f', strokeInk(2)) + circ(hx + 12 * sc, hy - 26 * sc, 22 * sc, '#fff1a8', 'fx', `filter="url(#${u}-soft)"`);
    // sand spray at both ends
    for (const ex of [x0 + 30, x1 - 30]) for (let i = 0; i < 18; i++) s += circ(ex + (r() - 0.5) * 140, base - r() * 110, 2 + r() * 5, '#f6d2a8', 'fx', `opacity="${n1(0.4 + r() * 0.5)}"`);
    return s;
  }
  function stormhorn(u, r, cx, cy, sc) {
    let s = '';
    const puffs = [[-120, 10, 70], [-40, -30, 90], [60, -20, 85], [140, 20, 64], [0, 40, 80], [-90, 70, 50], [100, 76, 52]];
    s += circ(cx, cy, 300 * sc, `url(#${u}-glow)`, 'fx', 'opacity=".4"');
    for (const [dx, dy, rr] of puffs) s += circ(cx + dx * sc, cy + dy * sc, rr * sc, '#3c4766', 'f', strokeInk(4));
    for (const [dx, dy, rr] of puffs.slice(0, 4)) s += circ(cx + (dx - 14) * sc, cy + (dy - 20) * sc, rr * 0.5 * sc, '#56648a', 'fx', 'opacity=".8"');
    // legs
    for (const dx of [-90, -30, 40, 100]) s += path(`M${n1(cx + (dx - 18) * sc)} ${n1(cy + 90 * sc)}h${n1(36 * sc)}l${n1(-6 * sc)} ${n1(70 * sc)}h${n1(-24 * sc)}Z`, '#2c3550', 'f', strokeInk(3));
    // head
    const hx = cx - 190 * sc, hy = cy - 10 * sc;
    s += ell(hx, hy, 70 * sc, 56 * sc, '#3c4766', 'f', strokeInk(4));
    // curled horns (glowing)
    for (const d of [-1, 1]) {
      const hd = `M${n1(hx + d * 10 * sc)} ${n1(hy - 40 * sc)}c${n1(d * 60 * sc)} ${n1(-80 * sc)} ${n1(d * 150 * sc)} ${n1(-20 * sc)} ${n1(d * 110 * sc)} ${n1(40 * sc)}s${n1(d * -70 * sc)} ${n1(30 * sc)} ${n1(d * -60 * sc)} ${n1(-10 * sc)}`;
      s += line(hd, '#ffe680', 30 * sc, 'fx', `opacity=".45" filter="url(#${u}-soft)"`) + line(hd, '#ffd84a', 15 * sc, 'f', `stroke="${INK}"`) + line(hd, '#fff3b0', 7 * sc, 'fx');
    }
    s += circ(hx - 26 * sc, hy - 4 * sc, 8 * sc, '#fff7c2', 'f') + circ(hx - 26 * sc, hy - 4 * sc, 20 * sc, '#fff1a8', 'fx', `filter="url(#${u}-soft)"`);
    // inner lightning
    s += bolt(r, cx + 10, cy - 60 * sc, cy + 50 * sc, 4);
    return s;
  }
  function lampjaw(u, cx, wy, sc) {
    let s = '';
    // lure stalk + lantern
    const lx = cx - 220 * sc, ly = wy - 420 * sc;
    s += circ(lx, ly, 200 * sc, `url(#${u}-warm)`, 'fx');
    s += line(`M${n1(cx - 40 * sc)} ${n1(wy - 250 * sc)}Q${n1(cx - 60 * sc)} ${n1(wy - 470 * sc)} ${n1(lx)} ${n1(ly - 10 * sc)}`, '#3a3156', 10 * sc, 'f', `stroke="${INK}"`);
    s += lantern(lx, ly + 18 * sc, 2.6 * sc, u);
    // head (upper half above water)
    s += path(`M${n1(cx - 260 * sc)} ${n1(wy)}Q${n1(cx - 250 * sc)} ${n1(wy - 300 * sc)} ${n1(cx + 10 * sc)} ${n1(wy - 290 * sc)}Q${n1(cx + 260 * sc)} ${n1(wy - 280 * sc)} ${n1(cx + 300 * sc)} ${n1(wy)}Z`, `url(#${u}-fish)`, 'f', strokeInk(5));
    // jaw + teeth
    s += path(`M${n1(cx - 250 * sc)} ${n1(wy - 70 * sc)}Q${n1(cx - 80 * sc)} ${n1(wy - 40 * sc)} ${n1(cx + 40 * sc)} ${n1(wy - 110 * sc)}L${n1(cx + 40 * sc)} ${n1(wy)}L${n1(cx - 250 * sc)} ${n1(wy)}Z`, '#1d1830', 'f', strokeInk(4));
    let teeth = '';
    for (let i = 0; i < 9; i++) { const tx = cx - 230 * sc + i * 30 * sc, ty = wy - 70 * sc + Math.sin(i / 8 * Math.PI) * -30 * sc + i * -2 * sc; teeth += `M${n1(tx)} ${n1(ty)}l${n1(10 * sc)} ${n1(30 * sc)}l${n1(10 * sc)} ${n1(-30 * sc)}`; }
    s += path(teeth, '#f4f1ea', 'f', strokeInk(2));
    s += circ(cx - 60 * sc, wy - 200 * sc, 28 * sc, '#e8f6ff', 'f', strokeInk(3)) + circ(cx - 60 * sc, wy - 200 * sc, 12 * sc, INK, 'f') + circ(cx - 60 * sc, wy - 200 * sc, 50 * sc, '#bfe8ff', 'fx', `filter="url(#${u}-soft)" opacity=".5"`);
    // fins
    s += path(`M${n1(cx + 120 * sc)} ${n1(wy - 260 * sc)}l${n1(60 * sc)} ${n1(-110 * sc)}l${n1(30 * sc)} ${n1(120 * sc)}Z`, '#4a3d74', 'f', strokeInk(3.5));
    // splash ring
    s += ell(cx + 20 * sc, wy, 340 * sc, 26 * sc, 'none', 'fx', 'stroke="#e8f6ff" stroke-width="5" opacity=".7"');
    return `<defs>${grad(u, 'fish', '#6a5aa8', '#2d2650')}</defs>` + s;
  }
  function gloam(u, r, cx, by, sc) {
    let s = '';
    s += ell(cx, by - 260 * sc, 220 * sc, 320 * sc, '#cfcde0', 'fx', `filter="url(#${u}-blur)" opacity=".35"`);
    // tattered scarf
    s += path(`M${n1(cx - 40 * sc)} ${n1(by - 300 * sc)}Q${n1(cx - 200 * sc)} ${n1(by - 260 * sc)} ${n1(cx - 300 * sc)} ${n1(by - 330 * sc)}l${n1(20 * sc)} ${n1(30 * sc)}l${n1(-30 * sc)} ${n1(10 * sc)}Q${n1(cx - 180 * sc)} ${n1(by - 230 * sc)} ${n1(cx - 30 * sc)} ${n1(by - 270 * sc)}Z`, '#8d8a99', 'f', strokeInk(3));
    // long drooping body
    s += path(`M${n1(cx - 60 * sc)} ${n1(by)}Q${n1(cx - 90 * sc)} ${n1(by - 260 * sc)} ${n1(cx - 50 * sc)} ${n1(by - 380 * sc)}Q${n1(cx)} ${n1(by - 470 * sc)} ${n1(cx + 50 * sc)} ${n1(by - 380 * sc)}Q${n1(cx + 90 * sc)} ${n1(by - 260 * sc)} ${n1(cx + 60 * sc)} ${n1(by)}Z`, '#a9a7b6', 'f', strokeInk(4));
    // drooping leaves
    s += path(`M${n1(cx)} ${n1(by - 440 * sc)}q${n1(-30 * sc)} ${n1(-10 * sc)} ${n1(-70 * sc)} ${n1(60 * sc)}q${n1(40 * sc)} ${n1(-10 * sc)} ${n1(70 * sc)} ${n1(-60 * sc)}zM${n1(cx)} ${n1(by - 440 * sc)}q${n1(30 * sc)} ${n1(-10 * sc)} ${n1(70 * sc)} ${n1(60 * sc)}q${n1(-40 * sc)} ${n1(-10 * sc)} ${n1(-70 * sc)} ${n1(-60 * sc)}z`, '#7d7b8a', 'f', strokeInk(3));
    // hollow eyes
    for (const d of [-1, 1]) { s += ell(cx + d * 22 * sc, by - 380 * sc, 9 * sc, 16 * sc, '#f4f3ff', 'f', strokeInk(2)); s += ell(cx + d * 22 * sc, by - 380 * sc, 22 * sc, 30 * sc, '#ffffff', 'fx', `filter="url(#${u}-soft)" opacity=".6"`); }
    // grey memories of earlier bosses
    const mem = 'fill-opacity=".55"';
    s += path(`M${n1(cx + 220 * sc)} ${n1(by - 520 * sc)}q${n1(90 * sc)} ${n1(-80 * sc)} ${n1(170 * sc)} ${n1(-20 * sc)}q${n1(-40 * sc)} ${n1(80 * sc)} ${n1(-170 * sc)} ${n1(20 * sc)}z`, '#bdbbc9', 'f far', mem);
    s += line(`M${n1(cx - 330 * sc)} ${n1(by - 520 * sc)}c${n1(-40 * sc)} ${n1(-60 * sc)} ${n1(-110 * sc)} ${n1(-10 * sc)} ${n1(-80 * sc)} ${n1(40 * sc)}s${n1(50 * sc)} ${n1(20 * sc)} ${n1(40 * sc)} ${n1(-10 * sc)}`, '#bdbbc9', 12 * sc, 'ol', 'opacity=".6"');
    s += path(`M${n1(cx + 280 * sc)} ${n1(by - 200 * sc)}q${n1(60 * sc)} ${n1(-60 * sc)} ${n1(130 * sc)} 0q${n1(-60 * sc)} ${n1(50 * sc)} ${n1(-130 * sc)} 0z`, '#bdbbc9', 'f far', mem);
    for (let i = 0; i < 26; i++) s += circ(cx + (r() - 0.5) * 900 * sc, by - r() * 700 * sc, 2 + r() * 4, '#e6e4f0', 'fx', `opacity="${n1(0.2 + r() * 0.5)}"`);
    return s;
  }
  function hushWall(u, r, x, sc) {
    let pts = [[-100, -50]];
    for (let i = 0; i <= 10; i++) pts.push([x + Math.sin(i * 1.7) * 60 * sc + (r() - 0.5) * 40, i * 95]);
    pts.push([-100, 960]);
    let s = path(smooth(pts.map(p => [p[0] + 70, p[1]]), true), '#6a4fa8', 'fx', `filter="url(#${u}-blur)" opacity=".5"`);
    s += path(smooth(pts, true), '#1c1530', 'f', `stroke="#0e0a1c" stroke-width="4"`);
    s += path(smooth(pts.map(p => [p[0] + 40, p[1]]), true), '#3d2f5c', 'fx', `filter="url(#${u}-blur)" opacity=".6"`);
    for (let i = 0; i < 6; i++) { const ex = x - 60 - r() * 160, ey = 140 + r() * 600; s += ell(ex, ey, 10, 6, '#e8e0ff', 'f') + ell(ex + 26, ey, 10, 6, '#e8e0ff', 'f') + ell(ex + 13, ey, 50, 26, '#cbb8ff', 'fx', `filter="url(#${u}-soft)" opacity=".35"`); }
    for (let i = 0; i < 5; i++) { const ty = 120 + i * 160; s += line(`M${n1(x)} ${ty}q${n1(80 * sc)} ${n1(-30)} ${n1(150 * sc)} ${n1(20)}t${n1(120 * sc)} ${n1(-10)}`, '#2a2140', 14, 'ol', 'opacity=".85"'); }
    return s;
  }
  function lighthouse(u, x, base, sc, lit) {
    let s = '';
    if (lit) {
      s += circ(x, base - 330 * sc, 420 * sc, `url(#${u}-warm)`, 'fx', 'opacity=".9"');
      s += `<defs><linearGradient id="${u}-bmR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6d0" stop-opacity=".75"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient><linearGradient id="${u}-bmL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6d0" stop-opacity=".6"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></linearGradient></defs>`;
      s += path(`M${x} ${n1(base - 330 * sc)}L${n1(x + 1000)} ${n1(base - 560 * sc)}L${n1(x + 1000)} ${n1(base - 260 * sc)}Z`, `url(#${u}-bmR)`, 'fx', `filter="url(#${u}-soft)"`);
      s += path(`M${x} ${n1(base - 330 * sc)}L${n1(x - 900)} ${n1(base - 500 * sc)}L${n1(x - 900)} ${n1(base - 250 * sc)}Z`, `url(#${u}-bmL)`, 'fx', `filter="url(#${u}-soft)"`);
    }
    s += path(`M${n1(x - 60 * sc)} ${base}L${n1(x - 38 * sc)} ${n1(base - 290 * sc)}L${n1(x + 38 * sc)} ${n1(base - 290 * sc)}L${n1(x + 60 * sc)} ${base}Z`, '#f0ebe3', 'f', strokeInk(4));
    for (let i = 0; i < 3; i++) { const y0 = base - (60 + i * 80) * sc; s += path(`M${n1(x - 55 * sc + i * 6 * sc)} ${n1(y0)}L${n1(x + 55 * sc - i * 6 * sc)} ${n1(y0)}L${n1(x + 53 * sc - i * 6 * sc)} ${n1(y0 - 32 * sc)}L${n1(x - 53 * sc + i * 6 * sc)} ${n1(y0 - 32 * sc)}Z`, '#e2675f', 'f', strokeInk(2.5)); }
    s += path(`M${n1(x - 48 * sc)} ${n1(base - 290 * sc)}h${n1(96 * sc)}v${n1(-14 * sc)}h${n1(-96 * sc)}Z`, '#3a3156', 'f', strokeInk(3));
    s += path(`M${n1(x - 32 * sc)} ${n1(base - 304 * sc)}h${n1(64 * sc)}v${n1(-56 * sc)}h${n1(-64 * sc)}Z`, lit ? '#ffe08a' : '#4a4466', 'f', strokeInk(3));
    s += path(`M${n1(x - 42 * sc)} ${n1(base - 360 * sc)}L${x} ${n1(base - 410 * sc)}L${n1(x + 42 * sc)} ${n1(base - 360 * sc)}Z`, '#3a3156', 'f', strokeInk(3));
    return s;
  }
  function stiltHouse(x, base, sc, col) {
    let s = '';
    for (const dx of [-30, 0, 30]) s += line(`M${n1(x + dx * sc)} ${n1(base)}v${n1(-70 * sc)}`, '#3a2a40', 6 * sc);
    s += path(`M${n1(x - 50 * sc)} ${n1(base - 70 * sc)}h${n1(100 * sc)}v${n1(-80 * sc)}h${n1(-100 * sc)}Z`, col, 'f', strokeInk(3));
    s += path(`M${n1(x - 62 * sc)} ${n1(base - 150 * sc)}L${x} ${n1(base - 210 * sc)}L${n1(x + 62 * sc)} ${n1(base - 150 * sc)}Z`, '#5a3550', 'f', strokeInk(3));
    s += `<rect class="fx" x="${n1(x - 30 * sc)}" y="${n1(base - 130 * sc)}" width="${n1(22 * sc)}" height="${n1(26 * sc)}" fill="#ffd27a"/><rect class="fx" x="${n1(x + 8 * sc)}" y="${n1(base - 130 * sc)}" width="${n1(22 * sc)}" height="${n1(26 * sc)}" fill="#ffd27a"/>`;
    return s;
  }
  function boat(x, y, sc) {
    return path(`M${n1(x - 70 * sc)} ${n1(y)}Q${x} ${n1(y + 40 * sc)} ${n1(x + 80 * sc)} ${n1(y)}Z`, '#6b3f3a', 'f', strokeInk(3))
      + line(`M${x} ${n1(y)}v${n1(-120 * sc)}`, '#3a2a40', 4)
      + path(`M${n1(x + 4)} ${n1(y - 116 * sc)}L${n1(x + 60 * sc)} ${n1(y - 20 * sc)}H${n1(x + 4)}Z`, '#f4e9d6', 'f', strokeInk(2.5));
  }

  /* ---------- the six chapter scenes ---------- */
  const PAL = {
    prologue: { sky: ['#0b1030', '#232552', '#4b3f73'], glow: '#9fb3ff' },
    prologueLit: { sky: ['#33407e', '#c9809a', '#ffd59a'], glow: '#ffe2a0' },
    rootshelf: { sky: ['#6cc9e3', '#bdeedd', '#f6f0c4'], glow: '#fff4c2' },
    saltglass: { sky: ['#f07e66', '#ffc59a', '#ffe9c7'], glow: '#fff0c8' },
    thunderspire: { sky: ['#1b2540', '#3a4e73', '#7891b2'], glow: '#d8e6ff' },
    lanternquay: { sky: ['#271f4e', '#a9527a', '#ff9d68'], glow: '#ffd2a0' },
    hush: { sky: ['#202027', '#3d3d48', '#6e6d78'], glow: '#e8e6f2' }
  };
  function scene(id, o = {}) {
    const u = o.uid || id, r = rng(o.seed || id.length * 97 + 11);
    const lit = !!o.lit;
    const pal = PAL[id === 'prologue' && lit ? 'prologueLit' : id];
    let back = '', mid = '', boss = '', front = '', top = '';
    const sea = c => cloudBank(r, 790, 60, c[0]) + cloudBank(r, 840, 50, c[1], 'f');
    if (id === 'prologue') {
      back += lit ? circ(1180, 760, 520, `url(#${u}-glow)`, 'fx') : stars(r, 90, 520) + circ(1290, 150, 160, `url(#${u}-glow)`, 'fx', 'opacity=".6"') + circ(1290, 150, 46, '#e9ecff', 'f far');
      back += isle(u, r, 260, 430, 150, 110, { top: lit ? '#8a7fb0' : '#2e2d5a', rockTop: lit ? '#9a86b0' : '#2a2850', rockBot: lit ? '#c99aa8' : '#1e1c3c' }, { far: true }).svg;
      back += isle(u, r, 760, 370, 110, 90, { top: lit ? '#8a7fb0' : '#2e2d5a', rockTop: lit ? '#9a86b0' : '#2a2850', rockBot: lit ? '#c99aa8' : '#1e1c3c' }, { far: true }).svg;
      back += sea(lit ? ['#d7a9c0', '#f6d6c6'] : ['#2a2b55', '#3a3a6c']);
      const big = isle(u, r, 1120, 640, 520, 300, { top: lit ? '#79c47a' : '#3c5a5a', rockTop: lit ? '#a77b5c' : '#3a3550', rockBot: lit ? '#6e4a3c' : '#221e36' }, { roots: 4 });
      mid += big.svg + lighthouse(u, 1150, big.topAt(1150) + 4, 1.05, lit);
      if (!lit) mid += hushWall(u, r, 360, 1);
      const fg = isle(u, r, 500, 700, 420, 230, { top: lit ? '#79c47a' : '#33505a', rockTop: lit ? '#a77b5c' : '#38334e', rockBot: lit ? '#6e4a3c' : '#1f1b33' });
      front += fg.svg + pip(560, fg.topAt(560) + 2, 2.1, lit ? 'look' : 'run') + tally(lit ? 430 : 420, fg.topAt(500) - 170, 1.3);
      if (!lit) for (let i = 0; i < 7; i++) front += path(`M${n1(250 + r() * 160)} ${n1(720 + r() * 120)}l${n1(20 + r() * 20)} ${n1(-10)}l${n1(8)} ${n1(26)}l${n1(-26)} ${n1(8)}z`, '#38334e', 'f', strokeInk(2.5));
      top += motes(r, lit ? 40 : 30, lit ? '#fff2c4' : '#bfaef0', 0, 900, 3);
    }
    if (id === 'rootshelf') {
      back += circ(300, 170, 380, `url(#${u}-glow)`, 'fx');
      back += ridge(r, -20, 1640, 560, 170, 80, '#a9d9cf') + ridge(r, -20, 1640, 640, 120, 70, '#7fc3ae');
      back += isle(u, r, 1380, 470, 160, 120, { top: '#76b98a', rockTop: '#9bbf9f', rockBot: '#bcd8c4' }, { far: true }).svg;
      // giant arching roots
      back += rootArch(r, [[-60, 60], [260, 150], [560, 70], [900, 40]], 64, 10, '#7a4c32');
      back += rootArch(r, [[-40, 330], [300, 170], [700, 250], [1040, 120], [1660, 200]], 58, 16, '#8a5a3c');
      back += rootArch(r, [[1700, 40], [1420, 150], [1260, 360], [1300, 560]], 46, 8, '#7a4c32');
      for (let i = 0; i < 9; i++) { const vx = 80 + i * 170 + r() * 60; back += line(`M${n1(vx)} ${n1(250 + r() * 40)}q${n1(14)} ${n1(60 + r() * 60)} 0 ${n1(130 + r() * 90)}`, '#3f8a4f', 4); }
      back += sea(['#d8efe6', '#f3faf4']);
      const m1 = isle(u, r, 980, 690, 360, 200, { top: '#5fb36a', rockTop: '#b07c55', rockBot: '#6e4632' });
      mid += m1.svg + tree(r, 900, m1.topAt(900), 1.3, { trunk: '#6b4430', leaf: '#3f9a57', leafHi: '#8fdc86', vine: '#2f7a42' }) + tree(r, 1070, m1.topAt(1070), 1.0, { trunk: '#6b4430', leaf: '#4caa62', leafHi: '#9ee59a' });
      mid += `<rect class="fx" x="1140" y="${n1(m1.topAt(1140) + 10)}" width="34" height="260" fill="url(#${u}-fall)" opacity=".85"/>`;
      boss += mothgale(u, 1150, 300, 0.95);
      const fg = isle(u, r, 360, 690, 560, 260, { top: '#5fb36a', rockTop: '#b07c55', rockBot: '#6e4632' }, { roots: 4 });
      front += fg.svg + tree(r, 200, fg.topAt(200), 1.5, { trunk: '#6b4430', leaf: '#3f9a57', leafHi: '#8fdc86', vine: '#2f7a42' });
      front += pip(430, fg.topAt(430) + 2, 2.2, 'look') + tally(300, fg.topAt(300) - 170, 1.3);
      top += motes(r, 26, '#fffbe0', 0, 700, 4) + motes(r, 14, '#8fdc86', 300, 900, 5);
    }
    if (id === 'saltglass') {
      back += circ(1180, 560, 300, `url(#${u}-glow)`, 'fx') + circ(1180, 560, 110, '#fff3d6', 'f far');
      back += ridge(r, -20, 1640, 610, 90, 90, '#f2a991') + ridge(r, -20, 1640, 680, 80, 80, '#e8907c');
      boss += glasswyrm(u, r, 560, 1500, 690, 250, 1.0);
      mid += ridge(r, -20, 1640, 760, 60, 80, '#d97a6e', 'f');
      mid += crystal(r, 1460, 770, 0.9, u) + crystal(r, 120, 760, 0.7, u);
      const fg = isle(u, r, 420, 720, 520, 230, { top: '#f3c9a6', rockTop: '#e0a27e', rockBot: '#9a5a52' }, { roots: 0 });
      front += fg.svg + crystal(r, 250, fg.topAt(250) + 6, 0.8, u);
      front += line(`M520 ${n1(fg.topAt(520) - 40)}L760 180`, '#fffaf0', 3, 'ol', 'stroke-dasharray="10 8"') + circ(760, 180, 16, 'none', 'f', strokeInk(5));
      front += pip(520, fg.topAt(520) + 2, 2.1, 'look') + tally(380, fg.topAt(380) - 170, 1.3);
      top += motes(r, 40, '#fff3dc', 300, 900, 3);
    }
    if (id === 'thunderspire') {
      back += cloudBank(r, 120, 90, '#2a3450', 'f far', true);
      back += spire(r, 220, 900, 260, 640, '#56688c', 'f far') + spire(r, 1420, 900, 300, 700, '#56688c', 'f far') + spire(r, 760, 900, 200, 520, '#6a7da0', 'f far');
      back += bolt(r, 760, 160, 380, 6);
      back += sea(['#4b5d80', '#65789b']);
      mid += spire(r, 380, 960, 260, 560, '#3e4c6c') + spire(r, 1240, 960, 280, 600, '#3e4c6c');
      // anvil bridge
      let bx = 430;
      while (bx < 1190) { const bw = 60 + r() * 30; mid += `<rect class="f" x="${n1(bx)}" y="${n1(470 + r() * 8)}" width="${n1(bw)}" height="46" rx="6" fill="#59647e" ${strokeInk(3)}/>`; bx += bw + 6; }
      boss += stormhorn(u, r, 830, 350, 0.95);
      const fg = isle(u, r, 1240, 760, 520, 220, { top: '#7c8aa8', rockTop: '#59647e', rockBot: '#2c3550' }, { roots: 0 });
      front += fg.svg + line(`M1420 ${n1(fg.topAt(1420))}v-180`, '#2c3550', 8, 'f', `stroke="${INK}"`) + circ(1420, fg.topAt(1420) - 186, 12, '#ffe680', 'f', strokeInk(2)) + circ(1420, fg.topAt(1420) - 186, 40, '#fff1a8', 'fx', `filter="url(#${u}-soft)"`);
      front += pip(1170, fg.topAt(1170) + 2, 2.1, 'stand', true) + tally(1300, fg.topAt(1300) - 170, 1.3);
      for (let i = 0; i < 70; i++) { const x = r() * 1700, y = r() * 900; top += line(`M${n1(x)} ${n1(y)}l-14 40`, '#c9d6f0', 2, 'fx', 'opacity=".45"'); }
    }
    if (id === 'lanternquay') {
      back += circ(800, 520, 420, `url(#${u}-glow)`, 'fx', 'opacity=".7"');
      back += ridge(r, -20, 1640, 520, 60, 70, '#6a3f72');
      for (let i = 0; i < 14; i++) back += `<rect class="fx" x="${n1(60 + r() * 1480)}" y="${n1(470 + r() * 40)}" width="8" height="10" fill="#ffd27a" opacity=".85"/>`;
      back += `<rect class="f" x="-20" y="540" width="1640" height="380" fill="url(#${u}-sea)"/>`;
      for (let i = 0; i < 40; i++) { const x = r() * 1600, y = 560 + r() * 330; back += line(`M${n1(x)} ${n1(y)}h${n1(20 + r() * 60)}`, '#ffc98a', 3, 'fx', `opacity="${n1(0.2 + r() * 0.4)}"`); }
      // lantern strings
      for (const [x0, x1, y0, sag] of [[-20, 700, 120, 90], [640, 1640, 90, 110]]) {
        top += line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 + sag * 2} ${x1} ${y0}`, '#2b1f3d', 3, 'ol');
        for (let i = 1; i < 7; i++) { const t = i / 7, x = lerp(x0, x1, t), y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0; top += lantern(x, y + 18, 1.1, u); }
      }
      boss += lampjaw(u, 1060, 640, 1.0);
      mid += stiltHouse(170, 620, 1.1, '#c98a7a') + stiltHouse(1480, 600, 0.9, '#8a7ab0') + boat(1330, 650, 0.8);
      const pier = `<rect class="f" x="-20" y="700" width="760" height="34" fill="#7a5040" ${strokeInk(4)}/>`;
      front += pier;
      for (let i = 0; i < 6; i++) front += `<rect class="f" x="${20 + i * 130}" y="730" width="22" height="190" fill="#5a3a30" ${strokeInk(3)}/>`;
      front += line('M600 700q-30 -80 10 -150t-10 -140', '#4caa62', 12, 'f', `stroke="${INK}"`) + circ(610, 410, 18, '#7fdc8a', 'f', strokeInk(3)) + circ(570, 520, 14, '#7fdc8a', 'f', strokeInk(3));
      front += pip(470, 700, 2.1, 'look') + tally(330, 540, 1.3) + lantern(120, 650, 1.6, u);
      top += motes(r, 30, '#ffd27a', 200, 800, 3);
    }
    if (id === 'hush') {
      back += circ(1000, 360, 520, `url(#${u}-glow)`, 'fx', 'opacity=".35"');
      back += ridge(r, -20, 1640, 520, 100, 80, '#55545f') + ridge(r, -20, 1640, 620, 90, 80, '#4a4954');
      for (let i = 0; i < 5; i++) back += deadTree(150 + i * 320 + r() * 80, 640 + r() * 40, 0.9 + r() * 0.5, '#36353f');
      back += ell(800, 700, 1000, 120, '#8a8996', 'fx', `filter="url(#${u}-blur)" opacity=".5"`);
      boss += gloam(u, r, 1080, 760, 1.0);
      const fg = isle(u, r, 400, 730, 560, 240, { top: '#6f6e7a', rockTop: '#5a5966', rockBot: '#2f2e38' }, { roots: 3, strata: 'rgba(20,20,28,.35)', root: '#2f2e38' });
      front += fg.svg;
      // Fold arch: the only warm colour besides Pip
      const ax = 600, ay = fg.topAt(600);
      front += path(`M${ax - 70} ${n1(ay)}v-120a70 70 0 0 1 140 0v120h-22v-120a48 48 0 0 0 -96 0v120z`, '#3fbfb0', 'f', strokeInk(3));
      front += path(`M${ax - 48} ${n1(ay)}v-120a48 48 0 0 1 96 0v120z`, '#9ff3e6', 'fx', 'opacity=".55"') + ell(ax, ay - 90, 120, 150, '#7ff0de', 'fx', `filter="url(#${u}-blur)" opacity=".35"`);
      front += pip(420, fg.topAt(420) + 2, 2.1, 'look') + tally(290, fg.topAt(290) - 170, 1.3) + lantern(250, fg.topAt(250) - 20, 1.5, u);
      top += ell(800, 860, 1100, 140, '#9a99a6', 'fx', `filter="url(#${u}-blur)" opacity=".45"`);
    }
    const extraDefs = `<defs>${grad(u, 'fall', '#e8fbff', 'rgba(200,240,255,0)')}${grad(u, 'sea', '#3a4f7e', '#141f36')}${grad(u, 'glass', '#a8f0e6', '#f3a6c8')}</defs>`;
    return defs(u, pal.sky, pal.glow) + extraDefs +
      `<rect class="sky" width="1600" height="900" fill="url(#${u}-sky)"/>` +
      `<g filter="url(#${u}-wob)">${back}${mid}<g class="boss">${boss}</g>${front}</g>${top}` +
      `<rect class="fx grain" width="1600" height="900" filter="url(#${u}-grain)" opacity=".5"/>`;
  }

  /* ---------- the forge: blades and Mauls ---------- */
  const MAT = {
    driftwood: { a: '#c99a66', b: '#7a5232', guard: '#8a5e3a', edge: 'rgba(255,240,210,.5)' },
    steel: { a: '#eef3f8', b: '#7f8da0', guard: '#4f5a6b', edge: '#ffffff' },
    platinum: { a: '#fbfaff', b: '#b3aecb', guard: '#9089ad', edge: '#ffffff' },
    lanternglass: { a: '#ffe39a', b: '#ff9a3c', guard: '#b77a2e', edge: '#fff6d6' }
  };
  const GEM = { ember: '#ff6a2b', frost: '#7fd8ff', storm: '#ffe14d', edge: '#d9dbe6', knack: '#6bd68a' };
  function socket(x, y, p, kind) {
    let s = circ(x, y, 15, '#2b2338', 'f', strokeInk(3));
    if (!p) return s + circ(x, y, 7, '#463b58', 'f');
    if (kind === 'element') s += circ(x, y, 24, GEM[p], 'fx', 'opacity=".45"') + circ(x, y, 11, GEM[p], 'f', strokeInk(2));
    else if (kind === 'edge') s += path(`M${x} ${y - 12}L${x + 11} ${y}L${x} ${y + 12}L${x - 11} ${y}Z`, GEM.edge, 'f', strokeInk(2));
    else s += `<rect class="f" x="${x - 9}" y="${y - 9}" width="18" height="18" rx="5" fill="${GEM.knack}" ${strokeInk(2)}/>`;
    return s;
  }
  function blade(frame, matId, slots, o = {}) {
    const u = o.uid || 'bl', m = MAT[matId] || MAT.driftwood, kinds = o.kinds || {};
    const nSlots = { driftwood: 1, steel: 2, platinum: 3, lanternglass: 4 }[matId] || 1;
    const el = slots.find(p => kinds[p] === 'element');
    let s = `<defs>${grad(u, 'm', m.a, m.b)}<radialGradient id="${u}-aura"><stop offset="0" stop-color="${el ? GEM[el] : '#fff'}" stop-opacity=".55"/><stop offset="1" stop-color="${el ? GEM[el] : '#fff'}" stop-opacity="0"/></radialGradient><filter id="${u}-soft"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
    if (el) s += ell(frame === 'maul' ? 500 : 400, 120, 300, 110, `url(#${u}-aura)`, 'fx');
    if (matId === 'lanternglass') s += ell(frame === 'maul' ? 520 : 400, 120, 260, 80, '#ffd27a', 'fx', `filter="url(#${u}-soft)" opacity=".5"`);
    const sockets = [];
    if (frame === 'maul') {
      s += `<rect class="f" x="40" y="108" width="400" height="24" rx="12" fill="${matId === 'lanternglass' ? '#b77a2e' : '#6b4430'}" ${strokeInk(3)}/>`;
      for (let i = 0; i < 5; i++) s += line(`M${80 + i * 28} 110l14 20`, 'rgba(35,28,51,.5)', 3);
      s += `<rect class="f" x="420" y="40" width="190" height="160" rx="34" fill="url(#${u}-m)" ${strokeInk(4)}/>`;
      s += `<rect class="f" x="440" y="100" width="150" height="40" rx="10" fill="${m.guard}" ${strokeInk(3)}/>`;
      s += line('M440 56q80 -10 150 4', m.edge, 6, 'fx', 'opacity=".8"');
      for (let i = 0; i < nSlots; i++) sockets.push([458 + i * 38, 120]);
    } else {
      s += path('M40 120q-4 -22 14 -26q16 4 14 26q-2 20 -14 22q-14 -2 -14 -22z', m.guard, 'f', strokeInk(3));
      s += `<rect class="f" x="62" y="106" width="118" height="28" rx="12" fill="#3a2a40" ${strokeInk(3)}/>`;
      for (let i = 0; i < 6; i++) s += line(`M${74 + i * 18} 108l10 24`, '#a07a5a', 3);
      s += path('M176 56Q206 82 200 120Q206 158 176 184Q236 176 238 120Q236 64 176 56Z', m.guard, 'f', strokeInk(3.5));
      s += path('M236 98Q420 70 620 118Q420 168 236 142Q226 120 236 98Z', `url(#${u}-m)`, 'f', strokeInk(4));
      s += line('M250 120Q420 112 560 118', 'rgba(35,28,51,.35)', 3);
      s += line('M252 102Q420 78 600 116', m.edge, 4, 'fx', 'opacity=".9"');
      if (matId === 'driftwood') for (let i = 0; i < 4; i++) s += line(`M${270 + i * 70} ${108 + (i % 2) * 8}q30 6 60 0`, 'rgba(90,55,30,.55)', 2.5);
      if (matId === 'platinum') for (const [x, y] of [[380, 96], [520, 112], [300, 132]]) s += path(`M${x} ${y - 10}l3 7l7 3l-7 3l-3 7l-3 -7l-7 -3l7 -3z`, '#fff', 'fx');
      const ys = { 1: [120], 2: [96, 144], 3: [86, 120, 154], 4: [78, 106, 134, 162] }[nSlots];
      for (const y of ys) sockets.push([210, y]);
    }
    sockets.forEach(([x, y], i) => { s += socket(x, y, slots[i], kinds[slots[i]]); });
    if (el === 'ember') for (let i = 0; i < 6; i++) s += path(`M${300 + i * 55} ${96 - (i % 2) * 6}q-8 -18 6 -34q2 18 12 22q-6 12 -18 12z`, '#ff8a3d', 'fx', 'opacity=".85"');
    if (el === 'frost') for (let i = 0; i < 6; i++) s += line(`M${290 + i * 55} ${150 + (i % 2) * 6}l0 -16m-7 4l14 8m-14 0l14 -8`, '#dff6ff', 3, 'fx');
    if (el === 'storm') for (let i = 0; i < 4; i++) s += line(`M${300 + i * 80} 84l12 14l-10 6l14 16`, '#fff3a0', 4, 'fx');
    return s;
  }

  /* ---------- path space: the Uncharted-in-2.5D view ----------
     The game simulates a flat 2D lane; a room can map that lane along a 3D path.
     spiral({bend, s, yaw, uid}): bend 0 = the lane as the 2D simulation sees it,
     bend 1 = the same lane wound around the Lighthouse, as the camera sees it.
     s = Pip's distance along the lane (0..1); yaw = camera orbit in radians. */
  function spiral(o = {}) {
    const u = o.uid || 'sp', b = Math.max(0, Math.min(1, o.bend ?? 1)), sp = o.s ?? 0.3, yaw = o.yaw ?? 0;
    const CX = 800, R = 300, TR = 120, TURNS = 1.75, N = 220;
    const ease = b * b * (3 - 2 * b);
    const gaps = [[0.22, 0.245], [0.5, 0.52], [0.74, 0.765]];
    const inGap = t => gaps.some(([a, c]) => t > a && t < c);
    const P = t => {
      const fx = lerp(110, 1490, t), fy = lerp(800, 170, t) - Math.sin(t * Math.PI * 6) * 18;
      const th = t * TURNS * Math.PI * 2 - Math.PI / 2 + yaw;
      const hx = CX + Math.sin(th) * R, hy = lerp(830, 150, t) + Math.cos(th) * R * 0.18, z = Math.cos(th);
      return { x: lerp(fx, hx, ease), y: lerp(fy, hy, ease), z: lerp(1, z, ease), th };
    };
    const tower = ease > 0.02;
    let back = '', front = '', bInk = '', bFill = '', fInk = '', fFill = '', s = '';
    s += `<defs><linearGradient id="${u}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a5c"/><stop offset=".6" stop-color="#7d5a9e"/><stop offset="1" stop-color="#f2a57e"/></linearGradient>
<linearGradient id="${u}-tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9b2c4"/><stop offset=".45" stop-color="#fbf8f2"/><stop offset="1" stop-color="#8f88a0"/></linearGradient>
<linearGradient id="${u}-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2140" stop-opacity="0"/><stop offset="1" stop-color="#2a2140" stop-opacity=".95"/></linearGradient>
<radialGradient id="${u}-warm"><stop offset="0" stop-color="#ffe3a0"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect class="sky" width="1600" height="900" fill="url(#${u}-sky)"/>`;
    for (let i = 0; i < 60; i++) { const r = rng(i + 3); s += circ(r() * 1600, r() * 420, 1 + r() * 2, '#fff', 'fx', `opacity="${n1(0.3 + r() * 0.5)}"`); }
    // the flat-lane grid, fading out as the lane bends
    if (ease < 0.98) {
      let g = '';
      for (let x = 100; x <= 1500; x += 100) g += `M${x} 120V860`;
      for (let y = 140; y <= 860; y += 80) g += `M100 ${y}H1500`;
      s += `<path d="${g}" stroke="#ffffff" stroke-width="1.5" opacity="${n1(0.22 * (1 - ease))}" fill="none"/>`;
    }
    // lane segments, sorted into behind / in front of the tower
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N;
      if (inGap((t0 + t1) / 2)) continue;
      const a = P(t0), c = P(t1), z = (a.z + c.z) / 2, w = 30 * (0.78 + 0.22 * z);
      const shade = Math.round(lerp(120, 236, (z + 1) / 2));
      // outlines go in one pass and fills in the next, so joints between segments don't show
      const ink = `<path d="M${n1(a.x)} ${n1(a.y)}L${n1(c.x)} ${n1(c.y)}" stroke="${INK}" stroke-width="${n1(w + 8)}" stroke-linecap="round"/>`;
      const fill = `<path class="ol" d="M${n1(a.x)} ${n1(a.y)}L${n1(c.x)} ${n1(c.y)}" stroke="rgb(${shade},${Math.round(shade * 0.82)},${Math.round(shade * 0.62)})" stroke-width="${n1(w)}" stroke-linecap="round"/>`;
      if (tower && z < 0) { bInk += ink; bFill += fill; } else { fInk += ink; fFill += fill; }
    }
    back = bInk + bFill; front = fInk + fFill;
    // crumbling holds and anchors at the gaps
    for (const [g0] of gaps) { const p = P(g0 - 0.004); const piece = `<path class="f" d="M${n1(p.x - 10)} ${n1(p.y + 18)}l14 22l10 -16z" fill="#8a6a50" ${strokeInk(2)}/>`; if (tower && p.z < 0) back += piece; else front += piece; }
    // Pip
    const pp = P(sp), pz = pp.z;
    const pipSvg = pip(pp.x, pp.y - 16, 1.6 * (0.8 + 0.2 * pz), 'run', tower && Math.cos(pp.th) < 0 ? false : (ease > 0.5 && Math.sin(pp.th) > 0 ? true : false));
    if (tower && pz < 0) back += pipSvg; else front += pipSvg;
    s += back;
    if (tower) {
      const op = n1(Math.min(1, ease * 1.6));
      let t = `<g opacity="${op}">`;
      t += circ(CX, 70, 260, `url(#${u}-warm)`, 'fx');
      t += `<path class="f" d="M${CX - TR} 900L${CX - TR * 0.82} 110H${CX + TR * 0.82}L${CX + TR} 900Z" fill="url(#${u}-tw)" ${strokeInk(4)}/>`;
      for (let i = 0; i < 4; i++) { const y = 820 - i * 190, w0 = TR - (900 - y) / 790 * TR * 0.18; t += `<path class="f" d="M${n1(CX - w0)} ${y}Q${CX} ${y + 26} ${n1(CX + w0)} ${y}L${n1(CX + w0 * 0.99)} ${y - 70}Q${CX} ${y - 44} ${n1(CX - w0 * 0.99)} ${y - 70}Z" fill="#e2675f" ${strokeInk(2.5)}/>`; }
      t += `<path class="f" d="M${CX - 112} 110h224v-26h-224Z" fill="#3a3156" ${strokeInk(3)}/>`;
      t += `<path class="f" d="M${CX - 70} 84h140v-70h-140Z" fill="#ffe08a" ${strokeInk(3)}/>`;
      t += '</g>';
      s += t;
    }
    s += front;
    s += `<rect class="fx" y="640" width="1600" height="260" fill="url(#${u}-fog)"/>`;
    return s;
  }

  const ART_CSS = `
.art .f,.art .ol{transition:fill .5s,stroke .5s}
.m-sketch .sky,.m-ink .sky{fill:#f4f1ea}
.m-sketch .f{fill:none!important;stroke:#6f6985!important;stroke-width:2.6px!important;stroke-dasharray:none}
.m-sketch .ol{stroke:#6f6985!important;stroke-width:1.8px!important;opacity:1!important}
.m-sketch .fx,.m-ink .fx{display:none}
.m-ink .f{fill:#fbfaf7!important;stroke:#231c33!important;stroke-width:4px!important;fill-opacity:1!important}
.m-ink .far{fill:#ebe8f0!important}
.m-ink .ol{stroke:#231c33!important;opacity:1!important}
.m-ink .eye,.m-sketch .eye{fill:#231c33!important;stroke:none!important}
.drawing .f,.drawing .ol{stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--p,1))}`;

  const api = { scene, blade, spiral, pip, tally, PAL, ART_CSS, GEM };
  if (typeof window !== 'undefined') window.DRIFT_ART = api;
})();
