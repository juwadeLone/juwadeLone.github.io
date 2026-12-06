(function (global) {
  'use strict';

  var ns = (global.GingerbreadVillage = global.GingerbreadVillage || {});

  function tagInteractable(obj, type, id, name) {
    obj.userData.interactType = type;
    obj.userData.interactId = id;
    obj.userData.interactName = name || id;
    obj.traverse(function (child) {
      child.userData.interactType = type;
      child.userData.interactId = id;
      child.userData.interactName = name || id;
    });
  }

  function createSharedMaterials() {
    var THREE = global.THREE;
    var T = ns.Textures;

    var snowPair = T.createSnowPair();
    var cobblePair = T.createCobblePair();
    var icePair = T.createIcePair();
    var candyTex = T.createCandyStripeTexture('#d9343b', '#fff9f2', '#2d8a64');
    var mintTex = T.createCandyStripeTexture('#e63946', '#ffffff', null);
    var woodTex = T.createWoodBaseTexture();
    var clockTex = T.createClockFaceTexture();
    var droidTex = T.createDroidPlaqueTexture();
    var plaqueTex = T.createBrassPlaqueTexture('GINGERBREAD VILLAGE');
    var awningRedTex = T.createStripedAwningTexture('#c92a35', '#fff8ee', '#f0be59');
    var awningGreenTex = T.createStripedAwningTexture('#1d6b4c', '#fff8ee', '#c92a35');
    var awningGoldTex = T.createStripedAwningTexture('#d9822b', '#fff8ee', '#8b1e24');
    var lolliRedTex = T.createLollipopSwirlTexture('#e63946', '#fff9f2');
    var lolliMintTex = T.createLollipopSwirlTexture('#2a9d8f', '#fff9f2');
    var lolliBerryTex = T.createLollipopSwirlTexture('#9b5de5', '#fff9f2');

    return {
      snow: new THREE.MeshStandardMaterial({
        color: 0xdce7f5,
        map: snowPair.map,
        bumpMap: snowPair.bumpMap,
        bumpScale: 0.06,
        roughness: 0.9,
        metalness: 0.01
      }),
      icing: new THREE.MeshPhysicalMaterial({
        color: 0xf7f0e6,
        roughness: 0.46,
        metalness: 0.0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3
      }),
      icicle: new THREE.MeshStandardMaterial({
        color: 0xd9f2ff,
        roughness: 0.16,
        metalness: 0.12,
        transparent: true,
        opacity: 0.8
      }),
      cobble: new THREE.MeshStandardMaterial({
        map: cobblePair.map,
        bumpMap: cobblePair.bumpMap,
        bumpScale: 0.08,
        roughness: 0.72,
        metalness: 0.04
      }),
      ice: new THREE.MeshPhysicalMaterial({
        map: icePair.map,
        bumpMap: icePair.bumpMap,
        bumpScale: 0.03,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: 0.9
      }),
      candyCane: new THREE.MeshPhysicalMaterial({
        map: candyTex,
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18
      }),
      peppermint: new THREE.MeshPhysicalMaterial({
        map: mintTex,
        roughness: 0.22,
        clearcoat: 0.7,
        clearcoatRoughness: 0.15
      }),
      wood: new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.58,
        metalness: 0.08
      }),
      brass: new THREE.MeshStandardMaterial({
        color: 0xf0be59,
        roughness: 0.28,
        metalness: 0.82
      }),
      darkIron: new THREE.MeshStandardMaterial({
        color: 0x222730,
        roughness: 0.48,
        metalness: 0.72
      }),
      pine: new THREE.MeshStandardMaterial({
        color: 0x1b5c41,
        roughness: 0.78,
        metalness: 0.02
      }),
      pineDark: new THREE.MeshStandardMaterial({
        color: 0x134530,
        roughness: 0.82,
        metalness: 0.02
      }),
      trunk: new THREE.MeshStandardMaterial({
        color: 0x5c331a,
        roughness: 0.88
      }),
      clockFace: new THREE.MeshStandardMaterial({
        map: clockTex,
        emissive: 0xffd796,
        emissiveMap: clockTex,
        emissiveIntensity: 0.45,
        roughness: 0.4
      }),
      droidPlaque: new THREE.MeshStandardMaterial({
        map: droidTex,
        roughness: 0.35,
        metalness: 0.15
      }),
      redPaint: new THREE.MeshPhysicalMaterial({
        color: 0xc92a35,
        roughness: 0.28,
        metalness: 0.2,
        clearcoat: 0.55
      }),
      greenPaint: new THREE.MeshPhysicalMaterial({
        color: 0x247a58,
        roughness: 0.32,
        metalness: 0.15,
        clearcoat: 0.4
      }),
      goldGlow: new THREE.MeshStandardMaterial({
        color: 0xffdf80,
        emissive: 0xffb946,
        emissiveIntensity: 1.5,
        roughness: 0.25
      }),
      warmWindow: new THREE.MeshStandardMaterial({
        color: 0xffe8ad,
        emissive: 0xffb045,
        emissiveIntensity: 1.45,
        roughness: 0.25
      }),
      brassPlaque: new THREE.MeshStandardMaterial({
        map: plaqueTex,
        roughness: 0.3,
        metalness: 0.65
      }),
      awningRed: new THREE.MeshStandardMaterial({
        map: awningRedTex,
        roughness: 0.55,
        metalness: 0.04
      }),
      awningGreen: new THREE.MeshStandardMaterial({
        map: awningGreenTex,
        roughness: 0.55,
        metalness: 0.04
      }),
      awningGold: new THREE.MeshStandardMaterial({
        map: awningGoldTex,
        roughness: 0.55,
        metalness: 0.04
      }),
      lollipopMats: [
        new THREE.MeshPhysicalMaterial({
          map: lolliRedTex,
          roughness: 0.18,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12
        }),
        new THREE.MeshPhysicalMaterial({
          map: lolliMintTex,
          roughness: 0.18,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12
        }),
        new THREE.MeshPhysicalMaterial({
          map: lolliBerryTex,
          roughness: 0.18,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12
        })
      ],
      reindeerCoat: new THREE.MeshStandardMaterial({
        color: 0x8d5524,
        roughness: 0.82
      }),
      reindeerLight: new THREE.MeshStandardMaterial({
        color: 0xdcb486,
        roughness: 0.8
      }),
      gingerbreadPresets: [
        createCookieMat('#a75c2e', 101),
        createCookieMat('#b56838', 102),
        createCookieMat('#964e24', 103),
        createCookieMat('#ae6131', 104),
        createCookieMat('#9e552b', 105)
      ],
      roofPresets: [
        createRoofMat('#78371c', 'rgba(230, 57, 70, 0.22)', 201),
        createRoofMat('#693018', 'rgba(42, 157, 143, 0.22)', 202),
        createRoofMat('#5b2813', 'rgba(244, 162, 97, 0.22)', 203),
        createRoofMat('#72351b', 'rgba(214, 40, 40, 0.22)', 204),
        createRoofMat('#632f17', 'rgba(90, 155, 210, 0.22)', 205)
      ]
    };
  }

  function createCookieMat(hex, seed) {
    var THREE = global.THREE;
    var pair = ns.Textures.createGingerbreadPair(hex, 'rgba(62, 24, 7, 0.38)', seed);
    return new THREE.MeshStandardMaterial({
      map: pair.map,
      bumpMap: pair.bumpMap,
      bumpScale: 0.05,
      roughness: 0.78,
      metalness: 0.02
    });
  }

  function createRoofMat(hex, accentRgba, seed) {
    var THREE = global.THREE;
    var pair = ns.Textures.createRoofTilePair(hex, accentRgba, seed);
    return new THREE.MeshStandardMaterial({
      map: pair.map,
      bumpMap: pair.bumpMap,
      bumpScale: 0.08,
      roughness: 0.68,
      metalness: 0.03
    });
  }

  // Helper: create a scalloped icing trim along a line
  function addIcingBeads(parent, x1, y1, z1, x2, y2, z2, count, radius, mat) {
    var THREE = global.THREE;
    var geo = new THREE.SphereGeometry(radius, 10, 8);
    for (var i = 0; i <= count; i++) {
      var t = count === 0 ? 0 : i / count;
      var bead = new THREE.Mesh(geo, mat);
      bead.position.set(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t,
        z1 + (z2 - z1) * t
      );
      bead.scale.set(1.05, 0.85, 1.05);
      bead.castShadow = true;
      bead.receiveShadow = true;
      parent.add(bead);
    }
  }

  // Helper: icicles under eaves
  function addIcicles(parent, x1, y1, z1, x2, y2, z2, count, mat) {
    var THREE = global.THREE;
    for (var i = 1; i < count; i++) {
      if (i % 2 !== 0 && i % 3 !== 0) continue;
      var t = i / count;
      var len = 0.16 + ((i * 37) % 10) * 0.018;
      var cone = new THREE.Mesh(new THREE.ConeGeometry(0.038, len, 6), mat);
      cone.position.set(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t - len * 0.5,
        z1 + (z2 - z1) * t
      );
      cone.rotation.x = Math.PI;
      parent.add(cone);
    }
  }

  // Helper: frosted glowing window with mullions + sill snow
  function createWindowUnit(w, h, windowMat, icingMat, frameMat) {
    var THREE = global.THREE;
    var group = new THREE.Group();

    var frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.1), icingMat);
    frame.castShadow = true;
    group.add(frame);

    var pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), windowMat);
    pane.position.z = 0.055;
    group.add(pane);

    // Cross mullions
    var barV = new THREE.Mesh(new THREE.BoxGeometry(0.055, h + 0.02, 0.04), frameMat);
    barV.position.z = 0.065;
    group.add(barV);

    var barH = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.055, 0.04), frameMat);
    barH.position.z = 0.065;
    group.add(barH);

    // Window sill snow pillow
    var sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.09, 0.18), icingMat);
    sill.position.set(0, -h * 0.5 - 0.07, 0.05);
    sill.castShadow = true;
    group.add(sill);

    return group;
  }

  // Helper: festive wreath on door
  function createWreath(pineMat, berryMat) {
    var THREE = global.THREE;
    var group = new THREE.Group();
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), pineMat);
    group.add(ring);

    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      var berry = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), berryMat);
      berry.position.set(Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0.04);
      group.add(berry);
    }
    return group;
  }

  // Helper: colorful gumdrop candy piece
  function createGumdrop(colorHex) {
    var THREE = global.THREE;
    var geo = new THREE.SphereGeometry(0.11, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65);
    var mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.28,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  // Build 1 of 5 distinct luxury gingerbread cottages (or placed mini cottage)
  function buildGingerbreadHouse(cfg, mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var RoundedBoxGeometry = ADDONS.RoundedBoxGeometry;

    var root = new THREE.Group();
    var w = cfg.width || 2.8;
    var h = cfg.height || 2.1;
    var d = cfg.depth || 2.4;
    var roofH = cfg.roofHeight || 1.45;
    var idx = cfg.index || 0;

    var cookieMat = mats.gingerbreadPresets[idx % mats.gingerbreadPresets.length];
    var roofMat = mats.roofPresets[idx % mats.roofPresets.length];

    // Per-house glowing window material so toggling lights works independently
    var windowMat = new THREE.MeshStandardMaterial({
      color: cfg.lit ? 0xffe6a6 : 0x3a4d66,
      emissive: cfg.lit ? 0xffae42 : 0x0e1828,
      emissiveIntensity: cfg.lit ? 1.55 : 0.15,
      roughness: 0.25
    });

    // Snow foundation plinth
    var plinth = new THREE.Mesh(
      new RoundedBoxGeometry(w + 0.55, 0.26, d + 0.65, 3, 0.1),
      mats.icing
    );
    plinth.position.y = 0.12;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    root.add(plinth);

    // Main baked gingerbread walls
    var wallGeo = new RoundedBoxGeometry(w, h, d, 4, 0.12);
    var wall = new THREE.Mesh(wallGeo, cookieMat);
    wall.position.y = 0.24 + h * 0.5;
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);

    // Corner candy-cane pillars
    var pillarGeo = new THREE.CylinderGeometry(0.11, 0.11, h + 0.04, 12);
    var corners = [
      [-w * 0.5, -d * 0.5],
      [w * 0.5, -d * 0.5],
      [-w * 0.5, d * 0.5],
      [w * 0.5, d * 0.5]
    ];
    for (var c = 0; c < corners.length; c++) {
      var pillar = new THREE.Mesh(pillarGeo, mats.candyCane);
      pillar.position.set(corners[c][0], 0.24 + h * 0.5, corners[c][1]);
      pillar.castShadow = true;
      root.add(pillar);
    }

    // Gable triangular walls (front + back)
    var gableShape = new THREE.Shape();
    gableShape.moveTo(-w * 0.5, 0);
    gableShape.lineTo(w * 0.5, 0);
    gableShape.lineTo(0, roofH);
    gableShape.closePath();

    var gableGeo = new THREE.ExtrudeGeometry(gableShape, {
      depth: d - 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    gableGeo.translate(0, 0, -(d - 0.08) * 0.5);
    var gableMesh = new THREE.Mesh(gableGeo, cookieMat);
    gableMesh.position.y = 0.22 + h;
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    root.add(gableMesh);

    // Sloped cookie roof panels with overhang
    var overhangX = 0.34;
    var overhangZ = 0.36;
    var slopeRun = w * 0.5 + overhangX;
    var slopeLen = Math.hypot(slopeRun, roofH + overhangX * (roofH / (w * 0.5)));
    var slopeAngle = Math.atan2(roofH, w * 0.5);

    var panelGeo = new RoundedBoxGeometry(slopeLen, 0.16, d + overhangZ * 2, 3, 0.05);
    var leftRoof = new THREE.Mesh(panelGeo, roofMat);
    leftRoof.position.set(-slopeRun * 0.5 + overhangX * 0.08, 0.24 + h + roofH * 0.5 - 0.04, 0);
    leftRoof.rotation.z = slopeAngle;
    leftRoof.castShadow = true;
    leftRoof.receiveShadow = true;
    root.add(leftRoof);

    var rightRoof = new THREE.Mesh(panelGeo, roofMat);
    rightRoof.position.set(slopeRun * 0.5 - overhangX * 0.08, 0.24 + h + roofH * 0.5 - 0.04, 0);
    rightRoof.rotation.z = -slopeAngle;
    rightRoof.castShadow = true;
    rightRoof.receiveShadow = true;
    root.add(rightRoof);

    // Thick whipped icing ridge cap along the top
    var ridgeCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, d + overhangZ * 2 + 0.12, 12),
      mats.icing
    );
    ridgeCap.rotation.x = Math.PI * 0.5;
    ridgeCap.position.set(0, 0.24 + h + roofH + 0.05, 0);
    ridgeCap.castShadow = true;
    root.add(ridgeCap);

    // Roof snow blanket cap (thick frosting sheet on top)
    var snowPanelGeo = new RoundedBoxGeometry(slopeLen * 0.94, 0.12, d + overhangZ * 2 - 0.08, 3, 0.05);
    var leftSnow = new THREE.Mesh(snowPanelGeo, mats.icing);
    leftSnow.position.copy(leftRoof.position).add(new THREE.Vector3(-Math.sin(slopeAngle) * 0.09, Math.cos(slopeAngle) * 0.09, 0));
    leftSnow.rotation.z = slopeAngle;
    leftSnow.receiveShadow = true;
    root.add(leftSnow);

    var rightSnow = new THREE.Mesh(snowPanelGeo, mats.icing);
    rightSnow.position.copy(rightRoof.position).add(new THREE.Vector3(Math.sin(slopeAngle) * 0.09, Math.cos(slopeAngle) * 0.09, 0));
    rightSnow.rotation.z = -slopeAngle;
    rightSnow.receiveShadow = true;
    root.add(rightSnow);

    // Scalloped icing piping beads along front and back eaves + gable edges
    var frontZ = d * 0.5 + overhangZ;
    var backZ = -d * 0.5 - overhangZ;
    var eaveY = 0.24 + h - (overhangX * (roofH / (w * 0.5))) + 0.02;
    var eaveX = w * 0.5 + overhangX - 0.06;
    var apexY = 0.24 + h + roofH + 0.05;

    addIcingBeads(root, -eaveX, eaveY, frontZ, 0, apexY, frontZ, 9, 0.095, mats.icing);
    addIcingBeads(root, 0, apexY, frontZ, eaveX, eaveY, frontZ, 9, 0.095, mats.icing);
    addIcingBeads(root, -eaveX, eaveY, backZ, 0, apexY, backZ, 8, 0.09, mats.icing);
    addIcingBeads(root, 0, apexY, backZ, eaveX, eaveY, backZ, 8, 0.09, mats.icing);

    // Side eaves icing + icicles
    addIcingBeads(root, -eaveX, eaveY, -d * 0.5 - 0.22, -eaveX, eaveY, d * 0.5 + 0.22, 8, 0.085, mats.icing);
    addIcingBeads(root, eaveX, eaveY, -d * 0.5 - 0.22, eaveX, eaveY, d * 0.5 + 0.22, 8, 0.085, mats.icing);
    addIcicles(root, -eaveX, eaveY - 0.05, -d * 0.45, -eaveX, eaveY - 0.05, d * 0.45, 7, mats.icicle);
    addIcicles(root, eaveX, eaveY - 0.05, -d * 0.45, eaveX, eaveY - 0.05, d * 0.45, 7, mats.icicle);

    // Festive colorful roof string lights (along front gable)
    var bulbColors = [0xff595e, 0xffca3a, 0x8ac926, 0x3a86ff, 0xff924c];
    var houseBulbs = [];
    for (var b = 1; b <= 10; b++) {
      var side = b <= 5 ? -1 : 1;
      var frac = b <= 5 ? b / 5.5 : (b - 5) / 5.5;
      var bx = side * eaveX * (1 - frac);
      var by = eaveY + (apexY - eaveY) * frac - 0.11;
      var col = bulbColors[(b + idx) % bulbColors.length];
      var bulbMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: cfg.lit ? 1.8 : 0.25,
        roughness: 0.25
      });
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), bulbMat);
      bulb.position.set(bx, by, frontZ + 0.03);
      root.add(bulb);
      houseBulbs.push({ mesh: bulb, mat: bulbMat, baseColor: col, phase: b * 0.7 + idx });
    }

    // Front arched cookie door + wreath + step
    var doorZ = d * 0.5 + 0.03;
    var doorW = 0.64;
    var doorH = 1.06;
    var doorFrame = new THREE.Mesh(
      new RoundedBoxGeometry(doorW + 0.16, doorH + 0.12, 0.12, 3, 0.05),
      mats.icing
    );
    doorFrame.position.set(0, 0.24 + doorH * 0.5, doorZ);
    root.add(doorFrame);

    var doorBody = new THREE.Mesh(
      new RoundedBoxGeometry(doorW, doorH, 0.14, 3, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x572611, roughness: 0.72 })
    );
    doorBody.position.set(0, 0.24 + doorH * 0.5, doorZ + 0.01);
    root.add(doorBody);

    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mats.brass);
    knob.position.set(0.18, 0.72, doorZ + 0.1);
    root.add(knob);

    var wreath = createWreath(mats.pine, mats.redPaint);
    wreath.position.set(0, 1.04, doorZ + 0.09);
    root.add(wreath);

    // Front snow doorstep
    var step = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.14, 0.55, 2, 0.05), mats.icing);
    step.position.set(0, 0.18, d * 0.5 + 0.34);
    step.receiveShadow = true;
    root.add(step);

    // Front windows (left & right of door)
    var winOffset = Math.max(0.78, w * 0.29);
    var winL = createWindowUnit(0.56, 0.58, windowMat, mats.icing, cookieMat);
    winL.position.set(-winOffset, 0.24 + h * 0.56, doorZ);
    root.add(winL);

    var winR = createWindowUnit(0.56, 0.58, windowMat, mats.icing, cookieMat);
    winR.position.set(winOffset, 0.24 + h * 0.56, doorZ);
    root.add(winR);

    // Side windows
    var sideWinL = createWindowUnit(0.62, 0.56, windowMat, mats.icing, cookieMat);
    sideWinL.rotation.y = -Math.PI * 0.5;
    sideWinL.position.set(-w * 0.5 - 0.03, 0.24 + h * 0.56, 0);
    root.add(sideWinL);

    var sideWinR = createWindowUnit(0.62, 0.56, windowMat, mats.icing, cookieMat);
    sideWinR.rotation.y = Math.PI * 0.5;
    sideWinR.position.set(w * 0.5 + 0.03, 0.24 + h * 0.56, 0);
    root.add(sideWinR);

    // Gable attic round window
    var atticRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 16), mats.icing);
    atticRing.position.set(0, 0.24 + h + roofH * 0.42, d * 0.5 + 0.04);
    root.add(atticRing);
    var atticGlass = new THREE.Mesh(new THREE.CircleGeometry(0.21, 16), windowMat);
    atticGlass.position.set(0, 0.24 + h + roofH * 0.42, d * 0.5 + 0.05);
    root.add(atticGlass);

    // Chimney with icing rim
    var chimX = w * 0.28;
    var chimY = 0.24 + h + roofH * 0.62;
    var chimZ = -d * 0.16;
    var chimney = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.92, 0.42, 2, 0.04), cookieMat);
    chimney.position.set(chimX, chimY, chimZ);
    chimney.castShadow = true;
    root.add(chimney);

    var chimCap = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.14, 0.52, 2, 0.05), mats.icing);
    chimCap.position.set(chimX, chimY + 0.48, chimZ);
    root.add(chimCap);

    // Warm interior spill light onto front snow
    var porchLight = new THREE.PointLight(0xff9b40, cfg.lit ? 1.75 : 0, 5.5, 1.8);
    porchLight.position.set(0, 1.45, d * 0.5 + 1.05);
    root.add(porchLight);

    // --- Architectural style signatures ---
    var clockHands = null;
    var spinningSign = null;

    if (cfg.style === 'bakery') {
      // Striped peppermint awning above front door/windows + spinning peppermint roof wheel
      var awning = new THREE.Mesh(
        new RoundedBoxGeometry(w * 0.86, 0.1, 0.62, 2, 0.04),
        mats.peppermint
      );
      awning.position.set(0, 1.56, d * 0.5 + 0.3);
      awning.rotation.x = 0.36;
      awning.castShadow = true;
      root.add(awning);

      // Roof peppermint wheel sign
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), mats.icing);
      post.position.set(0, apexY + 0.2, 0.2);
      root.add(post);

      var wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), mats.peppermint);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(0, apexY + 0.55, 0.2);
      wheel.castShadow = true;
      root.add(wheel);
      spinningSign = wheel;

      // Shop sign plaque
      var signTex = ns.Textures.createShopSignTexture('BAKERY', '#8b1e24', '#fff6e6');
      var signMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.42, 0.08),
        new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
      );
      signMesh.position.set(0, 1.86, d * 0.5 + 0.14);
      root.add(signMesh);
    } else if (cfg.style === 'toyshop') {
      // Roof gumdrop candy array + stacked gift boxes by front door
      var gdColors = [0xe63946, 0x2a9d8f, 0xffbe0b, 0x8338ec, 0xff006e];
      for (var g = 0; g < 6; g++) {
        var gd = createGumdrop(gdColors[g % gdColors.length]);
        gd.position.set(-0.7 + (g % 3) * 0.36, 0.24 + h + roofH * 0.52 + (g >= 3 ? 0.32 : 0), d * 0.24 - (g >= 3 ? 0.35 : 0));
        root.add(gd);
      }
      // Gift boxes outside
      var box1 = buildGiftBox(0.38, 0xc92a35, 0xffd166, mats);
      box1.position.set(-0.82, 0.24, d * 0.5 + 0.36);
      box1.rotation.y = 0.3;
      root.add(box1);

      var box2 = buildGiftBox(0.28, 0x2a9d8f, 0xfff8f0, mats);
      box2.position.set(0.84, 0.24, d * 0.5 + 0.32);
      box2.rotation.y = -0.25;
      root.add(box2);
    } else if (cfg.style === 'clockhouse') {
      // Clock tower bell-cupola + glowing clockface with moving hands
      var towerBase = new THREE.Mesh(new RoundedBoxGeometry(1.36, 1.15, 1.25, 3, 0.08), cookieMat);
      towerBase.position.set(0, apexY + 0.35, 0);
      towerBase.castShadow = true;
      root.add(towerBase);

      var towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.06, 1.15, 4), roofMat);
      towerRoof.rotation.y = Math.PI * 0.25;
      towerRoof.position.set(0, apexY + 1.48, 0);
      towerRoof.castShadow = true;
      root.add(towerRoof);

      var towerSnow = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), mats.icing);
      towerSnow.rotation.y = Math.PI * 0.25;
      towerSnow.position.set(0, apexY + 1.75, 0);
      root.add(towerSnow);

      var starFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), mats.goldGlow);
      starFinial.position.set(0, apexY + 2.22, 0);
      root.add(starFinial);

      // Clock dial on tower front
      var clockBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 24), mats.brass);
      clockBacking.rotation.x = Math.PI * 0.5;
      clockBacking.position.set(0, apexY + 0.42, 0.64);
      root.add(clockBacking);

      var dial = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), mats.clockFace);
      dial.position.set(0, apexY + 0.42, 0.7);
      root.add(dial);

      var hourPivot = new THREE.Group();
      hourPivot.position.set(0, apexY + 0.42, 0.72);
      var hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.18, 0.02), mats.darkIron);
      hourHand.position.y = 0.08;
      hourPivot.add(hourHand);
      root.add(hourPivot);

      var minPivot = new THREE.Group();
      minPivot.position.set(0, apexY + 0.42, 0.73);
      var minHand = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.26, 0.02), mats.darkIron);
      minHand.position.y = 0.11;
      minPivot.add(minHand);
      root.add(minPivot);

      clockHands = { hour: hourPivot, minute: minPivot };
    } else if (cfg.style === 'cafe') {
      // Giant Cocoa Mug sculpture on roof + cozy cocoa sign
      var mug = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.55, 18), mats.redPaint);
      mug.position.set(-0.32, apexY + 0.26, 0.18);
      mug.castShadow = true;
      root.add(mug);

      var mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 8, 14, Math.PI), mats.redPaint);
      mugHandle.rotation.z = -Math.PI * 0.5;
      mugHandle.position.set(0.06, apexY + 0.26, 0.18);
      root.add(mugHandle);

      var cocoaTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0x3b1b0e, roughness: 0.3 })
      );
      cocoaTop.position.set(-0.32, apexY + 0.52, 0.18);
      root.add(cocoaTop);

      // Marshmallows floating in giant mug
      for (var m = 0; m < 3; m++) {
        var marsh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.1, 10), mats.icing);
        marsh.position.set(-0.42 + m * 0.11, apexY + 0.56, 0.13 + (m % 2) * 0.1);
        marsh.rotation.z = (m - 1) * 0.2;
        root.add(marsh);
      }

      var cafeTex = ns.Textures.createShopSignTexture('COCOA', '#3a1a0d', '#ffd796');
      var cafeSign = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 0.38, 0.08),
        new THREE.MeshStandardMaterial({ map: cafeTex, roughness: 0.4 })
      );
      cafeSign.position.set(0, 1.84, d * 0.5 + 0.12);
      root.add(cafeSign);
    } else if (cfg.style === 'chalet') {
      // Side cinnamon log stack + glowing star finial on front gable
      for (var row = 0; row < 3; row++) {
        for (var col = 0; col < 3 - row; col++) {
          var log = new THREE.Mesh(
            new THREE.CylinderGeometry(0.075, 0.075, 0.72, 10),
            new THREE.MeshStandardMaterial({ color: 0x733a1d, roughness: 0.75 })
          );
          log.rotation.x = Math.PI * 0.5;
          log.position.set(-w * 0.5 - 0.26 + col * 0.15 + row * 0.075, 0.28 + row * 0.13, 0.25);
          log.castShadow = true;
          root.add(log);
        }
      }
      var chaletStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.goldGlow);
      chaletStar.position.set(0, apexY + 0.22, frontZ - 0.18);
      root.add(chaletStar);
    }

    var houseApi = {
      id: cfg.id,
      name: cfg.name,
      root: root,
      lit: Boolean(cfg.lit),
      windowMat: windowMat,
      porchLight: porchLight,
      bulbs: houseBulbs,
      chimneyLocalPos: new THREE.Vector3(chimX, chimY + 0.58, chimZ),
      clockHands: clockHands,
      spinningSign: spinningSign,
      setLit: function (nextLit) {
        houseApi.lit = Boolean(nextLit);
        windowMat.color.setHex(houseApi.lit ? 0xffe6a6 : 0x3a4d66);
        windowMat.emissive.setHex(houseApi.lit ? 0xffae42 : 0x0e1828);
        windowMat.emissiveIntensity = houseApi.lit ? 1.55 : 0.15;
        porchLight.intensity = houseApi.lit ? 1.75 : 0;
        for (var k = 0; k < houseBulbs.length; k++) {
          houseBulbs[k].mat.emissiveIntensity = houseApi.lit ? 1.8 : 0.2;
        }
      }
    };

    tagInteractable(root, 'house', cfg.id, cfg.name);
    return houseApi;
  }

  function buildGiftBox(size, boxColorHex, ribbonColorHex, mats) {
    var THREE = global.THREE;
    var g = new THREE.Group();
    var boxMat = new THREE.MeshPhysicalMaterial({
      color: boxColorHex,
      roughness: 0.35,
      clearcoat: 0.35
    });
    var ribMat = new THREE.MeshStandardMaterial({
      color: ribbonColorHex,
      roughness: 0.3,
      metalness: 0.2
    });

    var box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.85, size), boxMat);
    box.position.y = size * 0.425;
    box.castShadow = true;
    box.receiveShadow = true;
    g.add(box);

    var r1 = new THREE.Mesh(new THREE.BoxGeometry(size + 0.03, size * 0.87, size * 0.18), ribMat);
    r1.position.y = size * 0.425;
    g.add(r1);

    var r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.18, size * 0.87, size + 0.03), ribMat);
    r2.position.y = size * 0.425;
    g.add(r2);

    var bow = new THREE.Mesh(new THREE.TorusKnotGeometry(size * 0.14, size * 0.04, 24, 6), ribMat);
    bow.position.y = size * 0.92;
    bow.scale.set(1, 0.55, 1);
    g.add(bow);

    return g;
  }

  // Hero central Christmas Tree with spiral lights & presents
  function buildHeroChristmasTree(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1.0, 12), mats.trunk);
    trunk.position.y = 0.5;
    trunk.castShadow = true;
    root.add(trunk);

    var layers = [
      { r: 2.05, h: 1.85, y: 1.55 },
      { r: 1.65, h: 1.65, y: 2.55 },
      { r: 1.3, h: 1.45, y: 3.48 },
      { r: 0.95, h: 1.25, y: 4.32 },
      { r: 0.62, h: 1.05, y: 5.08 }
    ];

    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      var coneGeo = new THREE.ConeGeometry(L.r, L.h, 14, 2);
      var conePos = coneGeo.attributes.position;
      for (var v = 0; v < conePos.count; v++) {
        var vy = conePos.getY(v);
        if (vy < -L.h * 0.35) {
          var vx = conePos.getX(v);
          var vz = conePos.getZ(v);
          var ang = Math.atan2(vz, vx);
          var flute = 1 + 0.08 * Math.sin(ang * 7 + i);
          conePos.setX(v, vx * flute);
          conePos.setZ(v, vz * flute);
        }
      }
      coneGeo.computeVertexNormals();
      var cone = new THREE.Mesh(coneGeo, i % 2 === 0 ? mats.pine : mats.pineDark);
      cone.position.y = L.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      root.add(cone);

      // Soft snow pillows dotted around bough tips instead of a flat white lid
      var puffCount = 7 + (layers.length - i);
      for (var sp = 0; sp < puffCount; sp++) {
        var sa = (sp / puffCount) * Math.PI * 2 + i * 0.4;
        var sr = L.r * 0.72;
        var puff = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (sp % 2) * 0.04, 8, 6), mats.icing);
        puff.scale.set(1.3, 0.52, 1.1);
        puff.position.set(Math.cos(sa) * sr, L.y - L.h * 0.28, Math.sin(sa) * sr);
        root.add(puff);
      }
    }

    // Spiral glowing bulbs around the tree
    var bulbs = [];
    var bulbColors = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ed99, 0xff9f1c];
    var totalBulbs = 38;
    for (var b = 0; b < totalBulbs; b++) {
      var t = b / (totalBulbs - 1);
      var y = 0.95 + t * 4.25;
      var radius = (1 - t * 0.82) * 1.92;
      var angle = t * Math.PI * 10;
      var col = bulbColors[b % bulbColors.length];
      var bMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.75,
        roughness: 0.2
      });
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), bMat);
      bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      root.add(bulb);
      bulbs.push({ mat: bMat, phase: b * 0.45 });
    }

    // Glowing Star on top
    var star = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mats.goldGlow);
    star.position.y = 5.82;
    star.scale.set(1, 1.35, 0.55);
    root.add(star);

    var starHalo = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mats.goldGlow);
    starHalo.position.y = 5.82;
    starHalo.rotation.z = Math.PI * 0.25;
    starHalo.scale.set(0.95, 1.2, 0.5);
    root.add(starHalo);

    var treeLight = new THREE.PointLight(0xffc966, 2.5, 10, 1.7);
    treeLight.position.set(0, 3.6, 0);
    root.add(treeLight);

    // Presents around the base
    var giftColors = [
      [0xc92a35, 0xffd166],
      [0x2a9d8f, 0xfff8f0],
      [0x3a86ff, 0xffbe0b],
      [0x9b5de5, 0xfee440],
      [0xe76f51, 0xfff8f0]
    ];
    for (var p = 0; p < 7; p++) {
      var ga = (p / 7) * Math.PI * 2 + 0.3;
      var gr = 1.45 + (p % 2) * 0.32;
      var pair = giftColors[p % giftColors.length];
      var gift = buildGiftBox(0.36 + (p % 3) * 0.08, pair[0], pair[1], mats);
      gift.position.set(Math.cos(ga) * gr, 0.02, Math.sin(ga) * gr);
      gift.rotation.y = ga + 0.5;
      root.add(gift);
    }

    return {
      root: root,
      bulbs: bulbs,
      star: star,
      starHalo: starHalo,
      treeLight: treeLight
    };
  }

  // Regular frosted pine tree with gumdrop ornaments
  function buildPineTree(scale, mats, seed) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;

    var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 0.65 * s, 8), mats.trunk);
    trunk.position.y = 0.32 * s;
    trunk.castShadow = true;
    root.add(trunk);

    var tiers = [
      { r: 0.98 * s, h: 1.15 * s, y: 0.92 * s },
      { r: 0.76 * s, h: 1.0 * s, y: 1.55 * s },
      { r: 0.52 * s, h: 0.85 * s, y: 2.12 * s }
    ];
    for (var i = 0; i < tiers.length; i++) {
      var t = tiers[i];
      var pGeo = new THREE.ConeGeometry(t.r, t.h, 10);
      var cone = new THREE.Mesh(pGeo, i === 1 ? mats.pineDark : mats.pine);
      cone.position.y = t.y;
      cone.rotation.y = i * 0.35 + (seed || 0);
      cone.castShadow = true;
      cone.receiveShadow = true;
      root.add(cone);

      if (i === tiers.length - 1) {
        var crownSnow = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.48, t.h * 0.42, 10), mats.icing);
        crownSnow.position.y = t.y + t.h * 0.31;
        crownSnow.rotation.y = cone.rotation.y;
        root.add(crownSnow);
      } else {
        for (var sp = 0; sp < 5; sp++) {
          var sa = (sp / 5) * Math.PI * 2 + i + (seed || 0);
          var puff = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 7, 6), mats.icing);
          puff.scale.set(1.2, 0.5, 1.1);
          puff.position.set(Math.cos(sa) * t.r * 0.68, t.y - t.h * 0.26, Math.sin(sa) * t.r * 0.68);
          root.add(puff);
        }
      }
    }

    // Tiny ornament gumdrops
    var ornColors = [0xff4d6d, 0xffd166, 0x4cc9f0];
    for (var o = 0; o < 5; o++) {
      var ang = (o * 2.1) + (seed || 0);
      var oy = (0.78 + o * 0.28) * s;
      var or = (0.74 - o * 0.11) * s;
      var orn = new THREE.Mesh(
        new THREE.SphereGeometry(0.065 * s, 8, 6),
        new THREE.MeshStandardMaterial({
          color: ornColors[o % ornColors.length],
          emissive: ornColors[o % ornColors.length],
          emissiveIntensity: 0.9
        })
      );
      orn.position.set(Math.cos(ang) * or, oy, Math.sin(ang) * or);
      root.add(orn);
    }

    return root;
  }

  // Candy-cane streetlamp with glowing warm lantern
  function buildStreetLamp(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.18, 10), mats.icing);
    base.position.y = 0.09;
    root.add(base);

    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.12, 0),
      new THREE.Vector3(0, 1.55, 0),
      new THREE.Vector3(0.08, 1.92, 0),
      new THREE.Vector3(0.3, 1.98, 0),
      new THREE.Vector3(0.42, 1.78, 0)
    ]);
    var post = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.06, 8, false), mats.candyCane);
    post.castShadow = true;
    root.add(post);

    var cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 6), mats.darkIron);
    cap.position.set(0.42, 1.72, 0);
    root.add(cap);

    var lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffb347,
      emissiveIntensity: 2.0,
      roughness: 0.2
    });
    var lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.22, 6), lanternMat);
    lantern.position.set(0.42, 1.54, 0);
    root.add(lantern);

    var glowTex = ns.Textures.createSoftSpriteTexture();
    var glowPoolMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xffb347,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var glowPool = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), glowPoolMat);
    glowPool.rotation.x = -Math.PI * 0.5;
    glowPool.position.set(0.42, 0.06, 0);
    root.add(glowPool);

    return { root: root, glowPoolMat: glowPoolMat, lanternMat: lanternMat };
  }

  // 3D Snowman with carrot nose, scarf, top hat & stick arms
  function buildSnowman(hatHex, scarfHex, scale, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;

    var snowBodyMat = mats.icing;
    var b1 = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 14, 12), snowBodyMat);
    b1.position.y = 0.36 * s;
    b1.castShadow = true;
    b1.receiveShadow = true;
    root.add(b1);

    var b2 = new THREE.Mesh(new THREE.SphereGeometry(0.31 * s, 14, 12), snowBodyMat);
    b2.position.y = 0.92 * s;
    b2.castShadow = true;
    root.add(b2);

    var b3 = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 14, 12), snowBodyMat);
    b3.position.y = 1.35 * s;
    b3.castShadow = true;
    root.add(b3);

    // Scarf
    var scarfMat = new THREE.MeshStandardMaterial({ color: scarfHex || '#e63946', roughness: 0.75 });
    var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22 * s, 0.06 * s, 8, 16), scarfMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.y = 1.15 * s;
    root.add(scarf);

    var tail = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.32 * s, 0.05 * s), scarfMat);
    tail.position.set(0.18 * s, 0.98 * s, 0.18 * s);
    tail.rotation.z = -0.25;
    root.add(tail);

    // Top hat
    var hatMat = new THREE.MeshStandardMaterial({ color: hatHex || '#264653', roughness: 0.65 });
    var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * s, 0.26 * s, 0.04 * s, 14), hatMat);
    brim.position.y = 1.53 * s;
    root.add(brim);

    var crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.18 * s, 0.28 * s, 14), hatMat);
    crown.position.y = 1.68 * s;
    crown.castShadow = true;
    root.add(crown);

    // Carrot nose
    var nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.045 * s, 0.22 * s, 8),
      new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.6 })
    );
    nose.rotation.x = Math.PI * 0.5;
    nose.position.set(0, 1.35 * s, 0.28 * s);
    root.add(nose);

    // Coal eyes & buttons
    var coalGeo = new THREE.SphereGeometry(0.028 * s, 6, 6);
    var eyeL = new THREE.Mesh(coalGeo, mats.darkIron);
    eyeL.position.set(-0.075 * s, 1.42 * s, 0.19 * s);
    root.add(eyeL);
    var eyeR = new THREE.Mesh(coalGeo, mats.darkIron);
    eyeR.position.set(0.075 * s, 1.42 * s, 0.19 * s);
    root.add(eyeR);

    for (var k = 0; k < 2; k++) {
      var btn = new THREE.Mesh(coalGeo, mats.darkIron);
      btn.position.set(0, (0.85 + k * 0.14) * s, 0.29 * s);
      root.add(btn);
    }

    // Twig arms
    var armGeo = new THREE.CylinderGeometry(0.02 * s, 0.025 * s, 0.48 * s, 6);
    var armL = new THREE.Mesh(armGeo, mats.trunk);
    armL.position.set(-0.38 * s, 0.98 * s, 0);
    armL.rotation.z = 1.1;
    root.add(armL);

    var armR = new THREE.Mesh(armGeo, mats.trunk);
    armR.position.set(0.38 * s, 0.98 * s, 0);
    armR.rotation.z = -1.1;
    root.add(armR);

    return root;
  }

  // J-shaped Candy Cane
  function buildCandyCane(scale, mats) {
    var THREE = global.THREE;
    var s = scale || 1;
    var pts = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 1.05 * s, 0),
      new THREE.Vector3(0.06 * s, 1.32 * s, 0),
      new THREE.Vector3(0.24 * s, 1.42 * s, 0),
      new THREE.Vector3(0.4 * s, 1.3 * s, 0),
      new THREE.Vector3(0.42 * s, 1.08 * s, 0)
    ];
    var curve = new THREE.CatmullRomCurve3(pts);
    var mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.085 * s, 10, false), mats.candyCane);
    mesh.castShadow = true;
    return mesh;
  }

  // 3D Gingerbread Arch Bridge spanning the frozen river
  function buildBridge(mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var root = new THREE.Group();
    var cookieMat = mats.gingerbreadPresets[2];

    // Arch shape extruded
    var shape = new THREE.Shape();
    shape.moveTo(-3.4, -0.5);
    shape.lineTo(3.4, -0.5);
    shape.lineTo(3.4, 0.55);
    shape.quadraticCurveTo(0, 1.38, -3.4, 0.55);
    shape.closePath();

    // Cut 3 arch openings
    var archCenters = [-2.0, 0, 2.0];
    var archRadii = [0.68, 0.88, 0.68];
    for (var i = 0; i < archCenters.length; i++) {
      var hole = new THREE.Path();
      var cx = archCenters[i];
      var r = archRadii[i];
      hole.moveTo(cx - r, -0.55);
      hole.absarc(cx, -0.15, r, Math.PI, 0, true);
      hole.lineTo(cx + r, -0.55);
      hole.closePath();
      shape.holes.push(hole);
    }

    var bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.9,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    bodyGeo.translate(0, 0, -0.95);
    var bridgeBody = new THREE.Mesh(bodyGeo, cookieMat);
    bridgeBody.castShadow = true;
    bridgeBody.receiveShadow = true;
    root.add(bridgeBody);

    // Snow deck + icing side parapets
    var deck = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(6.9, 0.18, 2.05, 3, 0.06), mats.icing);
    deck.position.y = 0.84;
    deck.receiveShadow = true;
    root.add(deck);

    // Candy cane bollards & lanterns on bridge
    var posts = [-2.6, 0, 2.6];
    for (var p = 0; p < posts.length; p++) {
      for (var sz = -1; sz <= 1; sz += 2) {
        var bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.52, 10), mats.candyCane);
        bollard.position.set(posts[p], 1.15, sz * 0.92);
        bollard.castShadow = true;
        root.add(bollard);

        var capOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.goldGlow);
        capOrb.position.set(posts[p], 1.44, sz * 0.92);
        root.add(capOrb);
      }
    }

    return root;
  }

  // Droid Express 3D Train (Locomotive + Tender + Candy Car + Caboose)
  function buildTrain(mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;

    function createWheel(x, z, r) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 14), mats.darkIron);
      w.rotation.x = Math.PI * 0.5;
      w.position.set(x, r, z);
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.1, 10), mats.brass);
      hub.rotation.x = Math.PI * 0.5;
      hub.position.set(x, r, z);
      return [w, hub];
    }

    // Car 0: Locomotive (+Z is forward direction)
    var loco = new THREE.Group();
    var chassis = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.86, 0.22, 1.85, 2, 0.04), mats.darkIron);
    chassis.position.y = 0.28;
    chassis.castShadow = true;
    loco.add(chassis);

    var boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.15, 16), mats.redPaint);
    boiler.rotation.x = Math.PI * 0.5;
    boiler.position.set(0, 0.68, 0.25);
    boiler.castShadow = true;
    loco.add(boiler);

    // Brass boiler bands
    for (var b = 0; b < 2; b++) {
      var band = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.025, 8, 18), mats.brass);
      band.position.set(0, 0.68, 0.05 + b * 0.45);
      loco.add(band);
    }

    // Cab
    var cab = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.88, 0.85, 0.72, 2, 0.05), mats.redPaint);
    cab.position.set(0, 0.78, -0.52);
    cab.castShadow = true;
    loco.add(cab);

    var cabRoof = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.98, 0.12, 0.84, 2, 0.04), mats.icing);
    cabRoof.position.set(0, 1.24, -0.52);
    loco.add(cabRoof);

    // DROID nameplates on sides
    var plaqueL = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.24), mats.droidPlaque);
    plaqueL.rotation.y = -Math.PI * 0.5;
    plaqueL.position.set(-0.445, 0.68, 0.22);
    loco.add(plaqueL);

    var plaqueR = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.24), mats.droidPlaque);
    plaqueR.rotation.y = Math.PI * 0.5;
    plaqueR.position.set(0.445, 0.68, 0.22);
    loco.add(plaqueR);

    // Brass smokestack
    var stack = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.46, 12), mats.brass);
    stack.position.set(0, 1.18, 0.58);
    stack.castShadow = true;
    loco.add(stack);

    // Headlight & warm forward spot light
    var headBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.goldGlow);
    headBulb.position.set(0, 0.72, 0.86);
    loco.add(headBulb);

    var headLight = new THREE.PointLight(0xffda85, 1.1, 4.8, 2.0);
    headLight.position.set(0, 0.82, 1.35);
    loco.add(headLight);

    // Cowcatcher
    var cow = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.36, 4), mats.brass);
    cow.rotation.x = Math.PI * 0.5;
    cow.rotation.z = Math.PI * 0.25;
    cow.position.set(0, 0.26, 0.98);
    loco.add(cow);

    var wheels = [];
    var wheelZs = [-0.58, 0, 0.55];
    for (var wz = 0; wz < wheelZs.length; wz++) {
      var r = wz === 0 ? 0.2 : 0.16;
      var wl = createWheel(-0.44, wheelZs[wz], r);
      var wr = createWheel(0.44, wheelZs[wz], r);
      loco.add(wl[0], wl[1], wr[0], wr[1]);
      wheels.push(wl[0], wr[0]);
    }
    tagInteractable(loco, 'train', 'train', 'Droid Express');

    // Car 1: Tender with cinnamon logs & gold trim
    var tender = new THREE.Group();
    var tBase = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.78, 0.46, 1.25, 2, 0.04), mats.greenPaint);
    tBase.position.y = 0.42;
    tBase.castShadow = true;
    tender.add(tBase);

    var coalHeap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), mats.trunk);
    coalHeap.scale.set(1, 0.55, 1.4);
    coalHeap.position.y = 0.65;
    tender.add(coalHeap);

    for (var tz = -0.35; tz <= 0.36; tz += 0.7) {
      var twl = createWheel(-0.4, tz, 0.15);
      var twr = createWheel(0.4, tz, 0.15);
      tender.add(twl[0], twl[1], twr[0], twr[1]);
      wheels.push(twl[0], twr[0]);
    }
    tagInteractable(tender, 'train', 'train', 'Droid Express');

    // Car 2: Holiday Treat Flatcar
    var candyCar = new THREE.Group();
    var cBed = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.82, 0.18, 1.38, 2, 0.04), mats.gingerbreadPresets[1]);
    cBed.position.y = 0.28;
    cBed.castShadow = true;
    candyCar.add(cBed);

    var giftA = buildGiftBox(0.34, 0xc92a35, 0xffd166, mats);
    giftA.position.set(-0.15, 0.36, 0.28);
    candyCar.add(giftA);

    var giftB = buildGiftBox(0.32, 0x3a86ff, 0xfff8f0, mats);
    giftB.position.set(0.16, 0.36, -0.14);
    candyCar.add(giftB);

    var mintCargo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), mats.peppermint);
    mintCargo.rotation.z = Math.PI * 0.5;
    mintCargo.position.set(0, 0.58, -0.45);
    candyCar.add(mintCargo);

    for (var cz = -0.4; cz <= 0.41; cz += 0.8) {
      var cwl = createWheel(-0.42, cz, 0.15);
      var cwr = createWheel(0.42, cz, 0.15);
      candyCar.add(cwl[0], cwl[1], cwr[0], cwr[1]);
      wheels.push(cwl[0], cwr[0]);
    }
    tagInteractable(candyCar, 'train', 'train', 'Droid Express');

    // Car 3: Festive Red Caboose (Stop R nod!)
    var caboose = new THREE.Group();
    var cbBody = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.84, 0.62, 1.32, 2, 0.05), mats.redPaint);
    cbBody.position.y = 0.54;
    cbBody.castShadow = true;
    caboose.add(cbBody);

    var cbCupola = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.54, 0.32, 0.52, 2, 0.04), mats.redPaint);
    cbCupola.position.y = 0.96;
    caboose.add(cbCupola);

    var cbRoof = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.92, 0.1, 1.42, 2, 0.04), mats.icing);
    cbRoof.position.y = 0.88;
    caboose.add(cbRoof);

    var cbCupRoof = new THREE.Mesh(new ADDONS.RoundedBoxGeometry(0.62, 0.08, 0.6, 2, 0.04), mats.icing);
    cbCupRoof.position.y = 1.14;
    caboose.add(cbCupRoof);

    var tailLamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mats.goldGlow);
    tailLamp.position.set(0, 0.68, -0.68);
    caboose.add(tailLamp);

    for (var bz = -0.38; bz <= 0.39; bz += 0.76) {
      var bwl = createWheel(-0.42, bz, 0.15);
      var bwr = createWheel(0.42, bz, 0.15);
      caboose.add(bwl[0], bwl[1], bwr[0], bwr[1]);
      wheels.push(bwl[0], bwr[0]);
    }
    tagInteractable(caboose, 'train', 'train', 'Droid Express');

    return {
      cars: [loco, tender, candyCar, caboose],
      stackLocalPos: new THREE.Vector3(0, 1.42, 0.58),
      headLight: headLight,
      wheels: wheels
    };
  }

  // 8 collectible 3D sweet treats with subtle golden beacon ring
  function buildTreatMesh(cfg, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var visual = new THREE.Group();
    visual.position.y = 0.35;

    if (cfg.kind === 'peppermint') {
      var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 20), mats.peppermint);
      disc.rotation.x = Math.PI * 0.5;
      visual.add(disc);
    } else if (cfg.kind === 'star') {
      var star1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.goldGlow);
      star1.scale.set(1, 1.15, 0.45);
      visual.add(star1);
    } else if (cfg.kind === 'candycane') {
      var cane = buildCandyCane(0.42, mats);
      cane.position.set(-0.1, -0.25, 0);
      visual.add(cane);
    } else if (cfg.kind === 'lollipop') {
      var stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), mats.icing);
      stick.position.y = -0.15;
      visual.add(stick);
      var pop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), mats.peppermint);
      pop.rotation.x = Math.PI * 0.5;
      pop.position.y = 0.2;
      visual.add(pop);
    } else if (cfg.kind === 'gumdrops') {
      var cols = [0xff4d6d, 0x2ec4b6, 0xffbe0b];
      for (var i = 0; i < 3; i++) {
        var gd = createGumdrop(cols[i]);
        gd.scale.setScalar(1.3);
        gd.position.set((i - 1) * 0.16, (i === 1 ? 0.08 : -0.04), (i % 2) * 0.08);
        visual.add(gd);
      }
    } else if (cfg.kind === 'cookie') {
      // Cute gingerbread cookie disc with icing bow
      var cookieBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.1, 18),
        mats.gingerbreadPresets[0]
      );
      cookieBody.rotation.x = Math.PI * 0.5;
      visual.add(cookieBody);
      var icingCenter = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 16), mats.icing);
      icingCenter.position.z = 0.05;
      visual.add(icingCenter);
    } else if (cfg.kind === 'cocoa') {
      var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.34, 14), mats.redPaint);
      visual.add(cup);
      var top = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 12), mats.icing);
      top.position.y = 0.16;
      visual.add(top);
    } else {
      // Pretzel
      var pretzel = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.17, 0.055, 36, 8, 2, 3),
        mats.gingerbreadPresets[2]
      );
      visual.add(pretzel);
    }

    // Subtle glowing ring on ground/pedestal to keep collectibles discoverable
    var haloMat = new THREE.MeshBasicMaterial({
      color: 0xffdf78,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    var halo = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.4, 24), haloMat);
    halo.rotation.x = -Math.PI * 0.5;
    halo.position.y = 0.04;
    root.add(halo);

    // Invisible slightly larger hit sphere for effortless tapping on desktop/mobile
    var hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.y = 0.35;
    root.add(hitSphere);

    root.add(visual);
    tagInteractable(root, 'treat', cfg.id, cfg.name);

    return {
      id: cfg.id,
      name: cfg.name,
      kind: cfg.kind,
      root: root,
      visual: visual,
      halo: halo
    };
  }

  // Mini cozy cottage placed by the user
  function buildPlacedCottage(id, name, paletteIndex, mats) {
    return buildGingerbreadHouse(
      {
        id: id,
        name: name,
        style: 'chalet',
        index: paletteIndex,
        width: 1.85,
        height: 1.42,
        depth: 1.6,
        roofHeight: 1.0,
        lit: true
      },
      mats
    );
  }

  // Cute 3D Gingerbread Villager (cookie body, icing smile, gumdrop buttons, scarf)
  function buildGingerbreadMan(scarfHex, scale, mats, id, name) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;
    var cookieMat = mats.gingerbreadPresets[1];

    // Torso
    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.19 * s, 0.42 * s, 12), cookieMat);
    body.scale.set(1, 1, 0.58);
    body.position.y = 0.42 * s;
    body.castShadow = true;
    root.add(body);

    // Head
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 14, 12), cookieMat);
    head.scale.set(1, 0.96, 0.65);
    head.position.y = 0.77 * s;
    head.castShadow = true;
    root.add(head);

    // Legs
    var legGeo = new THREE.CapsuleGeometry(0.065 * s, 0.16 * s, 6, 8);
    var legL = new THREE.Mesh(legGeo, cookieMat);
    legL.position.set(-0.09 * s, 0.14 * s, 0);
    legL.castShadow = true;
    root.add(legL);

    var legR = new THREE.Mesh(legGeo, cookieMat);
    legR.position.set(0.09 * s, 0.14 * s, 0);
    legR.castShadow = true;
    root.add(legR);

    // Arms
    var armGeo = new THREE.CapsuleGeometry(0.055 * s, 0.18 * s, 6, 8);
    var armL = new THREE.Mesh(armGeo, cookieMat);
    armL.position.set(-0.22 * s, 0.5 * s, 0);
    armL.rotation.z = 0.68;
    armL.castShadow = true;
    root.add(armL);

    var armR = new THREE.Mesh(armGeo, cookieMat);
    armR.position.set(0.22 * s, 0.5 * s, 0);
    armR.rotation.z = -0.68;
    armR.castShadow = true;
    root.add(armR);

    // Icing eyes & smile
    var eyeGeo = new THREE.SphereGeometry(0.025 * s, 8, 6);
    var eyeL = new THREE.Mesh(eyeGeo, mats.icing);
    eyeL.position.set(-0.06 * s, 0.81 * s, 0.11 * s);
    root.add(eyeL);

    var eyeR = new THREE.Mesh(eyeGeo, mats.icing);
    eyeR.position.set(0.06 * s, 0.81 * s, 0.11 * s);
    root.add(eyeR);

    var smile = new THREE.Mesh(new THREE.TorusGeometry(0.055 * s, 0.015 * s, 6, 12, Math.PI), mats.icing);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.74 * s, 0.11 * s);
    root.add(smile);

    // Scarf / bow tie
    var scarfMat = new THREE.MeshStandardMaterial({ color: scarfHex || '#c92a35', roughness: 0.65 });
    var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.12 * s, 0.036 * s, 8, 14), scarfMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.y = 0.62 * s;
    root.add(scarf);

    // Gumdrop buttons
    var btnColors = [0xe63946, 0x2a9d8f];
    for (var b = 0; b < 2; b++) {
      var btn = new THREE.Mesh(
        new THREE.SphereGeometry(0.032 * s, 8, 6),
        new THREE.MeshStandardMaterial({ color: btnColors[b], roughness: 0.3 })
      );
      btn.position.set(0, (0.48 - b * 0.13) * s, 0.11 * s);
      root.add(btn);
    }

    if (id) {
      tagInteractable(root, 'villager', id, name || 'Gingerbread Villager');
    }

    return {
      root: root,
      armL: armL,
      armR: armR
    };
  }

  // Cute 3D Reindeer with antlers & optional glowing red nose
  function buildReindeer(hasRedNose, scale, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;

    // Body
    var body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * s, 0.42 * s, 8, 12), mats.reindeerCoat);
    body.rotation.x = Math.PI * 0.5;
    body.position.set(0, 0.52 * s, 0);
    body.castShadow = true;
    root.add(body);

    // Chest fluff
    var chest = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 10, 8), mats.reindeerLight);
    chest.position.set(0, 0.54 * s, 0.24 * s);
    root.add(chest);

    // Legs
    var legGeo = new THREE.CylinderGeometry(0.042 * s, 0.032 * s, 0.46 * s, 8);
    var legPositions = [
      [-0.11, 0.23, 0.2],
      [0.11, 0.23, 0.2],
      [-0.11, 0.23, -0.2],
      [0.11, 0.23, -0.2]
    ];
    for (var i = 0; i < legPositions.length; i++) {
      var leg = new THREE.Mesh(legGeo, mats.reindeerCoat);
      leg.position.set(legPositions[i][0] * s, legPositions[i][1] * s, legPositions[i][2] * s);
      leg.castShadow = true;
      root.add(leg);
    }

    // Neck & Head
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.13 * s, 0.34 * s, 10), mats.reindeerCoat);
    neck.position.set(0, 0.72 * s, 0.26 * s);
    neck.rotation.x = 0.35;
    neck.castShadow = true;
    root.add(neck);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 12, 10), mats.reindeerCoat);
    head.scale.set(0.85, 0.9, 1.28);
    head.position.set(0, 0.9 * s, 0.38 * s);
    head.castShadow = true;
    root.add(head);

    // Nose (Rudolph red glow or dark)
    var noseMat = hasRedNose
      ? new THREE.MeshStandardMaterial({
          color: 0xff2a3c,
          emissive: 0xff2030,
          emissiveIntensity: 2.0,
          roughness: 0.2
        })
      : mats.darkIron;
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.048 * s, 8, 8), noseMat);
    nose.position.set(0, 0.9 * s, 0.56 * s);
    root.add(nose);

    // Festive red collar + brass bell
    var collar = new THREE.Mesh(new THREE.TorusGeometry(0.125 * s, 0.03 * s, 8, 14), mats.redPaint);
    collar.rotation.x = Math.PI * 0.38;
    collar.position.set(0, 0.67 * s, 0.24 * s);
    root.add(collar);

    var bell = new THREE.Mesh(new THREE.SphereGeometry(0.045 * s, 8, 8), mats.brass);
    bell.position.set(0, 0.6 * s, 0.36 * s);
    root.add(bell);

    // Branching antlers
    var antlerGeo = new THREE.CylinderGeometry(0.018 * s, 0.025 * s, 0.36 * s, 6);
    for (var side = -1; side <= 1; side += 2) {
      var ant = new THREE.Mesh(antlerGeo, mats.reindeerLight);
      ant.position.set(side * 0.1 * s, 1.12 * s, 0.34 * s);
      ant.rotation.z = -side * 0.42;
      ant.rotation.x = -0.15;
      root.add(ant);

      var tine = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.016 * s, 0.16 * s, 6), mats.reindeerLight);
      tine.position.set(side * 0.14 * s, 1.16 * s, 0.39 * s);
      tine.rotation.z = -side * 0.85;
      tine.rotation.x = 0.45;
      root.add(tine);
    }

    // Little fluffy tail
    var tail = new THREE.Mesh(new THREE.SphereGeometry(0.065 * s, 8, 6), mats.reindeerLight);
    tail.position.set(0, 0.6 * s, -0.34 * s);
    root.add(tail);

    return root;
  }

  // Festive Parked Sleigh with gifts & twin reindeer
  function buildSleighScene(mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var root = new THREE.Group();

    // Brass runners
    for (var side = -1; side <= 1; side += 2) {
      var runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.56, 0.08, -0.95),
        new THREE.Vector3(side * 0.56, 0.08, 0.65),
        new THREE.Vector3(side * 0.56, 0.24, 1.05),
        new THREE.Vector3(side * 0.56, 0.46, 0.92)
      ]);
      var runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 20, 0.042, 8, false), mats.brass);
      runner.castShadow = true;
      root.add(runner);

      // Runner struts
      for (var sz = -0.55; sz <= 0.45; sz += 0.95) {
        var strut = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6), mats.brass);
        strut.position.set(side * 0.54, 0.22, sz);
        root.add(strut);
      }
    }

    // Sleigh body
    var body = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(1.18, 0.52, 1.62, 3, 0.08),
      mats.redPaint
    );
    body.position.set(0, 0.55, -0.05);
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);

    // High curved backrest
    var back = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(1.22, 0.68, 0.18, 3, 0.06),
      mats.redPaint
    );
    back.position.set(0, 0.92, -0.82);
    back.rotation.x = -0.22;
    back.castShadow = true;
    root.add(back);

    // Gold rail trim
    var trim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 1.66), mats.brass);
    trim.position.set(0, 0.82, -0.05);
    root.add(trim);

    // Gift pile inside sleigh
    var giftSpecs = [
      { x: -0.24, y: 0.78, z: -0.32, s: 0.42, c1: 0x2a9d8f, c2: 0xfff8f0 },
      { x: 0.24, y: 0.78, z: -0.22, s: 0.36, c1: 0x3a86ff, c2: 0xffd166 },
      { x: 0.0, y: 0.78, z: 0.22, s: 0.34, c1: 0x9b5de5, c2: 0xfee440 },
      { x: -0.08, y: 1.14, z: -0.26, s: 0.28, c1: 0xe76f51, c2: 0xfff8f0 }
    ];
    for (var g = 0; g < giftSpecs.length; g++) {
      var gs = giftSpecs[g];
      var gift = buildGiftBox(gs.s, gs.c1, gs.c2, mats);
      gift.position.set(gs.x, gs.y, gs.z);
      gift.rotation.y = g * 0.45;
      root.add(gift);
    }

    // Warm front lantern on sleigh
    var lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.goldGlow);
    lantern.position.set(0, 0.92, 0.82);
    root.add(lantern);

    // Two reindeer harnessed in front
    var deerL = buildReindeer(true, 0.95, mats);
    deerL.position.set(-0.48, 0, 2.05);
    root.add(deerL);

    var deerR = buildReindeer(false, 0.92, mats);
    deerR.position.set(0.48, 0, 2.05);
    root.add(deerR);

    // Golden reins
    for (var rSide = -1; rSide <= 1; rSide += 2) {
      var reinCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rSide * 0.46, 0.75, 0.75),
        new THREE.Vector3(rSide * 0.47, 0.66, 1.45),
        new THREE.Vector3(rSide * 0.48, 0.64, 2.25)
      ]);
      var rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 12, 0.016, 6, false), mats.brass);
      root.add(rein);
    }

    tagInteractable(root, 'sleigh', 'sleigh-1', "Santa's Festive Sleigh");
    return { root: root, deerL: deerL, deerR: deerR };
  }

  // Lightweight Flying Sleigh + Reindeer for the night sky
  function buildFlyingSleigh(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.34, 0.95), mats.redPaint);
    root.add(body);

    var runnerL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.25), mats.goldGlow);
    runnerL.position.set(-0.32, -0.22, 0.08);
    root.add(runnerL);

    var runnerR = runnerL.clone();
    runnerR.position.x = 0.32;
    root.add(runnerR);

    var sack = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.greenPaint);
    sack.position.set(0, 0.25, -0.15);
    root.add(sack);

    var star = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), mats.goldGlow);
    star.position.set(0, 0.26, 0.48);
    root.add(star);

    var leadDeer = buildReindeer(true, 0.65, mats);
    leadDeer.position.set(0, -0.18, 1.65);
    root.add(leadDeer);

    return root;
  }

  // Candy-Cane Fairground Carousel with spinning canopy & bobbing reindeer
  function buildCarousel(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    // Tiered gingerbread & icing platform base
    var baseStep = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.52, 0.26, 28), mats.gingerbreadPresets[0]);
    baseStep.position.y = 0.13;
    baseStep.receiveShadow = true;
    baseStep.castShadow = true;
    root.add(baseStep);

    var icingRim = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.08, 8, 36), mats.icing);
    icingRim.rotation.x = Math.PI * 0.5;
    icingRim.position.y = 0.26;
    root.add(icingRim);

    // Spinning turntable group
    var spinner = new THREE.Group();
    spinner.position.y = 0.26;
    root.add(spinner);

    var floor = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.18, 0.16, 24), mats.wood);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    spinner.add(floor);

    // Center festive candy pillar
    var centerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 2.45, 16), mats.candyCane);
    centerCol.position.y = 1.32;
    centerCol.castShadow = true;
    spinner.add(centerCol);

    var centerRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 18), mats.brass);
    centerRing.rotation.x = Math.PI * 0.5;
    centerRing.position.y = 1.32;
    spinner.add(centerRing);

    // 4 candy poles + bobbing miniature reindeer
    var mounts = [];
    var mountCount = 4;
    for (var i = 0; i < mountCount; i++) {
      var ang = (i / mountCount) * Math.PI * 2;
      var rx = Math.cos(ang) * 1.48;
      var rz = Math.sin(ang) * 1.48;

      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.35, 8), mats.brass);
      pole.position.set(rx, 1.28, rz);
      spinner.add(pole);

      var deer = buildReindeer(i === 0, 0.68, mats);
      deer.position.set(rx, 0.45, rz);
      deer.rotation.y = -ang;
      spinner.add(deer);
      mounts.push({ mesh: deer, phase: i * Math.PI * 0.5 });
    }

    // Striped conical circus/holiday canopy
    var canopy = new THREE.Mesh(new THREE.ConeGeometry(2.42, 1.38, 24), mats.awningRed);
    canopy.position.y = 3.12;
    canopy.castShadow = true;
    spinner.add(canopy);

    // Canopy valance skirt
    var valance = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.42, 0.24, 24, 1, true), mats.redPaint);
    valance.position.y = 2.36;
    spinner.add(valance);

    // Scalloped icing rim + 14 warm glowing bulbs around canopy eaves
    var bulbs = [];
    var bulbColors = [0xffd166, 0xff4d6d, 0x4cc9f0, 0x80ed99];
    for (var b = 0; b < 14; b++) {
      var ba = (b / 14) * Math.PI * 2;
      var bx = Math.cos(ba) * 2.42;
      var bz = Math.sin(ba) * 2.42;

      var bead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.icing);
      bead.position.set(bx, 2.46, bz);
      spinner.add(bead);

      var bCol = bulbColors[b % bulbColors.length];
      var bMat = new THREE.MeshStandardMaterial({
        color: bCol,
        emissive: bCol,
        emissiveIntensity: 1.75,
        roughness: 0.2
      });
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), bMat);
      bulb.position.set(bx * 0.98, 2.24, bz * 0.98);
      spinner.add(bulb);
      bulbs.push({ mat: bMat, phase: b * 0.55 });
    }

    // Brass spire & glowing star finial
    var spire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.55, 8), mats.brass);
    spire.position.y = 4.02;
    spinner.add(spire);

    var star = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.goldGlow);
    star.position.y = 4.42;
    spinner.add(star);

    // Warm interior carousel glow
    var light = new THREE.PointLight(0xffbe55, 2.1, 8.5, 1.7);
    light.position.set(0, 2.1, 0);
    root.add(light);

    tagInteractable(root, 'carousel', 'carousel-1', 'Candy-Cane Carousel');

    return {
      root: root,
      spinner: spinner,
      mounts: mounts,
      bulbs: bulbs,
      light: light,
      boost: 0
    };
  }

  // Gingerbread Windmill with rotating frosted wooden sails
  function buildWindmill(mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var root = new THREE.Group();
    var cookieMat = mats.gingerbreadPresets[3];

    // Snow foundation
    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.66, 0.28, 12), mats.icing);
    plinth.position.y = 0.14;
    plinth.receiveShadow = true;
    root.add(plinth);

    // Tapered octagonal cookie tower
    var tower = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.38, 3.65, 8), cookieMat);
    tower.position.y = 2.08;
    tower.castShadow = true;
    tower.receiveShadow = true;
    root.add(tower);

    // Icing horizontal trim rings
    var ringY = [0.4, 2.0, 3.85];
    var ringR = [1.38, 1.18, 0.98];
    for (var r = 0; r < ringY.length; r++) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(ringR[r], 0.065, 8, 16), mats.icing);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = ringY[r];
      root.add(ring);
    }

    // Conical roof + snow cap + brass finial
    var roof = new THREE.Mesh(new THREE.ConeGeometry(1.24, 1.48, 8), mats.roofPresets[0]);
    roof.position.y = 4.6;
    roof.castShadow = true;
    root.add(roof);

    var snowCap = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.72, 8), mats.icing);
    snowCap.position.y = 4.98;
    root.add(snowCap);

    var finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mats.goldGlow);
    finial.position.y = 5.42;
    root.add(finial);

    // Glowing front door & upper window
    var door = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(0.56, 0.96, 0.14, 2, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x572611, roughness: 0.7 })
    );
    door.position.set(0, 0.72, 1.3);
    root.add(door);

    var win = createWindowUnit(0.46, 0.48, mats.warmWindow, mats.icing, cookieMat);
    win.position.set(0, 2.48, 1.12);
    root.add(win);

    var sideWinL = createWindowUnit(0.42, 0.44, mats.warmWindow, mats.icing, cookieMat);
    sideWinL.rotation.y = -Math.PI * 0.5;
    sideWinL.position.set(-1.16, 1.9, 0);
    root.add(sideWinL);

    // Rotating 4-blade frosted sails
    var sailHub = new THREE.Group();
    sailHub.position.set(0, 3.35, 1.12);
    root.add(sailHub);

    var hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.32, 12), mats.brass);
    hubCap.rotation.x = Math.PI * 0.5;
    sailHub.add(hubCap);

    var tipBulbs = [];
    for (var b = 0; b < 4; b++) {
      var armGroup = new THREE.Group();
      armGroup.rotation.z = (b * Math.PI) / 2 + 0.35;

      var spar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.05, 0.07), mats.trunk);
      spar.position.y = 1.05;
      spar.castShadow = true;
      armGroup.add(spar);

      // Lattice sail panel
      var sailPanel = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 1.48, 0.03),
        mats.icing
      );
      sailPanel.position.set(0.24, 1.24, -0.02);
      sailPanel.castShadow = true;
      armGroup.add(sailPanel);

      // Candy border stripe on sail
      var sailTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.05), mats.redPaint);
      sailTrim.position.set(0.46, 1.24, -0.02);
      armGroup.add(sailTrim);

      var tipBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mats.goldGlow);
      tipBulb.position.set(0, 2.08, 0.04);
      armGroup.add(tipBulb);
      tipBulbs.push(tipBulb);

      sailHub.add(armGroup);
    }

    var glow = new THREE.PointLight(0xffa94d, 1.4, 6.2, 1.8);
    glow.position.set(0, 2.1, 1.85);
    root.add(glow);

    tagInteractable(root, 'windmill', 'windmill-1', 'Gingerbread Windmill');

    return {
      root: root,
      sailHub: sailHub,
      boost: 0
    };
  }

  // Festive Holiday Market Stall (striped awning, counter, treats, warm lantern)
  function buildMarketStall(title, awningMat, signBgHex, mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var root = new THREE.Group();

    // Wooden & gingerbread base counter
    var counter = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(1.95, 0.78, 1.05, 2, 0.05),
      mats.gingerbreadPresets[0]
    );
    counter.position.y = 0.39;
    counter.castShadow = true;
    counter.receiveShadow = true;
    root.add(counter);

    // Icing counter top
    var topShelf = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(2.12, 0.1, 1.18, 2, 0.04),
      mats.icing
    );
    topShelf.position.y = 0.82;
    topShelf.receiveShadow = true;
    root.add(topShelf);

    // 4 candy-cane corner posts
    var postGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.38, 10);
    var postCoords = [
      [-0.88, -0.44],
      [0.88, -0.44],
      [-0.88, 0.44],
      [0.88, 0.44]
    ];
    for (var p = 0; p < postCoords.length; p++) {
      var post = new THREE.Mesh(postGeo, mats.candyCane);
      post.position.set(postCoords[p][0], 1.48, postCoords[p][1]);
      post.castShadow = true;
      root.add(post);
    }

    // Sloped striped awning roof
    var roof = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(2.35, 0.12, 1.55, 2, 0.04),
      awningMat || mats.awningRed
    );
    roof.position.set(0, 2.18, 0.05);
    roof.rotation.x = 0.22;
    roof.castShadow = true;
    root.add(roof);

    // Snow icing trim on roof front
    addIcingBeads(root, -1.08, 2.02, 0.78, 1.08, 2.02, 0.78, 8, 0.065, mats.icing);

    // Hanging shop sign
    var signTex = ns.Textures.createShopSignTexture(title || 'SWEETS', signBgHex || '#6e1d24', '#ffe4a8');
    var sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.34, 0.06),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
    );
    sign.position.set(0, 2.38, 0.56);
    root.add(sign);

    // Hanging warm glowing lantern inside booth
    var lantern = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.goldGlow);
    lantern.position.set(0, 1.88, 0.12);
    root.add(lantern);

    // Miniature goods on counter (tiny cocoa mugs, gumdrops, mini gift)
    var mug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 10), mats.redPaint);
    mug1.position.set(-0.56, 0.95, 0.15);
    root.add(mug1);

    var mug2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 10), mats.greenPaint);
    mug2.position.set(-0.34, 0.95, 0.18);
    root.add(mug2);

    var jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 10), mats.icicle);
    jar.position.set(0.05, 0.98, 0.14);
    root.add(jar);

    var miniGift = buildGiftBox(0.24, 0xc92a35, 0xffd166, mats);
    miniGift.position.set(0.54, 0.87, 0.1);
    miniGift.rotation.y = 0.3;
    root.add(miniGift);

    return root;
  }

  // Droid Express Alpine Train Station
  function buildTrainStation(mats) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    var root = new THREE.Group();

    // Raised wooden platform
    var platform = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(3.4, 0.28, 1.8, 2, 0.05),
      mats.wood
    );
    platform.position.y = 0.14;
    platform.receiveShadow = true;
    platform.castShadow = true;
    root.add(platform);

    // Cozy ticket kiosk cabin at back of platform
    var cabin = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(1.75, 1.5, 0.95, 3, 0.07),
      mats.gingerbreadPresets[4]
    );
    cabin.position.set(0, 1.03, -0.35);
    cabin.castShadow = true;
    root.add(cabin);

    var ticketWin = createWindowUnit(0.68, 0.52, mats.warmWindow, mats.icing, mats.gingerbreadPresets[4]);
    ticketWin.position.set(0, 1.15, 0.14);
    root.add(ticketWin);

    // Overhanging snowy platform canopy
    var canopy = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(3.55, 0.16, 1.95, 3, 0.05),
      mats.roofPresets[1]
    );
    canopy.position.set(0, 2.02, 0.02);
    canopy.rotation.x = 0.12;
    canopy.castShadow = true;
    root.add(canopy);

    var canopySnow = new THREE.Mesh(
      new ADDONS.RoundedBoxGeometry(3.45, 0.12, 1.85, 3, 0.05),
      mats.icing
    );
    canopySnow.position.set(0, 2.13, 0.02);
    canopySnow.rotation.x = 0.12;
    root.add(canopySnow);

    // Front candy-cane support columns
    for (var sx = -1.45; sx <= 1.46; sx += 2.9) {
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.72, 10), mats.candyCane);
      col.position.set(sx, 1.12, 0.72);
      col.castShadow = true;
      root.add(col);
    }

    // Station sign plaque
    var stTex = ns.Textures.createShopSignTexture('EXPRESS', '#1d5d44', '#ffe4a8');
    var stSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.38, 0.07),
      new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.4 })
    );
    stSign.position.set(0, 2.38, 0.88);
    root.add(stSign);

    // Station clock & warm lamp
    var clock = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), mats.clockFace);
    clock.position.set(1.18, 1.68, 0.76);
    root.add(clock);

    var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.goldGlow);
    lamp.position.set(-1.15, 1.72, 0.74);
    root.add(lamp);

    // Stacked gift luggage on platform
    var lug = buildGiftBox(0.32, 0xc92a35, 0xffd166, mats);
    lug.position.set(1.18, 0.28, 0.24);
    lug.rotation.y = 0.35;
    root.add(lug);

    return root;
  }

  // Charming arched wooden & candy-cane pedestrian footbridge
  function buildFootbridge(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var plankCount = 13;
    var span = 3.8;
    for (var i = 0; i < plankCount; i++) {
      var t = i / (plankCount - 1);
      var z = (t - 0.5) * span;
      var archY = Math.sin(t * Math.PI) * 0.56;
      var plank = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.24), mats.wood);
      plank.position.set(0, archY, z);
      plank.rotation.x = -Math.cos(t * Math.PI) * 0.38;
      plank.castShadow = true;
      plank.receiveShadow = true;
      root.add(plank);
    }

    // Curved candy-cane handrails + end lanterns
    for (var side = -1; side <= 1; side += 2) {
      var railPts = [];
      for (var r = 0; r <= 8; r++) {
        var rt = r / 8;
        railPts.push(new THREE.Vector3(side * 0.58, Math.sin(rt * Math.PI) * 0.56 + 0.52, (rt - 0.5) * span));
      }
      var railCurve = new THREE.CatmullRomCurve3(railPts);
      var rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.045, 8, false), mats.candyCane);
      rail.castShadow = true;
      root.add(rail);

      for (var end = -1; end <= 1; end += 2) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.65, 8), mats.trunk);
        post.position.set(side * 0.58, 0.32, end * (span * 0.5));
        root.add(post);

        var orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), mats.goldGlow);
        orb.position.set(side * 0.58, 0.72, end * (span * 0.5));
        root.add(orb);
      }
    }

    return root;
  }

  // Gingerbread Wishing Well with glowing turquoise-gold ice water
  function buildWishingWell(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var ring = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 0.68, 14), mats.cobble);
    ring.position.y = 0.34;
    ring.castShadow = true;
    ring.receiveShadow = true;
    root.add(ring);

    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.09, 8, 20), mats.icing);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.68;
    root.add(rim);

    var water = new THREE.Mesh(
      new THREE.CircleGeometry(0.58, 16),
      new THREE.MeshStandardMaterial({
        color: 0x72d6ff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.75,
        roughness: 0.15
      })
    );
    water.rotation.x = -Math.PI * 0.5;
    water.position.y = 0.56;
    root.add(water);

    for (var s = -1; s <= 1; s += 2) {
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8), mats.candyCane);
      post.position.set(s * 0.62, 1.22, 0);
      post.castShadow = true;
      root.add(post);
    }

    var roofL = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.72), mats.roofPresets[2]);
    roofL.position.set(0, 1.98, -0.26);
    roofL.rotation.x = -0.58;
    roofL.castShadow = true;
    root.add(roofL);

    var roofR = roofL.clone();
    roofR.position.z = 0.26;
    roofR.rotation.x = 0.58;
    root.add(roofR);

    var snowRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.62, 8), mats.icing);
    snowRidge.rotation.z = Math.PI * 0.5;
    snowRidge.position.y = 2.18;
    root.add(snowRidge);

    return root;
  }

  // Giant Glossy Swirl Lollipop
  function buildGiantLollipop(variant, scale, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;
    var lolliMat = mats.lollipopMats[(variant || 0) % mats.lollipopMats.length];

    var stick = new THREE.Mesh(new THREE.CylinderGeometry(0.042 * s, 0.048 * s, 1.28 * s, 10), mats.icing);
    stick.position.y = 0.64 * s;
    stick.castShadow = true;
    root.add(stick);

    var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.38 * s, 0.38 * s, 0.12 * s, 22), lolliMat);
    disc.rotation.x = Math.PI * 0.5;
    disc.position.y = 1.48 * s;
    disc.castShadow = true;
    root.add(disc);

    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.38 * s, 0.05 * s, 8, 22), mats.icing);
    rim.position.y = 1.48 * s;
    root.add(rim);

    var bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.09 * s, 0.025 * s, 16, 6), mats.redPaint);
    bow.position.set(0, 1.06 * s, 0.05 * s);
    bow.scale.set(1.2, 0.65, 0.7);
    root.add(bow);

    return root;
  }

  // Snow-dusted Park Bench
  function buildParkBench(mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();

    var seat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.38), mats.wood);
    seat.position.y = 0.34;
    seat.castShadow = true;
    seat.receiveShadow = true;
    root.add(seat);

    var back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 0.06), mats.wood);
    back.position.set(0, 0.58, -0.17);
    back.rotation.x = -0.15;
    back.castShadow = true;
    root.add(back);

    var snowTop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.09), mats.icing);
    snowTop.position.set(0, 0.75, -0.19);
    root.add(snowTop);

    for (var s = -1; s <= 1; s += 2) {
      var leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.36), mats.darkIron);
      leg.position.set(s * 0.48, 0.17, 0);
      root.add(leg);
    }

    return root;
  }

  // Cute Winter Penguin for the frozen riverbank
  function buildPenguin(scale, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var s = scale || 1;

    var blackMat = new THREE.MeshStandardMaterial({ color: 0x1c2536, roughness: 0.55 });
    var orangeMat = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.5 });

    var body = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 12, 10), blackMat);
    body.scale.set(1, 1.32, 0.92);
    body.position.y = 0.28 * s;
    body.castShadow = true;
    root.add(body);

    var belly = new THREE.Mesh(new THREE.SphereGeometry(0.15 * s, 10, 8), mats.icing);
    belly.scale.set(0.95, 1.15, 0.65);
    belly.position.set(0, 0.26 * s, 0.1 * s);
    root.add(belly);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 12, 10), blackMat);
    head.position.y = 0.56 * s;
    head.castShadow = true;
    root.add(head);

    var beak = new THREE.Mesh(new THREE.ConeGeometry(0.045 * s, 0.12 * s, 8), orangeMat);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.54 * s, 0.16 * s);
    root.add(beak);

    var scarf = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.03 * s, 6, 12), mats.redPaint);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.y = 0.45 * s;
    root.add(scarf);

    for (var side = -1; side <= 1; side += 2) {
      var wing = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 8, 6), blackMat);
      wing.scale.set(0.45, 1.8, 0.7);
      wing.position.set(side * 0.2 * s, 0.3 * s, 0);
      wing.rotation.z = side * 0.25;
      root.add(wing);

      var foot = new THREE.Mesh(new THREE.BoxGeometry(0.09 * s, 0.03 * s, 0.13 * s), orangeMat);
      foot.position.set(side * 0.08 * s, 0.02 * s, 0.05 * s);
      root.add(foot);
    }

    return root;
  }

  // Low Candy-Cane & Icing Fence Section
  function buildCandyFence(length, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var len = length || 2.8;
    var posts = Math.max(3, Math.round(len / 0.7) + 1);

    for (var i = 0; i < posts; i++) {
      var x = -len * 0.5 + (i / (posts - 1)) * len;
      var post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.56, 8), mats.candyCane);
      post.position.set(x, 0.28, 0);
      post.castShadow = true;
      root.add(post);

      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mats.icing);
      cap.position.set(x, 0.58, 0);
      root.add(cap);
    }

    var railTop = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), mats.icing);
    railTop.position.y = 0.42;
    root.add(railTop);

    var railBot = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.05), mats.gingerbreadPresets[2]);
    railBot.position.y = 0.2;
    root.add(railBot);

    return root;
  }

  // Overhead Festive Festoon String Lights between two world points
  function buildFestoonLights(p1, p2, sag, bulbCount, mats) {
    var THREE = global.THREE;
    var root = new THREE.Group();
    var mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid.y -= sag || 0.55;

    var curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    var wire = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 18, 0.016, 6, false),
      mats.darkIron
    );
    root.add(wire);

    var colors = [0xffd166, 0xff595e, 0x80ed99, 0x4cc9f0, 0xff9f1c];
    var count = bulbCount || 9;
    var bulbs = [];
    for (var i = 1; i <= count; i++) {
      var t = i / (count + 1);
      var pt = curve.getPoint(t);
      var col = colors[i % colors.length];
      var bMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.85,
        roughness: 0.2
      });
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), bMat);
      bulb.position.set(pt.x, pt.y - 0.06, pt.z);
      root.add(bulb);
      bulbs.push({ mat: bMat, phase: i * 0.65 });
    }

    return { root: root, bulbs: bulbs };
  }

  ns.Models = {
    createSharedMaterials: createSharedMaterials,
    buildGingerbreadHouse: buildGingerbreadHouse,
    buildHeroChristmasTree: buildHeroChristmasTree,
    buildPineTree: buildPineTree,
    buildStreetLamp: buildStreetLamp,
    buildSnowman: buildSnowman,
    buildCandyCane: buildCandyCane,
    buildBridge: buildBridge,
    buildTrain: buildTrain,
    buildTreatMesh: buildTreatMesh,
    buildPlacedCottage: buildPlacedCottage,
    buildGiftBox: buildGiftBox,
    buildGingerbreadMan: buildGingerbreadMan,
    buildReindeer: buildReindeer,
    buildSleighScene: buildSleighScene,
    buildFlyingSleigh: buildFlyingSleigh,
    buildCarousel: buildCarousel,
    buildWindmill: buildWindmill,
    buildMarketStall: buildMarketStall,
    buildTrainStation: buildTrainStation,
    buildFootbridge: buildFootbridge,
    buildWishingWell: buildWishingWell,
    buildGiantLollipop: buildGiantLollipop,
    buildParkBench: buildParkBench,
    buildPenguin: buildPenguin,
    buildCandyFence: buildCandyFence,
    buildFestoonLights: buildFestoonLights
  };
})(window);
