(function (global) {
  'use strict';

  var ns = (global.GingerbreadVillage = global.GingerbreadVillage || {});

  var ISLAND_RADIUS = 17.6;
  var WATER_LEVEL = -0.22;

  var MODES = {
    day: true,
    dusk: true,
    night: true,
    blizzard: true
  };

  var PLACE_TYPES = {
    cottage: true,
    candycane: true,
    snowman: true,
    pine: true,
    villager: true,
    lollipop: true,
    lamp: true
  };

  var CAMERA_PRESETS = {
    overview: { pos: [0, 16.5, 32.2], target: [0, 0.8, 0.8] },
    square: { pos: [6.4, 5.4, 4.8], target: [0, 2.0, -2.8] },
    fairground: { pos: [-1.2, 6.2, 20.5], target: [-0.8, 1.4, 10.2] },
    river: { pos: [11.8, 4.4, 10.6], target: [2.2, 0.8, 5.0] },
    train: { pos: [-7.4, 3.8, 11.4], target: [0.5, 1.0, 4.2] }
  };

  // River center Z across X
  function getRiverZ(x) {
    return 4.9 + Math.sin(x * 0.23) * 1.15;
  }

  // Smooth procedural heightfield for the snowy diorama island
  function getTerrainHeight(x, z) {
    var r = Math.hypot(x, z);
    var normR = Math.min(1.2, r / ISLAND_RADIUS);

    // Gentle snow mound base
    var h = 0.25 * Math.cos(Math.min(1, normR) * Math.PI * 0.5);
    h += 0.14 * Math.sin(x * 0.28) * Math.cos(z * 0.24);

    // Elevated northern foothills
    if (z < -6.5) {
      var northFactor = Math.min(1, (-6.5 - z) / 8.0);
      h += northFactor * northFactor * 2.2;
    }

    // Flatten central town square
    var sqDist = Math.hypot(x, z + 2.0);
    if (sqDist < 4.5) {
      var sqBlend = 1 - sqDist / 4.5;
      h = h * (1 - sqBlend * 0.7) + 0.34 * (sqBlend * 0.7);
    }

    // Carve river channel
    var riverZ = getRiverZ(x);
    var riverDist = Math.abs(z - riverZ);
    if (riverDist < 2.2) {
      var carve = Math.cos((riverDist / 2.2) * Math.PI * 0.5);
      h -= carve * carve * 0.92;
    }

    // Soft bevel at outer rim of diorama island
    if (r > ISLAND_RADIUS - 1.3) {
      var rimT = Math.min(1, (r - (ISLAND_RADIUS - 1.3)) / 1.3);
      h = h * (1 - rimT * 0.75);
    }

    return h;
  }

  var state = {
    canvas: null,
    renderer: null,
    composer: null,
    bloomPass: null,
    scene: null,
    camera: null,
    controls: null,
    mats: null,
    raycaster: null,

    mode: 'night',
    snowfall: 45,
    cameraPreset: 'overview',
    cameraTransition: null,

    houses: [],
    treats: [],
    placedItems: [],
    placedGroup: null,
    nextPlacedSeq: 1,

    heroTree: null,
    streetLamps: [],
    festoonBulbs: [],
    carousel: null,
    windmill: null,
    sleighScene: null,
    flyingSleigh: null,
    villagers: [],
    skaters: [],
    penguins: [],
    firefliesPoints: null,
    firefliesGeo: null,
    firefliesData: null,
    shootingStars: [],
    shootingStarTimer: 3.5,
    moonHalo: null,
    auroraMesh2: null,
    train: null,
    trackCurve: null,
    trainU: 0.14,
    trainSpeed: 0.026,
    trainBoost: 0,

    hemiLight: null,
    sunLight: null,
    fillLight: null,
    skyUniforms: null,
    auroraUniforms: null,
    auroraMesh: null,
    starsPoints: null,
    moonMesh: null,
    sunMesh: null,
    cloudsGroup: null,

    snowPoints: null,
    snowGeo: null,
    snowData: null,

    smokeGroup: null,
    smokeTex: null,
    smokeParticles: [],
    smokeTimer: 0,
    steamTimer: 0,

    fxGroup: null,
    sparkles: [],
    fireworks: [],
    fireworkQueue: [],
    lastCelebrationMs: 0,

    time: 0,
    lastFrameMs: 0,
    rafId: null,
    resizeObserver: null,
    webglReady: false,
    cssWidth: 1280,
    cssHeight: 720
  };

  function getHouseConfigs() {
    return [
      {
        id: 'house-1',
        name: 'Peppermint Bakery',
        style: 'bakery',
        index: 0,
        x: -7.1,
        z: -1.6,
        rotY: 0.44,
        width: 2.75,
        height: 2.05,
        depth: 2.35,
        roofHeight: 1.35,
        lit: true
      },
      {
        id: 'house-2',
        name: 'Sugarplum Toy Shop',
        style: 'toyshop',
        index: 1,
        x: -4.4,
        z: -5.4,
        rotY: 0.24,
        width: 2.85,
        height: 2.15,
        depth: 2.45,
        roofHeight: 1.45,
        lit: true
      },
      {
        id: 'house-3',
        name: 'Frosting Clockhouse',
        style: 'clockhouse',
        index: 2,
        x: 0.1,
        z: -6.4,
        rotY: 0.0,
        width: 2.7,
        height: 2.55,
        depth: 2.45,
        roofHeight: 1.45,
        lit: true
      },
      {
        id: 'house-4',
        name: 'Hot Cocoa Cafe',
        style: 'cafe',
        index: 3,
        x: 4.8,
        z: -5.3,
        rotY: -0.26,
        width: 2.8,
        height: 2.1,
        depth: 2.4,
        roofHeight: 1.35,
        lit: true
      },
      {
        id: 'house-5',
        name: 'Starlight Chalet',
        style: 'chalet',
        index: 4,
        x: 7.2,
        z: -1.3,
        rotY: -0.46,
        width: 2.75,
        height: 2.0,
        depth: 2.35,
        roofHeight: 1.5,
        lit: false
      }
    ];
  }

  function getTreatConfigs() {
    return [
      { id: 'treat-1', name: 'Peppermint Swirl', kind: 'peppermint', x: -6.1, z: 0.55 },
      { id: 'treat-2', name: 'Gingerbread Star', kind: 'star', x: -2.4, z: -4.2 },
      { id: 'treat-3', name: 'Frosting Candy Cane', kind: 'candycane', x: 1.9, z: -5.2 },
      { id: 'treat-4', name: 'Swirl Lollipop', kind: 'lollipop', x: 2.55, z: 4.95 },
      { id: 'treat-5', name: 'Gumdrop Cluster', kind: 'gumdrops', x: 5.5, z: -2.8 },
      { id: 'treat-6', name: 'Iced Sugar Cookie', kind: 'cookie', x: 7.6, z: 1.2 },
      { id: 'treat-7', name: 'Marshmallow Cocoa', kind: 'cocoa', x: -4.6, z: 7.7 },
      { id: 'treat-8', name: 'Frosted Pretzel', kind: 'pretzel', x: 4.2, z: 7.9 },
      { id: 'treat-9', name: 'Carousel Peppermint', kind: 'peppermint', x: -8.3, z: 11.6 },
      { id: 'treat-10', name: 'Windmill Star Cookie', kind: 'star', x: -12.6, z: 6.4 },
      { id: 'treat-11', name: 'Market Sugar Cookie', kind: 'cookie', x: -1.4, z: 13.4 },
      { id: 'treat-12', name: 'Reindeer Gumdrops', kind: 'gumdrops', x: 10.3, z: 9.8 }
    ];
  }

  function buildDioramaBaseAndTerrain(scene, mats) {
    var THREE = global.THREE;

    // 1. Walnut & brass turntable pedestal
    var baseGroup = new THREE.Group();
    var woodDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(ISLAND_RADIUS + 0.35, ISLAND_RADIUS + 0.75, 1.85, 64),
      mats.wood
    );
    woodDrum.position.y = -1.25;
    woodDrum.receiveShadow = true;
    baseGroup.add(woodDrum);

    var brassTrimTop = new THREE.Mesh(
      new THREE.TorusGeometry(ISLAND_RADIUS + 0.36, 0.11, 12, 72),
      mats.brass
    );
    brassTrimTop.rotation.x = Math.PI * 0.5;
    brassTrimTop.position.y = -0.34;
    baseGroup.add(brassTrimTop);

    var brassTrimBot = new THREE.Mesh(
      new THREE.TorusGeometry(ISLAND_RADIUS + 0.76, 0.09, 10, 72),
      mats.brass
    );
    brassTrimBot.rotation.x = Math.PI * 0.5;
    brassTrimBot.position.y = -2.14;
    baseGroup.add(brassTrimBot);

    // Engraved brass nameplate on the front of the walnut pedestal
    var plaqueMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.15, 0.16),
      mats.brassPlaque
    );
    plaqueMesh.position.set(0, -1.24, ISLAND_RADIUS + 0.55);
    plaqueMesh.rotation.x = -0.18;
    baseGroup.add(plaqueMesh);

    scene.add(baseGroup);

    // 2. Sculpted snowy terrain disc (radial grid mapped smoothly)
    var snowGeo = new THREE.PlaneGeometry(ISLAND_RADIUS * 2, ISLAND_RADIUS * 2, 110, 110);
    snowGeo.rotateX(-Math.PI * 0.5);
    var pos = snowGeo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var px = pos.getX(i);
      var pz = pos.getZ(i);
      var dist = Math.hypot(px, pz);
      if (dist > ISLAND_RADIUS) {
        var scale = ISLAND_RADIUS / dist;
        px *= scale;
        pz *= scale;
        pos.setX(i, px);
        pos.setZ(i, pz);
      }
      var py = getTerrainHeight(px, pz);
      if (dist >= ISLAND_RADIUS - 0.18) {
        py = -0.34;
      }
      pos.setY(i, py);
    }
    snowGeo.computeVertexNormals();

    var snowTerrain = new THREE.Mesh(snowGeo, mats.snow);
    snowTerrain.receiveShadow = true;
    scene.add(snowTerrain);

    // 3. Frozen winding river plane (trimmed inside island radius)
    var riverGeo = new THREE.CircleGeometry(ISLAND_RADIUS - 0.35, 64);
    riverGeo.rotateX(-Math.PI * 0.5);
    var riverMesh = new THREE.Mesh(riverGeo, mats.ice);
    riverMesh.position.y = WATER_LEVEL;
    riverMesh.receiveShadow = true;
    scene.add(riverMesh);

    // 4. Central cobblestone town square plaza
    var plazaGeo = new THREE.CylinderGeometry(4.45, 4.65, 0.14, 36);
    var plaza = new THREE.Mesh(plazaGeo, mats.cobble);
    plaza.position.set(0, getTerrainHeight(0, -2.0) - 0.01, -2.0);
    plaza.receiveShadow = true;
    scene.add(plaza);

    var plazaTrim = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.1, 10, 48), mats.icing);
    plazaTrim.rotation.x = Math.PI * 0.5;
    plazaTrim.position.set(0, plaza.position.y + 0.06, -2.0);
    scene.add(plazaTrim);

    // 5. Sculpted vertex-colored gingerbread alpine mountains along the northern arc
    var peaks = [
      { x: -11.4, z: -10.8, r: 4.4, h: 4.1, seed: 1.1 },
      { x: -6.1, z: -12.4, r: 5.1, h: 5.2, seed: 2.4 },
      { x: 0.2, z: -13.2, r: 5.6, h: 5.7, seed: 3.7 },
      { x: 6.5, z: -12.2, r: 4.9, h: 4.9, seed: 5.1 },
      { x: 11.5, z: -10.4, r: 4.2, h: 3.9, seed: 6.3 }
    ];
    var mtnMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02
    });
    for (var m = 0; m < peaks.length; m++) {
      var pk = peaks[m];
      var mBaseY = getTerrainHeight(pk.x, pk.z) - 0.8;
      var mGeo = new THREE.CylinderGeometry(0.32, pk.r, pk.h, 28, 10);
      var mPos = mGeo.attributes.position;
      var colors = new Float32Array(mPos.count * 3);
      var cRock = new THREE.Color(0x6d361b);
      var cMid = new THREE.Color(0x9a5832);
      var cSnow = new THREE.Color(0xdce7f5);
      var tmpCol = new THREE.Color();

      for (var vi = 0; vi < mPos.count; vi++) {
        var vx = mPos.getX(vi);
        var vy = mPos.getY(vi);
        var vz = mPos.getZ(vi);
        var hNorm = (vy + pk.h * 0.5) / pk.h;
        var ang = Math.atan2(vz, vx);
        var rad = Math.hypot(vx, vz);

        if (rad > 0.1 && hNorm < 0.98) {
          var ridge = 1 + 0.18 * Math.sin(ang * 5 + pk.seed) + 0.1 * Math.cos(ang * 9 - pk.seed * 1.7 + hNorm * 3.0);
          var spread = ridge * (1 + (1 - hNorm) * 0.08);
          mPos.setX(vi, vx * spread);
          mPos.setZ(vi, vz * spread);
        }

        var snowLine = 0.46 + 0.12 * Math.sin(ang * 4 + pk.seed);
        if (hNorm < snowLine) {
          tmpCol.lerpColors(cRock, cMid, hNorm / snowLine);
        } else {
          var blend = Math.min(1, (hNorm - snowLine) / 0.18);
          tmpCol.lerpColors(cMid, cSnow, blend);
        }
        colors[vi * 3] = tmpCol.r;
        colors[vi * 3 + 1] = tmpCol.g;
        colors[vi * 3 + 2] = tmpCol.b;
      }
      mGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      mGeo.computeVertexNormals();

      var mBody = new THREE.Mesh(mGeo, mtnMat);
      mBody.position.set(pk.x, mBaseY + pk.h * 0.5, pk.z);
      mBody.castShadow = true;
      mBody.receiveShadow = true;
      scene.add(mBody);
    }
  }

  function buildTrackAndBridge(scene, mats) {
    var THREE = global.THREE;
    var M = ns.Models;

    // Gingerbread arch bridge across river at x=0, z=4.9
    var bridge = M.buildBridge(mats);
    bridge.position.set(0, 0.18, getRiverZ(0));
    scene.add(bridge);

    // Closed-loop train track passing smoothly across the bridge and around the village
    var bridgeY = 1.09;
    var bridgeZ = getRiverZ(0);

    var pts = [
      new THREE.Vector3(-3.3, bridgeY - 0.03, bridgeZ),
      new THREE.Vector3(0, bridgeY + 0.04, bridgeZ),
      new THREE.Vector3(3.3, bridgeY - 0.03, bridgeZ),
      new THREE.Vector3(7.4, getTerrainHeight(7.4, 4.4) + 0.22, 4.4),
      new THREE.Vector3(10.8, getTerrainHeight(10.8, 1.4) + 0.2, 1.4),
      new THREE.Vector3(11.3, getTerrainHeight(11.3, -3.6) + 0.2, -3.6),
      new THREE.Vector3(8.6, getTerrainHeight(8.6, -8.3) + 0.22, -8.3),
      new THREE.Vector3(0.0, getTerrainHeight(0.0, -9.8) + 0.22, -9.8),
      new THREE.Vector3(-8.6, getTerrainHeight(-8.6, -8.3) + 0.22, -8.3),
      new THREE.Vector3(-11.3, getTerrainHeight(-11.3, -3.6) + 0.2, -3.6),
      new THREE.Vector3(-10.8, getTerrainHeight(-10.8, 1.4) + 0.2, 1.4),
      new THREE.Vector3(-7.4, getTerrainHeight(-7.4, 4.4) + 0.22, 4.4)
    ];

    var curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
    state.trackCurve = curve;

    // Subtle cocoa gravel roadbed underneath the sleepers
    var bedMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 160, 0.52, 6, true),
      new THREE.MeshStandardMaterial({ color: 0x4b2b1a, roughness: 0.92 })
    );
    bedMesh.scale.y = 0.22;
    bedMesh.position.y = -0.02;
    bedMesh.receiveShadow = true;
    scene.add(bedMesh);

    // Offset left & right steel rails
    var railSteps = 180;
    var leftRailPts = [];
    var rightRailPts = [];
    var up = new THREE.Vector3(0, 1, 0);

    for (var i = 0; i < railSteps; i++) {
      var u = i / railSteps;
      var p = curve.getPointAt(u);
      var t = curve.getTangentAt(u).normalize();
      var side = new THREE.Vector3().crossVectors(up, t).normalize();
      leftRailPts.push(p.clone().addScaledVector(side, 0.34).add(new THREE.Vector3(0, 0.04, 0)));
      rightRailPts.push(p.clone().addScaledVector(side, -0.34).add(new THREE.Vector3(0, 0.04, 0)));
    }

    var leftCurve = new THREE.CatmullRomCurve3(leftRailPts, true);
    var rightCurve = new THREE.CatmullRomCurve3(rightRailPts, true);

    var railMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.22
    });
    var leftRailMesh = new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 180, 0.036, 6, true), railMat);
    var rightRailMesh = new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 180, 0.036, 6, true), railMat);
    scene.add(leftRailMesh, rightRailMesh);

    // Cookie/wooden sleepers (ties) around the whole loop
    var tieCount = 128;
    var tieGeo = new THREE.BoxGeometry(0.95, 0.06, 0.15);
    var tieMat = mats.trunk;
    var dummy = new THREE.Object3D();
    var tiesInst = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);
    tiesInst.receiveShadow = true;

    for (var k = 0; k < tieCount; k++) {
      var uk = k / tieCount;
      var pk = curve.getPointAt(uk);
      var tk = curve.getTangentAt(uk).normalize();
      dummy.position.copy(pk);
      dummy.lookAt(pk.clone().add(tk));
      dummy.updateMatrix();
      tiesInst.setMatrixAt(k, dummy.matrix);
    }
    scene.add(tiesInst);

    // Two cozy frosted mountain tunnels along the northern loop
    var tunnelUs = [0.43, 0.59];
    for (var tu = 0; tu < tunnelUs.length; tu++) {
      var tp = curve.getPointAt(tunnelUs[tu]);
      var tt = curve.getTangentAt(tunnelUs[tu]).normalize();
      var tunnel = new THREE.Group();
      tunnel.position.copy(tp);
      tunnel.lookAt(tp.clone().add(tt));

      var archShell = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.32, 2.2, 16, 1, false, 0, Math.PI),
        mats.gingerbreadPresets[3]
      );
      archShell.rotation.z = Math.PI * 0.5;
      archShell.rotation.y = Math.PI * 0.5;
      archShell.position.y = 0.55;
      archShell.castShadow = true;
      tunnel.add(archShell);

      var snowArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.16, 8, 18, Math.PI),
        mats.icing
      );
      snowArch.position.set(0, 0.55, 1.08);
      tunnel.add(snowArch);

      var snowArchBack = snowArch.clone();
      snowArchBack.position.z = -1.08;
      tunnel.add(snowArchBack);

      scene.add(tunnel);
    }

    // Build Droid Express train & add cars to scene
    var train = M.buildTrain(mats);
    state.train = train;
    for (var c = 0; c < train.cars.length; c++) {
      scene.add(train.cars[c]);
    }
  }

  function buildSceneryAndVillage(scene, mats) {
    var M = ns.Models;

    // Central hero Christmas tree in the square
    var heroTree = M.buildHeroChristmasTree(mats);
    var sqY = getTerrainHeight(0, -2.0);
    heroTree.root.position.set(0, sqY + 0.04, -2.0);
    scene.add(heroTree.root);
    state.heroTree = heroTree;

    // 5 distinct gingerbread houses arranged in a cozy arc around the plaza
    var cfgs = getHouseConfigs();
    state.houses = [];
    for (var i = 0; i < cfgs.length; i++) {
      var cfg = cfgs[i];
      var house = M.buildGingerbreadHouse(cfg, mats);
      var hy = getTerrainHeight(cfg.x, cfg.z);
      house.root.position.set(cfg.x, hy - 0.04, cfg.z);
      house.root.rotation.y = cfg.rotY;
      scene.add(house.root);
      state.houses.push(house);
    }

    // 8 Candy-cane streetlamps framing the plaza, bridge & southern fairground
    var lampSpots = [
      { x: -3.2, z: 0.7, rot: 0.35 },
      { x: 3.2, z: 0.7, rot: Math.PI - 0.35 },
      { x: -4.2, z: 3.1, rot: 0.45 },
      { x: 4.2, z: 3.1, rot: Math.PI - 0.45 },
      { x: -3.1, z: 8.8, rot: 0.2 },
      { x: 3.7, z: 8.8, rot: Math.PI - 0.2 },
      { x: -8.6, z: 9.6, rot: 0.55 },
      { x: 5.2, z: 12.6, rot: Math.PI - 0.5 }
    ];
    state.streetLamps = [];
    for (var l = 0; l < lampSpots.length; l++) {
      var ls = lampSpots[l];
      var lamp = M.buildStreetLamp(mats);
      lamp.root.position.set(ls.x, getTerrainHeight(ls.x, ls.z) - 0.02, ls.z);
      lamp.root.rotation.y = ls.rot;
      scene.add(lamp.root);
      state.streetLamps.push(lamp);
    }

    // Overhead festive festoon string lights crisscrossing the plaza & market
    var THREE = global.THREE;
    state.festoonBulbs = [];
    var festoonPairs = [
      [new THREE.Vector3(-3.0, 2.35, 0.7), new THREE.Vector3(3.0, 2.35, 0.7), 0.55, 9],
      [new THREE.Vector3(-4.0, 2.35, 3.1), new THREE.Vector3(-3.0, 2.35, 0.7), 0.35, 6],
      [new THREE.Vector3(4.0, 2.35, 3.1), new THREE.Vector3(3.0, 2.35, 0.7), 0.35, 6],
      [new THREE.Vector3(-3.0, 2.3, 8.8), new THREE.Vector3(3.5, 2.3, 8.8), 0.58, 10],
      [new THREE.Vector3(-8.4, 2.3, 9.6), new THREE.Vector3(-3.0, 2.3, 8.8), 0.52, 8],
      [new THREE.Vector3(3.5, 2.3, 8.8), new THREE.Vector3(5.0, 2.3, 12.6), 0.45, 7]
    ];
    for (var fp = 0; fp < festoonPairs.length; fp++) {
      var fest = M.buildFestoonLights(
        festoonPairs[fp][0],
        festoonPairs[fp][1],
        festoonPairs[fp][2],
        festoonPairs[fp][3],
        mats
      );
      scene.add(fest.root);
      for (var fb = 0; fb < fest.bulbs.length; fb++) {
        state.festoonBulbs.push(fest.bulbs[fb]);
      }
    }

    // --- Southern Fairground & Meadow Landmarks ---
    // 1. Candy-Cane Carousel (southwest fairground)
    var carousel = M.buildCarousel(mats);
    carousel.root.position.set(-5.6, getTerrainHeight(-5.6, 11.2) - 0.04, 11.2);
    scene.add(carousel.root);
    state.carousel = carousel;

    // 2. Gingerbread Windmill (west meadow hill)
    var windmill = M.buildWindmill(mats);
    windmill.root.position.set(-10.8, getTerrainHeight(-10.8, 7.6) - 0.04, 7.6);
    windmill.root.rotation.y = 0.62;
    scene.add(windmill.root);
    state.windmill = windmill;

    // 3. Holiday Market Courtyard (3 stalls + central cobblestone pad + Wishing Well)
    var marketPad = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.12, 30), mats.cobble);
    marketPad.position.set(0.3, getTerrainHeight(0.3, 11.4) - 0.02, 11.4);
    marketPad.receiveShadow = true;
    scene.add(marketPad);

    var marketRim = new THREE.Mesh(new THREE.TorusGeometry(3.58, 0.08, 8, 36), mats.icing);
    marketRim.rotation.x = Math.PI * 0.5;
    marketRim.position.set(0.3, marketPad.position.y + 0.05, 11.4);
    scene.add(marketRim);

    var well = M.buildWishingWell(mats);
    well.position.set(0.3, marketPad.position.y + 0.05, 11.0);
    scene.add(well);

    var stallSpecs = [
      { title: 'SWEETS', awning: mats.awningRed, bg: '#7d1b24', x: -1.9, z: 13.8, rot: 0.45 },
      { title: 'CIDER', awning: mats.awningGreen, bg: '#1b553f', x: 0.7, z: 14.4, rot: -0.05 },
      { title: 'TOYS', awning: mats.awningGold, bg: '#6e3714', x: 3.1, z: 13.1, rot: -0.62 }
    ];
    for (var st = 0; st < stallSpecs.length; st++) {
      var sc = stallSpecs[st];
      var stall = M.buildMarketStall(sc.title, sc.awning, sc.bg, mats);
      stall.position.set(sc.x, getTerrainHeight(sc.x, sc.z) - 0.03, sc.z);
      stall.rotation.y = sc.rot + Math.PI;
      scene.add(stall);
    }

    // 4. Parked Festive Sleigh + Twin Reindeer (southeast meadow)
    var sleighScene = M.buildSleighScene(mats);
    sleighScene.root.position.set(8.2, getTerrainHeight(8.2, 10.6) - 0.03, 10.6);
    sleighScene.root.rotation.y = -0.82;
    scene.add(sleighScene.root);
    state.sleighScene = sleighScene;

    // 5. Droid Express Alpine Train Station (east trackside)
    var station = M.buildTrainStation(mats);
    station.position.set(11.4, getTerrainHeight(11.4, 5.4) - 0.02, 5.4);
    station.rotation.y = -0.58;
    scene.add(station);

    // 6. Arched Pedestrian Footbridge across the frozen river (east side)
    var footbridge = M.buildFootbridge(mats);
    var fbX = 8.4;
    footbridge.position.set(fbX, -0.02, getRiverZ(fbX));
    footbridge.rotation.y = 0.08;
    scene.add(footbridge);

    // 7. Stepping-stone cookie footpaths connecting plaza, bridge, and market
    var pathStones = [
      [-1.8, 2.2], [-1.2, 3.0], [-0.4, 3.6],
      [2.2, 1.8], [3.5, 2.4], [4.8, 3.1], [5.8, 3.8],
      [6.3, 7.6], [5.4, 8.6], [4.1, 9.5], [2.8, 10.2],
      [-0.6, 7.4], [-0.3, 8.4], [0.0, 9.4],
      [-2.2, 10.8], [-3.3, 11.0]
    ];
    for (var psIdx = 0; psIdx < pathStones.length; psIdx++) {
      var stX = pathStones[psIdx][0];
      var stZ = pathStones[psIdx][1];
      var stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 10), mats.cobble);
      stone.position.set(stX, getTerrainHeight(stX, stZ) + 0.01, stZ);
      stone.receiveShadow = true;
      scene.add(stone);
    }

    // 8. Snow-dusted Park Benches around plaza & southern courtyard
    var benchSpots = [
      { x: -3.2, z: -2.0, rot: Math.PI * 0.5 },
      { x: 3.2, z: -2.0, rot: -Math.PI * 0.5 },
      { x: -2.4, z: 9.8, rot: 0.45 },
      { x: 3.2, z: 9.6, rot: -0.45 }
    ];
    for (var bi = 0; bi < benchSpots.length; bi++) {
      var bSpot = benchSpots[bi];
      var bench = M.buildParkBench(mats);
      bench.position.set(bSpot.x, getTerrainHeight(bSpot.x, bSpot.z) - 0.02, bSpot.z);
      bench.rotation.y = bSpot.rot;
      scene.add(bench);
    }

    // 9. Giant Swirl Lollipops & Candy-Cane Fences framing the fairground
    var lolliSpots = [
      { x: -8.6, z: 12.2, v: 0, s: 1.05, r: 0.3 },
      { x: -3.4, z: 14.6, v: 1, s: 0.95, r: -0.2 },
      { x: 5.1, z: 13.8, v: 2, s: 1.08, r: 0.4 },
      { x: 11.2, z: 8.6, v: 0, s: 0.95, r: -0.5 },
      { x: -13.2, z: 5.4, v: 1, s: 1.0, r: 0.55 },
      { x: -5.2, z: 2.2, v: 2, s: 0.85, r: 0.25 },
      { x: 5.3, z: 2.0, v: 0, s: 0.85, r: -0.25 }
    ];
    for (var li = 0; li < lolliSpots.length; li++) {
      var lsp = lolliSpots[li];
      var lolli = M.buildGiantLollipop(lsp.v, lsp.s, mats);
      lolli.position.set(lsp.x, getTerrainHeight(lsp.x, lsp.z) - 0.03, lsp.z);
      lolli.rotation.y = lsp.r;
      scene.add(lolli);
    }

    var fenceSpecs = [
      { x: -9.8, z: 11.4, len: 2.6, rot: 0.72 },
      { x: 6.4, z: 13.4, len: 2.6, rot: -0.55 },
      { x: 10.6, z: 11.6, len: 2.4, rot: -1.1 },
      { x: -7.4, z: 14.0, len: 2.6, rot: 0.35 }
    ];
    for (var fi = 0; fi < fenceSpecs.length; fi++) {
      var fsp = fenceSpecs[fi];
      var fence = M.buildCandyFence(fsp.len, mats);
      fence.position.set(fsp.x, getTerrainHeight(fsp.x, fsp.z) - 0.02, fsp.z);
      fence.rotation.y = fsp.rot;
      scene.add(fence);
    }

    // 10. Frosted riverbank boulders & snowdrifts along the frozen river
    var rockSpots = [
      [-13.8, 3.8, 0.55], [-10.4, 3.1, 0.45], [-6.8, 4.1, 0.5],
      [-5.2, 6.9, 0.42], [4.2, 6.4, 0.46], [8.8, 6.8, 0.52],
      [12.4, 7.6, 0.48], [13.9, 5.2, 0.55]
    ];
    for (var ri = 0; ri < rockSpots.length; ri++) {
      var rs = rockSpots[ri];
      var rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rs[2], 1),
        ri % 2 === 0 ? mats.icing : mats.snow
      );
      rock.scale.set(1.3, 0.62, 1.1);
      rock.position.set(rs[0], getTerrainHeight(rs[0], rs[1]) + 0.04, rs[1]);
      rock.receiveShadow = true;
      rock.castShadow = true;
      scene.add(rock);
    }

    // 11. Animated Gingerbread Villagers strolling/waving in the square & market
    var villagerSpecs = [
      { id: 'villager-1', name: 'Baker Ginger', scarf: '#e63946', x: -2.2, z: -0.6, rot: 0.6, phase: 0.0 },
      { id: 'villager-2', name: 'Caroling Cookie', scarf: '#2a9d8f', x: 1.9, z: -0.8, rot: -0.5, phase: 1.4 },
      { id: 'villager-3', name: 'Market Ginger', scarf: '#ffbe0b', x: -1.3, z: 12.0, rot: 0.3, phase: 2.6 },
      { id: 'villager-4', name: 'Carousel Kid', scarf: '#8338ec', x: -3.2, z: 11.8, rot: -1.1, phase: 3.9 },
      { id: 'villager-5', name: 'Sleigh Helper', scarf: '#c92a35', x: 6.2, z: 10.6, rot: 1.0, phase: 5.1 }
    ];
    state.villagers = [];
    for (var vi = 0; vi < villagerSpecs.length; vi++) {
      var vs = villagerSpecs[vi];
      var vil = M.buildGingerbreadMan(vs.scarf, 0.92, mats, vs.id, vs.name);
      var vy = getTerrainHeight(vs.x, vs.z);
      vil.root.position.set(vs.x, vy, vs.z);
      vil.root.rotation.y = vs.rot;
      scene.add(vil.root);
      state.villagers.push({
        id: vs.id,
        name: vs.name,
        root: vil.root,
        armL: vil.armL,
        armR: vil.armR,
        baseY: vy,
        phase: vs.phase,
        hopTimer: 0
      });
    }

    // 12. Animated Ice-Skating Gingerbread Villagers on the frozen river!
    var skaterSpecs = [
      { id: 'skater-1', name: 'River Skater Pip', scarf: '#3a86ff', cx: -8.6, rx: 2.6, rz: 0.55, speed: 0.68, phase: 0.0 },
      { id: 'skater-2', name: 'River Skater Mint', scarf: '#ff4d6d', cx: -12.6, rx: 1.9, rz: 0.45, speed: -0.76, phase: 2.2 },
      { id: 'skater-3', name: 'River Skater Joy', scarf: '#2ec4b6', cx: 10.6, rx: 2.3, rz: 0.5, speed: 0.64, phase: 4.1 }
    ];
    state.skaters = [];
    for (var ski = 0; ski < skaterSpecs.length; ski++) {
      var sks = skaterSpecs[ski];
      var sk = M.buildGingerbreadMan(sks.scarf, 0.85, mats, sks.id, sks.name);
      sk.root.position.set(sks.cx, WATER_LEVEL + 0.02, getRiverZ(sks.cx));
      scene.add(sk.root);
      state.skaters.push({
        id: sks.id,
        name: sks.name,
        root: sk.root,
        armL: sk.armL,
        armR: sk.armR,
        cx: sks.cx,
        rx: sks.rx,
        rz: sks.rz,
        speed: sks.speed,
        phase: sks.phase,
        hopTimer: 0
      });
    }

    // 13. Cute Penguins along the icy riverbanks
    var penguinSpots = [
      { x: -6.0, z: 6.4, rot: 0.4, s: 0.9, phase: 0.2 },
      { x: -5.3, z: 6.7, rot: -0.3, s: 0.72, phase: 1.8 },
      { x: 8.4, z: 7.4, rot: -0.6, s: 0.86, phase: 3.1 }
    ];
    state.penguins = [];
    for (var pi = 0; pi < penguinSpots.length; pi++) {
      var psp = penguinSpots[pi];
      var peng = M.buildPenguin(psp.s, mats);
      var py = getTerrainHeight(psp.x, psp.z);
      peng.position.set(psp.x, py - 0.01, psp.z);
      peng.rotation.y = psp.rot;
      scene.add(peng);
      state.penguins.push({ root: peng, baseRotY: psp.rot, phase: psp.phase });
    }

    // Pine tree clusters around the island perimeter & hills
    var pineSpots = [
      [-10.2, -1.2, 1.05],
      [-9.5, -5.6, 0.92],
      [-7.2, -7.8, 1.15],
      [-2.5, -8.5, 0.88],
      [2.6, -8.4, 0.96],
      [7.4, -7.6, 1.1],
      [9.8, -5.4, 0.9],
      [10.2, -1.0, 1.02],
      [-8.4, 7.6, 1.12],
      [-6.5, 8.6, 0.84],
      [6.4, 8.5, 0.9],
      [8.5, 7.4, 1.1],
      [-13.2, 1.8, 1.15],
      [13.1, 1.6, 1.08],
      [-13.8, 8.8, 1.18],
      [-11.8, 11.8, 0.96],
      [-8.4, 14.2, 1.06],
      [-4.2, 15.2, 0.86],
      [4.6, 15.0, 0.92],
      [8.8, 13.8, 1.12],
      [12.4, 10.6, 1.05],
      [14.2, 6.8, 0.95],
      [-14.6, -2.4, 0.98],
      [14.4, -2.2, 1.02]
    ];
    for (var p = 0; p < pineSpots.length; p++) {
      var ps = pineSpots[p];
      var tree = M.buildPineTree(ps[2], mats, p * 1.3);
      tree.position.set(ps[0], getTerrainHeight(ps[0], ps[1]) - 0.04, ps[1]);
      scene.add(tree);
    }

    // Cheerful snowmen greeting visitors along the river & fairground
    var sm1 = M.buildSnowman('#264653', '#e63946', 1.05, mats);
    sm1.position.set(-5.6, getTerrainHeight(-5.6, 7.4) - 0.04, 7.4);
    sm1.rotation.y = 0.45;
    scene.add(sm1);

    var sm2 = M.buildSnowman('#6d2e46', '#2a9d8f', 0.98, mats);
    sm2.position.set(5.4, getTerrainHeight(5.4, 7.5) - 0.04, 7.5);
    sm2.rotation.y = -0.45;
    scene.add(sm2);

    var sm3 = M.buildSnowman('#1d3557', '#f4a261', 0.88, mats);
    sm3.position.set(-2.6, getTerrainHeight(-2.6, 14.8) - 0.04, 14.8);
    sm3.rotation.y = 0.25;
    scene.add(sm3);

    // 12 collectible hidden treats
    var treatCfgs = getTreatConfigs();
    state.treats = [];
    for (var t = 0; t < treatCfgs.length; t++) {
      var tc = treatCfgs[t];
      var treat = M.buildTreatMesh(tc, mats);
      var ty = getTerrainHeight(tc.x, tc.z);
      treat.baseY = ty + 0.06;
      treat.collected = false;
      treat.root.position.set(tc.x, treat.baseY, tc.z);
      scene.add(treat.root);
      state.treats.push(treat);
    }
  }

  function buildSkyAndAtmosphere(scene, mats) {
    var THREE = global.THREE;

    // Gradient sky dome shader
    state.skyUniforms = {
      topColor: { value: new THREE.Color(0x061024) },
      bottomColor: { value: new THREE.Color(0x162d4f) }
    };
    var skyGeo = new THREE.SphereGeometry(140, 32, 20);
    var skyMat = new THREE.ShaderMaterial({
      uniforms: state.skyUniforms,
      vertexShader: [
        'varying vec3 vWorldPos;',
        'void main() {',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 topColor;',
        'uniform vec3 bottomColor;',
        'varying vec3 vWorldPos;',
        'void main() {',
        '  float h = normalize(vWorldPos).y;',
        '  float t = smoothstep(-0.08, 0.65, h);',
        '  gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);',
        '}'
      ].join('\n'),
      side: THREE.BackSide,
      depthWrite: false
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Twinkling stars
    var starCount = 480;
    var starPos = new Float32Array(starCount * 3);
    for (var i = 0; i < starCount; i++) {
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.random() * Math.PI * 0.44;
      var r = 95 + Math.random() * 18;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    var starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    var starMat = new THREE.PointsMaterial({
      color: 0xfff8e6,
      size: 0.9,
      map: ns.Textures.createSoftSpriteTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    state.starsPoints = new THREE.Points(starGeo, starMat);
    scene.add(state.starsPoints);

    // Aurora Borealis ribbon in the northern sky
    state.auroraUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0.72 }
    };
    var auroraGeo = new THREE.CylinderGeometry(54, 58, 18, 48, 8, true, Math.PI * 0.65, Math.PI * 0.7);
    var auroraMat = new THREE.ShaderMaterial({
      uniforms: state.auroraUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: [
        'uniform float uTime;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vec3 p = position;',
        '  p.x += sin(uv.x * 12.0 + uTime * 0.7) * 2.4;',
        '  p.z += cos(uv.x * 9.0 - uTime * 0.5) * 2.4;',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform float uTime;',
        'uniform float uOpacity;',
        'varying vec2 vUv;',
        'void main() {',
        '  float vFade = sin(vUv.y * 3.14159);',
        '  float hFade = smoothstep(0.0, 0.2, vUv.x) * (1.0 - smoothstep(0.8, 1.0, vUv.x));',
        '  float wave = 0.55 + 0.45 * sin(vUv.x * 18.0 + uTime * 1.1);',
        '  vec3 c1 = vec3(0.24, 0.96, 0.72);',
        '  vec3 c2 = vec3(0.55, 0.52, 1.0);',
        '  vec3 col = mix(c1, c2, vUv.y);',
        '  float a = vFade * hFade * wave * uOpacity;',
        '  gl_FragColor = vec4(col, a);',
        '}'
      ].join('\n')
    });
    state.auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
    state.auroraMesh.position.set(0, 8.8, -6);
    scene.add(state.auroraMesh);

    // Secondary softer violet-teal aurora curtain for richer northern sky depth
    var auroraGeo2 = new THREE.CylinderGeometry(64, 68, 14, 40, 6, true, Math.PI * 0.58, Math.PI * 0.84);
    state.auroraMesh2 = new THREE.Mesh(auroraGeo2, auroraMat);
    state.auroraMesh2.position.set(4, 13.5, -10);
    scene.add(state.auroraMesh2);

    // Glowing Moon with soft atmospheric halo & Daytime Sun
    state.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 24, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff5d4 })
    );
    state.moonMesh.position.set(-15, 13.2, -38);
    scene.add(state.moonMesh);

    var haloSpriteMat = new THREE.SpriteMaterial({
      map: ns.Textures.createSoftSpriteTexture(),
      color: 0xffe8b0,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    state.moonHalo = new THREE.Sprite(haloSpriteMat);
    state.moonHalo.position.copy(state.moonMesh.position);
    state.moonHalo.scale.set(14, 14, 1);
    scene.add(state.moonHalo);

    // Flying Santa Sleigh gliding across the night sky
    state.flyingSleigh = ns.Models.buildFlyingSleigh(mats);
    state.flyingSleigh.position.set(-18, 12.5, -18);
    scene.add(state.flyingSleigh);

    // Floating golden magic fireflies / sparkles over the village at night & dusk
    var ffCount = 65;
    var ffPos = new Float32Array(ffCount * 3);
    var ffData = [];
    for (var fi = 0; fi < ffCount; fi++) {
      var ang = Math.random() * Math.PI * 2;
      var rad = 2.0 + Math.random() * 13.5;
      var yBase = 1.1 + Math.random() * 4.2;
      ffPos[fi * 3] = Math.cos(ang) * rad;
      ffPos[fi * 3 + 1] = yBase;
      ffPos[fi * 3 + 2] = Math.sin(ang) * rad;
      ffData.push({
        baseX: ffPos[fi * 3],
        baseY: yBase,
        baseZ: ffPos[fi * 3 + 2],
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.9
      });
    }
    state.firefliesData = ffData;
    state.firefliesGeo = new THREE.BufferGeometry();
    state.firefliesGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    var ffMat = new THREE.PointsMaterial({
      color: 0xffdf78,
      size: 0.32,
      map: ns.Textures.createSoftSpriteTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    state.firefliesPoints = new THREE.Points(state.firefliesGeo, ffMat);
    scene.add(state.firefliesPoints);

    state.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 24, 20),
      new THREE.MeshBasicMaterial({ color: 0xfff1a8 })
    );
    state.sunMesh.position.set(24, 28, -42);
    state.sunMesh.visible = false;
    scene.add(state.sunMesh);

    // Puffy daytime clouds
    var clouds = new THREE.Group();
    var cloudPos = [
      [-18, 18, -28],
      [14, 20, -32],
      [-26, 16, -12]
    ];
    for (var cl = 0; cl < cloudPos.length; cl++) {
      var cg = new THREE.Group();
      for (var b = 0; b < 3; b++) {
        var puff = new THREE.Mesh(new THREE.SphereGeometry(2.1 - Math.abs(b - 1) * 0.45, 12, 10), mats.icing);
        puff.position.set((b - 1) * 1.7, b === 1 ? 0.5 : 0, 0);
        puff.scale.set(1.2, 0.72, 0.85);
        cg.add(puff);
      }
      cg.position.set(cloudPos[cl][0], cloudPos[cl][1], cloudPos[cl][2]);
      clouds.add(cg);
    }
    clouds.visible = false;
    state.cloudsGroup = clouds;
    scene.add(clouds);

    // 3D Snowfall particles
    var snowCount = 900;
    var sPos = new Float32Array(snowCount * 3);
    var sData = [];
    for (var s = 0; s < snowCount; s++) {
      sPos[s * 3] = (Math.random() - 0.5) * 44;
      sPos[s * 3 + 1] = Math.random() * 22;
      sPos[s * 3 + 2] = (Math.random() - 0.5) * 44;
      sData.push({
        speed: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        drift: 0.4 + Math.random() * 0.7
      });
    }
    state.snowData = sData;
    state.snowGeo = new THREE.BufferGeometry();
    state.snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    var snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.34,
      map: ns.Textures.createSoftSpriteTexture(),
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    });
    state.snowPoints = new THREE.Points(state.snowGeo, snowMat);
    scene.add(state.snowPoints);
  }

  function setupLights(scene) {
    var THREE = global.THREE;

    state.hemiLight = new THREE.HemisphereLight(0x8bb4ff, 0x3a241c, 0.72);
    scene.add(state.hemiLight);

    state.sunLight = new THREE.DirectionalLight(0xc2dcff, 0.88);
    state.sunLight.position.set(16, 24, 14);
    state.sunLight.castShadow = true;
    state.sunLight.shadow.mapSize.width = 1024;
    state.sunLight.shadow.mapSize.height = 1024;
    state.sunLight.shadow.camera.near = 2;
    state.sunLight.shadow.camera.far = 65;
    state.sunLight.shadow.camera.left = -21;
    state.sunLight.shadow.camera.right = 21;
    state.sunLight.shadow.camera.top = 21;
    state.sunLight.shadow.camera.bottom = -21;
    state.sunLight.shadow.bias = -0.0005;
    scene.add(state.sunLight);

    state.fillLight = new THREE.DirectionalLight(0xffb470, 0.45);
    state.fillLight.position.set(-14, 10, -12);
    scene.add(state.fillLight);
  }

  function applyAtmosphereMode(mode) {
    var THREE = global.THREE;
    if (!state.scene || !state.skyUniforms) return;

    if (mode === 'day') {
      state.skyUniforms.topColor.value.setHex(0x4f9ae2);
      state.skyUniforms.bottomColor.value.setHex(0xd6ecff);
      state.scene.fog = new THREE.FogExp2(0xcde6fc, 0.007);

      state.hemiLight.color.setHex(0xdff2ff);
      state.hemiLight.groundColor.setHex(0x886c5a);
      state.hemiLight.intensity = 1.05;

      state.sunLight.color.setHex(0xfff5dc);
      state.sunLight.intensity = 1.65;
      state.fillLight.intensity = 0.45;
      state.scene.environmentIntensity = 0.24;

      state.starsPoints.visible = false;
      state.auroraMesh.visible = false;
      if (state.auroraMesh2) state.auroraMesh2.visible = false;
      state.moonMesh.visible = false;
      if (state.moonHalo) state.moonHalo.visible = false;
      if (state.flyingSleigh) state.flyingSleigh.visible = false;
      if (state.firefliesPoints) state.firefliesPoints.visible = false;
      state.sunMesh.visible = true;
      state.cloudsGroup.visible = true;
      if (state.bloomPass) state.bloomPass.strength = 0.16;
    } else if (mode === 'dusk') {
      state.skyUniforms.topColor.value.setHex(0x1f2247);
      state.skyUniforms.bottomColor.value.setHex(0xd97d54);
      state.scene.fog = new THREE.FogExp2(0x6b4558, 0.0085);

      state.hemiLight.color.setHex(0xffb88c);
      state.hemiLight.groundColor.setHex(0x4b2a24);
      state.hemiLight.intensity = 0.72;

      state.sunLight.color.setHex(0xffa96b);
      state.sunLight.intensity = 1.25;
      state.fillLight.intensity = 0.42;
      state.scene.environmentIntensity = 0.2;

      state.starsPoints.visible = true;
      state.auroraMesh.visible = false;
      if (state.auroraMesh2) state.auroraMesh2.visible = false;
      state.moonMesh.visible = true;
      if (state.moonHalo) state.moonHalo.visible = true;
      if (state.flyingSleigh) state.flyingSleigh.visible = true;
      if (state.firefliesPoints) state.firefliesPoints.visible = true;
      state.sunMesh.visible = false;
      state.cloudsGroup.visible = true;
      if (state.bloomPass) state.bloomPass.strength = 0.26;
    } else if (mode === 'blizzard') {
      state.skyUniforms.topColor.value.setHex(0x162944);
      state.skyUniforms.bottomColor.value.setHex(0x4d6b8a);
      state.scene.fog = new THREE.FogExp2(0x3a5470, 0.022);

      state.hemiLight.color.setHex(0x7aa4d4);
      state.hemiLight.groundColor.setHex(0x2b1d17);
      state.hemiLight.intensity = 0.56;

      state.sunLight.color.setHex(0x9ac0eb);
      state.sunLight.intensity = 0.72;
      state.fillLight.intensity = 0.3;
      state.scene.environmentIntensity = 0.14;

      state.starsPoints.visible = false;
      state.auroraMesh.visible = false;
      if (state.auroraMesh2) state.auroraMesh2.visible = false;
      state.moonMesh.visible = false;
      if (state.moonHalo) state.moonHalo.visible = false;
      if (state.flyingSleigh) state.flyingSleigh.visible = false;
      if (state.firefliesPoints) state.firefliesPoints.visible = false;
      state.sunMesh.visible = false;
      state.cloudsGroup.visible = false;
      if (state.bloomPass) state.bloomPass.strength = 0.3;
    } else {
      // night
      state.skyUniforms.topColor.value.setHex(0x050d1e);
      state.skyUniforms.bottomColor.value.setHex(0x172c50);
      state.scene.fog = new THREE.FogExp2(0x101f3a, 0.0095);

      state.hemiLight.color.setHex(0x6d93cc);
      state.hemiLight.groundColor.setHex(0x291812);
      state.hemiLight.intensity = 0.44;

      state.sunLight.color.setHex(0x8db4eb);
      state.sunLight.intensity = 0.78;
      state.fillLight.intensity = 0.28;
      state.scene.environmentIntensity = 0.14;

      state.starsPoints.visible = true;
      state.auroraMesh.visible = true;
      if (state.auroraMesh2) state.auroraMesh2.visible = true;
      state.moonMesh.visible = true;
      if (state.moonHalo) state.moonHalo.visible = true;
      if (state.flyingSleigh) state.flyingSleigh.visible = true;
      if (state.firefliesPoints) state.firefliesPoints.visible = true;
      state.sunMesh.visible = false;
      state.cloudsGroup.visible = false;
      if (state.bloomPass) state.bloomPass.strength = 0.28;
    }

    // Streetlamps glow pools shine stronger at night/blizzard
    var glowOpacity = mode === 'day' ? 0.08 : 0.42;
    for (var i = 0; i < state.streetLamps.length; i++) {
      if (state.streetLamps[i].glowPoolMat) {
        state.streetLamps[i].glowPoolMat.opacity = glowOpacity;
      }
    }
  }

  function spawnSmokePuff(worldPos, radius, driftX, driftY, maxAge, opacity) {
    var THREE = global.THREE;
    if (!state.smokeGroup || state.smokeParticles.length > 90) return;
    if (!state.smokeTex) {
      state.smokeTex = ns.Textures.createSoftSpriteTexture();
    }

    var mat = new THREE.SpriteMaterial({
      map: state.smokeTex,
      color: 0xf4f7fc,
      transparent: true,
      opacity: opacity || 0.42,
      depthWrite: false
    });
    var sprite = new THREE.Sprite(mat);
    sprite.position.copy(worldPos);
    var baseScale = (radius || 0.16) * 3.0;
    sprite.scale.set(baseScale, baseScale, 1);
    state.smokeGroup.add(sprite);

    state.smokeParticles.push({
      mesh: sprite,
      mat: mat,
      baseScale: baseScale,
      age: 0,
      maxAge: maxAge || 2.4,
      vx: driftX || (Math.random() - 0.5) * 0.25,
      vy: driftY || 0.8 + Math.random() * 0.35,
      vz: (Math.random() - 0.5) * 0.22,
      startOpacity: opacity || 0.42
    });
  }

  function spawnSparklesAt(worldPos, count) {
    var THREE = global.THREE;
    if (!state.fxGroup) return;
    var palette = [0xffd166, 0xff4d6d, 0x4cc9f0, 0x80ed99, 0xffffff];
    var total = count || 24;

    for (var i = 0; i < total; i++) {
      var col = palette[i % palette.length];
      var mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 1
      });
      var m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mat);
      m.position.copy(worldPos).add(new THREE.Vector3(0, 0.35, 0));
      state.fxGroup.add(m);

      var ang = Math.random() * Math.PI * 2;
      var spd = 1.5 + Math.random() * 2.8;
      state.sparkles.push({
        mesh: m,
        mat: mat,
        vx: Math.cos(ang) * spd,
        vy: 2.2 + Math.random() * 3.0,
        vz: Math.sin(ang) * spd,
        age: 0,
        maxAge: 0.9 + Math.random() * 0.5
      });
    }
  }

  function launchFirework(x, z) {
    var THREE = global.THREE;
    if (!state.fxGroup) return;
    var palette = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ed99, 0xc77dff];
    var baseColor = palette[Math.floor(Math.random() * palette.length)];
    var burstPos = new THREE.Vector3(x, 8.5 + Math.random() * 4.5, z);

    for (var i = 0; i < 36; i++) {
      var mat = new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? 0xffffff : baseColor,
        transparent: true,
        opacity: 1
      });
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), mat);
      p.position.copy(burstPos);
      state.fxGroup.add(p);

      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      var spd = 3.2 + Math.random() * 3.8;
      state.fireworks.push({
        mesh: p,
        mat: mat,
        vx: spd * Math.sin(phi) * Math.cos(theta),
        vy: spd * Math.cos(phi),
        vz: spd * Math.sin(phi) * Math.sin(theta),
        age: 0,
        maxAge: 1.35 + Math.random() * 0.5
      });
    }
  }

  function updateTrain(dt) {
    if (!state.train || !state.trackCurve) return;
    var speed = state.trainSpeed + state.trainBoost;
    if (state.trainBoost > 0) {
      state.trainBoost = Math.max(0, state.trainBoost - dt * 0.04);
    }
    state.trainU = (state.trainU + speed * dt) % 1;

    var spacings = [0, 0.025, 0.047, 0.07];
    var cars = state.train.cars;
    for (var i = 0; i < cars.length; i++) {
      var u = (state.trainU - spacings[i] + 1) % 1;
      var pos = state.trackCurve.getPointAt(u);
      var tan = state.trackCurve.getTangentAt(u).normalize();
      cars[i].position.copy(pos);
      cars[i].lookAt(pos.clone().add(tan));
    }

    // Spin wheels
    var wheels = state.train.wheels;
    for (var w = 0; w < wheels.length; w++) {
      wheels[w].rotation.z -= dt * 7.5;
    }

    // Emit locomotive steam puffs
    state.steamTimer += dt;
    if (state.steamTimer > 0.14) {
      state.steamTimer = 0;
      var loco = cars[0];
      var stackWorld = state.train.stackLocalPos.clone().applyMatrix4(loco.matrixWorld);
      spawnSmokePuff(stackWorld, 0.16, (Math.random() - 0.5) * 0.35, 1.35, 1.8, 0.58);
    }
  }

  function updateParticles(dt) {
    // 1. Snowflakes
    if (state.snowGeo && state.snowData) {
      var posAttr = state.snowGeo.attributes.position;
      var arr = posAttr.array;
      var snowRatio = state.snowfall / 100;
      var isBlizzard = state.mode === 'blizzard';
      var activeCount = Math.floor(arr.length / 3 * (isBlizzard ? Math.max(0.7, snowRatio) : snowRatio));
      var windX = isBlizzard ? 7.2 : 0.45;
      var speedScale = isBlizzard ? 2.15 : 0.7 + snowRatio * 0.75;

      for (var i = 0; i < state.snowData.length; i++) {
        var idx = i * 3;
        if (i >= activeCount) {
          arr[idx + 1] = -999;
          continue;
        }
        if (arr[idx + 1] < -50) {
          arr[idx] = (Math.random() - 0.5) * 44;
          arr[idx + 1] = Math.random() * 22;
          arr[idx + 2] = (Math.random() - 0.5) * 44;
        }

        var d = state.snowData[i];
        arr[idx] += (windX + Math.sin(state.time * 1.4 + d.phase) * d.drift) * dt;
        arr[idx + 1] -= d.speed * speedScale * dt;
        arr[idx + 2] += Math.cos(state.time * 1.1 + d.phase) * d.drift * 0.6 * dt;

        if (arr[idx + 1] < -0.5) {
          arr[idx + 1] = 21.5;
          arr[idx] = (Math.random() - 0.5) * 44;
          arr[idx + 2] = (Math.random() - 0.5) * 44;
        }
        if (arr[idx] > 23) arr[idx] = -23;
        if (arr[idx] < -23) arr[idx] = 23;
      }
      posAttr.needsUpdate = true;
    }

    // 2. Chimney smoke
    state.smokeTimer += dt;
    if (state.smokeTimer > 0.45) {
      state.smokeTimer = 0;
      for (var h = 0; h < state.houses.length; h++) {
        if (!state.houses[h].lit) continue;
        var sw = state.houses[h].chimneyLocalPos.clone().applyMatrix4(state.houses[h].root.matrixWorld);
        spawnSmokePuff(sw, 0.14, state.mode === 'blizzard' ? 1.4 : 0.18, 0.72, 2.6, 0.36);
      }
    }

    for (var s = state.smokeParticles.length - 1; s >= 0; s--) {
      var sp = state.smokeParticles[s];
      sp.age += dt;
      if (sp.age >= sp.maxAge) {
        state.smokeGroup.remove(sp.mesh);
        sp.mat.dispose();
        state.smokeParticles.splice(s, 1);
        continue;
      }
      var p = sp.age / sp.maxAge;
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.scale.setScalar(sp.baseScale * (1 + p * 2.1));
      sp.mat.opacity = sp.startOpacity * (1 - p);
    }

    // 3. Sparkles
    for (var k = state.sparkles.length - 1; k >= 0; k--) {
      var sk = state.sparkles[k];
      sk.age += dt;
      if (sk.age >= sk.maxAge) {
        state.fxGroup.remove(sk.mesh);
        sk.mesh.geometry.dispose();
        sk.mat.dispose();
        state.sparkles.splice(k, 1);
        continue;
      }
      sk.vy -= 5.8 * dt;
      sk.mesh.position.x += sk.vx * dt;
      sk.mesh.position.y += sk.vy * dt;
      sk.mesh.position.z += sk.vz * dt;
      sk.mesh.rotation.y += dt * 6;
      sk.mat.opacity = 1 - sk.age / sk.maxAge;
    }

    // 4. Fireworks queue & bursts
    for (var q = state.fireworkQueue.length - 1; q >= 0; q--) {
      if (state.time >= state.fireworkQueue[q].at) {
        var fw = state.fireworkQueue[q];
        launchFirework(fw.x, fw.z);
        state.fireworkQueue.splice(q, 1);
      }
    }

    for (var f = state.fireworks.length - 1; f >= 0; f--) {
      var fp = state.fireworks[f];
      fp.age += dt;
      if (fp.age >= fp.maxAge) {
        state.fxGroup.remove(fp.mesh);
        fp.mesh.geometry.dispose();
        fp.mat.dispose();
        state.fireworks.splice(f, 1);
        continue;
      }
      fp.vy -= 2.4 * dt;
      fp.vx *= 0.985;
      fp.vz *= 0.985;
      fp.mesh.position.x += fp.vx * dt;
      fp.mesh.position.y += fp.vy * dt;
      fp.mesh.position.z += fp.vz * dt;
      fp.mat.opacity = 1 - fp.age / fp.maxAge;
    }
  }

  function updateAnimatedDetails(dt) {
    // Twinkle Hero tree bulbs & rotate star
    if (state.heroTree) {
      var tBulbs = state.heroTree.bulbs;
      for (var i = 0; i < tBulbs.length; i++) {
        var b = tBulbs[i];
        b.mat.emissiveIntensity = 1.25 + Math.sin(state.time * 3.2 + b.phase) * 0.75;
      }
      state.heroTree.star.rotation.y += dt * 0.9;
      state.heroTree.starHalo.rotation.y += dt * 0.9;
    }

    // House string lights, clock hands, bakery wheel
    for (var h = 0; h < state.houses.length; h++) {
      var house = state.houses[h];
      if (house.lit) {
        for (var hb = 0; hb < house.bulbs.length; hb++) {
          var bulb = house.bulbs[hb];
          bulb.mat.emissiveIntensity = 1.3 + Math.sin(state.time * 3.6 + bulb.phase) * 0.65;
        }
      }
      if (house.clockHands) {
        house.clockHands.minute.rotation.z = -state.time * 0.25;
        house.clockHands.hour.rotation.z = -state.time * 0.025;
      }
      if (house.spinningSign) {
        house.spinningSign.rotation.z += dt * 1.15;
      }
    }

    // Float & spin uncollected treats
    for (var t = 0; t < state.treats.length; t++) {
      var tr = state.treats[t];
      if (tr.collected) continue;
      tr.visual.position.y = 0.36 + Math.sin(state.time * 2.5 + t * 0.8) * 0.09;
      tr.visual.rotation.y += dt * 1.35;
      var s = 0.95 + Math.sin(state.time * 3.2 + t) * 0.1;
      tr.halo.scale.set(s, s, 1);
    }

    // Placed item gentle pop-in bounce
    for (var p = 0; p < state.placedItems.length; p++) {
      var item = state.placedItems[p];
      if (item.popScale < 1) {
        item.popScale = Math.min(1, item.popScale + dt * 4.5);
        var e = item.popScale;
        var overshot = e < 0.7 ? (e / 0.7) * 1.12 : 1.12 - ((e - 0.7) / 0.3) * 0.12;
        item.root.scale.setScalar(overshot);
      }
    }

    // Aurora & clouds motion
    if (state.auroraUniforms) {
      state.auroraUniforms.uTime.value = state.time;
    }
    if (state.cloudsGroup && state.cloudsGroup.visible) {
      state.cloudsGroup.position.x = Math.sin(state.time * 0.06) * 3.5;
    }

    // Festoon string lights gentle twinkle
    for (var fb = 0; fb < state.festoonBulbs.length; fb++) {
      var fBulb = state.festoonBulbs[fb];
      fBulb.mat.emissiveIntensity = 1.35 + Math.sin(state.time * 3.0 + fBulb.phase) * 0.6;
    }

    // Carousel rotation & bobbing reindeer
    if (state.carousel) {
      var car = state.carousel;
      if (car.boost > 0) car.boost = Math.max(0, car.boost - dt * 1.4);
      car.spinner.rotation.y += dt * (0.68 + car.boost);
      for (var m = 0; m < car.mounts.length; m++) {
        var mt = car.mounts[m];
        mt.mesh.position.y = 0.5 + Math.sin(state.time * 3.1 + mt.phase) * 0.16;
      }
      for (var cb = 0; cb < car.bulbs.length; cb++) {
        var cBulb = car.bulbs[cb];
        cBulb.mat.emissiveIntensity = 1.3 + Math.sin(state.time * 4.2 + cBulb.phase) * 0.65;
      }
    }

    // Windmill rotating sails
    if (state.windmill) {
      var wm = state.windmill;
      if (wm.boost > 0) wm.boost = Math.max(0, wm.boost - dt * 1.6);
      wm.sailHub.rotation.z -= dt * (0.55 + wm.boost);
    }

    // Gingerbread villagers gentle bob & wave (+ excited hop when clicked)
    for (var vi = 0; vi < state.villagers.length; vi++) {
      var v = state.villagers[vi];
      var hop = 0;
      if (v.hopTimer > 0) {
        v.hopTimer = Math.max(0, v.hopTimer - dt * 2.2);
        hop = Math.sin(v.hopTimer * Math.PI) * 0.55;
      }
      v.root.position.y = v.baseY + Math.abs(Math.sin(state.time * 2.4 + v.phase)) * 0.05 + hop;
      v.armL.rotation.z = 0.68 + Math.sin(state.time * 3.2 + v.phase) * 0.25;
      v.armR.rotation.z = -0.68 - Math.cos(state.time * 3.2 + v.phase) * 0.25;
    }

    // Ice-skating gingerbread villagers gliding smoothly on the frozen river
    for (var ski = 0; ski < state.skaters.length; ski++) {
      var sk = state.skaters[ski];
      var ang = state.time * sk.speed + sk.phase;
      var nx = sk.cx + Math.cos(ang) * sk.rx;
      var nz = getRiverZ(nx) + Math.sin(ang * 2) * sk.rz;
      var dx = nx - sk.root.position.x;
      var dz = nz - sk.root.position.z;
      if (Math.hypot(dx, dz) > 0.001) {
        sk.root.rotation.y = Math.atan2(dx, dz);
      }
      var skHop = 0;
      if (sk.hopTimer > 0) {
        sk.hopTimer = Math.max(0, sk.hopTimer - dt * 2.2);
        skHop = Math.sin(sk.hopTimer * Math.PI) * 0.5;
      }
      sk.root.position.set(nx, WATER_LEVEL + 0.02 + skHop, nz);
      sk.root.rotation.z = Math.sin(ang * 2) * 0.14;
      sk.armL.rotation.z = 0.85 + Math.sin(state.time * 4 + sk.phase) * 0.2;
      sk.armR.rotation.z = -0.85 - Math.sin(state.time * 4 + sk.phase) * 0.2;
    }

    // Cute penguins gentle waddle
    for (var pi = 0; pi < state.penguins.length; pi++) {
      var pg = state.penguins[pi];
      pg.root.rotation.z = Math.sin(state.time * 3.0 + pg.phase) * 0.12;
      pg.root.rotation.y = pg.baseRotY + Math.sin(state.time * 1.1 + pg.phase) * 0.2;
    }

    // Flying Santa Sleigh gliding gracefully in a wide sky orbit
    if (state.flyingSleigh && state.flyingSleigh.visible) {
      var sAng = state.time * 0.18;
      var sx = Math.cos(sAng) * 26;
      var sz = Math.sin(sAng) * 18 - 10;
      var sy = 12.2 + Math.sin(sAng * 2) * 1.6;
      var nextX = Math.cos(sAng + 0.04) * 26;
      var nextZ = Math.sin(sAng + 0.04) * 18 - 10;
      var nextY = 12.2 + Math.sin((sAng + 0.04) * 2) * 1.6;
      state.flyingSleigh.position.set(sx, sy, sz);
      state.flyingSleigh.lookAt(nextX, nextY, nextZ);
    }

    // Floating golden fireflies drift
    if (state.firefliesPoints && state.firefliesPoints.visible && state.firefliesGeo && state.firefliesData) {
      var fAttr = state.firefliesGeo.attributes.position;
      var fArr = fAttr.array;
      for (var fi = 0; fi < state.firefliesData.length; fi++) {
        var fd = state.firefliesData[fi];
        fArr[fi * 3] = fd.baseX + Math.sin(state.time * fd.speed + fd.phase) * 0.65;
        fArr[fi * 3 + 1] = fd.baseY + Math.cos(state.time * fd.speed * 0.8 + fd.phase) * 0.45;
        fArr[fi * 3 + 2] = fd.baseZ + Math.cos(state.time * fd.speed * 0.7 + fd.phase) * 0.65;
      }
      fAttr.needsUpdate = true;
    }

    // Periodic shooting stars in night mode
    if (state.mode === 'night' && state.fxGroup) {
      state.shootingStarTimer -= dt;
      if (state.shootingStarTimer <= 0) {
        state.shootingStarTimer = 5.0 + Math.random() * 6.0;
        var THREE = global.THREE;
        var ssMat = new THREE.MeshBasicMaterial({ color: 0xfff8d6, transparent: true, opacity: 1 });
        var ssMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.2), ssMat);
        var startX = (Math.random() - 0.5) * 46;
        var startY = 24 + Math.random() * 14;
        var startZ = -48 - Math.random() * 18;
        ssMesh.position.set(startX, startY, startZ);
        var vx = (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 14);
        var vy = -(10 + Math.random() * 8);
        var vz = 4;
        ssMesh.lookAt(startX + vx, startY + vy, startZ + vz);
        state.fxGroup.add(ssMesh);
        state.shootingStars.push({ mesh: ssMesh, mat: ssMat, vx: vx, vy: vy, vz: vz, age: 0, maxAge: 1.1 });
      }
    }
    for (var ssi = state.shootingStars.length - 1; ssi >= 0; ssi--) {
      var stObj = state.shootingStars[ssi];
      stObj.age += dt;
      if (stObj.age >= stObj.maxAge) {
        state.fxGroup.remove(stObj.mesh);
        stObj.mesh.geometry.dispose();
        stObj.mat.dispose();
        state.shootingStars.splice(ssi, 1);
        continue;
      }
      stObj.mesh.position.x += stObj.vx * dt;
      stObj.mesh.position.y += stObj.vy * dt;
      stObj.mesh.position.z += stObj.vz * dt;
      stObj.mat.opacity = 1 - stObj.age / stObj.maxAge;
    }

    // Smooth camera preset fly-to
    if (state.cameraTransition && state.camera && state.controls) {
      var ct = state.cameraTransition;
      ct.progress = Math.min(1, ct.progress + dt * 2.1);
      var k = 1 - Math.pow(1 - ct.progress, 3);
      state.camera.position.lerpVectors(ct.fromPos, ct.toPos, k);
      state.controls.target.lerpVectors(ct.fromTarget, ct.toTarget, k);
      if (ct.progress >= 1) {
        state.cameraTransition = null;
      }
    }
  }

  function animate(nowMs) {
    state.rafId = global.requestAnimationFrame(animate);
    if (!state.webglReady) return;

    var dt = state.lastFrameMs ? Math.min(0.05, (nowMs - state.lastFrameMs) / 1000) : 0.016;
    state.lastFrameMs = nowMs;
    state.time += dt;

    updateTrain(dt);
    updateParticles(dt);
    updateAnimatedDetails(dt);

    if (state.controls) {
      state.controls.update();
    }

    if (state.composer) {
      state.composer.render();
    } else if (state.renderer && state.scene && state.camera) {
      state.renderer.render(state.scene, state.camera);
    }
  }

  function handleResize() {
    if (!state.canvas || !state.renderer || !state.camera) return;
    var parent = state.canvas.parentElement;
    var rect = parent ? parent.getBoundingClientRect() : state.canvas.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width));
    var h = Math.max(240, Math.round(rect.height));
    state.cssWidth = w;
    state.cssHeight = h;

    var dpr = Math.min(global.devicePixelRatio || 1, 1.5);
    state.renderer.setPixelRatio(dpr);
    state.renderer.setSize(w, h, false);
    if (state.composer) {
      state.composer.setPixelRatio(dpr);
      state.composer.setSize(w, h);
    }
    if (state.bloomPass) {
      state.bloomPass.setSize(w, h);
    }
    state.camera.aspect = w / h;
    state.camera.updateProjectionMatrix();
  }

  function init(canvas) {
    var THREE = global.THREE;
    var ADDONS = global.THREE_ADDONS;
    if (!canvas || !THREE || !ADDONS) return;

    state.canvas = canvas;

    try {
      var renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      state.renderer = renderer;
    } catch (err) {
      return;
    }

    var scene = new THREE.Scene();
    state.scene = scene;

    // Soft studio PMREM environment for clearcoat icing/ice reflections
    try {
      var pmrem = new THREE.PMREMGenerator(state.renderer);
      var envTex = pmrem.fromScene(new ADDONS.RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.28;
      pmrem.dispose();
    } catch (e) {
      // Optional PMREM fallback
    }

    var camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.25, 220);
    var initPreset = CAMERA_PRESETS.overview;
    camera.position.set(initPreset.pos[0], initPreset.pos[1], initPreset.pos[2]);
    state.camera = camera;

    var controls = new ADDONS.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(initPreset.target[0], initPreset.target[1], initPreset.target[2]);
    controls.minDistance = 6.5;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.minPolarAngle = 0.14;
    controls.addEventListener('start', function () {
      state.cameraTransition = null;
    });
    state.controls = controls;

    state.raycaster = new THREE.Raycaster();
    state.mats = ns.Models.createSharedMaterials();

    setupLights(scene);
    buildSkyAndAtmosphere(scene, state.mats);
    buildDioramaBaseAndTerrain(scene, state.mats);
    buildTrackAndBridge(scene, state.mats);
    buildSceneryAndVillage(scene, state.mats);

    state.placedGroup = new THREE.Group();
    state.smokeGroup = new THREE.Group();
    state.fxGroup = new THREE.Group();
    scene.add(state.placedGroup, state.smokeGroup, state.fxGroup);

    // Post-processing with subtle selective Bloom
    try {
      var composer = new ADDONS.EffectComposer(state.renderer);
      var renderPass = new ADDONS.RenderPass(scene, camera);
      var bloomPass = new ADDONS.UnrealBloomPass(
        new THREE.Vector2(1280, 720),
        0.28,
        0.42,
        1.12
      );
      var outputPass = new ADDONS.OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      state.composer = composer;
      state.bloomPass = bloomPass;
    } catch (e) {
      state.composer = null;
    }

    state.webglReady = true;
    applyAtmosphereMode(state.mode);
    handleResize();

    if (typeof global.ResizeObserver === 'function' && canvas.parentElement) {
      state.resizeObserver = new global.ResizeObserver(handleResize);
      state.resizeObserver.observe(canvas.parentElement);
    } else {
      global.addEventListener('resize', handleResize);
    }

    if (!state.rafId) {
      state.rafId = global.requestAnimationFrame(animate);
    }
  }

  function getNdcFromClient(clientX, clientY) {
    if (!state.canvas) return null;
    var rect = state.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 2 - 1,
      y: -((clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  function resolveInteractTarget(obj) {
    var cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.interactType) {
        return {
          type: cur.userData.interactType,
          id: cur.userData.interactId,
          name: cur.userData.interactName
        };
      }
      cur = cur.parent;
    }
    return null;
  }

  function hitTest(clientX, clientY) {
    if (!state.webglReady || !state.raycaster || !state.camera) return null;
    var ndc = getNdcFromClient(clientX, clientY);
    if (!ndc) return null;

    state.raycaster.setFromCamera(ndc, state.camera);

    // Priority: 1) uncollected treats, 2) train cars, 3) built-in & placed cottages
    var candidateRoots = [];
    for (var t = 0; t < state.treats.length; t++) {
      if (!state.treats[t].collected) {
        candidateRoots.push(state.treats[t].root);
      }
    }
    if (state.train) {
      for (var c = 0; c < state.train.cars.length; c++) {
        candidateRoots.push(state.train.cars[c]);
      }
    }
    for (var h = 0; h < state.houses.length; h++) {
      candidateRoots.push(state.houses[h].root);
    }
    if (state.carousel) candidateRoots.push(state.carousel.root);
    if (state.windmill) candidateRoots.push(state.windmill.root);
    if (state.sleighScene) candidateRoots.push(state.sleighScene.root);
    for (var vi = 0; vi < state.villagers.length; vi++) {
      candidateRoots.push(state.villagers[vi].root);
    }
    for (var ski = 0; ski < state.skaters.length; ski++) {
      candidateRoots.push(state.skaters[ski].root);
    }
    for (var p = 0; p < state.placedItems.length; p++) {
      if (state.placedItems[p].type === 'cottage') {
        candidateRoots.push(state.placedItems[p].root);
      }
    }

    var hits = state.raycaster.intersectObjects(candidateRoots, true);
    for (var i = 0; i < hits.length; i++) {
      var info = resolveInteractTarget(hits[i].object);
      if (info) {
        if (info.type === 'train') {
          state.trainBoost = 0.036;
          if (state.train) {
            var sw = state.train.stackLocalPos.clone().applyMatrix4(state.train.cars[0].matrixWorld);
            for (var b = 0; b < 5; b++) {
              spawnSmokePuff(sw, 0.24, (Math.random() - 0.5) * 0.8, 2.0 + b * 0.2, 2.2, 0.72);
            }
          }
        } else if (info.type === 'carousel' && state.carousel) {
          state.carousel.boost = 2.6;
          spawnSparklesAt(state.carousel.root.position, 18);
        } else if (info.type === 'windmill' && state.windmill) {
          state.windmill.boost = 3.2;
          spawnSparklesAt(state.windmill.root.position, 14);
        } else if (info.type === 'sleigh' && state.sleighScene) {
          spawnSparklesAt(state.sleighScene.root.position, 20);
        } else if (info.type === 'villager') {
          for (var vk = 0; vk < state.villagers.length; vk++) {
            if (state.villagers[vk].id === info.id) {
              state.villagers[vk].hopTimer = 1.0;
              spawnSparklesAt(state.villagers[vk].root.position, 10);
            }
          }
          for (var skk = 0; skk < state.skaters.length; skk++) {
            if (state.skaters[skk].id === info.id) {
              state.skaters[skk].hopTimer = 1.0;
              spawnSparklesAt(state.skaters[skk].root.position, 10);
            }
          }
        }
        return {
          type: info.type,
          id: info.id,
          item: { id: info.id, name: info.name, label: info.name }
        };
      }
    }
    return null;
  }

  function toggleHouseLight(houseId) {
    for (var i = 0; i < state.houses.length; i++) {
      if (state.houses[i].id === houseId) {
        var next = !state.houses[i].lit;
        state.houses[i].setLit(next);
        return next;
      }
    }
    for (var p = 0; p < state.placedItems.length; p++) {
      var pi = state.placedItems[p];
      if (pi.id === houseId && pi.houseApi) {
        var pNext = !pi.houseApi.lit;
        pi.houseApi.setLit(pNext);
        return pNext;
      }
    }
    return null;
  }

  function getTreatCounts() {
    var collected = 0;
    for (var i = 0; i < state.treats.length; i++) {
      if (state.treats[i].collected) collected++;
    }
    return { collected: collected, total: state.treats.length };
  }

  function collectTreat(treatId) {
    var target = null;
    for (var i = 0; i < state.treats.length; i++) {
      if (state.treats[i].id === treatId) {
        target = state.treats[i];
        break;
      }
    }
    if (!target || target.collected) return null;

    target.collected = true;
    target.root.visible = false;
    spawnSparklesAt(target.root.position, 26);

    var counts = getTreatCounts();
    return {
      collected: counts.collected,
      total: counts.total,
      justCompleted: counts.collected === counts.total,
      treat: {
        id: target.id,
        name: target.name,
        kind: target.kind
      }
    };
  }

  function placeItem(type, clientX, clientY) {
    if (!PLACE_TYPES[type] || !state.webglReady || !state.raycaster || !state.camera) {
      return null;
    }
    var THREE = global.THREE;
    var ndc = getNdcFromClient(clientX, clientY);
    if (!ndc) return null;

    state.raycaster.setFromCamera(ndc, state.camera);
    var groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2);
    var hitPoint = new THREE.Vector3();
    if (!state.raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
      return null;
    }

    // Clamp onto diorama island and away from water
    var r = Math.hypot(hitPoint.x, hitPoint.z);
    if (r > ISLAND_RADIUS - 1.8) {
      var s = (ISLAND_RADIUS - 1.8) / r;
      hitPoint.x *= s;
      hitPoint.z *= s;
    }

    var riverZ = getRiverZ(hitPoint.x);
    if (Math.abs(hitPoint.z - riverZ) < 1.8) {
      hitPoint.z = hitPoint.z < riverZ ? riverZ - 1.8 : riverZ + 1.8;
    }

    var y = getTerrainHeight(hitPoint.x, hitPoint.z);
    var seq = state.nextPlacedSeq++;
    var id = 'placed-' + type + '-' + seq;
    var root;
    var houseApi = null;

    if (type === 'cottage') {
      houseApi = ns.Models.buildPlacedCottage(id, 'Cozy Cottage #' + seq, seq, state.mats);
      root = houseApi.root;
      root.rotation.y = Math.atan2(-hitPoint.x, -hitPoint.z);
    } else if (type === 'candycane') {
      root = ns.Models.buildCandyCane(0.95, state.mats);
      root.rotation.y = (seq * 1.1) % (Math.PI * 2);
    } else if (type === 'pine') {
      root = ns.Models.buildPineTree(0.95 + (seq % 3) * 0.12, state.mats, seq * 1.7);
    } else if (type === 'villager') {
      var vScarves = ['#e63946', '#2a9d8f', '#ffbe0b', '#8338ec'];
      var vBuilt = ns.Models.buildGingerbreadMan(vScarves[(seq - 1) % vScarves.length], 0.95, state.mats);
      root = vBuilt.root;
      root.rotation.y = Math.atan2(-hitPoint.x, -hitPoint.z);
    } else if (type === 'lollipop') {
      root = ns.Models.buildGiantLollipop((seq - 1) % 3, 0.95, state.mats);
      root.rotation.y = (seq * 0.8) % (Math.PI * 2);
    } else if (type === 'lamp') {
      var lBuilt = ns.Models.buildStreetLamp(state.mats);
      root = lBuilt.root;
      root.rotation.y = Math.atan2(-hitPoint.x, -hitPoint.z);
      state.streetLamps.push(lBuilt);
    } else {
      var hats = ['#264653', '#6d2e46', '#1d3557', '#3a0ca3'];
      var scarves = ['#e63946', '#2a9d8f', '#f4a261', '#7209b7'];
      root = ns.Models.buildSnowman(
        hats[(seq - 1) % hats.length],
        scarves[(seq - 1) % scarves.length],
        0.95,
        state.mats
      );
      root.rotation.y = Math.atan2(-hitPoint.x, -hitPoint.z);
    }

    root.position.set(hitPoint.x, y - 0.03, hitPoint.z);
    root.scale.setScalar(0.05);
    state.placedGroup.add(root);

    state.placedItems.push({
      id: id,
      type: type,
      root: root,
      houseApi: houseApi,
      popScale: 0.05
    });

    spawnSparklesAt(root.position, 14);
    return { id: id, type: type, x: hitPoint.x, z: hitPoint.z };
  }

  function clearPlacedItems() {
    var removed = state.placedItems.length;
    for (var i = 0; i < state.placedItems.length; i++) {
      state.placedGroup.remove(state.placedItems[i].root);
    }
    state.placedItems = [];
    return removed;
  }

  function setMode(mode) {
    if (!MODES[mode]) return state.mode;
    state.mode = mode;
    applyAtmosphereMode(mode);
    return state.mode;
  }

  function getMode() {
    return state.mode;
  }

  function setSnowfall(amount) {
    var n = Number(amount);
    if (!isFinite(n)) return state.snowfall;
    state.snowfall = Math.max(0, Math.min(100, Math.round(n)));
    return state.snowfall;
  }

  function getSnowfall() {
    return state.snowfall;
  }

  function setCameraPreset(presetName) {
    var THREE = global.THREE;
    var preset = CAMERA_PRESETS[presetName];
    if (!preset || !state.camera || !state.controls) return state.cameraPreset;
    state.cameraPreset = presetName;
    state.cameraTransition = {
      fromPos: state.camera.position.clone(),
      toPos: new THREE.Vector3(preset.pos[0], preset.pos[1], preset.pos[2]),
      fromTarget: state.controls.target.clone(),
      toTarget: new THREE.Vector3(preset.target[0], preset.target[1], preset.target[2]),
      progress: 0
    };
    return state.cameraPreset;
  }

  function triggerCelebration() {
    var now = Date.now();
    if (now - state.lastCelebrationMs < 600) return;
    state.lastCelebrationMs = now;

    var bursts = [
      [-6, -4, 0],
      [6, -4, 0.28],
      [0, -7, 0.56],
      [-4, 4, 0.84],
      [5, 3, 1.12],
      [0, -2, 1.42]
    ];
    for (var i = 0; i < bursts.length; i++) {
      state.fireworkQueue.push({
        x: bursts[i][0],
        z: bursts[i][1],
        at: state.time + bursts[i][2]
      });
    }
  }

  function getDebugState() {
    var counts = getTreatCounts();
    var houseList = [];
    for (var i = 0; i < state.houses.length; i++) {
      houseList.push({ id: state.houses[i].id, lit: state.houses[i].lit });
    }
    for (var j = 0; j < state.placedItems.length; j++) {
      if (state.placedItems[j].type === 'cottage' && state.placedItems[j].houseApi) {
        houseList.push({
          id: state.placedItems[j].id,
          lit: state.placedItems[j].houseApi.lit
        });
      }
    }
    return {
      mode: state.mode,
      snowfall: state.snowfall,
      cameraPreset: state.cameraPreset,
      treatsCollected: counts.collected,
      treatsTotal: counts.total,
      placedCount: state.placedItems.length,
      houses: houseList,
      trainU: Math.round(state.trainU * 1000) / 1000,
      webglReady: state.webglReady
    };
  }

  ns.Scene = {
    init: init,
    setMode: setMode,
    getMode: getMode,
    setSnowfall: setSnowfall,
    getSnowfall: getSnowfall,
    setCameraPreset: setCameraPreset,
    hitTest: hitTest,
    toggleHouseLight: toggleHouseLight,
    collectTreat: collectTreat,
    getTreatCounts: getTreatCounts,
    placeItem: placeItem,
    clearPlacedItems: clearPlacedItems,
    triggerCelebration: triggerCelebration,
    getDebugState: getDebugState
  };
})(window);
