/* ================================================================
   UNLOCK GATE FIREWORKS
   - Festive rising rockets & glowing starbursts behind .unlock-card
   - Starts when countdown hits 00:00:00:00, stops on enter click
   - Respects prefers-reduced-motion
================================================================ */
(function (global) {
  'use strict';

  const PALETTE = [
    '#e11d74', // vivid rose magenta
    '#ff2e88', // bright birthday pink
    '#f59e0b', // rich amber gold
    '#eab308', // bright yellow gold
    '#10b981', // emerald green
    '#06b6d4', // bright turquoise
    '#0284c7', // vibrant sky blue
    '#7c3aed', // royal violet
    '#f97316', // coral orange
    '#ec4899'  // berry pink
  ];

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let launchTimer = null;
  let active = false;
  let rockets = [];
  let sparks = [];
  let onResizeRef = null;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pickBurstX(w) {
    // Favor left, right, and upper-center bands so bursts frame the card beautifully
    const lane = Math.random();
    if (lane < 0.38) return rand(w * 0.08, w * 0.32);
    if (lane < 0.76) return rand(w * 0.68, w * 0.92);
    return rand(w * 0.25, w * 0.75);
  }

  function spawnRocket() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = pickBurstX(w);
    const targetY = rand(h * 0.10, h * 0.42);
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    rockets.push({
      x: x + rand(-24, 24),
      y: h + 10,
      vx: rand(-0.6, 0.6),
      vy: -rand(8.5, 12.0),
      targetY,
      color,
      trail: []
    });
  }

  function explode(x, y, baseColor) {
    const count = Math.floor(rand(48, 76));
    const isRing = Math.random() < 0.28;
    const isDualRing = !isRing && Math.random() < 0.30;
    const colorShift = Math.floor(Math.random() * PALETTE.length);

    for (let i = 0; i < count; i++) {
      const angle = (isRing || isDualRing)
        ? (i / count) * Math.PI * 2 + rand(-0.04, 0.04)
        : Math.random() * Math.PI * 2;
      const speed = isRing
        ? rand(3.1, 3.9)
        : isDualRing
          ? (i % 2 === 0 ? rand(3.8, 4.5) : rand(2.0, 2.7))
          : Math.pow(Math.random(), 0.55) * rand(2.2, 5.6);

      // True multi-color firework: blend rainbow palette across every single burst
      const color = (i % 9 === 0)
        ? baseColor
        : PALETTE[(i + colorShift) % PALETTE.length];

      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: rand(1.6, 3.2),
        color,
        alpha: 1,
        decay: rand(0.011, 0.022),
        gravity: rand(0.035, 0.062),
        drag: rand(0.968, 0.982),
        twinkle: Math.random() < 0.45,
        prevX: x,
        prevY: y
      });
    }
  }

  function scheduleNextLaunch() {
    if (!active) return;
    launchTimer = setTimeout(() => {
      if (!active) return;
      if (!document.hidden) {
        spawnRocket();
        if (Math.random() < 0.35) {
          setTimeout(() => { if (active) spawnRocket(); }, rand(120, 260));
        }
      }
      scheduleNextLaunch();
    }, rand(550, 980));
  }

  function frame() {
    if (!active || !ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);

    // Update & draw rising rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy *= 0.985;

      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const ratio = (t + 1) / r.trail.length;
        ctx.save();
        ctx.globalAlpha = ratio * 0.65;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ratio * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = r.color;
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (r.y <= r.targetY || r.vy >= -1.2) {
        explode(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    // Update & draw starburst sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.prevX = s.x;
      s.prevY = s.y;

      s.vx *= s.drag;
      s.vy = s.vy * s.drag + s.gravity;
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= s.decay;

      if (s.alpha <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      const flicker = s.twinkle ? (0.55 + 0.45 * Math.random()) : 1;
      const alpha = Math.max(0, s.alpha * flicker);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.radius * 0.9;
      ctx.lineCap = 'round';
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(s.prevX, s.prevY);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  function start(container) {
    if (active) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const host = container || document.getElementById('unlock-gate');
    if (!host) return;

    active = true;
    rockets = [];
    sparks = [];

    canvas = document.getElementById('gate-fireworks-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'gate-fireworks-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;';
      host.insertBefore(canvas, host.firstChild);
    }

    ctx = canvas.getContext('2d');
    if (!ctx) {
      active = false;
      return;
    }

    resize();
    onResizeRef = resize;
    window.addEventListener('resize', onResizeRef);

    // Celebratory opening volley!
    spawnRocket();
    setTimeout(() => { if (active) spawnRocket(); }, 180);
    setTimeout(() => { if (active) spawnRocket(); }, 390);
    scheduleNextLaunch();

    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    active = false;
    clearTimeout(launchTimer);
    launchTimer = null;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (onResizeRef) {
      window.removeEventListener('resize', onResizeRef);
      onResizeRef = null;
    }
    if (canvas) {
      canvas.remove();
      canvas = null;
    }
    ctx = null;
    rockets = [];
    sparks = [];
  }

  global.GateFireworks = { start, stop };

  // Auto-start if the unlock gate hit zero before this script finished loading
  const pendingGate = document.getElementById('unlock-gate');
  if (pendingGate && pendingGate.dataset.fireworksPending === '1') {
    delete pendingGate.dataset.fireworksPending;
    start(pendingGate);
  }
})(window);
