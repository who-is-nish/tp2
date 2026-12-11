/* ================================================================
   PROCEDURAL BOTANICAL & GLOW TEXTURES
   - Cyan & Black Velvet Rose textures + radiating vein bumpMap
   - Madagascar Periwinkle (pink, white-crimson-eye, magenta)
   - Feverfew golden floret disc & ridged white ray textures
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createCanvas(size) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return { canvas, ctx: canvas.getContext('2d') };
  }

  function addVelvetGrain(ctx, size, alpha) {
    const img = ctx.getImageData(0, 0, size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 255 * alpha;
      data[i] = Math.max(0, Math.min(255, data[i] + n));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n));
    }
    ctx.putImageData(img, 0, 0);
  }

  function createGlowTexture() {
    const { canvas, ctx } = createCanvas(256);
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.24, 'rgba(255, 255, 255, 0.58)');
    g.addColorStop(0.58, 'rgba(255, 255, 255, 0.14)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createSparkleTexture() {
    const { canvas, ctx } = createCanvas(128);
    ctx.clearRect(0, 0, 128, 128);

    const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 52);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.3, 'rgba(255, 255, 255, 0.65)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.moveTo(64, 6);
    ctx.quadraticCurveTo(68, 58, 122, 64);
    ctx.quadraticCurveTo(68, 70, 64, 122);
    ctx.quadraticCurveTo(60, 70, 6, 64);
    ctx.quadraticCurveTo(60, 58, 64, 6);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createHeartTexture() {
    const { canvas, ctx } = createCanvas(128);
    ctx.clearRect(0, 0, 128, 128);

    ctx.save();
    ctx.shadowColor = 'rgba(255, 180, 225, 0.9)';
    ctx.shadowBlur = 14;

    const grad = ctx.createLinearGradient(64, 24, 64, 108);
    grad.addColorStop(0, '#ffd6ec');
    grad.addColorStop(0.55, '#ff77b7');
    grad.addColorStop(1, '#c084fc');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(64, 104);
    ctx.bezierCurveTo(18, 76, 16, 40, 38, 28);
    ctx.bezierCurveTo(52, 20, 62, 30, 64, 38);
    ctx.bezierCurveTo(66, 30, 76, 20, 90, 28);
    ctx.bezierCurveTo(112, 40, 110, 76, 64, 104);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createRosePetalTexture(variant) {
    const { canvas, ctx } = createCanvas(256);

    const grad = ctx.createLinearGradient(128, 256, 128, 0);
    if (variant === 'cyan') {
      // Pure cyan rose: deep teal-cyan inner cup -> crisp cyan
      grad.addColorStop(0.00, '#042834');
      grad.addColorStop(0.32, '#07586e');
      grad.addColorStop(0.68, '#0891b2');
      grad.addColorStop(0.92, '#22d3ee');
      grad.addColorStop(1.00, '#67e8f9');
    } else {
      // Pure black velvet rose: jet-black core -> deep charcoal velvet
      grad.addColorStop(0.00, '#020203');
      grad.addColorStop(0.50, '#060609');
      grad.addColorStop(0.84, '#0c0d12');
      grad.addColorStop(0.96, '#15161e');
      grad.addColorStop(1.00, '#222430');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Soft side-edge ambient occlusion before white rim so inner fold depth stays rich
    const sideShade = ctx.createLinearGradient(0, 0, 256, 0);
    sideShade.addColorStop(0.00, 'rgba(0, 0, 0, 0.24)');
    sideShade.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(1.00, 'rgba(0, 0, 0, 0.24)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, 256, 256);

    // Fine organic radiating botanical veins
    ctx.strokeStyle = variant === 'cyan'
      ? 'rgba(165, 243, 252, 0.14)'
      : 'rgba(190, 196, 210, 0.09)';
    ctx.lineWidth = 1.0;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 4.5, 256);
      ctx.bezierCurveTo(
        128 + i * 9, 182,
        128 + i * 15, 92,
        128 + i * 21, 3
      );
      ctx.stroke();
    }

    // Thin, delicate white hairline border along upper petal rim & upper side margins
    const topRim = ctx.createLinearGradient(0, 0, 0, 6);
    topRim.addColorStop(0.00, 'rgba(255, 255, 255, 0.85)');
    topRim.addColorStop(0.45, 'rgba(248, 252, 255, 0.32)');
    topRim.addColorStop(1.00, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = topRim;
    ctx.fillRect(0, 0, 256, 6);

    const leftRim = ctx.createLinearGradient(0, 0, 4, 0);
    leftRim.addColorStop(0.00, 'rgba(255, 255, 255, 0.72)');
    leftRim.addColorStop(0.50, 'rgba(248, 252, 255, 0.22)');
    leftRim.addColorStop(1.00, 'rgba(255, 255, 255, 0)');

    const rightRim = ctx.createLinearGradient(256, 0, 252, 0);
    rightRim.addColorStop(0.00, 'rgba(255, 255, 255, 0.72)');
    rightRim.addColorStop(0.50, 'rgba(248, 252, 255, 0.22)');
    rightRim.addColorStop(1.00, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = leftRim;
    ctx.fillRect(0, 0, 4, 150);
    ctx.fillStyle = rightRim;
    ctx.fillRect(252, 0, 4, 150);

    addVelvetGrain(ctx, 256, 0.04);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createRoseBumpTexture() {
    const { canvas, ctx } = createCanvas(256);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Tactile botanical petal veins & soft longitudinal ridges
    for (let i = -10; i <= 10; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(225, 225, 225, 0.32)' : 'rgba(55, 55, 55, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(128 + i * 3.5, 256);
      ctx.bezierCurveTo(
        128 + i * 7.5, 178,
        128 + i * 13, 88,
        128 + i * 18, 2
      );
      ctx.stroke();
    }

    // Fine transverse micro-wrinkles near upper curled edge
    ctx.strokeStyle = 'rgba(195, 195, 195, 0.15)';
    ctx.lineWidth = 1;
    for (let y = 10; y < 75; y += 9) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.quadraticCurveTo(128, y + Math.sin(y) * 5, 240, y);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 256, 0.06);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createPeriwinklePetalTexture(variant) {
    const { canvas, ctx } = createCanvas(256);

    const grad = ctx.createLinearGradient(128, 256, 128, 0);
    if (variant === 'pink') {
      grad.addColorStop(0.00, '#8f0a3a');
      grad.addColorStop(0.14, '#c8195b');
      grad.addColorStop(0.24, '#e878ab');
      grad.addColorStop(0.60, '#f3accb');
      grad.addColorStop(1.00, '#fce0ec');
    } else if (variant === 'white') {
      grad.addColorStop(0.00, '#9c093e');
      grad.addColorStop(0.13, '#d91659');
      grad.addColorStop(0.22, '#f5c2d7');
      grad.addColorStop(0.36, '#faf7f9');
      grad.addColorStop(1.00, '#ffffff');
    } else {
      grad.addColorStop(0.00, '#fff0f6');
      grad.addColorStop(0.12, '#f9a8d4');
      grad.addColorStop(0.26, '#c82475');
      grad.addColorStop(0.70, '#9e1359');
      grad.addColorStop(1.00, '#c72c7c');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = variant === 'white'
      ? 'rgba(210, 155, 175, 0.14)'
      : 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.0;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 5, 256);
      ctx.quadraticCurveTo(128 + i * 12, 130, 128 + i * 20, 0);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 256, 0.03);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createFeverfewDiscTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0.00, '#fde047');
    g.addColorStop(0.55, '#eab308');
    g.addColorStop(0.85, '#ca8a04');
    g.addColorStop(1.00, '#854d0e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 190; i++) {
      const r = Math.sqrt(Math.random()) * 58;
      const a = Math.random() * Math.PI * 2;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(254, 249, 195, 0.78)'
        : 'rgba(133, 77, 14, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, 1.1 + Math.random() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createFeverfewRayTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createLinearGradient(64, 128, 64, 0);
    g.addColorStop(0.00, '#f3ebd3');
    g.addColorStop(0.22, '#fcfaf5');
    g.addColorStop(1.00, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = 'rgba(215, 208, 190, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(48, 128);
    ctx.lineTo(44, 6);
    ctx.moveTo(80, 128);
    ctx.lineTo(84, 6);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createLeafTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createLinearGradient(64, 128, 64, 0);
    g.addColorStop(0.00, '#07170e');
    g.addColorStop(0.55, '#10311f');
    g.addColorStop(1.00, '#1c4a30');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    ctx.strokeStyle = 'rgba(110, 185, 140, 0.24)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(64, 128);
    ctx.lineTo(64, 6);
    ctx.stroke();

    ctx.lineWidth = 1.1;
    for (let y = 18; y < 115; y += 16) {
      ctx.beginPath();
      ctx.moveTo(64, y + 9);
      ctx.quadraticCurveTo(36, y + 3, 14, y - 6);
      ctx.moveTo(64, y + 9);
      ctx.quadraticCurveTo(92, y + 3, 114, y - 6);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 128, 0.03);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createMyrtleLeafTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createLinearGradient(64, 128, 64, 0);
    g.addColorStop(0.00, '#0a2214');
    g.addColorStop(0.50, '#17482b');
    g.addColorStop(1.00, '#2c7046');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    // Crisp pale central midrib characteristic of glossy Myrtle leaves
    ctx.strokeStyle = 'rgba(168, 224, 182, 0.45)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(64, 126);
    ctx.lineTo(64, 8);
    ctx.stroke();

    addVelvetGrain(ctx, 128, 0.025);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createLotusPetalTexture() {
    const { canvas, ctx } = createCanvas(256);
    const g = ctx.createLinearGradient(128, 256, 128, 0);
    g.addColorStop(0.00, '#c8d6b2');
    g.addColorStop(0.14, '#eef2e3');
    g.addColorStop(0.45, '#faf9f5');
    g.addColorStop(0.88, '#ffffff');
    g.addColorStop(1.00, '#fff5f8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Soft side-edge ambient occlusion so overlapping white petals stay distinct
    const sideShade = ctx.createLinearGradient(0, 0, 256, 0);
    sideShade.addColorStop(0.00, 'rgba(130, 138, 128, 0.22)');
    sideShade.addColorStop(0.15, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(0.85, 'rgba(0, 0, 0, 0)');
    sideShade.addColorStop(1.00, 'rgba(130, 138, 128, 0.22)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(0, 0, 256, 256);

    // Crisp parallel longitudinal ribs converging toward the pointed tip
    ctx.strokeStyle = 'rgba(165, 175, 158, 0.28)';
    ctx.lineWidth = 1.3;
    for (let i = -9; i <= 9; i++) {
      ctx.beginPath();
      ctx.moveTo(128 + i * 4, 256);
      ctx.quadraticCurveTo(128 + i * 11, 128, 128 + i * 1.6, 4);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 256, 0.025);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createLotusBumpTexture() {
    const { canvas, ctx } = createCanvas(256);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = -10; i <= 10; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(230, 230, 230, 0.36)' : 'rgba(60, 60, 60, 0.30)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(128 + i * 3.8, 256);
      ctx.quadraticCurveTo(128 + i * 10, 128, 128 + i * 1.5, 4);
      ctx.stroke();
    }

    addVelvetGrain(ctx, 256, 0.04);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createLotusPodTexture() {
    const { canvas, ctx } = createCanvas(128);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.00, '#f3d24a');
    g.addColorStop(0.75, '#d4af2a');
    g.addColorStop(1.00, '#8ba33a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);

    // Seed dimples on the flat lotus receptacle
    const rings = [
      { r: 0, n: 1 },
      { r: 22, n: 6 },
      { r: 42, n: 10 }
    ];
    rings.forEach((ring) => {
      for (let i = 0; i < ring.n; i++) {
        const a = (i / ring.n) * Math.PI * 2;
        const x = 64 + Math.cos(a) * ring.r;
        const y = 64 + Math.sin(a) * ring.r;
        ctx.fillStyle = '#5c4d14';
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createButterflyWingTexture(palette) {
    const { canvas, ctx } = createCanvas(256);
    ctx.clearRect(0, 0, 256, 256);

    // Draw organic forewing (upper) + scalloped hindwing (lower) anchored along left edge x=0
    function traceWingPath() {
      ctx.beginPath();
      // Forewing
      ctx.moveTo(4, 118);
      ctx.bezierCurveTo(36, 46, 138, 6, 236, 26);
      ctx.bezierCurveTo(254, 48, 240, 108, 198, 134);
      ctx.bezierCurveTo(164, 146, 118, 142, 4, 134);
      // Hindwing
      ctx.moveTo(4, 132);
      ctx.bezierCurveTo(96, 134, 178, 148, 206, 186);
      ctx.bezierCurveTo(212, 224, 166, 248, 108, 242);
      ctx.bezierCurveTo(54, 236, 18, 202, 4, 152);
      ctx.closePath();
    }

    ctx.save();
    traceWingPath();
    ctx.clip();

    const grad = ctx.createRadialGradient(28, 128, 10, 140, 128, 220);
    grad.addColorStop(0.00, palette.inner);
    grad.addColorStop(0.55, palette.mid);
    grad.addColorStop(0.88, palette.outer);
    grad.addColorStop(1.00, '#10121c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Dark velvet wing border & delicate botanical wing veins
    ctx.strokeStyle = 'rgba(12, 14, 24, 0.72)';
    ctx.lineWidth = 3.2;
    const foreVeins = [
      [180, 28], [220, 48], [222, 82], [198, 114], [156, 130]
    ];
    foreVeins.forEach(([vx, vy]) => {
      ctx.beginPath();
      ctx.moveTo(4, 122);
      ctx.quadraticCurveTo(vx * 0.55, (122 + vy) * 0.5 - 10, vx, vy);
      ctx.stroke();
    });

    const hindVeins = [
      [176, 164], [188, 196], [152, 226], [104, 234], [58, 214]
    ];
    hindVeins.forEach(([vx, vy]) => {
      ctx.beginPath();
      ctx.moveTo(4, 136);
      ctx.quadraticCurveTo(vx * 0.55, (136 + vy) * 0.5 + 8, vx, vy);
      ctx.stroke();
    });

    // Subtle pearlescent spots near outer margin
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    [[216, 48, 4.5], [220, 74, 3.8], [206, 98, 3.2], [184, 192, 3.6], [156, 218, 3.2]].forEach(([sx, sy, sr]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // Crisp outer rim outline
    traceWingPath();
    ctx.strokeStyle = 'rgba(12, 14, 24, 0.85)';
    ctx.lineWidth = 4;
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  BouquetApp.createTextures = function () {
    return {
      glow: createGlowTexture(),
      sparkle: createSparkleTexture(),
      heart: createHeartTexture(),
      roseCyan: createRosePetalTexture('cyan'),
      roseBlack: createRosePetalTexture('black'),
      roseBump: createRoseBumpTexture(),
      periwinklePink: createPeriwinklePetalTexture('pink'),
      periwinkleWhite: createPeriwinklePetalTexture('white'),
      periwinkleMagenta: createPeriwinklePetalTexture('magenta'),
      feverfewDisc: createFeverfewDiscTexture(),
      feverfewRay: createFeverfewRayTexture(),
      lotusPetal: createLotusPetalTexture(),
      lotusBump: createLotusBumpTexture(),
      lotusPod: createLotusPodTexture(),
      leaf: createLeafTexture(),
      myrtleLeaf: createMyrtleLeafTexture(),
      butterflyCyan: createButterflyWingTexture({ inner: '#e0f2fe', mid: '#38bdf8', outer: '#0284c7' }),
      butterflyPink: createButterflyWingTexture({ inner: '#fff1f2', mid: '#f9a8d4', outer: '#db2777' }),
      butterflyViolet: createButterflyWingTexture({ inner: '#f3e8ff', mid: '#c084fc', outer: '#6d28d9' }),
      butterflyGold: createButterflyWingTexture({ inner: '#fefce8', mid: '#fde047', outer: '#d97706' })
    };
  };
})(window);
