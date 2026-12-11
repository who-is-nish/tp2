/* ================================================================
   ATMOSPHERIC & INTERACTIVE PARTICLE SYSTEMS
   - Twinkling stars
   - Floating fireflies & glowing dust
   - Animated falling flower petals
   - Click bursts (flower sparkles & floating hearts)
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createFallingPetalGeo() {
    const geo = new THREE.PlaneGeometry(0.11, 0.14, 3, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2 / 0.11;
      const v = pos.getY(i) / 0.14 + 0.5;
      const env = Math.sin(Math.pow(v, 0.65) * Math.PI);
      pos.setX(i, pos.getX(i) * (0.25 + 0.85 * env));
      pos.setZ(i, -(1 - u * u) * 0.025 + Math.pow(v, 2) * 0.018);
    }
    geo.computeVertexNormals();
    return geo;
  }

  BouquetApp.createParticleSystems = function (scene, textures) {
    /* ------------------------------------------------------------
       1. SPARKLING DISTANT STARS
    ------------------------------------------------------------ */
    const starCount = 180;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xc7d2fe),
      new THREE.Color(0xfbcfe8),
      new THREE.Color(0x93c5fd)
    ];

    for (let i = 0; i < starCount; i++) {
      const radius = 10 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = radius * Math.cos(phi) + 0.5;
      starPos[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 3;

      const c = starPalette[i % starPalette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.18,
      map: textures.sparkle,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    /* ------------------------------------------------------------
       2. FLOATING FIREFLIES & GLOWING MAGIC DUST
    ------------------------------------------------------------ */
    const fireflyCount = 90;
    const ffPos = new Float32Array(fireflyCount * 3);
    const ffColors = new Float32Array(fireflyCount * 3);
    const ffMeta = [];
    const ffPalette = [
      new THREE.Color(0xfde047), // warm gold firefly
      new THREE.Color(0x7dd3fc), // cyan dust
      new THREE.Color(0xf472b6), // rose pink
      new THREE.Color(0xc4b5fd)  // soft violet
    ];

    for (let i = 0; i < fireflyCount; i++) {
      const bx = (Math.random() - 0.5) * 6.5;
      const by = (Math.random() - 0.35) * 5.2;
      const bz = (Math.random() - 0.5) * 4.8;
      ffPos[i * 3] = bx;
      ffPos[i * 3 + 1] = by;
      ffPos[i * 3 + 2] = bz;

      const c = ffPalette[i % ffPalette.length];
      ffColors[i * 3] = c.r;
      ffColors[i * 3 + 1] = c.g;
      ffColors[i * 3 + 2] = c.b;

      ffMeta.push({
        bx, by, bz,
        speedX: 0.25 + Math.random() * 0.45,
        speedY: 0.18 + Math.random() * 0.35,
        speedZ: 0.20 + Math.random() * 0.40,
        amp: 0.22 + Math.random() * 0.38,
        phase: Math.random() * Math.PI * 2
      });
    }

    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    ffGeo.setAttribute('color', new THREE.BufferAttribute(ffColors, 3));

    const ffMat = new THREE.PointsMaterial({
      size: 0.22,
      map: textures.glow,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const fireflies = new THREE.Points(ffGeo, ffMat);
    scene.add(fireflies);

    /* ------------------------------------------------------------
       3. ANIMATED FALLING FLOWER PETALS
    ------------------------------------------------------------ */
    const petalGeo = createFallingPetalGeo();
    const petalMats = [
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0xff85c0, transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x0f1a24, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    ];

    const fallingPetals = [];
    const petalCount = 26;
    const petalGroup = new THREE.Group();
    scene.add(petalGroup);

    function resetFallingPetal(p, randomY) {
      p.mesh.position.set(
        (Math.random() - 0.5) * 6.2,
        randomY ? (Math.random() * 6.2 - 2.6) : (3.3 + Math.random() * 1.4),
        (Math.random() - 0.5) * 3.8
      );
      p.speedY = 0.24 + Math.random() * 0.28;
      p.swaySpeed = 0.7 + Math.random() * 0.9;
      p.swayAmp = 0.25 + Math.random() * 0.45;
      p.rotSpeedX = (Math.random() - 0.5) * 1.4;
      p.rotSpeedY = (Math.random() - 0.5) * 1.6;
      p.rotSpeedZ = (Math.random() - 0.5) * 1.2;
      p.phase = Math.random() * Math.PI * 2;
      p.baseX = p.mesh.position.x;
    }

    for (let i = 0; i < petalCount; i++) {
      const mat = petalMats[i % petalMats.length];
      const mesh = new THREE.Mesh(petalGeo, mat);
      const scale = 0.75 + Math.random() * 0.65;
      mesh.scale.setScalar(scale);
      const item = { mesh };
      resetFallingPetal(item, true);
      petalGroup.add(mesh);
      fallingPetals.push(item);
    }

    /* ------------------------------------------------------------
       4. CLICK BURST PARTICLES (HEARTS & SPARKLES)
    ------------------------------------------------------------ */
    const activeBursts = [];
    const burstGroup = new THREE.Group();
    scene.add(burstGroup);

    function spawnBurstSprite(pos, tex, colorHex, size, vx, vy, vz, life, isHeart) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        color: colorHex,
        transparent: true,
        opacity: 1,
        blending: isHeart ? THREE.NormalBlending : THREE.AdditiveBlending,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos);
      sprite.scale.set(size, size, 1);
      burstGroup.add(sprite);

      activeBursts.push({
        sprite,
        vx, vy, vz,
        age: 0,
        life,
        baseSize: size,
        isHeart,
        swayPhase: Math.random() * Math.PI * 2
      });
    }

    function burstFlowerSparkles(worldPos, colorHex) {
      const count = 24;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.7 + Math.random() * 1.3;
        spawnBurstSprite(
          worldPos,
          i % 3 === 0 ? textures.glow : textures.sparkle,
          i % 4 === 0 ? 0xffffff : colorHex,
          0.16 + Math.random() * 0.2,
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.abs(Math.cos(phi)) * speed + 0.4,
          Math.sin(phi) * Math.sin(theta) * speed,
          0.9 + Math.random() * 0.55,
          false
        );
      }
    }

    function burstBouquetHearts(worldPos) {
      const heartCount = 14;
      for (let i = 0; i < heartCount; i++) {
        const spreadAngle = Math.random() * Math.PI * 2;
        const horiz = 0.2 + Math.random() * 0.75;
        spawnBurstSprite(
          worldPos.clone().add(new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.3) * 0.3,
            (Math.random() - 0.5) * 0.4
          )),
          textures.heart,
          0xffffff,
          0.22 + Math.random() * 0.16,
          Math.cos(spreadAngle) * horiz,
          0.85 + Math.random() * 0.75,
          Math.sin(spreadAngle) * horiz,
          1.6 + Math.random() * 0.8,
          true
        );
      }

      const magicColors = [0xff85c0, 0x7dd3fc, 0xfde047, 0xc4b5fd];
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 0.5 + Math.random() * 1.1;
        spawnBurstSprite(
          worldPos,
          textures.sparkle,
          magicColors[i % magicColors.length],
          0.14 + Math.random() * 0.18,
          Math.cos(a) * s,
          0.5 + Math.random() * 0.9,
          Math.sin(a) * s,
          1.1 + Math.random() * 0.6,
          false
        );
      }
    }

    function update(dt, elapsed) {
      // Slow celestial drift on starfield
      stars.rotation.y = elapsed * 0.015;
      starMat.opacity = 0.72 + Math.sin(elapsed * 1.4) * 0.16;

      // Fireflies floating & rising gently
      const posAttr = ffGeo.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const m = ffMeta[i];
        const x = m.bx + Math.sin(elapsed * m.speedX + m.phase) * m.amp;
        const y = m.by + Math.cos(elapsed * m.speedY + m.phase * 1.3) * (m.amp * 0.9);
        const z = m.bz + Math.sin(elapsed * m.speedZ + m.phase * 0.7) * m.amp;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
      ffMat.opacity = 0.76 + Math.sin(elapsed * 2.1) * 0.16;

      // Falling petals
      for (let i = 0; i < fallingPetals.length; i++) {
        const p = fallingPetals[i];
        p.mesh.position.y -= p.speedY * dt;
        p.mesh.position.x = p.baseX + Math.sin(elapsed * p.swaySpeed + p.phase) * p.swayAmp;
        p.mesh.rotation.x += p.rotSpeedX * dt;
        p.mesh.rotation.y += p.rotSpeedY * dt;
        p.mesh.rotation.z += p.rotSpeedZ * dt;

        if (p.mesh.position.y < -3.0) {
          resetFallingPetal(p, false);
        }
      }

      // Click bursts (hearts & sparkles)
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.age += dt;
        const t = b.age / b.life;
        if (t >= 1) {
          burstGroup.remove(b.sprite);
          b.sprite.material.dispose();
          activeBursts.splice(i, 1);
          continue;
        }

        b.sprite.position.x += (b.vx + (b.isHeart ? Math.sin(elapsed * 3 + b.swayPhase) * 0.25 : 0)) * dt;
        b.sprite.position.y += b.vy * dt;
        b.sprite.position.z += b.vz * dt;

        if (!b.isHeart) {
          b.vy -= 0.45 * dt; // soft gravity deceleration for sparkles
        }

        const fade = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
        b.sprite.material.opacity = Math.max(0, fade);
        const s = b.baseSize * (b.isHeart ? (0.85 + 0.45 * t) : (1 - 0.45 * t));
        b.sprite.scale.set(s, s, 1);
      }
    }

    return {
      update,
      burstFlowerSparkles,
      burstBouquetHearts
    };
  };
})(window);
