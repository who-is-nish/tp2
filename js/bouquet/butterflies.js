/* ================================================================
   3D BUTTERFLIES — FLYING AROUND THE BOUQUET & SITTING ON FLOWERS
   - Delicate scalloped translucent wings with gentle vein patterns
   - Smooth flight paths orbiting/weaving between flowers
   - Lands softly on individual flowers, stays synced with flower sway,
     rests with slow wing breathing, then lifts off to another flower
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  function createWingGeometry(side, width, height) {
    const geo = new THREE.PlaneGeometry(1, 1, 4, 4);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5;   // [0, 1] hinge -> tip
      const v = pos.getY(i);         // [-0.5, 0.5]
      const x = side * u * width;
      const y = v * height;
      // Gentle camber along wing span
      const z = Math.sin(u * Math.PI) * 0.012;
      pos.setXYZ(i, x, y, z);
    }

    // Put wing into horizontal XZ plane with leading edge toward +Z
    geo.rotateX(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  function createButterflyMesh(tex, tintHex, shared) {
    const root = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x161622,
      roughness: 0.6
    });
    const wingMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: tintHex,
      emissiveIntensity: 0.14,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.45,
      side: THREE.DoubleSide
    });

    // Slender thorax + abdomen
    const body = new THREE.Mesh(shared.bodyGeo, bodyMat);
    body.rotation.x = Math.PI / 2;
    root.add(body);

    // Delicate antennae
    for (const side of [-1, 1]) {
      const ant = new THREE.Mesh(shared.antennaGeo, bodyMat);
      ant.position.set(side * 0.012, 0.018, 0.048);
      ant.rotation.set(0.55, 0, -side * 0.35);
      root.add(ant);
    }

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.004, 0.004, 0);
    rightWingPivot.add(new THREE.Mesh(shared.rightWingGeo, wingMat));
    root.add(rightWingPivot);

    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.004, 0.004, 0);
    leftWingPivot.add(new THREE.Mesh(shared.leftWingGeo, wingMat));
    root.add(leftWingPivot);

    return { root, leftWingPivot, rightWingPivot };
  }

  BouquetApp.createButterflies = function (scene, bouquet, textures, particles) {
    const group = new THREE.Group();
    scene.add(group);

    const shared = {
      bodyGeo: new THREE.CylinderGeometry(0.007, 0.004, 0.075, 6),
      antennaGeo: new THREE.CylinderGeometry(0.0015, 0.001, 0.036, 4),
      rightWingGeo: createWingGeometry(1, 0.145, 0.155),
      leftWingGeo: createWingGeometry(-1, 0.145, 0.155)
    };

    const configs = [
      { tex: textures.butterflyCyan,   emissive: 0x38bdf8, scale: 1.05, angle: 0.4,  r: 1.38, y: 1.35, startPerched: false },
      { tex: textures.butterflyPink,   emissive: 0xf472b6, scale: 0.96, angle: 2.1,  r: 1.44, y: 1.08, startPerched: true  },
      { tex: textures.butterflyViolet, emissive: 0xc084fc, scale: 1.00, angle: 3.8,  r: 1.36, y: 1.52, startPerched: false },
      { tex: textures.butterflyGold,   emissive: 0xfde047, scale: 0.92, angle: 5.2,  r: 1.48, y: 0.88, startPerched: true  },
      { tex: textures.butterflyCyan,   emissive: 0x67e8f9, scale: 0.90, angle: 1.25, r: 1.50, y: 1.66, startPerched: false }
    ];

    const occupiedFlowers = new Set();
    const tempFlowerPos = new THREE.Vector3();
    const tempDomeCenter = new THREE.Vector3();
    const tempOutward = new THREE.Vector3();
    const tempQuat = new THREE.Quaternion();
    const upVec = new THREE.Vector3(0, 1, 0);

    function getPerchTarget(flower, outPos, outDir) {
      flower.getWorldPosition(outPos);
      bouquet.root.localToWorld(tempDomeCenter.set(0, 0.30, 0));
      outDir.copy(outPos).sub(tempDomeCenter).normalize();
      // Sit gently just above the petal cup so the butterfly rests on top of the bloom
      const info = flower.userData.flowerInfo;
      const offset = info && info.name === 'White Lotus' ? 0.22 : 0.14;
      outPos.addScaledVector(outDir, offset);
    }

    function pickFreeFlower(exclude) {
      const candidates = bouquet.flowers.filter((f) => f !== exclude && !occupiedFlowers.has(f));
      const pool = candidates.length ? candidates : bouquet.flowers;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    const butterflies = configs.map((cfg, idx) => {
      const mesh = createButterflyMesh(cfg.tex, cfg.emissive, shared);
      mesh.root.scale.setScalar(cfg.scale);
      group.add(mesh.root);

      const startFlower = pickFreeFlower(null);
      const b = {
        ...mesh,
        state: cfg.startPerched ? 'perched' : 'flying',
        stateTimer: 0,
        stateDuration: cfg.startPerched ? (2.5 + idx * 0.9) : (2.6 + idx * 1.1),
        orbitAngle: cfg.angle,
        orbitSpeed: (idx % 2 === 0 ? 1 : -1) * (0.48 + (idx % 3) * 0.12),
        orbitRadius: cfg.r,
        baseY: cfg.y,
        bobPhase: idx * 1.4,
        flapPhase: idx * 0.9,
        targetFlower: cfg.startPerched ? startFlower : null,
        pos: new THREE.Vector3(
          Math.cos(cfg.angle) * cfg.r,
          cfg.y,
          Math.sin(cfg.angle) * cfg.r
        ),
        startPos: new THREE.Vector3(),
        prevPos: new THREE.Vector3(),
        perchYaw: idx * 1.3
      };

      if (cfg.startPerched && startFlower) {
        occupiedFlowers.add(startFlower);
        getPerchTarget(startFlower, b.pos, tempOutward);
        b.root.position.copy(b.pos);
      } else {
        b.root.position.copy(b.pos);
      }

      return b;
    });

    function beginLanding(b) {
      const target = pickFreeFlower(b.targetFlower);
      if (b.targetFlower) occupiedFlowers.delete(b.targetFlower);
      b.targetFlower = target;
      occupiedFlowers.add(target);
      b.startPos.copy(b.pos);
      b.state = 'landing';
      b.stateTimer = 0;
      b.stateDuration = 1.65 + Math.random() * 0.6;
    }

    function beginTakeoff(b, emitSparkles) {
      if (b.targetFlower) {
        occupiedFlowers.delete(b.targetFlower);
      }
      if (emitSparkles && particles) {
        particles.burstFlowerSparkles(b.pos, 0xfef08a);
      }
      b.orbitAngle = Math.atan2(b.pos.z, b.pos.x);
      b.orbitRadius = Math.max(1.25, Math.min(1.65, Math.hypot(b.pos.x, b.pos.z) + 0.35));
      b.baseY = Math.max(0.75, Math.min(1.85, b.pos.y + 0.18));
      b.state = 'flying';
      b.stateTimer = 0;
      b.stateDuration = 3.2 + Math.random() * 2.8;
    }

    function scatterFromFlower(flowerRoot) {
      butterflies.forEach((b) => {
        if ((b.state === 'perched' || b.state === 'landing') && b.targetFlower === flowerRoot) {
          beginTakeoff(b, true);
        }
      });
    }

    function update(dt, elapsed) {
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        b.stateTimer += dt;
        b.prevPos.copy(b.pos);

        let flapAngle = 0.4;

        if (b.state === 'flying') {
          b.orbitAngle += b.orbitSpeed * dt;
          const r = b.orbitRadius + Math.sin(elapsed * 1.4 + b.bobPhase) * 0.22;
          const y = b.baseY + Math.sin(elapsed * 1.8 + b.bobPhase) * 0.24;

          b.pos.set(Math.cos(b.orbitAngle) * r, y, Math.sin(b.orbitAngle) * r);
          b.root.position.copy(b.pos);

          // Face flight tangent smoothly
          const moveDir = tempFlowerPos.copy(b.pos).sub(b.prevPos);
          if (moveDir.lengthSq() > 1e-6) {
            b.root.lookAt(b.pos.clone().add(moveDir));
          }

          b.flapPhase += dt * 19.0;
          flapAngle = 0.28 + (0.5 + 0.5 * Math.sin(b.flapPhase)) * 0.85;

          if (b.stateTimer >= b.stateDuration) {
            beginLanding(b);
          }
        } else if (b.state === 'landing') {
          getPerchTarget(b.targetFlower, tempFlowerPos, tempOutward);
          const t = Math.min(1, b.stateTimer / b.stateDuration);
          const ease = 1 - Math.pow(1 - t, 3);

          b.pos.lerpVectors(b.startPos, tempFlowerPos, ease);
          // Slight gentle arc overhead before touching down
          b.pos.y += Math.sin(t * Math.PI) * 0.22;
          b.root.position.copy(b.pos);

          const moveDir = tempDomeCenter.copy(tempFlowerPos).sub(b.startPos);
          if (t < 0.75 && moveDir.lengthSq() > 1e-5) {
            b.root.lookAt(b.pos.clone().add(moveDir));
          } else {
            tempQuat.setFromUnitVectors(upVec, tempOutward);
            b.root.quaternion.slerp(tempQuat, 0.14);
          }

          b.flapPhase += dt * (18.0 - 11.0 * ease);
          flapAngle = 0.25 + (0.5 + 0.5 * Math.sin(b.flapPhase)) * (0.85 - 0.3 * ease);

          if (t >= 1) {
            b.state = 'perched';
            b.stateTimer = 0;
            b.stateDuration = 3.5 + Math.random() * 3.5;
            b.perchYaw = Math.random() * Math.PI * 2;
          }
        } else {
          // 'perched' — stay anchored on top of the swaying flower
          getPerchTarget(b.targetFlower, b.pos, tempOutward);
          b.root.position.copy(b.pos);

          tempQuat.setFromUnitVectors(upVec, tempOutward);
          b.root.quaternion.copy(tempQuat);
          b.root.rotateY(b.perchYaw);

          // Slow, dreamy resting wing opening & closing
          b.flapPhase += dt * 2.4;
          flapAngle = 0.22 + (0.5 + 0.5 * Math.sin(b.flapPhase)) * 0.62;

          if (b.stateTimer >= b.stateDuration) {
            beginTakeoff(b, false);
          }
        }

        b.rightWingPivot.rotation.z = flapAngle;
        b.leftWingPivot.rotation.z = -flapAngle;
      }
    }

    return {
      update,
      scatterFromFlower
    };
  };
})(window);
