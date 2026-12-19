/* ============ Ramashkaxonm uchun ❤️ — script.js ============
   Ramashka guldastasi dunyo tillaridagi "seni sevaman" so'zlaridan yig'iladi.
   Har bir so'z — 3D fazodagi zarracha: atrofdan uchib kelib, poya, barg,
   gul bargi va markazga aylanadi. Kamera guldasta atrofida aylanadi.
   ================================================================ */
(() => {
  'use strict';

  /* ---------- yordamchilar ---------- */
  const $ = (s) => document.querySelector(s);
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rad = (d) => (d * Math.PI) / 180;
  const mulberry = (a) => () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = mulberry(777);
  const rr = (a, b) => a + R() * (b - a);
  const rnd = (a, b) => a + Math.random() * (b - a);

  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const bez3 = (p0, p1, p2, p3, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [0, 1, 2].map((i) => a * p0[i] + b * p1[i] + c * p2[i] + d * p3[i]);
  };

  const canvas = $('#scene');
  const ctx = canvas.getContext('2d');
  const stage = $('#stage');
  const caption = $('#caption');

  /* ---------- fon: bokeh ---------- */
  const bokehEl = $('#bokeh');
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('i');
    const size = rnd(26, 150);
    const st = b.style;
    st.width = st.height = size.toFixed(0) + 'px';
    st.left = rnd(-4, 96).toFixed(1) + '%';
    st.top = rnd(-4, 96).toFixed(1) + '%';
    st.setProperty('--b', (size > 100 ? 2.5 : 1) + 'px');
    st.setProperty('--o', rnd(0.35, 0.9).toFixed(2));
    st.setProperty('--dur', rnd(14, 28).toFixed(1) + 's');
    st.setProperty('--d', (-rnd(0, 14)).toFixed(1) + 's');
    st.setProperty('--dx', rnd(-40, 40).toFixed(0) + 'px');
    st.setProperty('--dy', rnd(-70, 30).toFixed(0) + 'px');
    bokehEl.appendChild(b);
  }

  /* ---------- pastdagi yozuvni harflarga bo'lish ---------- */
  document.querySelectorAll('[data-split]').forEach((el) => {
    const txt = el.textContent;
    el.setAttribute('aria-label', txt);
    el.textContent = '';
    [...txt].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? '\u00A0' : c;
      s.style.setProperty('--i', i);
      el.appendChild(s);
    });
  });

  /* ---------- "Seni sevaman" — dunyo tillarida ---------- */
  const WORDS = [
    'seni sevaman', 'Men seni sevaman', 'I love you', 'Я тебя люблю', 'Te amo', 'Je t’aime',
    'Ich liebe dich', 'Ti amo', 'Seni seviyorum', 'Səni sevirəm', '我爱你', '愛してる', '사랑해',
    'أحبك', 'אני אוהב אותך', 'Σ’αγαπώ', 'Kocham cię', 'Te quiero', 'Jag älskar dig', 'Ik hou van je',
    'Mahal kita', 'Anh yêu em', 'Aku cinta kamu', 'Szeretlek', 'Miluji tě', 'Te iubesc',
    'Я тебе кохаю', 'Мен сені сүйемін', 'Мен сени сүйөм', 'Volim te', 'Обичам те',
    'Rakastan sinua', 'Jeg elsker deg', 'Nakupenda', 'Eu te amo', 'მიყვარხარ', 'Սիրում եմ քեզ',
    'मुझे तुमसे प्यार है', 'ฉันรักคุณ', 'ramashka', 'romashka', 'moychechak', 'ромашка', 'jonim', 'gulim', 'sevgi'
  ];
  const SHORT = WORDS.map((w, i) => i).filter((i) => WORDS[i].length <= 13);

  const FONT = '"Cormorant Garamond","Noto Sans","Noto Sans Arabic","Noto Sans Hebrew","Noto Sans Devanagari","Noto Sans Thai","Noto Sans Georgian","Noto Sans Armenian","Noto Sans CJK JP","Hiragino Sans","Apple SD Gothic Neo","Segoe UI",serif';
  const FS = 46;
  const COLORS = [
    { fill: '#ffffff', glow: 'rgba(255,190,215,.95)' }, // 0 gul bargi (oq)
    { fill: '#ffe3ee', glow: 'rgba(255,150,190,.95)' }, // 1 gul bargi (pushti)
    { fill: '#ffe066', glow: 'rgba(255,150,0,.95)' },   // 2 markaz
    { fill: '#8df0b3', glow: 'rgba(40,200,110,.95)' },  // 3 poya
    { fill: '#b8f7cf', glow: 'rgba(80,220,140,.9)' },   // 4 barg
    { fill: '#ffb3c6', glow: 'rgba(255,70,110,.9)' },   // 5 atrof (pushti)
    { fill: '#ffe7a3', glow: 'rgba(255,190,60,.9)' }    // 6 atrof (oltin)
  ];

  const aspect = [];
  const sprites = {};
  function measureAll() {
    const m = document.createElement('canvas').getContext('2d');
    m.font = `italic 400 ${FS}px ${FONT}`;
    WORDS.forEach((w, i) => { aspect[i] = Math.max(0.8, m.measureText(w).width / FS); });
  }
  function getSprite(wi, ci) {
    const key = wi * 8 + ci;
    if (sprites[key]) return sprites[key];
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    g.font = `italic 400 ${FS}px ${FONT}`;
    const m = Math.ceil(g.measureText(WORDS[wi]).width);
    const pad = 14;
    c.width = m + pad * 2;
    c.height = FS + pad * 2;
    g.font = `italic 400 ${FS}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = COLORS[ci].glow;
    g.shadowBlur = 9;
    g.fillStyle = COLORS[ci].fill;
    g.fillText(WORDS[wi], c.width / 2, c.height / 2 + 1);
    g.shadowBlur = 0;
    g.fillText(WORDS[wi], c.width / 2, c.height / 2 + 1);
    return (sprites[key] = { cv: c, w: m, cw: c.width, ch: c.height });
  }

  /* ---------- canvas o'lchami ---------- */
  let W = 0, H = 0, DPR = 1, S0 = 1;
  const D0 = 1000;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    S0 = Math.min(W / 560, (H * 0.54) / 430);
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- guldasta geometriyasi (3D, y — tepaga) ---------- */
  const C0 = [0, -40, 0]; // gullar "yelpig'ichi" markazi
  const specs = [{ th: 0, ps: 0, rho: 300, r: 62, mb: 1 }];
  for (let k = 0; k < 6; k++) specs.push({ th: rad(24), ps: rad(12 + k * 60), rho: 288, r: 56, mb: 1 });
  for (let k = 0; k < 8; k++) specs.push({ th: rad(46), ps: rad(8 + k * 45), rho: 262, r: 50, mb: 1 });
  for (let k = 0; k < 4; k++) specs.push({ th: rad(35), ps: rad(42 + k * 90), rho: 274, r: 24, mb: 0.35 });

  const flowers = specs.map((sp) => {
    const dirv = [Math.sin(sp.th) * Math.cos(sp.ps), Math.cos(sp.th), Math.sin(sp.th) * Math.sin(sp.ps)];
    const head = add(C0, mul(dirv, sp.rho));
    const N = norm(add(norm(sub(head, C0)), [0, 0.5, 0]));
    let U = cross(N, [0, 0, 1]);
    if (len3(U) < 0.2) U = cross(N, [1, 0, 0]);
    U = norm(U);
    const V = cross(N, U);
    const roll = R() * TAU;
    const U2 = add(mul(U, Math.cos(roll)), mul(V, Math.sin(roll)));
    const V2 = cross(N, U2);
    return { ...sp, head, N, U: U2, V: V2, open: 0, sx: 0, sy: 0, k: 1, vis: 0 };
  }).sort((a, b) => len3(sub(a.head, [0, 260, 0])) - len3(sub(b.head, [0, 260, 0])));

  flowers.forEach((f, i) => {
    f.Ti = i === 0 ? 1.0 : 3.6 + (i - 1) * 0.3;
    f.tb = f.Ti + 2.6;
    f.bd = 2.6;
  });

  /* ---------- zarrachalar ---------- */
  const parts = [];
  const pick = (list) => list[Math.floor(R() * list.length)];

  function addPart(kind, wi, ci, wT, hCap, delay, dur, al, extra) {
    const w = Math.min(wT, hCap * aspect[wi]);
    const v = norm([R() - 0.5, R() - 0.5, R() - 0.5]);
    const rad0 = rr(450, 800);
    const p = {
      kind, wi, ci, wT: w, delay, dur, al,
      s0: [v[0] * rad0, 100 + v[1] * rad0, v[2] * rad0],
      ox: rr(-1, 1) * 160, oy: rr(-1, 1) * 120, oz: rr(-1, 1) * 160,
      wS: Math.min(60, w * rr(1.8, 3.2)),
      aS: rr(0.12, 0.3),
      ang0: rr(-Math.PI, Math.PI),
      ph: R() * TAU,
      ...extra
    };
    p.sprite = getSprite(wi, ci);
    parts.push(p);
  }

  function buildParticles() {
    flowers.forEach((f, fi) => {
      const r = f.r;
      const n = 14;
      const w = r * 0.13;
      const wordsPetal = SHORT;

      // gul barglari: orqa qatlam (2 qator) va old qatlam (3 qator)
      for (let layer = 0; layer < 2; layer++) {
        const rows = layer ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const phi = (i * TAU) / n + (layer ? 0 : Math.PI / n) + rr(-0.07, 0.07) + f.U[0] * 0;
          const d = add(mul(f.U, Math.cos(phi)), mul(f.V, Math.sin(phi)));
          const tg = add(mul(f.U, -Math.sin(phi)), mul(f.V, Math.cos(phi)));
          const lenF = (layer ? 1 : 0.86) * rr(0.9, 1.08);
          for (let j = 0; j < rows; j++) {
            const lat = rows === 3 ? (j - 1) * 0.62 * w : (j - 0.5) * 0.9 * w;
            const taper = rows === 3 ? (j === 1 ? 0.84 : 0.7) : 0.74;
            const wT = (r * lenF - r * 0.2) * taper;
            const ci = R() < (layer ? 0.1 : 0.45) ? 1 : 0;
            addPart(0, pick(wordsPetal), ci, wT, 5.6, f.Ti + 1.5 + (i / n) * 1.3 + layer * 0.25 + j * 0.08 + rr(0, 0.25), rr(1.8, 2.6), layer ? 0.7 : 0.48, { f, d, tg, lenF, lat });
          }
        }
      }

      // markaz (sariq)
      const cr = r * 0.3;
      const nc = f.mb < 1 ? 7 : 26;
      for (let k = 1; k <= nc; k++) {
        const rho = cr * Math.sqrt(k / nc) * 0.88;
        const th = k * 2.39996;
        const h = Math.sqrt(Math.max(0, cr * cr - rho * rho)) * 0.5 + 2;
        const pos = add(add(f.head, add(mul(f.U, Math.cos(th) * rho), mul(f.V, Math.sin(th) * rho))), mul(f.N, h));
        const a = rr(0, TAU);
        const dir = add(mul(f.U, Math.cos(a)), mul(f.V, Math.sin(a)));
        addPart(1, pick(SHORT), 2, cr * 0.85, 3.4, f.Ti + 2.2 + rr(0, 1.0), rr(1.6, 2.4), 1, { t: pos, dir });
      }

      // poya
      const p0 = [rr(-7, 7), -110, rr(-7, 7)];
      const p1 = [p0[0] * 0.3, -30, p0[2] * 0.3];
      const p2 = add(mul(f.head, 0.5), [0, -15, 0]);
      const p3 = f.head;
      let L = 0, prev = p0;
      for (let s = 1; s <= 20; s++) { const q = bez3(p0, p1, p2, p3, s / 20); L += len3(sub(q, prev)); prev = q; }
      const m = 9;
      for (let k = 0; k < m; k++) {
        const u = (k + 0.5) / m;
        const pos = bez3(p0, p1, p2, p3, u);
        const tan = norm(sub(bez3(p0, p1, p2, p3, u + 0.02), bez3(p0, p1, p2, p3, u - 0.02)));
        let lat = cross(tan, [0, 0, 1]);
        if (len3(lat) < 0.2) lat = cross(tan, [1, 0, 0]);
        lat = norm(lat);
        for (let row = 0; row < 2; row++) {
          addPart(2, pick(WORDS.map((_, i) => i)), 3, (L / m) * 0.92, 3.6, f.Ti + u * 1.7 + row * 0.05 + rr(0, 0.2), rr(1.6, 2.4), 0.9,
            { t: add(pos, mul(lat, row ? 1.8 : -1.8)), dir: tan });
        }
      }
    });

    // asosiy yirik barglar (o'rama atrofida)
    for (let l = 0; l < 11; l++) {
      const psi = (l * TAU) / 11 + rr(-0.2, 0.2);
      const E = rad(rr(15, 58));
      const dir = [Math.cos(E) * Math.cos(psi), Math.sin(E), Math.cos(E) * Math.sin(psi)];
      const len = rr(120, 160);
      let lat = norm(cross(dir, [0, 1, 0]));
      for (let j = -1; j <= 1; j++) {
        const pos = add(add([0, 2, 0], mul(dir, len * 0.5)), add(mul(lat, j * 7), [0, -len * 0.05, 0]));
        addPart(3, pick(SHORT), 4, len * (j ? 0.72 : 0.86), 4.4, 3.0 + l * 0.3 + rr(0, 0.3), rr(1.8, 2.6), 0.9, { t: pos, dir });
      }
    }

    // gipsofila (mayda oq shoxchalar)
    for (let k = 0; k < 14; k++) {
      const th = rad(rr(8, 70)), ps = rr(0, TAU), rho = rr(300, 335);
      const tip = add(C0, mul([Math.sin(th) * Math.cos(ps), Math.cos(th), Math.sin(th) * Math.sin(ps)], rho));
      const dir = norm(sub(tip, [0, 5, 0]));
      for (let q = 0; q < 4; q++) {
        const u = 0.3 + q * 0.2;
        addPart(3, pick(SHORT), 4, 26, 2.6, 7 + k * 0.25 + q * 0.1, rr(1.6, 2.2), 0.8, { t: add([0, 5, 0], mul(sub(tip, [0, 5, 0]), u)), dir });
      }
      for (let q = 0; q < 3; q++) {
        addPart(3, pick(SHORT), 0, 11, 3.2, 7.6 + k * 0.25 + q * 0.1, rr(1.4, 2), 0.95, { t: add(tip, [rr(-7, 7), rr(-7, 7), rr(-7, 7)]), dir: [1, 0, 0] });
      }
    }

    // oltin belbog' (matn halqasi)
    for (let row = 0; row < 2; row++) {
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12 + row * 0.26;
        addPart(3, pick(SHORT), 6, 12, 5, 9.2 + k * 0.05, rr(1.4, 2), 1,
          { t: [Math.cos(a) * 21, -5 + row * 10, Math.sin(a) * 21], dir: [-Math.sin(a), 0, Math.cos(a)] });
      }
    }

    // atrofda suzib yuruvchi so'zlar
    for (let k = 0; k < 150; k++) {
      const v = norm([R() - 0.5, R() - 0.5, R() - 0.5]);
      const rad0 = rr(480, 860);
      const wi = Math.floor(R() * WORDS.length);
      const w = Math.min(rr(26, 70), 11 * aspect[wi]);
      parts.push({
        kind: 9, wi, ci: pick([5, 6, 0, 5]), wT: w, al: rr(0.16, 0.38),
        base: [v[0] * rad0, 100 + v[1] * rad0, v[2] * rad0],
        ang0: rr(-0.5, 0.5), ph: R() * TAU, sp: rr(0.15, 0.4),
        sprite: null, delay: 0, dur: 1
      });
      const q = parts[parts.length - 1];
      q.sprite = getSprite(q.wi, q.ci);
    }
  }

  /* ---------- to'kilayotgan so'zlar (barg o'rnida) ---------- */
  const fallers = Array.from({ length: 30 }, () => ({ life: -rnd(0, 8), max: 8, x: 0, y: 0, z: 0, vy: 20, ph: 0, wi: 0, ci: 0, w: 16, spin: 0, ang: 0 }));
  function resetFallers() { fallers.forEach((f) => { f.life = -rnd(0, 8); }); }

  /* ---------- chizish ro'yxati ---------- */
  let N_MAX = 0;
  let X, Y, Z, SC, ANG, AL;
  let SPR = [];
  let order = [];

  function initBuffers() {
    N_MAX = parts.length + fallers.length + 8;
    X = new Float32Array(N_MAX); Y = new Float32Array(N_MAX); Z = new Float32Array(N_MAX);
    SC = new Float32Array(N_MAX); ANG = new Float32Array(N_MAX); AL = new Float32Array(N_MAX);
    SPR = new Array(N_MAX);
  }

  /* ---------- kamera ---------- */
  let dyaw = 0, dpitch = 0, zoomUser = 1;
  let drag = null;
  const cam = { cy: 1, sy: 0, cp: 1, sp: 0, ty: 100, dist: D0, F: 700, cx: 0, cyScr: 0 };

  function setupCamera(t) {
    const intro = easeInOut(clamp((t - 1.5) / 11));
    cam.dist = D0 * lerp(0.6, 1, intro) * zoomUser;
    cam.F = S0 * D0;
    cam.ty = lerp(175, 108, intro);
    const yaw = Math.sin(t * 0.22) * 0.55 * clamp(t / 6) + dyaw;
    const pitch = 0.52 + Math.sin(t * 0.17) * 0.05 + dpitch;
    cam.cy = Math.cos(yaw); cam.sy = Math.sin(yaw);
    cam.cp = Math.cos(pitch); cam.sp = Math.sin(pitch);
    cam.cx = W / 2;
    cam.cyScr = H * 0.39;
  }

  // dunyo nuqtasini ekranga proyeksiya qiladi: [sx, sy, z'', k] yoki null
  const prj = [0, 0, 0, 0];
  function project(x, y, z) {
    const xr = x * cam.cy + z * cam.sy;
    const zr = -x * cam.sy + z * cam.cy;
    const y1 = y - cam.ty;
    const yr = y1 * cam.cp - zr * cam.sp;
    const zz = y1 * cam.sp + zr * cam.cp;
    const dd = cam.dist - zz;
    if (dd < 60) return false;
    const k = cam.F / dd;
    prj[0] = cam.cx + xr * k;
    prj[1] = cam.cyScr - yr * k;
    prj[2] = zz;
    prj[3] = k;
    return true;
  }
  function screenAngle(dx, dy, dz) {
    const xr = dx * cam.cy + dz * cam.sy;
    const zr = -dx * cam.sy + dz * cam.cy;
    const yr = dy * cam.cp - zr * cam.sp;
    return Math.atan2(-yr, xr);
  }

  /* ---------- asosiy chizish ---------- */
  let count = 0;
  function push(sprite, wWorld, a, ang) {
    // prj[] da proyeksiya tayyor
    const wpx = wWorld * prj[3];
    if (wpx < 3.5 || a <= 0.01) return;
    const i = count++;
    X[i] = prj[0]; Y[i] = prj[1]; Z[i] = prj[2];
    SC[i] = wpx / sprite.w; ANG[i] = ang; AL[i] = a; SPR[i] = sprite;
  }

  function wrapPi(d) { return Math.atan2(Math.sin(d), Math.cos(d)); }

  function render(t, dt) {
    setupCamera(t);
    const fadeAll = clamp(t / 1.5);
    count = 0;

    // gullar holati
    flowers.forEach((f) => {
      f.open = easeInOut(clamp((t - f.tb) / f.bd)) * f.mb;
      if (project(f.head[0], f.head[1], f.head[2])) { f.sx = prj[0]; f.sy = prj[1]; f.k = prj[3]; f.vis = 1; } else f.vis = 0;
    });

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      let a, wW, ang, x, y, z;

      if (p.kind === 9) { // atrofdagi so'zlar
        const ph = p.ph, s = p.sp;
        x = p.base[0] + Math.sin(t * s + ph) * 40;
        y = p.base[1] + Math.cos(t * s * 0.8 + ph) * 30;
        z = p.base[2] + Math.sin(t * s * 0.6 + ph) * 40;
        if (!project(x, y, z)) continue;
        const dd = cam.dist - (prj[2]);
        a = p.al * fadeAll * (dd < 250 ? clamp((dd - 60) / 190) : 1);
        push(p.sprite, p.wT, a, p.ang0 + Math.sin(t * 0.3 + ph) * 0.2);
        continue;
      }

      const raw = (t - p.delay) / p.dur;
      const e = raw <= 0 ? 0 : raw >= 1 ? 1 : easeInOut(raw);
      let tx, ty, tz, dx, dy, dz, wT = p.wT;

      if (p.kind === 0) { // gul bargi
        const f = p.f, o = f.open, Nn = f.N, d = p.d;
        let bx = Nn[0] * (1 - o) + (d[0] * 0.94 + Nn[0] * 0.34) * o;
        let by = Nn[1] * (1 - o) + (d[1] * 0.94 + Nn[1] * 0.34) * o;
        let bz = Nn[2] * (1 - o) + (d[2] * 0.94 + Nn[2] * 0.34) * o;
        const bl = Math.hypot(bx, by, bz) || 1;
        bx /= bl; by /= bl; bz /= bl;
        const in0 = f.r * 0.2;
        const L = f.r * p.lenF * (0.55 + 0.45 * o);
        const dist = in0 + 0.5 * (L - in0);
        const lat = p.lat * (0.45 + 0.55 * o);
        tx = f.head[0] + bx * dist + p.tg[0] * lat;
        ty = f.head[1] + by * dist + p.tg[1] * lat;
        tz = f.head[2] + bz * dist + p.tg[2] * lat;
        dx = bx; dy = by; dz = bz;
        wT = p.wT * (0.7 + 0.3 * o);
      } else {
        tx = p.t[0]; ty = p.t[1]; tz = p.t[2];
        dx = p.dir[0]; dy = p.dir[1]; dz = p.dir[2];
      }

      const sw = Math.sin(Math.PI * e);
      const drift = 1 - e;
      x = lerp(p.s0[0] + Math.sin(t * 0.5 + p.ph) * 14 * drift, tx, e) + p.ox * sw;
      y = lerp(p.s0[1] + Math.cos(t * 0.4 + p.ph) * 10 * drift, ty, e) + p.oy * sw;
      z = lerp(p.s0[2] + Math.sin(t * 0.3 + p.ph) * 14 * drift, tz, e) + p.oz * sw;
      if (!project(x, y, z)) continue;

      wW = lerp(p.wS, wT, e);
      const angT = screenAngle(dx, dy, dz);
      ang = p.ang0 + wrapPi(angT - p.ang0) * e;
      const dd = cam.dist - prj[2];
      const depth = clamp(1.25 - 0.55 * (dd / cam.dist - 0.6), 0.35, 1);
      a = lerp(p.aS, p.al, e) * fadeAll * depth * (0.88 + 0.12 * Math.sin(t * 2.5 + p.ph));
      if (dd < 250) a *= clamp((dd - 60) / 190);
      push(p.sprite, wW, a, ang);
    }

    // to'kilayotgan so'zlar
    if (t > 11) {
      fallers.forEach((f) => {
        if (f.life <= 0) {
          f.life += dt;
          if (f.life > 0) {
            const fl = flowers[Math.floor(Math.random() * 15)];
            f.x = fl.head[0] + rnd(-30, 30); f.y = fl.head[1] + rnd(-10, 20); f.z = fl.head[2] + rnd(-30, 30);
            f.max = f.life = rnd(7, 11);
            f.vy = -rnd(16, 34); f.ph = rnd(0, TAU); f.wi = SHORT[Math.floor(Math.random() * SHORT.length)];
            f.ci = Math.random() < 0.7 ? 0 : 1; f.w = rnd(15, 24); f.spin = rnd(-1, 1); f.ang = rnd(-1, 1);
          }
          return;
        }
        f.life -= dt;
        f.y += f.vy * dt;
        f.x += Math.sin(t * 1.2 + f.ph) * 12 * dt;
        f.z += Math.cos(t * 0.9 + f.ph) * 12 * dt;
        f.ang += f.spin * dt;
        if (!project(f.x, f.y, f.z)) return;
        const a = Math.min(1, f.life / 1.5, (f.max - f.life) / 1) * 0.85;
        push(getSprite(f.wi, f.ci), f.w, a, f.ang);
      });
    }

    /* --- fon: pol nuri va gullar yog'dusi --- */
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 1;
    if (project(0, -120, 0)) {
      const fa = clamp((t - 1) / 3);
      ctx.save();
      ctx.translate(prj[0], prj[1]);
      ctx.scale(1, 0.22);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 300 * prj[3]);
      rg.addColorStop(0, `rgba(255,70,100,${0.3 * fa})`);
      rg.addColorStop(1, 'rgba(255,40,80,0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 300 * prj[3], 0, TAU); ctx.fill();
      ctx.restore();
    }
    flowers.forEach((f) => {
      if (!f.vis || f.open < 0.05) return;
      const rr2 = f.r * f.k * 1.9;
      const g = ctx.createRadialGradient(f.sx, f.sy, rr2 * 0.1, f.sx, f.sy, rr2);
      g.addColorStop(0, `rgba(255,225,235,${0.13 * f.open})`);
      g.addColorStop(1, 'rgba(255,90,130,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.sx, f.sy, rr2, 0, TAU); ctx.fill();
    });

    /* --- so'zlarni uzoqdan yaqinga tartiblab chizish --- */
    order.length = count;
    for (let i = 0; i < count; i++) order[i] = i;
    order.sort((a, b) => Z[a] - Z[b]);
    for (let n = 0; n < count; n++) {
      const i = order[n];
      const sp = SPR[i];
      const s = SC[i] * DPR;
      const c = Math.cos(ANG[i]) * s, sn = Math.sin(ANG[i]) * s;
      ctx.globalAlpha = AL[i];
      ctx.setTransform(c, sn, -sn, c, X[i] * DPR, Y[i] * DPR);
      ctx.drawImage(sp.cv, -sp.cw / 2, -sp.ch / 2);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- boshqaruv ---------- */
  const query = new URLSearchParams(location.search);
  const seek = parseFloat(query.get('t')) || 0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t0 = 0, last = 0, capShown = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    if (!drag) { dyaw *= 0.992; dpitch *= 0.992; }
    render(t, dt);
    if (!capShown && t >= 12.5) { capShown = true; caption.classList.add('show'); }
    requestAnimationFrame(frame);
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    drag = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    dyaw += (e.clientX - drag.x) * 0.006;
    dpitch = clamp(dpitch + (e.clientY - drag.y) * 0.004, -0.5, 0.5);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const endDrag = () => { drag = null; };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  stage.addEventListener('wheel', (e) => {
    zoomUser = clamp(zoomUser * (1 + e.deltaY * 0.001), 0.6, 1.5);
  }, { passive: true });

  $('#replay').addEventListener('click', (e) => {
    e.stopPropagation();
    t0 = performance.now();
    capShown = false;
    caption.classList.remove('show');
    resetFallers();
  });

  /* ---------- ishga tushirish (shrift yuklangach) ---------- */
  function start() {
    measureAll();
    buildParticles();
    initBuffers();
    t0 = performance.now() - (reduce ? 16000 : seek * 1000);
    last = performance.now();
    if (reduce) { capShown = true; caption.classList.add('show'); }
    requestAnimationFrame(frame);
  }
  const fontsReady = document.fonts && document.fonts.load
    ? Promise.race([
        document.fonts.load(`italic 400 ${FS}px "Cormorant Garamond"`),
        new Promise((res) => setTimeout(res, 1800))
      ])
    : Promise.resolve();
  fontsReady.then(start, start);
})();
