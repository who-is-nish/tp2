/* ================================================================
   3D BOTANICAL FLOWER & 360°-EVEN BOUQUET BUILDERS
   - 10 Cyan & Black Roses (unchanged rose count, realistic scrolled
     bud core, cupped/reflexed ruffled petals + bumpMap + velvet sheen)
   - 14 Madagascar Periwinkles (pink, white-crimson-eye, magenta)
   - 12 Feverfew Clusters (~72 delicate white & golden daisy blooms)
   - 360-degree symmetrical radial arrangement so every angle is full
================================================================ */
(function (global) {
  'use strict';

  const BouquetApp = (global.BouquetApp = global.BouquetApp || {});

  /* --------------------------------------------------------------
     SHARED GEOMETRY HELPERS
  -------------------------------------------------------------- */
  function createRosePetalGeometry(width, height, cupDepth, curlAmount, ruffleAmount, asymmetry) {
    const segU = 14;
    const segV = 16;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;        // [-1, 1]
      const v = pos.getY(i) + 0.5;      // [0, 1]

      // Realistic rose petal silhouette: narrow claw, broad upper cheeks, soft heart-curve rim
      const widthEnvelope = Math.sin(Math.pow(v, 0.58) * Math.PI * 0.93);
      const asymFactor = 1 + (asymmetry || 0) * u * v;
      const x = u * width * 0.5 * (0.20 + 0.98 * widthEnvelope) * asymFactor;

      // Subtle central cleft & organic margin waviness at the upper edge
      const cleft = v > 0.80 ? Math.pow((v - 0.80) / 0.20, 1.5) * (1 - u * u) * 0.036 * height : 0;
      const marginRipple = v > 0.72
        ? Math.sin(u * Math.PI * 2.2) * Math.pow((v - 0.72) / 0.28, 1.4) * (ruffleAmount || 0) * 0.45
        : 0;
      const y = v * height - cleft + marginRipple;

      // Deep spoon-like horizontal cup + reflexed curled-back upper lip
      const cupZ = -(1 - u * u) * cupDepth * Math.sin(v * Math.PI * 0.88);
      // Rolled-back outer lip (curves positively outward + bends slightly back at the tip)
      const tipProgress = Math.max(0, v - 0.50) / 0.50;
      const curlZ = Math.pow(tipProgress, 2.1) * curlAmount;
      // Outer side edges flare gently outward for natural overlapping folds
      const cornerFlare = Math.pow(Math.abs(u), 2.2) * Math.pow(v, 1.8) * (ruffleAmount || 0);

      pos.setXYZ(i, x, y, cupZ + curlZ + cornerFlare);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createPeriwinklePetalGeometry(length, maxWidth) {
    const segU = 8;
    const segV = 10;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      const lobe = Math.pow(v, 0.72) * Math.sin(Math.pow(v, 0.68) * Math.PI * 0.93);
      const asym = 1 + u * 0.08 * v;
      const x = u * maxWidth * 0.5 * (0.1 + 1.05 * lobe) * asym;
      const y = v * length;
      const z = -Math.pow(v - 0.35, 2) * 0.08 * length + (1 - u * u) * 0.03 * length;

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createFeverfewRayGeometry(length, width) {
    const segU = 4;
    const segV = 6;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      const env = Math.sin(Math.pow(v, 0.55) * Math.PI * 0.95);
      const x = u * width * 0.5 * (0.28 + 0.85 * env);
      const y = v * length;
      const z = -Math.pow(v, 2) * 0.045 * length;

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createLotusPetalGeometry(width, length, cupDepth) {
    const segU = 12;
    const segV = 16;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;        // [-1, 1]
      const v = pos.getY(i) + 0.5;      // [0, 1]

      // Full sculpted boat-like lotus petal widest around v=0.45 tapering to a pointed tip
      const widthEnv = Math.sin(Math.pow(v, 0.72) * Math.PI);
      const x = u * width * 0.5 * (0.14 + 0.96 * widthEnv);
      const y = v * length;

      // Deep spoon/boat concave trough + subtle central longitudinal keel + gentle upward tip curve
      const cupZ = -(1 - u * u) * cupDepth * Math.sin(v * Math.PI * 0.95);
      const keel = -(1 - Math.abs(u)) * 0.012 * Math.sin(v * Math.PI);
      const tipCurve = -Math.pow(Math.max(0, v - 0.65) / 0.35, 2) * 0.068 * length;

      pos.setXYZ(i, x, y, cupZ + keel + tipCurve);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createLeafGeometry(length, width) {
    const segU = 6;
    const segV = 8;
    const geo = new THREE.PlaneGeometry(1, 1, segU, segV);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) * 2;
      const v = pos.getY(i) + 0.5;

      const env = Math.sin(Math.pow(v, 0.75) * Math.PI);
      const x = u * width * 0.5 * env;
      const y = v * length;
      const arch = -Math.pow(v, 1.8) * 0.16 * length;
      const fold = Math.abs(u) * 0.06 * width * env;

      pos.setXYZ(i, x, y, arch + fold);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createAuraSprite(texture, colorHex, size, opacity) {
    const mat = new THREE.SpriteMaterial({
      map: texture,
      color: colorHex,
      transparent: true,
      opacity: opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(size, size, 1);
    sprite.userData.baseOpacity = opacity;
    sprite.userData.baseScale = size;
    return sprite;
  }

  function tagFlowerDescendants(rootGroup) {
    rootGroup.traverse((child) => {
      if (child.isMesh) {
        child.userData.flowerRoot = rootGroup;
      }
    });
  }

  /* --------------------------------------------------------------
     1. CYAN ROSES & PURE BLACK ROSES (Separate Colors, Soft Glow)
  -------------------------------------------------------------- */
  function createRose(variant, textures, sharedGeos) {
    const group = new THREE.Group();
    const isCyan = variant === 'cyan';
    const tex = isCyan ? textures.roseCyan : textures.roseBlack;

    function makeRoseMat(tintHex, emissiveInt) {
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: textures.roseBump,
        bumpScale: 0.016,
        color: tintHex,
        emissive: isCyan ? 0x085f73 : 0x0a0a0e,
        emissiveIntensity: emissiveInt,
        roughness: isCyan ? 0.66 : 0.60,
        metalness: 0.0,
        side: THREE.DoubleSide
      });
      mat.userData.baseEmissive = emissiveInt;
      return mat;
    }

    const coreMat  = makeRoseMat(isCyan ? 0x7bc2d1 : 0x62656e, 0.03);
    const innerMat = makeRoseMat(isCyan ? 0xa5e2ee : 0x9296a2, 0.04);
    const midMat   = makeRoseMat(isCyan ? 0xd9f7fc : 0xd2d6e0, 0.05);
    const outerMat = makeRoseMat(isCyan ? 0xffffff : 0xf4f6fa, 0.06);

    const calyxMat = new THREE.MeshStandardMaterial({
      map: textures.leaf,
      color: 0x3b6e52,
      roughness: 0.68,
      side: THREE.DoubleSide
    });

    const head = new THREE.Group();

    // Tightly scrolled central rose bud cone (3 overlapping spiral petals)
    for (let c = 0; c < 3; c++) {
      const angle = (c / 3) * Math.PI * 2 + 0.3;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(angle) * 0.022, 0.035, Math.sin(angle) * 0.022);
      pivot.rotation.y = -angle + Math.PI / 2 + 0.35;

      const mesh = new THREE.Mesh(sharedGeos.roseCore, coreMat);
      mesh.scale.set(0.46, 0.50, 0.46);
      mesh.rotation.x = -0.09;
      mesh.rotation.z = 0.22;
      pivot.add(mesh);
      head.add(pivot);
    }

    // 5 lush concentric/spiral whorls (34 petals + 3 core = 37 petals)
    const layers = [
      { count: 5, radius: 0.052, tilt: 0.23, scale: 0.58, y: 0.025, geos: [sharedGeos.roseInnerA, sharedGeos.roseInnerB], mat: innerMat },
      { count: 6, radius: 0.098, tilt: 0.45, scale: 0.74, y: 0.015, geos: [sharedGeos.roseInnerA, sharedGeos.roseInnerB], mat: innerMat },
      { count: 7, radius: 0.146, tilt: 0.70, scale: 0.90, y: 0.0,   geos: [sharedGeos.roseMidA, sharedGeos.roseMidB],     mat: midMat },
      { count: 8, radius: 0.195, tilt: 0.96, scale: 1.05, y: -0.02, geos: [sharedGeos.roseOuterA, sharedGeos.roseOuterB], mat: outerMat },
      { count: 8, radius: 0.244, tilt: 1.22, scale: 1.18, y: -0.04, geos: [sharedGeos.roseOuterB, sharedGeos.roseOuterA], mat: outerMat }
    ];

    let petalIdx = 0;
    layers.forEach((layer, layerIdx) => {
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + layerIdx * 0.53 + (petalIdx * 0.065);
        const pivot = new THREE.Group();
        pivot.position.set(
          Math.cos(angle) * layer.radius,
          layer.y + (i % 2) * 0.008,
          Math.sin(angle) * layer.radius
        );
        pivot.rotation.y = -angle + Math.PI / 2;

        const geo = layer.geos[i % layer.geos.length];
        const mesh = new THREE.Mesh(geo, layer.mat);
        const sx = layer.scale * (0.96 + ((petalIdx * 7) % 5) * 0.02);
        const sy = layer.scale * (0.97 + ((petalIdx * 3) % 5) * 0.02);
        mesh.scale.set(sx, sy, layer.scale);
        mesh.rotation.x = -layer.tilt - ((petalIdx % 3) - 1) * 0.035;
        mesh.rotation.z = Math.sin(petalIdx * 1.9) * 0.08 + 0.07;

        pivot.add(mesh);
        head.add(pivot);
        petalIdx++;
      }
    });

    // 5 pointed green calyx sepals beneath the rose
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2 + 0.2;
      const sepalPivot = new THREE.Group();
      sepalPivot.rotation.y = a;
      const sepal = new THREE.Mesh(sharedGeos.sepal, calyxMat);
      sepal.rotation.x = -1.38;
      sepal.position.set(0, -0.04, 0.04);
      sepalPivot.add(sepal);
      head.add(sepalPivot);
    }

    // Click-only glow aura (stays invisible at rest so turning never tints neighbors)
    const aura = createAuraSprite(
      textures.glow,
      isCyan ? 0x22d3ee : 0x94a3b8,
      0.86,
      0
    );
    aura.visible = false;
    aura.position.set(0, 0.06, 0);
    head.add(aura);

    group.add(head);

    group.userData.flowerInfo = {
      name: isCyan ? 'Cyan Rose' : 'Black Velvet Rose',
      sparkleColor: isCyan ? 0x67e8f9 : 0xe2e8f0,
      aura: aura,
      materials: [coreMat, innerMat, midMat, outerMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  }

  /* --------------------------------------------------------------
     2. MADAGASCAR PERIWINKLE (Catharanthus roseus)
  -------------------------------------------------------------- */
  function createPeriwinkle(variant, textures, sharedGeos) {
    const group = new THREE.Group();

    let tex = textures.periwinklePink;
    let emissiveHex = 0xbe185d;
    let sheenHex = 0xffd1e6;
    let glowHex = 0xf472b6;
    let label = 'Madagascar Periwinkle (Rose Pink)';

    if (variant === 'white') {
      tex = textures.periwinkleWhite;
      emissiveHex = 0xd4a3b8;
      sheenHex = 0xffffff;
      glowHex = 0xfbcfe8;
      label = 'Madagascar Periwinkle (White & Crimson Eye)';
    } else if (variant === 'magenta') {
      tex = textures.periwinkleMagenta;
      emissiveHex = 0x9d174d;
      sheenHex = 0xf9a8d4;
      glowHex = 0xe879f9;
      label = 'Madagascar Periwinkle (Magenta)';
    }

    const petalMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: emissiveHex,
      emissiveIntensity: variant === 'white' ? 0.05 : 0.06,
      roughness: 0.58,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    petalMat.userData.baseEmissive = petalMat.emissiveIntensity;

    const head = new THREE.Group();

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = angle;

      const petal = new THREE.Mesh(sharedGeos.periwinklePetal, petalMat);
      petal.rotation.x = -Math.PI / 2 + 0.2;
      petal.rotation.z = 0.14;
      petal.position.z = 0.022;

      pivot.add(petal);
      head.add(pivot);
    }

    const eyeMat = new THREE.MeshStandardMaterial({
      color: variant === 'magenta' ? 0xfff5f9 : 0xfacc15,
      emissive: variant === 'magenta' ? 0xfbcfe8 : 0xca8a04,
      emissiveIntensity: 0.25,
      roughness: 0.5
    });
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), eyeMat);
    throat.scale.set(1, 0.5, 1);
    throat.position.y = 0.022;
    head.add(throat);

    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x35694b,
      roughness: 0.6
    });
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 0.15, 8), tubeMat);
    tube.position.y = -0.065;
    head.add(tube);

    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.leaf,
      color: 0x458a62,
      roughness: 0.36,
      clearcoat: 0.2,
      side: THREE.DoubleSide
    });
    for (let l = 0; l < 2; l++) {
      const lp = new THREE.Group();
      lp.rotation.y = l * Math.PI + 0.6;
      const leaf = new THREE.Mesh(sharedGeos.periwinkleLeaf, leafMat);
      leaf.rotation.x = -1.15;
      leaf.position.set(0, -0.13, 0.02);
      lp.add(leaf);
      head.add(lp);
    }

    const aura = createAuraSprite(textures.glow, glowHex, 0.72, 0);
    aura.visible = false;
    aura.position.set(0, 0.04, 0);
    head.add(aura);

    group.add(head);

    group.userData.flowerInfo = {
      name: label,
      sparkleColor: glowHex,
      aura: aura,
      materials: [petalMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  }

  /* --------------------------------------------------------------
     3. FEVERFEW CLUSTER (Tanacetum parthenium)
  -------------------------------------------------------------- */
  function createSingleFeverfew(sharedGeos, petalMat, discMat) {
    const bloom = new THREE.Group();

    const disc = new THREE.Mesh(sharedGeos.feverfewDisc, discMat);
    disc.scale.set(1, 0.52, 1);
    disc.position.y = 0.016;
    bloom.add(disc);

    const rayCount = 16;
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2;
      const pivot = new THREE.Group();
      pivot.rotation.y = a;

      const ray = new THREE.Mesh(sharedGeos.feverfewRay, petalMat);
      // Angle slightly open/upward so white petals clearly frame the yellow center
      ray.rotation.x = -Math.PI / 2 - 0.06;
      ray.position.set(0, 0.008, 0.038);
      pivot.add(ray);
      bloom.add(pivot);
    }

    return bloom;
  }

  function createFeverfewCluster(textures, sharedGeos) {
    const group = new THREE.Group();

    const petalMat = new THREE.MeshStandardMaterial({
      map: textures.feverfewRay,
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.14,
      roughness: 0.50,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    petalMat.userData.baseEmissive = petalMat.emissiveIntensity;

    const discMat = new THREE.MeshStandardMaterial({
      map: textures.feverfewDisc,
      emissive: 0xd97706,
      emissiveIntensity: 0.08,
      roughness: 0.62,
      metalness: 0.0
    });
    discMat.userData.baseEmissive = discMat.emissiveIntensity;

    const pedicelMat = new THREE.MeshStandardMaterial({
      color: 0x26543a,
      roughness: 0.68
    });

    const offsets = [
      { x: 0,     y: 0.18, z: 0,     scale: 1.0,  rx: 0.05,  rz: 0.0 },
      { x: 0.16,  y: 0.11, z: 0.08,  scale: 0.86, rx: 0.22,  rz: -0.25 },
      { x: -0.15, y: 0.12, z: 0.09,  scale: 0.88, rx: 0.18,  rz: 0.24 },
      { x: 0.09,  y: 0.09, z: -0.15, scale: 0.82, rx: -0.22, rz: -0.15 },
      { x: -0.12, y: 0.07, z: -0.12, scale: 0.78, rx: -0.20, rz: 0.20 },
      { x: 0.0,   y: 0.03, z: 0.16,  scale: 0.76, rx: 0.28,  rz: 0.04 }
    ];

    offsets.forEach((off) => {
      const subStemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.14, 0),
        new THREE.Vector3(off.x * 0.45, off.y * 0.35, off.z * 0.45),
        new THREE.Vector3(off.x, off.y, off.z)
      ]);
      const subStem = new THREE.Mesh(
        new THREE.TubeGeometry(subStemCurve, 6, 0.01, 5, false),
        pedicelMat
      );
      group.add(subStem);

      const bloom = createSingleFeverfew(sharedGeos, petalMat, discMat);
      bloom.position.set(off.x, off.y, off.z);
      bloom.scale.setScalar(off.scale);
      bloom.rotation.set(off.rx, Math.random() * Math.PI, off.rz);
      group.add(bloom);
    });

    const aura = createAuraSprite(textures.glow, 0xfde047, 0.72, 0);
    aura.visible = false;
    aura.position.set(0, 0.10, 0);
    group.add(aura);

    group.userData.flowerInfo = {
      name: 'Feverfew Cluster',
      sparkleColor: 0xfde047,
      aura: aura,
      materials: [petalMat, discMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  }

  /* --------------------------------------------------------------
     3B. WHITE LOTUS (Nelumbo nucifera — pointed petals + golden pod)
  -------------------------------------------------------------- */
  function createWhiteLotus(textures, sharedGeos) {
    const group = new THREE.Group();
    const head = new THREE.Group();

    const innerMat = new THREE.MeshStandardMaterial({
      map: textures.lotusPetal,
      bumpMap: textures.lotusBump,
      bumpScale: 0.014,
      color: 0xf4f7ec,
      emissive: 0xfefce8,
      emissiveIntensity: 0.04,
      roughness: 0.56,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    innerMat.userData.baseEmissive = 0.04;

    const midMat = new THREE.MeshStandardMaterial({
      map: textures.lotusPetal,
      bumpMap: textures.lotusBump,
      bumpScale: 0.014,
      color: 0xfbfcf8,
      emissive: 0xffffff,
      emissiveIntensity: 0.05,
      roughness: 0.52,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    midMat.userData.baseEmissive = 0.05;

    const outerMat = new THREE.MeshStandardMaterial({
      map: textures.lotusPetal,
      bumpMap: textures.lotusBump,
      bumpScale: 0.014,
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.06,
      roughness: 0.48,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    outerMat.userData.baseEmissive = 0.06;

    const sepalMat = new THREE.MeshStandardMaterial({
      map: textures.lotusPetal,
      color: 0xd0dfb8,
      roughness: 0.62,
      side: THREE.DoubleSide
    });

    // Iconic flat-topped golden-olive lotus seed receptacle in center
    const podSideMat = new THREE.MeshStandardMaterial({
      color: 0x9aa83b,
      roughness: 0.68
    });
    const podTopMat = new THREE.MeshStandardMaterial({
      map: textures.lotusPod,
      emissive: 0xca8a04,
      emissiveIntensity: 0.06,
      roughness: 0.62
    });
    podTopMat.userData.baseEmissive = 0.06;
    const pod = new THREE.Mesh(
      sharedGeos.lotusPod,
      [podSideMat, podTopMat, podSideMat]
    );
    pod.position.y = 0.045;
    head.add(pod);

    // Subtle 3D seed nubs peeking on the flat top of the receptacle
    const seedMat = new THREE.MeshStandardMaterial({ color: 0x544510, roughness: 0.55 });
    const seedPositions = [[0, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      seedPositions.push([Math.cos(a) * 0.048, Math.sin(a) * 0.048]);
    }
    seedPositions.forEach(([sx, sz]) => {
      const seed = new THREE.Mesh(sharedGeos.lotusSeed, seedMat);
      seed.position.set(sx, 0.082, sz);
      head.add(seed);
    });

    // Plush double ring of 36 curved golden-yellow stamens surrounding the pod
    const stamenMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.10,
      roughness: 0.48
    });
    const antherMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.12,
      roughness: 0.45
    });
    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 16 : 22;
      const baseR = ring === 0 ? 0.095 : 0.112;
      const tilt = ring === 0 ? 0.16 : 0.30;
      for (let s = 0; s < count; s++) {
        const a = (s / count) * Math.PI * 2 + ring * 0.18;
        const sp = new THREE.Group();
        sp.rotation.y = a;

        const filament = new THREE.Mesh(sharedGeos.lotusStamen, stamenMat);
        filament.position.set(0, 0.052, baseR);
        filament.rotation.x = tilt;
        sp.add(filament);

        const anther = new THREE.Mesh(sharedGeos.lotusAnther, antherMat);
        anther.position.set(0, 0.094, baseR + Math.sin(tilt) * 0.042);
        sp.add(anther);
        head.add(sp);
      }
    }

    // 4 staggered, richly overlapping whorls of pointed White Lotus petals (36 petals total)
    const whorls = [
      { count: 6,  radius: 0.092, tilt: 0.22, scale: 0.72, y: 0.025, geo: sharedGeos.lotusPetalInner, mat: innerMat },
      { count: 8,  radius: 0.112, tilt: 0.48, scale: 0.88, y: 0.012, geo: sharedGeos.lotusPetalInner, mat: innerMat },
      { count: 10, radius: 0.130, tilt: 0.78, scale: 1.02, y: 0.000, geo: sharedGeos.lotusPetalOuter, mat: midMat },
      { count: 12, radius: 0.145, tilt: 1.12, scale: 1.14, y: -0.012, geo: sharedGeos.lotusPetalOuter, mat: outerMat }
    ];

    whorls.forEach((whorl, wIdx) => {
      for (let i = 0; i < whorl.count; i++) {
        const angle = (i / whorl.count) * Math.PI * 2 + wIdx * 0.28;
        const pivot = new THREE.Group();
        pivot.position.set(
          Math.cos(angle) * whorl.radius,
          whorl.y,
          Math.sin(angle) * whorl.radius
        );
        pivot.rotation.y = -angle + Math.PI / 2;

        const petal = new THREE.Mesh(whorl.geo, whorl.mat);
        petal.scale.setScalar(whorl.scale);
        petal.rotation.x = -whorl.tilt;
        petal.rotation.z = Math.sin(i * 2.1 + wIdx) * 0.03;
        pivot.add(petal);
        head.add(pivot);
      }
    });

    // 5 pale celadon-green calyx sepals beneath the outer whorl
    for (let c = 0; c < 5; c++) {
      const a = (c / 5) * Math.PI * 2 + 0.3;
      const sp = new THREE.Group();
      sp.position.set(Math.cos(a) * 0.11, -0.024, Math.sin(a) * 0.11);
      sp.rotation.y = -a + Math.PI / 2;
      const sep = new THREE.Mesh(sharedGeos.lotusPetalInner, sepalMat);
      sep.scale.set(0.68, 0.60, 0.68);
      sep.rotation.x = -1.32;
      sp.add(sep);
      head.add(sp);
    }

    const aura = createAuraSprite(textures.glow, 0xfef9c3, 1.05, 0);
    aura.visible = false;
    aura.position.set(0, 0.08, 0);
    head.add(aura);

    group.add(head);

    group.userData.flowerInfo = {
      name: 'White Lotus',
      sparkleColor: 0xfef08a,
      aura: aura,
      materials: [innerMat, midMat, outerMat, podTopMat],
      pulseBoost: 0,
      phase: Math.random() * Math.PI * 2
    };

    tagFlowerDescendants(group);
    return group;
  }

  /* --------------------------------------------------------------
     4. MYRTLE SPRIGS (Myrtus communis — glossy opposite leaves + tiny white star blossoms)
  -------------------------------------------------------------- */
  function createMyrtleSprig(textures, sharedGeos, seed) {
    const sprig = new THREE.Group();

    const twigMat = new THREE.MeshStandardMaterial({
      color: 0x264d33,
      roughness: 0.72
    });
    const myrtleLeafMat = new THREE.MeshStandardMaterial({
      map: textures.myrtleLeaf,
      color: 0x43875b,
      roughness: 0.38,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    const blossomPetalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffdf7,
      emissiveIntensity: 0.14,
      roughness: 0.48,
      side: THREE.DoubleSide
    });
    const stamenMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.12,
      roughness: 0.55
    });

    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.03 * Math.sin(seed), 0.28, 0.06),
      new THREE.Vector3(0.06 * Math.sin(seed + 1), 0.56, 0.15),
      new THREE.Vector3(0.04 * Math.sin(seed + 2), 0.80, 0.26)
    ]);

    const twigMesh = new THREE.Mesh(
      new THREE.TubeGeometry(archCurve, 10, 0.008, 5, false),
      twigMat
    );
    sprig.add(twigMesh);

    // 7 pairs of opposite glossy pointed oval Myrtle leaves along the arching sprig
    const pairCount = 7;
    for (let p = 0; p < pairCount; p++) {
      const t = 0.18 + (p / (pairCount - 1)) * 0.76;
      const pt = archCurve.getPoint(t);
      const tan = archCurve.getTangent(t);
      const leafScale = 1.05 - t * 0.35;

      for (const side of [-1, 1]) {
        const node = new THREE.Group();
        node.position.copy(pt);
        node.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
        // Alternate slight twist per pair (decussate phyllotaxy)
        node.rotateY((p % 2 === 0 ? 0.25 : -0.25) + side * (Math.PI / 2));

        const leaf = new THREE.Mesh(sharedGeos.myrtleLeaf, myrtleLeafMat);
        leaf.scale.setScalar(leafScale);
        leaf.rotation.x = -0.78;
        node.add(leaf);
        sprig.add(node);
      }
    }

    // 2 delicate tiny 5-petaled creamy-white Myrtle blossoms near upper sprig tip
    [0.74, 0.94].forEach((t, bIdx) => {
      const pt = archCurve.getPoint(t);
      const blossom = new THREE.Group();
      blossom.position.copy(pt).add(new THREE.Vector3(bIdx === 0 ? 0.04 : -0.02, 0.02, 0.03));
      blossom.rotation.set(0.35, bIdx * 1.4, bIdx === 0 ? -0.3 : 0.25);

      for (let k = 0; k < 5; k++) {
        const kp = new THREE.Group();
        kp.rotation.y = (k / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(sharedGeos.myrtlePetal, blossomPetalMat);
        petal.rotation.x = -Math.PI / 2 - 0.1;
        petal.position.z = 0.015;
        kp.add(petal);
        blossom.add(kp);
      }

      const centerStamen = new THREE.Mesh(sharedGeos.myrtleStamen, stamenMat);
      centerStamen.position.y = 0.012;
      blossom.add(centerStamen);
      sprig.add(blossom);
    });

    return sprig;
  }

  /* --------------------------------------------------------------
     5. 360-DEGREE EVEN BOUQUET ARRANGEMENT
  -------------------------------------------------------------- */
  function ringEntry(type, variant, radius, y, deg, scale) {
    const rad = (deg * Math.PI) / 180;
    return {
      type: type,
      variant: variant,
      pos: [Math.cos(rad) * radius, y, Math.sin(rad) * radius],
      scale: scale
    };
  }

  BouquetApp.createBouquetAssembly = function (textures) {
    const bouquetRoot = new THREE.Group();

    const sharedGeos = {
      roseCore:   createRosePetalGeometry(0.19, 0.26, 0.075, 0.01,  0.004,  0.05),
      roseInnerA: createRosePetalGeometry(0.24, 0.29, 0.082, 0.025, 0.012,  0.06),
      roseInnerB: createRosePetalGeometry(0.24, 0.29, 0.082, 0.028, 0.014, -0.06),
      roseMidA:   createRosePetalGeometry(0.32, 0.36, 0.100, 0.065, 0.020,  0.05),
      roseMidB:   createRosePetalGeometry(0.32, 0.36, 0.100, 0.072, 0.024, -0.05),
      roseOuterA: createRosePetalGeometry(0.41, 0.43, 0.115, 0.115, 0.032,  0.04),
      roseOuterB: createRosePetalGeometry(0.41, 0.43, 0.115, 0.125, 0.036, -0.04),
      sepal: createLeafGeometry(0.22, 0.09),
      periwinklePetal: createPeriwinklePetalGeometry(0.26, 0.21),
      periwinkleLeaf: createLeafGeometry(0.25, 0.12),
      feverfewDisc: new THREE.SphereGeometry(0.050, 12, 10),
      feverfewRay: createFeverfewRayGeometry(0.185, 0.072),
      lotusPod: new THREE.CylinderGeometry(0.098, 0.038, 0.074, 18),
      lotusSeed: new THREE.SphereGeometry(0.009, 6, 6),
      lotusStamen: new THREE.CylinderGeometry(0.0042, 0.003, 0.088, 5),
      lotusAnther: new THREE.SphereGeometry(0.010, 6, 6),
      lotusPetalInner: createLotusPetalGeometry(0.24, 0.40, 0.085),
      lotusPetalOuter: createLotusPetalGeometry(0.28, 0.45, 0.092),
      foliageLeaf: createLeafGeometry(0.58, 0.28),
      myrtleLeaf: createLeafGeometry(0.175, 0.078),
      myrtlePetal: createFeverfewRayGeometry(0.052, 0.036),
      myrtleStamen: new THREE.SphereGeometry(0.016, 8, 8)
    };

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x163c29,
      roughness: 0.72,
      metalness: 0.04
    });

    const leafMat = new THREE.MeshPhysicalMaterial({
      map: textures.leaf,
      color: 0x3b7a57,
      roughness: 0.42,
      clearcoat: 0.14,
      side: THREE.DoubleSide
    });

    // Symmetric 360-degree arrangement with balanced spacing so every flower is visible:
    // 1 White Lotus crown + 6 Roses (3 Cyan + 3 Black) + 12 Periwinkles + 9 Feverfew Clusters = 28 total
    const layout = [
      // --- 1 WHITE LOTUS CROWN ---
      { type: 'lotus', variant: null, pos: [0, 1.70, 0], scale: 1.24 },

      // --- 6 ROSES (3 Cyan + 3 Black, cleanly separated in 2 staggered rings) ---
      ringEntry('rose', 'cyan',  0.46, 1.42,   0, 0.90),
      ringEntry('rose', 'black', 0.46, 1.42, 120, 0.90),
      ringEntry('rose', 'cyan',  0.46, 1.42, 240, 0.90),

      ringEntry('rose', 'black', 0.84, 1.00,  60, 0.88),
      ringEntry('rose', 'cyan',  0.84, 1.00, 180, 0.88),
      ringEntry('rose', 'black', 0.84, 1.00, 300, 0.88),

      // --- 12 MADAGASCAR PERIWINKLES (3 upper gaps + 6 mid gaps + 3 lower ring) ---
      ringEntry('periwinkle', 'pink',    0.48, 1.38,  60, 0.96),
      ringEntry('periwinkle', 'white',   0.48, 1.38, 180, 0.96),
      ringEntry('periwinkle', 'magenta', 0.48, 1.38, 300, 0.96),

      ringEntry('periwinkle', 'white',   0.92, 0.88,  30, 0.92),
      ringEntry('periwinkle', 'pink',    0.92, 0.88,  90, 0.92),
      ringEntry('periwinkle', 'magenta', 0.92, 0.88, 150, 0.92),
      ringEntry('periwinkle', 'white',   0.92, 0.88, 210, 0.92),
      ringEntry('periwinkle', 'pink',    0.92, 0.88, 270, 0.92),
      ringEntry('periwinkle', 'magenta', 0.92, 0.88, 330, 0.92),

      ringEntry('periwinkle', 'magenta', 0.84, 0.56,   0, 0.90),
      ringEntry('periwinkle', 'pink',    0.84, 0.56, 120, 0.90),
      ringEntry('periwinkle', 'white',   0.84, 0.56, 240, 0.90),

      // --- 9 FEVERFEW CLUSTERS (3 upper airy + 6 outer skirt) ---
      ringEntry('feverfew', null, 0.56, 1.50,  30, 0.88),
      ringEntry('feverfew', null, 0.56, 1.50, 150, 0.88),
      ringEntry('feverfew', null, 0.56, 1.50, 270, 0.88),

      ringEntry('feverfew', null, 1.04, 0.50,  30, 0.88),
      ringEntry('feverfew', null, 1.04, 0.50,  90, 0.88),
      ringEntry('feverfew', null, 1.04, 0.50, 150, 0.88),
      ringEntry('feverfew', null, 1.04, 0.50, 210, 0.88),
      ringEntry('feverfew', null, 1.04, 0.50, 270, 0.88),
      ringEntry('feverfew', null, 1.04, 0.50, 330, 0.88)
    ];

    const flowers = [];
    const stemsGroup = new THREE.Group();
    const bloomsGroup = new THREE.Group();

    const domeCenter = new THREE.Vector3(0, 0.30, 0);
    const gatheredCenter = new THREE.Vector3(0, -0.82, 0);
    const upVec = new THREE.Vector3(0, 1, 0);

    layout.forEach((item, idx) => {
      let flower;
      if (item.type === 'rose') {
        flower = createRose(item.variant, textures, sharedGeos);
      } else if (item.type === 'periwinkle') {
        flower = createPeriwinkle(item.variant, textures, sharedGeos);
      } else if (item.type === 'lotus') {
        flower = createWhiteLotus(textures, sharedGeos);
      } else {
        flower = createFeverfewCluster(textures, sharedGeos);
      }

      // Slight organic jitter so symmetry feels naturally hand-arranged
      const jx = Math.sin(idx * 2.7) * 0.035;
      const jy = Math.cos(idx * 3.1) * 0.03;
      const jz = Math.sin(idx * 4.3) * 0.035;
      const targetPos = new THREE.Vector3(item.pos[0] + jx, item.pos[1] + jy, item.pos[2] + jz);
      flower.position.copy(targetPos);

      // Orient each flower's +Y axis outward along the spherical dome normal
      const outwardDir = targetPos.clone().sub(domeCenter).normalize();
      flower.quaternion.setFromUnitVectors(upVec, outwardDir);
      flower.rotateY(idx * 1.15);
      flower.scale.setScalar(item.scale);

      flower.userData.targetPos = targetPos.clone();
      flower.userData.targetScale = item.scale;
      flower.userData.targetRot = flower.rotation.clone();
      flower.userData.bloomDelay = idx * 0.022;

      bloomsGroup.add(flower);
      flowers.push(flower);

      const bottomFlare = new THREE.Vector3(
        -targetPos.x * 0.24,
        -1.20 - (idx % 4) * 0.04,
        -targetPos.z * 0.24
      );
      const midPoint = new THREE.Vector3(
        targetPos.x * 0.48,
        targetPos.y * 0.22 - 0.12,
        targetPos.z * 0.48
      );
      const waistPoint = new THREE.Vector3(
        targetPos.x * 0.07 + gatheredCenter.x,
        gatheredCenter.y,
        targetPos.z * 0.07 + gatheredCenter.z
      );

      const curve = new THREE.CatmullRomCurve3([
        bottomFlare,
        waistPoint,
        midPoint,
        targetPos.clone().sub(outwardDir.clone().multiplyScalar(0.05))
      ]);
      const radius = (item.type === 'rose' || item.type === 'lotus') ? 0.024 : 0.015;
      const stemMesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 14, radius, 6, false),
        stemMat
      );
      stemsGroup.add(stemMesh);
    });

    // Even 360-degree two-tier collar foliage around the bouquet
    const collarLeaves = 24;
    for (let l = 0; l < collarLeaves; l++) {
      const angle = (l / collarLeaves) * Math.PI * 2;
      const tier = l % 2;
      const leafPivot = new THREE.Group();
      leafPivot.position.set(
        Math.cos(angle) * (0.44 + tier * 0.14),
        0.18 + tier * 0.20,
        Math.sin(angle) * (0.44 + tier * 0.14)
      );
      leafPivot.rotation.y = -angle + Math.PI / 2;

      const leaf = new THREE.Mesh(sharedGeos.foliageLeaf, leafMat);
      leaf.rotation.x = -0.94 - (l % 3) * 0.10;
      leaf.scale.setScalar(0.96 + (l % 3) * 0.12);
      leafPivot.add(leaf);
      stemsGroup.add(leafPivot);
    }

    // 12 arching Myrtle sprigs woven 360 degrees around the bouquet
    const myrtleCount = 12;
    for (let m = 0; m < myrtleCount; m++) {
      const angle = ((m + 0.5) / myrtleCount) * Math.PI * 2;
      const tier = m % 2;
      const sprig = createMyrtleSprig(textures, sharedGeos, m * 1.7);
      const r = 0.54 + tier * 0.14;
      sprig.position.set(
        Math.cos(angle) * r,
        0.16 + tier * 0.18,
        Math.sin(angle) * r
      );
      sprig.rotation.y = -angle + Math.PI / 2;
      sprig.rotation.x = 0.42 + tier * 0.16;
      sprig.scale.setScalar(0.92 + (m % 3) * 0.08);
      stemsGroup.add(sprig);
    }

    // Symmetrical 360-degree midnight-silk wrap collar
    const wrapMat = new THREE.MeshPhysicalMaterial({
      color: 0x10142c,
      emissive: 0x0b1630,
      emissiveIntensity: 0.16,
      roughness: 0.48,
      sheen: 0.55,
      sheenColor: new THREE.Color(0x38bdf8),
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide
    });
    const wrapCone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.02, 0.18, 1.38, 32, 1, true),
      wrapMat
    );
    wrapCone.position.set(0, -0.13, 0);
    stemsGroup.add(wrapCone);

    // Satin ribbon band + symmetric bow around the waist
    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0e7490,
      emissiveIntensity: 0.22,
      roughness: 0.30,
      metalness: 0.18,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xe0f2fe)
    });
    const ribbonBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.195, 0.032, 10, 28),
      ribbonMat
    );
    ribbonBand.rotation.x = Math.PI / 2;
    ribbonBand.position.set(0, -0.80, 0);
    stemsGroup.add(ribbonBand);

    for (let side of [-1, 1]) {
      const bowLoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.10, 0.02, 8, 18),
        ribbonMat
      );
      bowLoop.position.set(side * 0.12, -0.80, 0.21);
      bowLoop.rotation.set(0.25, side * 0.35, side * 0.4);
      bowLoop.scale.set(1.2, 0.7, 1);
      stemsGroup.add(bowLoop);

      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.03, -0.82, 0.20),
        new THREE.Vector3(side * 0.11, -1.04, 0.25),
        new THREE.Vector3(side * 0.15, -1.24, 0.21)
      ]);
      const tailMesh = new THREE.Mesh(
        new THREE.TubeGeometry(tailCurve, 8, 0.018, 5, false),
        ribbonMat
      );
      stemsGroup.add(tailMesh);
    }

    bouquetRoot.add(stemsGroup);
    bouquetRoot.add(bloomsGroup);

    return {
      root: bouquetRoot,
      bloomsGroup: bloomsGroup,
      stemsGroup: stemsGroup,
      flowers: flowers
    };
  };
})(window);
