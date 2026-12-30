/* ================================================================
   MAIN THREE.JS SCENE, INTERACTIONS & CURSOR SPARKLES
   - Dreamy multicoloured lighting + breathing glow & breeze sway
   - Smooth drag-to-orbit camera with inertia
   - Bloom reveal animation on load & replay button
   - Raycaster flower sparkle+glow & bouquet hearts burst
   - Hidden romantic message modal & cursor sparkle trail
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function initCursorSparkles() {
    const sparkleCanvas = document.getElementById('cursor-sparkles');
    if (!sparkleCanvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = sparkleCanvas.getContext('2d');
    const trails = [];
    const colors = ['#fde047', '#93c5fd', '#f9a8d4', '#ddd6fe', '#ffffff'];
    let lastSpawn = 0;

    function resize() {
      sparkleCanvas.width = window.innerWidth;
      sparkleCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function spawnSparkle(x, y) {
      trails.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.4 - Math.random() * 0.7,
        size: 3 + Math.random() * 4.5,
        alpha: 0.95,
        decay: 0.024 + Math.random() * 0.015,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI
      });
    }

    window.addEventListener('pointermove', (e) => {
      if (document.body.classList.contains('site-locked')) return;
      const now = performance.now();
      if (now - lastSpawn < 28) return;
      lastSpawn = now;
      spawnSparkle(e.clientX, e.clientY);
    }, { passive: true });

    function drawStar(x, y, r, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
      ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
      ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
      ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function renderLoop() {
      ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
      for (let i = trails.length - 1; i >= 0; i--) {
        const s = trails[i];
        s.x += s.vx;
        s.y += s.vy;
        s.rot += 0.04;
        s.alpha -= s.decay;
        if (s.alpha <= 0) {
          trails.splice(i, 1);
          continue;
        }
        drawStar(s.x, s.y, s.size, s.rot, s.color, s.alpha);
      }
      requestAnimationFrame(renderLoop);
    }
    requestAnimationFrame(renderLoop);
  }

  const secretLetterMessage =
    `My love,

Even though we are miles apart right now and I cannot hand you real flowers in person yet, I wanted to give you a bouquet that never wilts.

Every flower in this little garden is here for a reason. The pink, white, and magenta Madagascar Periwinkles are for every bright little moment you bring into my days. The clusters of golden-hearted Feverfew are for your warmth and kindness. The cyan and black roses are because loving you feels rare, deep, and unforgettable. The sprigs of Myrtle stand for lasting love, and the White Lotus at the crown is for how pure and special you are to me.

Until the day I finally get to hand you a real bouquet in person, this little garden — and my whole heart — glows only for you.`;

  function initSecretMessageModal(onToggleLetter) {
    const openBtn = document.getElementById('revealMessageBtn');
    const overlay = document.getElementById('secretMessageModal');
    const card = document.getElementById('secretModalCard');
    const closeBtn = document.getElementById('secretCloseBtn');
    const letterBox = document.getElementById('secretLetterBox');
    const letterEl = document.getElementById('secretLetterText');
    const stage = document.querySelector('.bouquet-stage');
    if (!openBtn || !overlay) return;

    const chars = Array.from(secretLetterMessage);
    let typeIndex = 0;
    let typeTimer = null;
    let lastFocused = null;

    function formatHtml(text) {
      return text.replace(/\n/g, '<br>');
    }

    function stopTypewriter() {
      clearTimeout(typeTimer);
      typeTimer = null;
    }

    function runTypewriter() {
      if (!letterEl) return;
      const isNearBottom = !letterBox || (letterBox.scrollHeight - letterBox.clientHeight - letterBox.scrollTop < 48);

      if (typeIndex < chars.length) {
        typeIndex++;
        letterEl.innerHTML = formatHtml(chars.slice(0, typeIndex).join('')) + '<span class="secret-cursor">&nbsp;</span>';
        if (letterBox && isNearBottom) {
          letterBox.scrollTop = letterBox.scrollHeight;
        }
        typeTimer = setTimeout(runTypewriter, 18);
      } else {
        letterEl.innerHTML = formatHtml(secretLetterMessage);
        if (letterBox && isNearBottom) {
          letterBox.scrollTop = letterBox.scrollHeight;
        }
      }
    }

    function openModal() {
      if (overlay.classList.contains('open')) {
        closeModal();
        return;
      }
      lastFocused = document.activeElement;
      overlay.classList.add('open');
      overlay.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      openBtn.textContent = 'Hide Secret Letter 💌';
      if (stage) stage.classList.add('letter-open');
      document.body.classList.add('letter-open');
      if (onToggleLetter) onToggleLetter(true);

      stopTypewriter();
      typeIndex = 0;
      if (letterEl) letterEl.innerHTML = '';
      if (letterBox) letterBox.scrollTop = 0;
      typeTimer = setTimeout(runTypewriter, 320);
    }

    function closeModal() {
      stopTypewriter();
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.textContent = 'Reveal Secret Letter 💌';
      if (stage) stage.classList.remove('letter-open');
      document.body.classList.remove('letter-open');
      if (onToggleLetter) onToggleLetter(false);
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') {
        closeModal();
        return;
      }
      if (e.key === 'Tab' && card) {
        const focusable = Array.from(card.querySelectorAll('button:not([disabled]), a[href]'));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  function showFallback(message) {
    const stage = document.querySelector('.bouquet-stage');
    if (!stage) return;
    const box = document.createElement('div');
    box.className = 'bouquet-fallback';
    box.textContent = message;
    stage.appendChild(box);
  }

  function initBouquetScene() {
    initCursorSparkles();

    let isLetterOpen = false;
    let targetLookX = 0;
    let currentLookX = 0;
    let targetCamZoom = 1;
    let currentCamZoom = 1;

    function updateLetterTargetX() {
      const w = canvasBox ? canvasBox.getBoundingClientRect().width : window.innerWidth;
      const sideBySide = isLetterOpen && w > 900;
      targetLookX = sideBySide ? 0.18 : 0;
      targetCamZoom = sideBySide ? 1.16 : 1;
    }

    const canvas = document.getElementById('bouquet-canvas');
    if (!canvas) {
      initSecretMessageModal();
      return;
    }

    const canvasBox = document.getElementById('bouquetCanvasBox') || canvas.parentElement;

    initSecretMessageModal((open) => {
      isLetterOpen = open;
      updateLetterTargetX();
    });

    if (typeof THREE === 'undefined') {
      showFallback('Unable to load the 3D garden renderer right now. Please check your internet connection and refresh.');
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      showFallback('WebGL is not available on this browser, so the 3D bouquet could not be displayed.');
      return;
    }

    const canvasBoxEl = canvasBox;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

    const lookTarget = new THREE.Vector3(0, 0.12, 0);
    let camDist = 6.8;
    let fitHalfH = 2.20;
    let fitRadius = 1.48;

    let baseCenterY = 0.12;

    function syncCanvasSize() {
      const rect = canvasBox.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const aspect = w / h;

      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      // Match the balanced centerpiece size cleanly between nav dots and bottom bar
      const isNarrow = w <= 900;
      lookTarget.y = baseCenterY - (isNarrow ? 0.04 : 0.08);
      updateLetterTargetX();

      const tanV = Math.tan((camera.fov * Math.PI) / 360);
      const tanH = tanV * aspect;
      const distV = (fitHalfH / tanV) * (isNarrow ? 1.42 : 1.32);
      const distH = (fitRadius / tanH) * 1.28;
      camDist = Math.max(distV, distH);
    }

    let targetAzimuth = 0;
    let currentAzimuth = 0;
    let targetPolar = 1.24;
    let currentPolar = 1.24;

    /* ------------------------------------------------------------
       SYMMETRIC 360° NEUTRAL LIGHTING
       Keeps every flower's exact color identical from every angle
    ------------------------------------------------------------ */
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.62);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x282c3a, 0.55);
    scene.add(hemiLight);

    const frontLight = new THREE.DirectionalLight(0xffffff, 0.72);
    frontLight.position.set(2.5, 4.2, 4.0);
    scene.add(frontLight);

    const backLight = new THREE.DirectionalLight(0xffffff, 0.72);
    backLight.position.set(-2.5, 4.2, -4.0);
    scene.add(backLight);

    const topLight = new THREE.DirectionalLight(0xffffff, 0.42);
    topLight.position.set(0, 6.0, 0);
    scene.add(topLight);

    /* ------------------------------------------------------------
       BUILD TEXTURES, 3D BOUQUET & PARTICLES
    ------------------------------------------------------------ */
    const textures = BouquetApp.createTextures();
    const bouquet = BouquetApp.createBouquetAssembly(textures);
    scene.add(bouquet.root);

    // Measure exact 3D mesh bounds (excluding hidden glow sprites) so the full bouquet fits the card
    bouquet.root.updateMatrixWorld(true);
    const meshBounds = new THREE.Box3();
    const tempBox = new THREE.Box3();
    bouquet.root.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          tempBox.copy(child.geometry.boundingBox).applyMatrix4(child.matrixWorld);
          meshBounds.union(tempBox);
        }
      }
    });
    if (!meshBounds.isEmpty()) {
      const center = meshBounds.getCenter(new THREE.Vector3());
      const size = meshBounds.getSize(new THREE.Vector3());
      baseCenterY = center.y;
      lookTarget.set(0, baseCenterY, 0);
      fitHalfH = size.y * 0.5;
      fitRadius = Math.max(
        Math.abs(meshBounds.min.x),
        Math.abs(meshBounds.max.x),
        Math.abs(meshBounds.min.z),
        Math.abs(meshBounds.max.z)
      );
    }

    syncCanvasSize();

    const particles = BouquetApp.createParticleSystems(scene, textures);
    const butterflies = BouquetApp.createButterflies(scene, bouquet, textures, particles);

    /* ------------------------------------------------------------
       PAGE-LOAD & REPLAY BLOOM REVEAL ANIMATION
    ------------------------------------------------------------ */
    let revealTime = 0;
    let isRevealing = true;
    const revealDuration = 2.4;

    function easeOutBack(x) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }

    function easeOutCubic(x) {
      return 1 - Math.pow(1 - x, 3);
    }

    function startBloomReveal() {
      revealTime = 0;
      isRevealing = true;
      bouquet.root.position.y = -1.2;
      bouquet.root.scale.setScalar(0.75);
      bouquet.flowers.forEach((f) => {
        f.scale.setScalar(0.04);
      });
    }

    if (typeof global.onSiteUnlocked === 'function') {
      global.onSiteUnlocked(() => {
        syncCanvasSize();
        startBloomReveal();
      });
    } else {
      startBloomReveal();
    }

    const replayBtn = document.getElementById('replayBloomBtn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        startBloomReveal();
        particles.burstBouquetHearts(new THREE.Vector3(0, 0.9, 0.2));
      });
    }

    /* ------------------------------------------------------------
       POINTER DRAG-TO-ORBIT + FLOWER / BOUQUET CLICK RAYCASTING
    ------------------------------------------------------------ */
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    let isDragging = false;
    let downX = 0;
    let downY = 0;
    let prevX = 0;
    let prevY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      downX = e.clientX;
      downY = e.clientY;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;

      targetAzimuth -= dx * 0.0075;
      targetPolar = Math.max(0.65, Math.min(1.62, targetPolar - dy * 0.0055));
    }, { passive: true });

    window.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;

      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 8) return; // Was an orbit drag, not a click

      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(bouquet.root.children, true);
      if (!hits.length) return;

      const hit = hits[0];
      const flowerRoot = hit.object.userData && hit.object.userData.flowerRoot;

      if (flowerRoot && flowerRoot.userData.flowerInfo) {
        const info = flowerRoot.userData.flowerInfo;
        info.pulseBoost = 1.0;
        particles.burstFlowerSparkles(hit.point, info.sparkleColor);
        particles.burstBouquetHearts(hit.point);
        butterflies.scatterFromFlower(flowerRoot);
      } else {
        // Clicked stems, leaves, or ribbon wrap
        particles.burstBouquetHearts(hit.point);
      }
    });

    window.addEventListener('resize', syncCanvasSize);
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(canvasBox);
    }

    /* ------------------------------------------------------------
       ANIMATION LOOP
    ------------------------------------------------------------ */
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Smooth orbit damping, gentle center-gap framing when letter is open & idle sway
      currentAzimuth += (targetAzimuth - currentAzimuth) * 0.08;
      currentPolar += (targetPolar - currentPolar) * 0.08;
      currentLookX += (targetLookX - currentLookX) * 0.06;
      currentCamZoom += (targetCamZoom - currentCamZoom) * 0.06;
      lookTarget.x = currentLookX;

      const idleOrbit = isDragging ? 0 : Math.sin(elapsed * 0.35) * 0.08;
      const theta = currentAzimuth + idleOrbit;
      const activeDist = camDist * currentCamZoom;

      camera.position.x = lookTarget.x + activeDist * Math.sin(currentPolar) * Math.sin(theta);
      camera.position.y = lookTarget.y + activeDist * Math.cos(currentPolar);
      camera.position.z = lookTarget.z + activeDist * Math.sin(currentPolar) * Math.cos(theta);
      camera.lookAt(lookTarget);

      // Reveal animation progress
      if (isRevealing) {
        revealTime += dt;
        const globalT = Math.min(1, revealTime / 1.35);
        const easedRoot = easeOutCubic(globalT);
        bouquet.root.position.y = -1.2 * (1 - easedRoot);
        bouquet.root.scale.setScalar(0.75 + 0.25 * easedRoot);

        if (revealTime >= revealDuration) {
          isRevealing = false;
          bouquet.root.position.y = 0;
          bouquet.root.scale.setScalar(1);
        }
      }

      // Gentle breeze sway on whole bouquet
      bouquet.root.rotation.z = Math.sin(elapsed * 0.85) * 0.025;
      bouquet.root.rotation.x = Math.cos(elapsed * 0.65) * 0.018;

      // Individual flower sway, bloom reveal, breathing glow & click boost
      for (let i = 0; i < bouquet.flowers.length; i++) {
        const flower = bouquet.flowers[i];
        const info = flower.userData.flowerInfo;
        const targetScale = flower.userData.targetScale || 1;
        const targetRot = flower.userData.targetRot;

        // Bloom reveal per flower
        let bloomFactor = 1;
        if (isRevealing) {
          const localT = Math.max(0, Math.min(1, (revealTime - flower.userData.bloomDelay) / 1.15));
          bloomFactor = Math.max(0.04, easeOutBack(localT));
        }

        // Decay click pulse boost
        if (info.pulseBoost > 0) {
          info.pulseBoost = Math.max(0, info.pulseBoost - dt * 1.15);
        }

        const boostScale = 1 + Math.sin(info.pulseBoost * Math.PI) * 0.16;
        flower.scale.setScalar(targetScale * bloomFactor * boostScale);

        // Soft breeze micro-sway
        flower.rotation.x = targetRot.x + Math.sin(elapsed * 1.3 + info.phase) * 0.03;
        flower.rotation.z = targetRot.z + Math.cos(elapsed * 1.1 + info.phase) * 0.03;

        // Subtle self-emissive breathing + click-only aura flash
        const breathe = 0.5 + 0.5 * Math.sin(elapsed * 1.8 + info.phase);
        if (info.aura) {
          if (info.pulseBoost > 0.01) {
            info.aura.visible = true;
            info.aura.material.opacity = info.pulseBoost * 0.42;
            const s = info.aura.userData.baseScale * (0.9 + info.pulseBoost * 0.35);
            info.aura.scale.set(s, s, 1);
          } else {
            info.aura.visible = false;
          }
        }
        if (info.materials) {
          for (let m = 0; m < info.materials.length; m++) {
            const mat = info.materials[m];
            const baseEm = mat.userData.baseEmissive || 0.04;
            mat.emissiveIntensity = baseEm + breathe * 0.03 + info.pulseBoost * 0.35;
          }
        }
      }

      particles.update(dt, elapsed);
      butterflies.update(dt, elapsed);
      renderer.render(scene, camera);
    }

    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBouquetScene);
  } else {
    initBouquetScene();
  }
})(window);
