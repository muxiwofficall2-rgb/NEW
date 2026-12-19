/* ============ Ramashkaxonm uchun ❤️ — script.js ============ */
(() => {
  'use strict';

  /* ---------- yordamchi funksiyalar ---------- */
  const $ = (s) => document.querySelector(s);
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const mulberry = (a) => () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = mulberry(20260);
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
  };

  const canvas = $('#scene');
  const ctx = canvas.getContext('2d');
  const stage = $('#stage');
  const caption = $('#caption');

  /* ---------- fon: so'zlar va bokeh ---------- */
  const WORDS = [
    'ramashka', 'moychechak', 'romashka', 'ромашка', 'camomile', 'カモミール', '카모마일', '洋甘菊',
    'Kamille', 'camomille', 'manzanilla', 'papatya', 'seni sevaman', 'я тебя люблю', 'i love you',
    'sen mening baxtimsan', 'qalbimdasan', 'jonim', 'gulim', 'te quiero', 'je t’aime',
    'ich liebe dich', 'sevgi', 'doim yonimda', 'sen uchun', '❤'
  ];
  const PALETTE = ['#ffd1dc', '#ffb3c6', '#ffe7a3', '#fff3f6', '#ffa0b8', '#c8f7d8'];
  const rnd = (a, b) => a + Math.random() * (b - a);

  const wordsEl = $('#words');
  for (let i = 0; i < 54; i++) {
    const s = document.createElement('span');
    const depth = Math.random();
    s.textContent = WORDS[i % WORDS.length];
    const st = s.style;
    st.setProperty('--x', rnd(2, 88).toFixed(1) + '%');
    st.setProperty('--y', rnd(3, 92).toFixed(1) + '%');
    st.setProperty('--fs', (11 + depth * depth * 17).toFixed(1) + 'px');
    st.setProperty('--c', PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    st.setProperty('--o', rnd(0.2, 0.62).toFixed(2));
    st.setProperty('--b', (depth > 0.82 ? 2 : depth < 0.25 ? 0.6 : 0) + 'px');
    st.setProperty('--d', rnd(0, 9).toFixed(1) + 's');
    st.setProperty('--dur', rnd(14, 30).toFixed(1) + 's');
    st.setProperty('--dx', rnd(-30, 30).toFixed(0) + 'px');
    st.setProperty('--dy', rnd(-50, 20).toFixed(0) + 'px');
    wordsEl.appendChild(s);
  }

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

  /* ---------- canvas o'lchami ---------- */
  let W = 0, H = 0, DPR = 1, S = 1, OX = 0, OY = 0;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    S = Math.min(W / 560, (H * 0.6) / 480);
    OX = W / 2;
    OY = H * 0.4 + 110 * S;
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- gullar ---------- */
  // [x, y, radius, maxBloom]  (mahalliy koordinata: o'rama nuqtasi = (0, 40))
  const SPECS = [
    [0, -250, 62, 1],
    [-95, -212, 54, 1], [98, -216, 54, 1],
    [-50, -150, 48, 1], [64, -165, 48, 1],
    [-168, -148, 50, 1], [172, -140, 50, 1],
    [-122, -96, 42, 1], [132, -92, 42, 1],
    [-208, -78, 42, 1], [210, -70, 42, 1],
    [-112, -300, 38, 1], [118, -296, 36, 1],
    [-160, -236, 24, 0.3], [165, -232, 26, 0.32], [-24, -326, 22, 0.28]
  ];

  function makeFlower(sp) {
    const [hx, hy, r, mb] = sp;
    const n = 17 + Math.floor(R() * 5);
    const f = {
      hx, hy, r, mb, n,
      rot: R() * TAU,
      sq: 0.74 + R() * 0.2,
      ph: R() * TAU,
      p0: { x: (R() - 0.5) * 12, y: 130 },
      p1: { x: (R() - 0.5) * 14, y: 42 },
      p2: { x: hx * 0.62 + (R() - 0.5) * 18, y: hy * 0.42 + 18 },
      dist: Math.hypot(hx, hy + 250),
      pj: [], aj: [],
      leaves: [
        { t: 0.34 + R() * 0.1, side: R() < 0.5 ? 1 : -1, len: 42 + R() * 18 },
        { t: 0.56 + R() * 0.1, side: R() < 0.5 ? 1 : -1, len: 36 + R() * 16 }
      ],
      p: 0, open: 0, bs: 0, ang: 0, hxn: 0, hyn: 0, sx: 0, sy: 0, P2: null, P3: null
    };
    for (let i = 0; i < n; i++) { f.pj.push(0.86 + R() * 0.2); f.aj.push((R() - 0.5) * 0.14); }
    return f;
  }

  const flowers = SPECS.map(makeFlower).sort((a, b) => a.dist - b.dist);
  flowers.forEach((f, i) => {
    f.t0 = i === 0 ? 0.4 : 3.3 + (i - 1) * 0.4;   // o'sish boshlanishi
    f.dur = i === 0 ? 2.6 : 1.8;                   // poyaning o'sish vaqti
    f.tb = f.t0 + f.dur * 0.82;                    // gul ochilishi boshlanishi
    f.bd = i === 0 ? 2.4 : 2.0;                    // ochilish davomiyligi
  });
  const drawOrder = [...flowers].sort((a, b) => b.dist - a.dist);

  // o'rama ostidagi yirik barglar
  const baseLeaves = [-2.95, -2.6, -2.25, -1.95, -1.19, -0.89, -0.54, -0.19].map((ang, i) => ({
    ang, len: 85 + R() * 40, wd: 19 + R() * 7, t0: 4.0 + i * 0.22, ph: R() * TAU
  }));

  // gipsofila (mayda yulduzchali shoxchalar)
  const fillers = Array.from({ length: 18 }, (_, i) => ({
    th: -Math.PI * (0.2 + R() * 0.6),
    len: 200 + R() * 85,
    bend: (R() - 0.5) * 60,
    ph: R() * TAU,
    t0: 5.8 + i * 0.22
  }));

  /* ---------- chizish: kichik qismlar ---------- */
  function drawStem(f) {
    if (f.p <= 0) return;
    const n = Math.max(2, Math.ceil(46 * f.p));
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const q = bez(f.p0, f.p1, f.P2, f.P3, (f.p * i) / n);
      if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(70,230,140,.16)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#2f9a62'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.strokeStyle = 'rgba(170,255,200,.75)'; ctx.lineWidth = 1; ctx.stroke();
  }

  function drawLeaf(x, y, ang, len, wd, grow) {
    if (grow <= 0.01) return;
    const L = len * grow, Wd = wd * grow;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, L, 0);
    g.addColorStop(0, 'rgba(36,120,76,.95)');
    g.addColorStop(1, 'rgba(120,225,160,.9)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(L * 0.45, -Wd, L, 0);
    ctx.quadraticCurveTo(L * 0.45, Wd, 0, 0);
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(190,255,215,.45)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(L * 0.9, 0);
    ctx.strokeStyle = 'rgba(210,255,225,.35)';
    ctx.stroke();
    ctx.restore();
  }

  function petalPath(x0, len, w) {
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 + len * 0.18, -w, x0 + len * 0.78, -w * 1.18, x0 + len, -w * 0.15);
    ctx.quadraticCurveTo(x0 + len * 1.04, 0, x0 + len, w * 0.15);
    ctx.bezierCurveTo(x0 + len * 0.78, w * 1.18, x0 + len * 0.18, w, x0, 0);
    ctx.closePath();
  }

  function drawFlower(f, x, y, a, open, bs) {
    const rr = f.r * bs * (0.55 + 0.45 * clamp(open / f.mb));
    if (rr < 1) return;
    const n = f.n;
    const cr = rr * 0.3 * (0.5 + 0.5 * open);
    const in0 = cr * 0.7;
    const sq = lerp(1, f.sq, open);

    // yumshoq nur
    if (open > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, rr * 0.2, x, y, rr * 2.1);
      g.addColorStop(0, `rgba(255,226,236,${0.3 * open})`);
      g.addColorStop(1, 'rgba(255,90,130,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rr * 2.1, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, sq);

    // g'unchaning yashil bandi
    if (open < 0.7) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = `rgba(60,170,105,${(1 - open / 0.7) * 0.9})`;
      ctx.beginPath();
      ctx.ellipse(-rr * 0.1, 0, rr * 0.28, rr * 0.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    const gFront = ctx.createLinearGradient(in0, 0, rr, 0);
    gFront.addColorStop(0, 'rgba(255,238,190,.96)');
    gFront.addColorStop(0.25, 'rgba(255,255,255,.98)');
    gFront.addColorStop(0.75, 'rgba(255,252,254,.96)');
    gFront.addColorStop(1, 'rgba(255,214,232,.9)');
    const gBack = ctx.createLinearGradient(in0, 0, rr, 0);
    gBack.addColorStop(0, 'rgba(240,215,150,.85)');
    gBack.addColorStop(1, 'rgba(225,200,235,.8)');

    const w = rr * 0.105 * (1 + 0.35 * (1 - open));
    ctx.lineWidth = 0.7;

    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer ? gFront : gBack;
      ctx.strokeStyle = `rgba(255,255,255,${layer ? 0.55 : 0.3})`;
      const off = layer ? 0 : Math.PI / n;
      const k = layer ? 1 : 0.86;
      for (let i = 0; i < n; i++) {
        const ring = f.rot + (i * TAU) / n + off + f.aj[i];
        let d = ring - a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const ang = a + d * open;
        const len = Math.max(2, rr * f.pj[i] * k * lerp(0.55, 1, open) - in0);
        ctx.rotate(ang);
        petalPath(in0, len, w);
        ctx.fill();
        ctx.stroke();
        if (layer && open > 0.4) {
          ctx.beginPath();
          ctx.moveTo(in0 + len * 0.12, 0);
          ctx.lineTo(in0 + len * 0.8, 0);
          ctx.strokeStyle = 'rgba(190,150,170,.28)';
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.55)';
        }
        ctx.rotate(-ang);
      }
    }

    // markaz (sariq gumbak)
    ctx.globalAlpha = clamp(open * 1.6);
    const cg = ctx.createRadialGradient(-cr * 0.3, -cr * 0.35, cr * 0.1, 0, 0, cr);
    cg.addColorStop(0, '#fff6b0');
    cg.addColorStop(0.55, '#ffd13a');
    cg.addColorStop(1, '#d97f00');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, cr, 0, TAU);
    ctx.fill();
    const N = 26;
    for (let k = 1; k <= N; k++) {
      const rad = cr * Math.sqrt(k / N) * 0.9;
      const th = k * 2.39996;
      ctx.fillStyle = k % 3 ? 'rgba(170,85,0,.5)' : 'rgba(255,245,170,.85)';
      ctx.beginPath();
      ctx.arc(Math.cos(th) * rad, Math.sin(th) * rad, cr * 0.07, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawFiller(fl, t) {
    const p = easeOut(clamp((t - fl.t0) / 1.8));
    if (p <= 0) return;
    const ex = Math.cos(fl.th) * fl.len;
    const ey = 40 + Math.sin(fl.th) * fl.len * 0.92;
    const c = { x: ex * 0.5 + fl.bend, y: ey * 0.55 + 20 };
    const q = (u) => {
      const v = 1 - u;
      return { x: v * v * 0 + 2 * v * u * c.x + u * u * ex, y: v * v * 40 + 2 * v * u * c.y + u * u * ey };
    };
    ctx.beginPath();
    const n = Math.max(2, Math.ceil(24 * p));
    for (let i = 0; i <= n; i++) {
      const pt = q((p * i) / n);
      if (i) ctx.lineTo(pt.x, pt.y); else ctx.moveTo(pt.x, pt.y);
    }
    ctx.strokeStyle = 'rgba(120,220,160,.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (p > 0.8) {
      const a = (p - 0.8) / 0.2;
      const tw = 0.65 + 0.35 * Math.sin(t * 2 + fl.ph);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      [0.78, 0.88, 0.96, 1].forEach((u, i) => {
        const pt = q(u);
        const ox = Math.sin(fl.ph + i * 2.1) * 6;
        const oy = Math.cos(fl.ph + i * 1.7) * 6;
        ctx.fillStyle = `rgba(255,255,255,${0.18 * a * tw})`;
        ctx.beginPath(); ctx.arc(pt.x + ox, pt.y + oy, 6, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(255,250,252,${0.9 * a * tw})`;
        ctx.beginPath(); ctx.arc(pt.x + ox, pt.y + oy, 2.3, 0, TAU); ctx.fill();
      });
      ctx.restore();
    }
  }

  function drawBandAndBow(p) {
    if (p <= 0) return;
    const sc = easeBack(p);
    ctx.save();
    ctx.translate(0, 50);
    ctx.scale(sc, sc);
    ctx.globalAlpha = clamp(p * 2);

    // oltin lenta
    const g = ctx.createLinearGradient(-26, 0, 26, 0);
    g.addColorStop(0, '#8a5a12');
    g.addColorStop(0.3, '#ffe9a0');
    g.addColorStop(0.55, '#e2ad45');
    g.addColorStop(1, '#7a4a0c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-27, -12);
    ctx.quadraticCurveTo(0, -6, 27, -12);
    ctx.lineTo(23, 12);
    ctx.quadraticCurveTo(0, 18, -23, 12);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,236,170,.7)';
    ctx.stroke();

    // bant (bow)
    const rg = ctx.createLinearGradient(-50, -20, 50, 20);
    rg.addColorStop(0, '#ff7a95');
    rg.addColorStop(1, '#c4143f');
    ctx.fillStyle = rg;
    ctx.strokeStyle = 'rgba(255,200,215,.5)';
    ctx.lineWidth = 0.9;

    ctx.beginPath(); // tasmalar
    ctx.moveTo(-4, 8); ctx.quadraticCurveTo(-26, 40, -38, 70); ctx.lineTo(-26, 72); ctx.quadraticCurveTo(-14, 44, 2, 14); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 8); ctx.quadraticCurveTo(28, 36, 40, 62); ctx.lineTo(28, 66); ctx.quadraticCurveTo(16, 42, -2, 14); ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath(); // chap halqa
    ctx.moveTo(0, 2); ctx.bezierCurveTo(-18, -26, -58, -18, -48, 6); ctx.bezierCurveTo(-42, 22, -14, 12, 0, 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); // o'ng halqa
    ctx.moveTo(0, 2); ctx.bezierCurveTo(18, -26, 58, -18, 48, 6); ctx.bezierCurveTo(42, 22, 14, 12, 0, 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#b3123b'; // tugun
    ctx.beginPath();
    ctx.ellipse(0, 3, 8, 7, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- zarralar: to'kilayotgan barglar va yaltiroq changlar ---------- */
  const petals = [];
  function spawnPetal(x, y, burst) {
    if (petals.length > 110) return;
    petals.push({
      x, y,
      vx: (Math.random() - 0.5) * (burst ? 140 : 20),
      vy: burst ? -Math.random() * 120 - 20 : Math.random() * 10,
      rot: Math.random() * TAU,
      vr: (Math.random() - 0.5) * 2.4,
      sz: (4 + Math.random() * 5) * (0.8 + S * 0.4),
      sw: Math.random() * TAU
    });
  }

  const dust = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(),
    v: 6 + Math.random() * 14,
    r: 0.6 + Math.random() * 1.6,
    ph: Math.random() * TAU,
    c: Math.random() < 0.5 ? '255,226,160' : Math.random() < 0.5 ? '255,190,210' : '255,255,255'
  }));

  function drawParticles(dt, t) {
    // chang
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fadeIn = clamp(t / 2);
    for (const d of dust) {
      d.y -= (d.v * dt) / H;
      if (d.y < -0.02) d.y = 1.02;
      const a = (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.5 + d.ph))) * fadeIn;
      ctx.fillStyle = `rgba(${d.c},${a})`;
      ctx.beginPath();
      ctx.arc(d.x * W + Math.sin(t * 0.4 + d.ph) * 12, d.y * H, d.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // barglar
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.vy = Math.min(p.vy + 30 * dt, 42);
      p.vx *= 0.995;
      p.x += (p.vx + Math.sin(t * 1.5 + p.sw) * 18) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.y > H + 20) { petals.splice(i, 1); continue; }
      const a = p.y > H * 0.9 ? clamp((H - p.y) / (H * 0.1)) : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(t * 1.6 + p.sw)));
      ctx.fillStyle = `rgba(255,246,251,${0.88 * a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.sz, p.sz * 0.38, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- sahna ---------- */
  const cam = { ox: 0, oy: 0, k: 1 };

  function updateFlower(f, t) {
    const ramp = clamp((t - 1.5) / 4);
    const sway = Math.sin(t * 0.9 + f.ph);
    const amp = (3 + (5 * Math.abs(f.hy)) / 250) * ramp;
    f.P2 = { x: f.p2.x + sway * amp * 0.5, y: f.p2.y };
    f.P3 = { x: f.hx + sway * amp, y: f.hy + Math.cos(t * 0.9 + f.ph) * 1.6 * ramp };
    f.p = easeOut(clamp((t - f.t0) / f.dur));
    const head = bez(f.p0, f.p1, f.P2, f.P3, f.p);
    const prev = bez(f.p0, f.p1, f.P2, f.P3, Math.max(0, f.p - 0.04));
    f.hxn = head.x;
    f.hyn = head.y;
    f.ang = Math.atan2(head.y - prev.y, head.x - prev.x);
    f.open = t < f.tb ? 0 : easeInOut(clamp((t - f.tb) / f.bd)) * f.mb;
    f.bs = easeOut(clamp((f.p - 0.5) / 0.5));
  }

  function drawScene(t) {
    // pol nuri
    const fa = clamp((t - 1) / 3) * 0.9;
    if (fa > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(0, 140);
      ctx.scale(1, 0.2);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 290);
      g.addColorStop(0, `rgba(255,70,100,${0.3 * fa})`);
      g.addColorStop(1, 'rgba(255,40,80,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-300, -300, 600, 600);
      ctx.restore();
    }

    flowers.forEach((f) => updateFlower(f, t));

    // poyalar
    flowers.forEach(drawStem);

    // poya bo'ylab kichik barglar
    flowers.forEach((f) => {
      f.leaves.forEach((lf) => {
        if (f.p <= lf.t) return;
        const u = lf.t * f.p;
        const a = bez(f.p0, f.p1, f.P2, f.P3, u);
        const b = bez(f.p0, f.p1, f.P2, f.P3, Math.max(0, u - 0.03));
        const tang = Math.atan2(a.y - b.y, a.x - b.x);
        drawLeaf(a.x, a.y, tang + lf.side * 0.9, lf.len, 9, easeOut(clamp((f.p - lf.t) / 0.25)));
      });
    });

    // o'rama ostidagi yirik barglar
    baseLeaves.forEach((b) => {
      const g = easeOut(clamp((t - b.t0) / 2));
      drawLeaf(0, 48, b.ang + Math.sin(t * 0.8 + b.ph) * 0.03, b.len, b.wd, g);
    });

    // gipsofila
    fillers.forEach((fl) => drawFiller(fl, t));

    // gullar
    drawOrder.forEach((f) => {
      if (f.bs <= 0.01) return;
      drawFlower(f, f.hxn, f.hyn, f.ang, f.open, f.bs);
    });

    // oltin lenta va bant
    drawBandAndBow(clamp((t - 9.2) / 1.0));
  }

  /* ---------- boshqaruv ---------- */
  const query = new URLSearchParams(location.search);
  const seek = parseFloat(query.get('t')) || 0;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let t0 = performance.now() - (reduce ? 14000 : seek * 1000);
  let last = performance.now();
  let capShown = false;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    wordsEl.style.transform = `translate3d(${(pointer.x * -14).toFixed(2)}px, ${(pointer.y * -10).toFixed(2)}px, 0)`;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // sekin "kamera orqaga" harakati
    const zoom = 1 + 0.07 * (1 - easeInOut(clamp((t - 9) / 6)));
    cam.k = S * zoom;
    cam.ox = OX + pointer.x * 10;
    cam.oy = OY + pointer.y * 6;

    ctx.save();
    ctx.translate(cam.ox, cam.oy);
    ctx.scale(cam.k, cam.k);
    drawScene(t);
    ctx.restore();

    // gullardan barglar to'kilishi
    if (t > 4.5 && Math.random() < dt * 1.4) {
      const f = flowers[Math.floor(Math.random() * flowers.length)];
      if (f.open > 0.7) spawnPetal(cam.ox + f.hxn * cam.k, cam.oy + f.hyn * cam.k + f.r * cam.k * 0.4, false);
    }
    drawParticles(dt, t);

    if (!capShown && t >= 11.2) {
      capShown = true;
      caption.classList.add('show');
    }
    requestAnimationFrame(frame);
  }

  stage.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / W - 0.5) * 2;
    pointer.ty = (e.clientY / H - 0.5) * 2;
  });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    for (let i = 0; i < 16; i++) spawnPetal(e.clientX + rnd(-10, 10), e.clientY + rnd(-10, 10), true);
  });

  $('#replay').addEventListener('click', (e) => {
    e.stopPropagation();
    t0 = performance.now();
    capShown = false;
    caption.classList.remove('show');
    petals.length = 0;
  });

  if (reduce) { capShown = true; caption.classList.add('show'); }
  requestAnimationFrame(frame);
})();
