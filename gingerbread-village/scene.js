(function () {
  'use strict';

  window.GingerbreadVillage = window.GingerbreadVillage || {};

  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;

  var MODES = {
    day: true,
    night: true,
    blizzard: true
  };

  var PLACE_TYPES = {
    cottage: true,
    candycane: true,
    snowman: true
  };

  // --- Built-in houses (5 distinct gingerbread shops & cottages) ---
  function createInitialHouses() {
    return [
      {
        id: 'house-1',
        name: 'Peppermint Bakery',
        style: 'bakery',
        x: 175,
        y: 446,
        width: 142,
        height: 116,
        roofHeight: 62,
        lit: true,
        index: 0,
        wallColor: '#a65c2e',
        roofColor: '#7a3b1e',
        accentColor: '#e63946',
        icingColor: '#fff9f2'
      },
      {
        id: 'house-2',
        name: 'Sugarplum Toy Shop',
        style: 'toyshop',
        x: 385,
        y: 438,
        width: 154,
        height: 122,
        roofHeight: 64,
        lit: true,
        index: 1,
        wallColor: '#b56735',
        roofColor: '#6d351a',
        accentColor: '#2a9d8f',
        icingColor: '#fff9f2'
      },
      {
        id: 'house-3',
        name: 'Frosting Clockhouse',
        style: 'clockhouse',
        x: 640,
        y: 424,
        width: 136,
        height: 154,
        roofHeight: 74,
        lit: true,
        index: 2,
        wallColor: '#9c5227',
        roofColor: '#5c2b14',
        accentColor: '#f4a261',
        icingColor: '#ffffff'
      },
      {
        id: 'house-4',
        name: 'Hot Cocoa Cafe',
        style: 'cafe',
        x: 885,
        y: 440,
        width: 152,
        height: 118,
        roofHeight: 58,
        lit: true,
        index: 3,
        wallColor: '#ae6030',
        roofColor: '#74371c',
        accentColor: '#d62828',
        icingColor: '#fff8ef'
      },
      {
        id: 'house-5',
        name: 'Starlight Chalet',
        style: 'chalet',
        x: 1105,
        y: 450,
        width: 140,
        height: 112,
        roofHeight: 66,
        lit: false,
        index: 4,
        wallColor: '#9a542b',
        roofColor: '#653118',
        accentColor: '#457b9d',
        icingColor: '#fffaf4'
      }
    ];
  }

  // --- 8 scattered hidden collectible treats ---
  function createInitialTreats() {
    return [
      { id: 'treat-1', name: 'Peppermint Swirl', kind: 'peppermint', x: 175, y: 316, radius: 15, collected: false },
      { id: 'treat-2', name: 'Gingerbread Star', kind: 'star', x: 495, y: 392, radius: 15, collected: false },
      { id: 'treat-3', name: 'Frosting Candy Cane', kind: 'candycane', x: 640, y: 244, radius: 16, collected: false },
      { id: 'treat-4', name: 'Swirl Lollipop', kind: 'lollipop', x: 796, y: 534, radius: 15, collected: false },
      { id: 'treat-5', name: 'Gumdrop Cluster', kind: 'gumdrops', x: 998, y: 404, radius: 15, collected: false },
      { id: 'treat-6', name: 'Iced Sugar Cookie', kind: 'cookie', x: 1136, y: 546, radius: 15, collected: false },
      { id: 'treat-7', name: 'Marshmallow Cocoa', kind: 'cocoa', x: 342, y: 632, radius: 15, collected: false },
      { id: 'treat-8', name: 'Frosted Pretzel', kind: 'pretzel', x: 716, y: 646, radius: 15, collected: false }
    ];
  }

  // --- Static village scenery ---
  var STREETLAMPS = [
    { x: 278, y: 462 },
    { x: 514, y: 452 },
    { x: 766, y: 452 },
    { x: 998, y: 462 }
  ];

  var GUMDROP_PINES = [
    { x: 68, y: 452, scale: 0.96, seed: 1.1 },
    { x: 266, y: 410, scale: 0.72, seed: 2.3 },
    { x: 494, y: 422, scale: 0.92, seed: 3.7 },
    { x: 548, y: 404, scale: 0.68, seed: 4.5 },
    { x: 740, y: 404, scale: 0.7, seed: 5.2 },
    { x: 786, y: 424, scale: 0.88, seed: 6.4 },
    { x: 1018, y: 416, scale: 0.78, seed: 7.8 },
    { x: 1206, y: 456, scale: 1.0, seed: 8.9 },
    { x: 118, y: 652, scale: 1.06, seed: 9.4 },
    { x: 1168, y: 656, scale: 1.08, seed: 10.6 }
  ];

  var BUILTIN_SNOWMEN = [
    { id: 'snowman-left', x: 298, y: 634, scale: 1.02, hatColor: '#264653', scarfColor: '#e63946', phase: 0.4 },
    { id: 'snowman-right', x: 970, y: 638, scale: 0.96, hatColor: '#6d2e46', scarfColor: '#2a9d8f', phase: 2.1 }
  ];

  function createStars(count) {
    var list = [];
    for (var i = 0; i < count; i++) {
      var s = (i * 9301 + 49297) % 233280;
      var r1 = s / 233280;
      var r2 = ((i * 7919 + 12345) % 233280) / 233280;
      var r3 = ((i * 4513 + 7717) % 233280) / 233280;
      list.push({
        x: -360 + r1 * (WORLD_WIDTH + 720),
        y: -240 + r2 * 560,
        size: 0.9 + r3 * 1.9,
        phase: r1 * Math.PI * 2,
        speed: 1.1 + r2 * 2.2
      });
    }
    return list;
  }

  function createSnowflakes(count) {
    var flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * (WORLD_WIDTH + 400) - 200,
        y: Math.random() * (WORLD_HEIGHT + 300) - 150,
        radius: 1.3 + Math.random() * 2.9,
        speedY: 28 + Math.random() * 52,
        drift: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.42 + Math.random() * 0.52
      });
    }
    return flakes;
  }

  // --- Shared Scene State ---
  var state = {
    canvas: null,
    ctx: null,
    dpr: 1,
    cssWidth: WORLD_WIDTH,
    cssHeight: WORLD_HEIGHT,
    mode: 'night',
    snowfall: 45,
    houses: createInitialHouses(),
    treats: createInitialTreats(),
    placedItems: [],
    nextPlacedSeq: 1,
    trainX: 280,
    trainSpeed: 84,
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
    time: 0,
    lastFrameMs: 0,
    rafId: null,
    resizeObserver: null,
    listenersBound: false,
    stars: createStars(120),
    flakes: createSnowflakes(280),
    windStreaks: [],
    smokePuffs: [],
    trainSteam: [],
    sparkles: [],
    fireworks: [],
    fireworkQueue: [],
    lastCelebrationMs: 0
  };

  function initWindStreaks() {
    var streaks = [];
    for (var i = 0; i < 34; i++) {
      streaks.push({
        x: Math.random() * (WORLD_WIDTH + 500) - 250,
        y: Math.random() * (WORLD_HEIGHT + 300) - 150,
        len: 45 + Math.random() * 85,
        speed: 420 + Math.random() * 320,
        alpha: 0.08 + Math.random() * 0.16
      });
    }
    state.windStreaks = streaks;
  }
  initWindStreaks();

  // --- Viewport & Coordinate Mapping ---
  function getViewport(cssW, cssH) {
    var w = Math.max(1, cssW || state.cssWidth || WORLD_WIDTH);
    var h = Math.max(1, cssH || state.cssHeight || WORLD_HEIGHT);
    // Contain-fit so full 1280 width fits on portrait mobile (390x844)
    // and full 720 height fits on wide desktop (1440x900), with seamless bleed.
    var scale = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    var offsetX = (w - WORLD_WIDTH * scale) * 0.5;
    var offsetY = (h - WORLD_HEIGHT * scale) * 0.5;
    return {
      cssWidth: w,
      cssHeight: h,
      scale: scale,
      offsetX: offsetX,
      offsetY: offsetY,
      viewLeft: -offsetX / scale,
      viewRight: (w - offsetX) / scale,
      viewTop: -offsetY / scale,
      viewBottom: (h - offsetY) / scale
    };
  }

  function clientToWorld(clientX, clientY) {
    if (!state.canvas) return null;
    var rect = state.canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    var localX = clientX - rect.left;
    var localY = clientY - rect.top;
    if (localX < 0 || localX > rect.width || localY < 0 || localY > rect.height) {
      return null;
    }
    var vp = getViewport(rect.width, rect.height);
    return {
      worldX: (localX - vp.offsetX) / vp.scale,
      worldY: (localY - vp.offsetY) / vp.scale,
      viewport: vp
    };
  }

  // --- Track curve across embankment & arched bridge ---
  function getTrackY(x) {
    var base = 514;
    if (x > 450 && x < 830) {
      var t = (x - 450) / 380;
      return base - Math.sin(t * Math.PI) * 20;
    }
    return base;
  }

  function getTrackAngle(x) {
    var y1 = getTrackY(x - 3);
    var y2 = getTrackY(x + 3);
    return Math.atan2(y2 - y1, 6);
  }

  // --- Clamp placement onto valid snowy hills/ground ---
  function clampGroundPosition(worldX, worldY) {
    var x = Math.max(60, Math.min(WORLD_WIDTH - 60, worldX));
    var y = worldY;

    // Keep out of sky
    if (y < 412) {
      y = 414;
    } else if (y > 692) {
      y = 692;
    }

    // Avoid train track & icy creek corridor (474..622), except far-flank snow banks
    var inFlank = (x < 215 || x > 1065) && y >= 555 && y <= 622;
    if (y > 474 && y < 624 && !inFlank) {
      y = y < 548 ? 472 : 628;
    }

    // Keep clear of tunnel portals
    if (y > 468 && y < 560) {
      if (x < 125) x = 128;
      if (x > 1155) x = 1152;
    }

    return {
      worldX: Math.round(x * 10) / 10,
      worldY: Math.round(y * 10) / 10
    };
  }

  // --- Particles & Effects ---
  function spawnTreatSparkles(x, y) {
    var colors = ['#ffd166', '#ff4d6d', '#72efdd', '#ffffff', '#ff9f1c'];
    for (var i = 0; i < 24; i++) {
      var angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.25;
      var speed = 48 + Math.random() * 115;
      state.sparkles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        size: 2.2 + Math.random() * 3.4,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
        color: colors[i % colors.length],
        star: i % 2 === 0
      });
    }
  }

  function spawnHouseToggleSparkles(house) {
    var colors = house.lit ? ['#ffd166', '#fff3b0', '#ffb703'] : ['#a8dadc', '#e0fbfc'];
    var cx = house.x;
    var cy = house.y - house.height * 0.48;
    for (var i = 0; i < 12; i++) {
      var angle = (Math.PI * 2 * i) / 12;
      var speed = 26 + Math.random() * 48;
      state.sparkles.push({
        x: cx + (Math.random() - 0.5) * house.width * 0.4,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        size: 2 + Math.random() * 2.2,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.3,
        color: colors[i % colors.length],
        star: true
      });
    }
  }

  function launchFireworkBurst(x, y) {
    var palettes = [
      ['#ff4d6d', '#fff0f3', '#ffd166'],
      ['#2ec4b6', '#cbf3f0', '#ffd166'],
      ['#ffd166', '#ff9f1c', '#ffffff'],
      ['#c77dff', '#e0aaff', '#72efdd']
    ];
    var palette = palettes[Math.floor(Math.random() * palettes.length)];
    var count = 34;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      var speed = 55 + Math.random() * 145;
      state.fireworks.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.0 + Math.random() * 2.6,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.65,
        color: palette[i % palette.length]
      });
    }
    // Flash glow
    state.sparkles.push({
      x: x,
      y: y,
      vx: 0,
      vy: 0,
      size: 16,
      life: 0,
      maxLife: 0.25,
      color: '#ffffff',
      star: true
    });
  }

  function triggerCelebration() {
    var now = Date.now();
    if (now - state.lastCelebrationMs < 220 && state.fireworkQueue.length > 4) {
      return;
    }
    state.lastCelebrationMs = now;

    // Immediate center-sky burst plus staggered festive wave
    launchFireworkBurst(640, 125);
    var bursts = [
      { delay: 0.15, x: 310, y: 145 },
      { delay: 0.32, x: 965, y: 138 },
      { delay: 0.58, x: 490, y: 105 },
      { delay: 0.84, x: 805, y: 112 },
      { delay: 1.15, x: 210, y: 170 },
      { delay: 1.42, x: 1080, y: 162 },
      { delay: 1.75, x: 640, y: 98 }
    ];
    for (var i = 0; i < bursts.length; i++) {
      state.fireworkQueue.push(bursts[i]);
    }
  }

  // --- Color & Drawing Helpers ---
  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawFourPointStar(ctx, x, y, outerR, innerR) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var angle = (i * Math.PI) / 4;
      var r = i % 2 === 0 ? outerR : innerR;
      var px = x + Math.cos(angle) * r;
      var py = y + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawScallopedIcing(ctx, x1, y1, x2, y2, scallopWidth, dropDepth, color) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var dist = Math.hypot(dx, dy);
    var count = Math.max(3, Math.round(dist / scallopWidth));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 3);
    ctx.lineTo(x2, y2 - 3);
    ctx.lineTo(x2, y2 + 4);
    for (var i = count; i > 0; i--) {
      var tMid = (i - 0.5) / count;
      var tPrev = (i - 1) / count;
      var mx = x1 + dx * tMid;
      var my = y1 + dy * tMid + dropDepth;
      var px = x1 + dx * tPrev;
      var py = y1 + dy * tPrev + 3;
      ctx.quadraticCurveTo(mx, my, px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawIcicles(ctx, x1, y1, x2, y2, step) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var dist = Math.hypot(dx, dy);
    var count = Math.max(2, Math.floor(dist / step));
    ctx.fillStyle = 'rgba(232, 246, 255, 0.85)';
    for (var i = 1; i < count; i++) {
      var t = i / count;
      var ix = x1 + dx * t;
      var iy = y1 + dy * t + 3;
      var h = 6 + ((i * 7) % 7);
      ctx.beginPath();
      ctx.moveTo(ix - 2.6, iy);
      ctx.lineTo(ix + 2.6, iy);
      ctx.lineTo(ix, iy + h);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawPeppermintDisc(ctx, x, y, radius, angleOffset) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleOffset || 0);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#e63946';
    ctx.stroke();

    ctx.fillStyle = '#e63946';
    for (var i = 0; i < 4; i++) {
      var a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius - 1.2, a, a + 0.55);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Sky, Celestial Bodies, Aurora & Mountains ---
  function drawSkyAndAtmosphere(ctx, vp) {
    var m = state.mode;
    var skyGrad = ctx.createLinearGradient(0, vp.viewTop, 0, 440);

    if (m === 'day') {
      skyGrad.addColorStop(0, '#5090cc');
      skyGrad.addColorStop(0.52, '#92c5ec');
      skyGrad.addColorStop(1, '#dceefb');
    } else if (m === 'blizzard') {
      skyGrad.addColorStop(0, '#192438');
      skyGrad.addColorStop(0.55, '#2f3f58');
      skyGrad.addColorStop(1, '#586982');
    } else {
      // night default
      skyGrad.addColorStop(0, '#070c1f');
      skyGrad.addColorStop(0.52, '#132048');
      skyGrad.addColorStop(1, '#263a72');
    }

    ctx.fillStyle = skyGrad;
    ctx.fillRect(vp.viewLeft - 2, vp.viewTop - 2, vp.viewRight - vp.viewLeft + 4, 460 - vp.viewTop);

    var px = state.pointerX * 8;
    var py = state.pointerY * 4;

    if (m === 'night') {
      // Subtle winter aurora ribbon
      ctx.save();
      var auroraGrad = ctx.createLinearGradient(140, 40, 1080, 170);
      auroraGrad.addColorStop(0, 'rgba(56, 224, 180, 0)');
      auroraGrad.addColorStop(0.28, 'rgba(64, 226, 178, 0.16)');
      auroraGrad.addColorStop(0.62, 'rgba(130, 150, 255, 0.14)');
      auroraGrad.addColorStop(1, 'rgba(160, 110, 255, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(vp.viewLeft, 155);
      for (var ax = -120; ax <= 1400; ax += 60) {
        var ay = 105 + Math.sin(ax * 0.005 + state.time * 0.45) * 24 + Math.cos(ax * 0.009 - state.time * 0.3) * 12;
        ctx.lineTo(ax + px * 0.5, ay + py * 0.4);
      }
      ctx.lineTo(vp.viewRight, 220);
      for (var bx = 1400; bx >= -120; bx -= 60) {
        var by = 165 + Math.sin(bx * 0.005 + state.time * 0.45) * 20;
        ctx.lineTo(bx + px * 0.5, by + py * 0.4);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Twinkling stars
      for (var i = 0; i < state.stars.length; i++) {
        var st = state.stars[i];
        var sx = st.x + px;
        var sy = st.y + py;
        if (sx < vp.viewLeft - 10 || sx > vp.viewRight + 10 || sy < vp.viewTop - 10 || sy > 360) continue;
        var twinkle = 0.45 + 0.55 * Math.sin(state.time * st.speed + st.phase);
        ctx.fillStyle = 'rgba(255, 250, 226, ' + (0.35 + twinkle * 0.65).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, st.size * (0.85 + twinkle * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft crescent moon
      var moonX = 1045 + px * 0.8;
      var moonY = 98 + py * 0.6;
      var moonHalo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 96);
      moonHalo.addColorStop(0, 'rgba(255, 246, 198, 0.36)');
      moonHalo.addColorStop(0.5, 'rgba(210, 225, 255, 0.12)');
      moonHalo.addColorStop(1, 'rgba(210, 225, 255, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 96, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = '#fff5c8';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      // Paint sky color instead of destination-out so underlying sky isn't punched out!
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#0d183b';
      ctx.beginPath();
      ctx.arc(moonX + 10, moonY - 5, 23, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (m === 'day') {
      // Soft glowing winter sun + gentle cloud wisps
      var sunX = 1030 + px * 0.7;
      var sunY = 102 + py * 0.5;
      var sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 118);
      sunGlow.addColorStop(0, 'rgba(255, 250, 215, 0.92)');
      sunGlow.addColorStop(0.35, 'rgba(255, 240, 175, 0.42)');
      sunGlow.addColorStop(1, 'rgba(255, 240, 175, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 118, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
      ctx.fill();

      // Soft winter clouds
      drawSoftCloud(ctx, 210 + px * 0.9, 108 + py * 0.5, 1.0, 'rgba(255,255,255,0.68)');
      drawSoftCloud(ctx, 560 + px * 0.9, 86 + py * 0.5, 0.82, 'rgba(255,255,255,0.58)');
      drawSoftCloud(ctx, 840 + px * 0.9, 132 + py * 0.5, 0.72, 'rgba(255,255,255,0.52)');
    } else {
      // Blizzard diffused stormy glow
      var stormGlow = ctx.createRadialGradient(960 + px, 110 + py, 10, 960 + px, 110 + py, 140);
      stormGlow.addColorStop(0, 'rgba(210, 224, 244, 0.24)');
      stormGlow.addColorStop(1, 'rgba(210, 224, 244, 0)');
      ctx.fillStyle = stormGlow;
      ctx.beginPath();
      ctx.arc(960 + px, 110 + py, 140, 0, Math.PI * 2);
      ctx.fill();

      drawSoftCloud(ctx, 240 + px, 96 + py, 1.35, 'rgba(84, 102, 128, 0.45)');
      drawSoftCloud(ctx, 640 + px, 78 + py, 1.45, 'rgba(72, 90, 116, 0.45)');
      drawSoftCloud(ctx, 1010 + px, 108 + py, 1.3, 'rgba(84, 102, 128, 0.42)');
    }
  }

  function drawSoftCloud(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.arc(26, -6, 22, 0, Math.PI * 2);
    ctx.arc(48, 2, 18, 0, Math.PI * 2);
    ctx.arc(-26, 4, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- Layered Parallax Snowy Hills ---
  function drawMountainsAndHills(ctx, vp) {
    var m = state.mode;
    var left = vp.viewLeft - 60;
    var right = vp.viewRight + 60;

    // Layer 1: Distant alpine peaks
    var p1x = state.pointerX * 14;
    var p1y = state.pointerY * 5;
    var peaks = [
      { x: -180, y: 315, w: 320, h: 115 },
      { x: 90, y: 320, w: 340, h: 130 },
      { x: 350, y: 318, w: 360, h: 120 },
      { x: 650, y: 322, w: 380, h: 140 },
      { x: 960, y: 318, w: 360, h: 125 },
      { x: 1240, y: 320, w: 340, h: 115 }
    ];

    var mtnFill = m === 'day' ? '#b8d4ec' : m === 'blizzard' ? '#4a5c76' : '#2a3c6b';
    var snowCapFill = m === 'day' ? '#f5fbff' : m === 'blizzard' ? '#9bb0c9' : '#6f87b8';

    for (var i = 0; i < peaks.length; i++) {
      var pk = peaks[i];
      var bx = pk.x + p1x;
      var by = pk.y + p1y;
      var tipX = bx + pk.w * 0.48;
      var tipY = by - pk.h;

      ctx.fillStyle = mtnFill;
      ctx.beginPath();
      ctx.moveTo(bx, 420);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(bx + pk.w, 420);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = snowCapFill;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - pk.w * 0.16, tipY + pk.h * 0.36);
      ctx.lineTo(tipX - pk.w * 0.04, tipY + pk.h * 0.28);
      ctx.lineTo(tipX + pk.w * 0.06, tipY + pk.h * 0.39);
      ctx.lineTo(tipX + pk.w * 0.17, tipY + pk.h * 0.34);
      ctx.closePath();
      ctx.fill();
    }

    // Layer 2: Far rolling snowy hill
    var p2x = state.pointerX * 22;
    var p2y = state.pointerY * 7;
    var hillFarGrad = ctx.createLinearGradient(0, 310, 0, 440);
    if (m === 'day') {
      hillFarGrad.addColorStop(0, '#e3f1fc');
      hillFarGrad.addColorStop(1, '#c3ddf2');
    } else if (m === 'blizzard') {
      hillFarGrad.addColorStop(0, '#788ca6');
      hillFarGrad.addColorStop(1, '#586b84');
    } else {
      hillFarGrad.addColorStop(0, '#5a73a3');
      hillFarGrad.addColorStop(1, '#3b4e7d');
    }

    ctx.fillStyle = hillFarGrad;
    ctx.beginPath();
    ctx.moveTo(left, 460);
    ctx.lineTo(left, 345 + p2y);
    ctx.bezierCurveTo(220 + p2x, 305 + p2y, 440 + p2x, 375 + p2y, 640 + p2x, 336 + p2y);
    ctx.bezierCurveTo(860 + p2x, 298 + p2y, 1080 + p2x, 365 + p2y, right, 332 + p2y);
    ctx.lineTo(right, 460);
    ctx.closePath();
    ctx.fill();

    // Distant tiny frosted ridge pines
    var ridgeTrees = [140, 245, 510, 560, 770, 825, 1070, 1140];
    ctx.fillStyle = m === 'day' ? '#6b94ad' : m === 'blizzard' ? '#495a73' : '#2f436e';
    for (var t = 0; t < ridgeTrees.length; t++) {
      var tx = ridgeTrees[t] + p2x;
      var ty = 340 + Math.sin(ridgeTrees[t] * 0.01) * 14 + p2y;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 24);
      ctx.lineTo(tx - 9, ty);
      ctx.lineTo(tx + 9, ty);
      ctx.closePath();
      ctx.fill();
    }

    // Layer 3: Midground village terrace hill (behind houses & embankment)
    var p3x = state.pointerX * 10;
    var p3y = state.pointerY * 3;
    var hillMidGrad = ctx.createLinearGradient(0, 365, 0, 525);
    if (m === 'day') {
      hillMidGrad.addColorStop(0, '#f5fbff');
      hillMidGrad.addColorStop(1, '#d7e9f8');
    } else if (m === 'blizzard') {
      hillMidGrad.addColorStop(0, '#a3b6cd');
      hillMidGrad.addColorStop(1, '#7a8da6');
    } else {
      hillMidGrad.addColorStop(0, '#8ca4ce');
      hillMidGrad.addColorStop(1, '#5d74a3');
    }

    ctx.fillStyle = hillMidGrad;
    ctx.beginPath();
    ctx.moveTo(left, 540);
    ctx.lineTo(left, 404 + p3y);
    ctx.bezierCurveTo(260 + p3x, 382 + p3y, 460 + p3x, 405 + p3y, 640 + p3x, 384 + p3y);
    ctx.bezierCurveTo(840 + p3x, 368 + p3y, 1060 + p3x, 404 + p3y, right, 396 + p3y);
    ctx.lineTo(right, 540);
    ctx.closePath();
    ctx.fill();

    // Soft icing/cobblestone village lane behind rail
    var laneGrad = ctx.createLinearGradient(0, 444, 0, 488);
    if (m === 'day') {
      laneGrad.addColorStop(0, '#e6eef7');
      laneGrad.addColorStop(1, '#cddff0');
    } else if (m === 'blizzard') {
      laneGrad.addColorStop(0, '#8598b2');
      laneGrad.addColorStop(1, '#6f829d');
    } else {
      laneGrad.addColorStop(0, '#6a82b0');
      laneGrad.addColorStop(1, '#526894');
    }
    ctx.fillStyle = laneGrad;
    ctx.fillRect(left, 448, right - left, 42);
  }

  // --- Frozen Shimmering Creek & Foreground Snow ---
  function drawCreekAndGround(ctx, vp) {
    var m = state.mode;
    var left = vp.viewLeft - 60;
    var right = vp.viewRight + 60;
    var bottom = Math.max(WORLD_HEIGHT + 40, vp.viewBottom + 20);

    // Rail embankment base (y: 492..545)
    var bankGrad = ctx.createLinearGradient(0, 492, 0, 560);
    if (m === 'day') {
      bankGrad.addColorStop(0, '#eef7ff');
      bankGrad.addColorStop(1, '#cbe1f5');
    } else if (m === 'blizzard') {
      bankGrad.addColorStop(0, '#96aac2');
      bankGrad.addColorStop(1, '#6d829c');
    } else {
      bankGrad.addColorStop(0, '#7c96c4');
      bankGrad.addColorStop(1, '#536c9a');
    }
    ctx.fillStyle = bankGrad;
    ctx.fillRect(left, 492, right - left, 70);

    // Frozen creek basin (flows under bridge arch x: 450..830 and spreads across foreground-mid)
    var iceGrad = ctx.createLinearGradient(0, 540, 0, 628);
    if (m === 'day') {
      iceGrad.addColorStop(0, '#8bc8e8');
      iceGrad.addColorStop(0.5, '#aee0f6');
      iceGrad.addColorStop(1, '#79b8dc');
    } else if (m === 'blizzard') {
      iceGrad.addColorStop(0, '#3a5978');
      iceGrad.addColorStop(0.5, '#4c6d8e');
      iceGrad.addColorStop(1, '#314b66');
    } else {
      iceGrad.addColorStop(0, '#22406e');
      iceGrad.addColorStop(0.5, '#335a8c');
      iceGrad.addColorStop(1, '#1d365e');
    }

    ctx.fillStyle = iceGrad;
    ctx.beginPath();
    ctx.moveTo(left, 568);
    ctx.bezierCurveTo(220, 548, 390, 546, 540, 546);
    ctx.bezierCurveTo(720, 546, 940, 546, right, 568);
    ctx.lineTo(right, 624);
    ctx.bezierCurveTo(1000, 610, 820, 628, 640, 626);
    ctx.bezierCurveTo(440, 624, 240, 608, left, 622);
    ctx.closePath();
    ctx.fill();

    // Shimmering ice streaks & warm village reflections
    ctx.save();
    for (var s = 0; s < 14; s++) {
      var sx = 120 + s * 86 + Math.sin(state.time * 0.8 + s) * 10;
      var sy = 566 + (s % 3) * 16;
      var shimmerAlpha = 0.16 + 0.14 * Math.sin(state.time * 2.2 + s * 1.4);
      ctx.fillStyle = m === 'day'
        ? 'rgba(255, 255, 255, ' + shimmerAlpha.toFixed(2) + ')'
        : 'rgba(255, 224, 150, ' + (shimmerAlpha * 0.9).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(sx, sy, 24 + (s % 4) * 8, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Foreground snowy meadow (below creek down to extended bottom)
    var fgGrad = ctx.createLinearGradient(0, 610, 0, bottom);
    if (m === 'day') {
      fgGrad.addColorStop(0, '#f4fbff');
      fgGrad.addColorStop(0.35, '#e2f1fc');
      fgGrad.addColorStop(1, '#c8e0f4');
    } else if (m === 'blizzard') {
      fgGrad.addColorStop(0, '#a6bad1');
      fgGrad.addColorStop(0.4, '#889db6');
      fgGrad.addColorStop(1, '#6b809a');
    } else {
      fgGrad.addColorStop(0, '#96aed6');
      fgGrad.addColorStop(0.38, '#738cb8');
      fgGrad.addColorStop(1, '#4f6593');
    }

    ctx.fillStyle = fgGrad;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, 616);
    ctx.bezierCurveTo(220, 598, 430, 624, 640, 622);
    ctx.bezierCurveTo(850, 620, 1060, 598, right, 616);
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.fill();

    // Soft snow rim along the creek edge
    ctx.strokeStyle = m === 'day' ? '#ffffff' : 'rgba(235, 245, 255, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(left, 616);
    ctx.bezierCurveTo(220, 598, 430, 624, 640, 622);
    ctx.bezierCurveTo(850, 620, 1060, 598, right, 616);
    ctx.stroke();
  }

  // --- Arched Gingerbread / Stone Bridge & Rail Track ---
  function drawBridgeAndTrack(ctx, vp) {
    var left = vp.viewLeft - 20;
    var right = vp.viewRight + 20;

    // Rail sleepers & track on left/right embankments
    ctx.strokeStyle = '#6f3e22';
    ctx.lineWidth = 3;
    for (var tx = Math.max(52, Math.floor(left / 14) * 14); tx <= Math.min(1228, right); tx += 14) {
      var ty = getTrackY(tx);
      ctx.beginPath();
      ctx.moveTo(tx - 3, ty + 2);
      ctx.lineTo(tx + 3, ty + 2);
      ctx.stroke();
    }

    // Main arched bridge structure (x: 446..834)
    var bLeft = 446;
    var bRight = 834;

    // Stone/gingerbread bridge body with arch cutouts over the creek
    ctx.save();
    ctx.fillStyle = '#8b4d2b';
    ctx.beginPath();
    ctx.moveTo(bLeft, 588);
    ctx.lineTo(bLeft, 514);
    for (var x = bLeft; x <= bRight; x += 10) {
      ctx.lineTo(x, getTrackY(x) + 3);
    }
    ctx.lineTo(bRight, 588);
    // Cut 3 arches at bottom
    ctx.lineTo(796, 588);
    ctx.arc(734, 588, 52, 0, Math.PI, true);
    ctx.lineTo(670, 588);
    ctx.arc(640, 588, 44, 0, Math.PI, true);
    ctx.lineTo(584, 588);
    ctx.arc(546, 588, 52, 0, Math.PI, true);
    ctx.lineTo(bLeft, 588);
    ctx.closePath();
    ctx.fill();

    // Subtle sugar-stone mortar blocks on bridge facade
    ctx.strokeStyle = 'rgba(255, 240, 224, 0.22)';
    ctx.lineWidth = 1.4;
    for (var bx = 465; bx <= 815; bx += 26) {
      var topY = getTrackY(bx) + 6;
      ctx.beginPath();
      ctx.moveTo(bx, topY);
      ctx.lineTo(bx, topY + 18);
      ctx.stroke();
    }

    // White frosting trim along bridge deck edge
    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (var fx = bLeft; fx <= bRight; fx += 8) {
      var fy = getTrackY(fx) + 3;
      if (fx === bLeft) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.stroke();

    // Bridge side posts & glowing lanterns
    var posts = [454, 546, 640, 734, 826];
    for (var p = 0; p < posts.length; p++) {
      var px = posts[p];
      var py = getTrackY(px);
      ctx.fillStyle = '#a45b32';
      ctx.fillRect(px - 5, py - 12, 10, 18);
      ctx.fillStyle = '#fff8ef';
      ctx.fillRect(px - 6.5, py - 14, 13, 4);

      if (p === 0 || p === 2 || p === 4) {
        drawWarmGlow(ctx, px, py - 18, 22, state.mode === 'day' ? 0.16 : 0.72);
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(px, py - 18, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Frosted silver rail line across full embankment & bridge
    ctx.strokeStyle = '#d9e8f5';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (var rx = 50; rx <= 1230; rx += 10) {
      var ry = getTrackY(rx);
      if (rx === 50) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }

  // --- Hill Tunnels at Left & Right Ends ---
  function drawTunnelMound(ctx, side) {
    var isLeft = side === 'left';
    var x = isLeft ? 54 : 1226;
    var y = 516;
    var m = state.mode;

    ctx.save();
    // Snowy hill mound around tunnel
    ctx.fillStyle = m === 'day' ? '#e7f4fd' : m === 'blizzard' ? '#8ea2bc' : '#738cb8';
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(-260, 540);
      ctx.lineTo(-260, 446);
      ctx.quadraticCurveTo(20, 434, 72, 524);
      ctx.lineTo(72, 540);
    } else {
      ctx.moveTo(1540, 540);
      ctx.lineTo(1540, 446);
      ctx.quadraticCurveTo(1260, 434, 1208, 524);
      ctx.lineTo(1208, 540);
    }
    ctx.closePath();
    ctx.fill();

    // Dark tunnel arch portal
    var archX = isLeft ? x - 6 : x + 6;
    ctx.fillStyle = '#181828';
    ctx.beginPath();
    ctx.ellipse(archX, y - 16, 20, 26, 0, Math.PI, 0, false);
    ctx.lineTo(archX + 20, y + 6);
    ctx.lineTo(archX - 20, y + 6);
    ctx.closePath();
    ctx.fill();

    // Gingerbread & icing stone arch rim
    ctx.strokeStyle = '#8b4a26';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(archX, y - 16, 22, 28, 0, Math.PI, 0, false);
    ctx.stroke();

    ctx.strokeStyle = '#fff9f0';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(archX, y - 16, 24, 30, 0, Math.PI, 0, false);
    ctx.stroke();
    ctx.restore();
  }

  // --- Glow Helper ---
  function drawWarmGlow(ctx, x, y, radius, intensity) {
    if (intensity <= 0.02) return;
    var g = ctx.createRadialGradient(x, y, 2, x, y, radius);
    g.addColorStop(0, 'rgba(255, 226, 130, ' + (0.52 * intensity).toFixed(3) + ')');
    g.addColorStop(0.45, 'rgba(255, 178, 72, ' + (0.22 * intensity).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255, 160, 50, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- Gumdrop Pine Trees ---
  function drawGumdropPine(ctx, tree) {
    var x = tree.x;
    var y = tree.y;
    var s = tree.scale || 1;
    var m = state.mode;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Trunk
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(-5, -14, 10, 16);

    var greenDark = m === 'day' ? '#1c5d42' : m === 'blizzard' ? '#1a473a' : '#164a38';
    var greenLight = m === 'day' ? '#2a7b58' : m === 'blizzard' ? '#255c4a' : '#1f6148';
    var snowCap = m === 'day' ? '#ffffff' : 'rgba(236, 246, 255, 0.9)';

    var tiers = [
      { y: -14, w: 36, h: 36 },
      { y: -36, w: 29, h: 33 },
      { y: -58, w: 22, h: 30 }
    ];

    for (var i = 0; i < tiers.length; i++) {
      var tier = tiers[i];
      ctx.fillStyle = i % 2 === 0 ? greenDark : greenLight;
      ctx.beginPath();
      ctx.moveTo(0, tier.y - tier.h);
      ctx.lineTo(-tier.w, tier.y);
      ctx.lineTo(tier.w, tier.y);
      ctx.closePath();
      ctx.fill();

      // Snow frosting on bough tips
      ctx.fillStyle = snowCap;
      ctx.beginPath();
      ctx.moveTo(0, tier.y - tier.h);
      ctx.lineTo(-tier.w * 0.45, tier.y - tier.h * 0.45);
      ctx.quadraticCurveTo(0, tier.y - tier.h * 0.56, tier.w * 0.45, tier.y - tier.h * 0.45);
      ctx.closePath();
      ctx.fill();
    }

    // Colorful gumdrops
    var gumColors = ['#ff4d6d', '#ffd166', '#2ec4b6', '#c77dff', '#ff9f1c'];
    var dots = [
      { x: -14, y: -22 },
      { x: 13, y: -20 },
      { x: -9, y: -42 },
      { x: 10, y: -45 },
      { x: 1, y: -62 }
    ];
    for (var d = 0; d < dots.length; d++) {
      var c = gumColors[(d + Math.floor(tree.seed * 3)) % gumColors.length];
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(dots[d].x, dots[d].y, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(dots[d].x - 1, dots[d].y - 1, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- Candy-Cane Streetlamps ---
  function drawStreetlamp(ctx, lamp) {
    var x = lamp.x;
    var y = lamp.y;
    var isNight = state.mode !== 'day';

    ctx.save();
    ctx.translate(x, y);

    // Snow base mound
    ctx.fillStyle = '#eef7ff';
    ctx.beginPath();
    ctx.ellipse(0, 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Candy-cane striped pole & crook
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.arc(7, -48, 7, Math.PI, 0, false);
    ctx.stroke();

    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 5.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.arc(7, -48, 7, Math.PI, 0, false);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lantern housing at (14, -42)
    var lx = 14;
    var ly = -41;
    if (isNight) {
      drawWarmGlow(ctx, lx, ly + 4, 42, state.mode === 'blizzard' ? 0.92 : 0.85);
    }
    ctx.fillStyle = '#4a2c18';
    ctx.beginPath();
    ctx.moveTo(lx - 7, ly);
    ctx.lineTo(lx + 7, ly);
    ctx.lineTo(lx, ly - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isNight ? '#ffe082' : '#fff7d6';
    ctx.fillRect(lx - 4.5, ly, 9, 10);
    ctx.strokeStyle = '#4a2c18';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(lx - 4.5, ly, 9, 10);

    ctx.restore();
  }

  // --- Snowmen (Built-in & Placed) ---
  function drawSnowman(ctx, sm) {
    var x = sm.x;
    var y = sm.y;
    var s = sm.scale || 1;
    var bob = Math.sin(state.time * 2.3 + (sm.phase || 0)) * 1.4;
    var wave = Math.sin(state.time * 3.1 + (sm.phase || 0)) * 0.18;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Shadow on snow
    ctx.fillStyle = 'rgba(40, 68, 110, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twig arms
    ctx.strokeStyle = '#5c3a21';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -26 + bob * 0.6);
    ctx.lineTo(-24, -34 + bob * 0.6);
    ctx.stroke();

    ctx.save();
    ctx.translate(12, -26 + bob * 0.6);
    ctx.rotate(wave);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13, -10);
    ctx.stroke();
    ctx.restore();

    // Bottom snowball
    var sbGrad1 = ctx.createRadialGradient(-4, -17, 3, 0, -14, 17);
    sbGrad1.addColorStop(0, '#ffffff');
    sbGrad1.addColorStop(1, '#cde2f5');
    ctx.fillStyle = sbGrad1;
    ctx.beginPath();
    ctx.arc(0, -14, 16, 0, Math.PI * 2);
    ctx.fill();

    // Middle snowball
    ctx.beginPath();
    ctx.arc(0, -32 + bob * 0.5, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Coal buttons
    ctx.fillStyle = '#242938';
    ctx.beginPath();
    ctx.arc(0, -36 + bob * 0.5, 1.6, 0, Math.PI * 2);
    ctx.arc(0, -29 + bob * 0.5, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Scarf
    ctx.fillStyle = sm.scarfColor || '#e63946';
    drawRoundedRect(ctx, -11, -43 + bob * 0.7, 22, 5.5, 2.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(5, -40 + bob * 0.7);
    ctx.lineTo(11 + Math.sin(state.time * 2.5) * 2, -27 + bob * 0.7);
    ctx.lineTo(5 + Math.sin(state.time * 2.5) * 2, -26 + bob * 0.7);
    ctx.closePath();
    ctx.fill();

    // Head snowball
    ctx.fillStyle = sbGrad1;
    ctx.beginPath();
    ctx.arc(0, -51 + bob, 10, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & smile
    ctx.fillStyle = '#222233';
    ctx.beginPath();
    ctx.arc(-3.5, -53 + bob, 1.3, 0, Math.PI * 2);
    ctx.arc(3.5, -53 + bob, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Carrot nose
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.moveTo(0, -51 + bob);
    ctx.lineTo(9, -49.5 + bob);
    ctx.lineTo(0, -48 + bob);
    ctx.closePath();
    ctx.fill();

    // Top hat
    ctx.fillStyle = sm.hatColor || '#264653';
    drawRoundedRect(ctx, -12, -60 + bob, 24, 3.5, 1.5);
    ctx.fill();
    drawRoundedRect(ctx, -8, -72 + bob, 16, 13, 2);
    ctx.fill();
    ctx.fillStyle = sm.scarfColor || '#e63946';
    ctx.fillRect(-8, -63 + bob, 16, 2.6);

    ctx.restore();
  }

  // --- Placed Candy Cane ---
  function drawPlacedCandyCane(ctx, item) {
    ctx.save();
    ctx.translate(item.x, item.y);

    // Small snow mound
    ctx.fillStyle = '#eef8ff';
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Candy cane curve
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.arc(7, -34, 7, Math.PI, 0, false);
    ctx.stroke();

    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 7;
    ctx.setLineDash([5.5, 5.5]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.arc(7, -34, 7, Math.PI, 0, false);
    ctx.stroke();
    ctx.setLineDash([]);

    // Festive green bow
    ctx.fillStyle = '#2a9d8f';
    ctx.beginPath();
    ctx.ellipse(-5, -18, 5, 3, -0.35, 0, Math.PI * 2);
    ctx.ellipse(5, -18, 5, 3, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(0, -18, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // --- Gingerbread House Window & Chimney Helpers ---
  function drawWindowPane(ctx, x, y, w, h, lit, arched) {
    var isNight = state.mode !== 'day';
    if (lit) {
      drawWarmGlow(ctx, x + w * 0.5, y + h * 0.5, Math.max(w, h) * (isNight ? 1.55 : 0.9), isNight ? 0.95 : 0.45);
    }

    ctx.save();
    ctx.beginPath();
    if (arched) {
      var r = w * 0.5;
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + r);
      ctx.arc(x + r, y + r, r, Math.PI, 0, false);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
    } else {
      drawRoundedRect(ctx, x, y, w, h, 3);
    }

    if (lit) {
      var winGrad = ctx.createLinearGradient(x, y, x, y + h);
      winGrad.addColorStop(0, '#fff5b8');
      winGrad.addColorStop(0.55, '#ffd166');
      winGrad.addColorStop(1, '#f4a261');
      ctx.fillStyle = winGrad;
    } else {
      ctx.fillStyle = state.mode === 'day' ? '#8ab3d4' : '#32466e';
    }
    ctx.fill();

    // Frosting window frame & cross muntins
    ctx.strokeStyle = '#fff9f2';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + (arched ? 3 : 0));
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.moveTo(x, y + h * 0.55);
    ctx.lineTo(x + w, y + h * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // --- Draw Built-in & Placed Gingerbread Houses ---
  function drawGingerbreadHouse(ctx, house) {
    var x = house.x;
    var y = house.y;
    var w = house.width;
    var wallH = house.height - house.roofHeight;
    var roofH = house.roofHeight;
    var halfW = w * 0.5;
    var wallTop = y - wallH;
    var peakY = wallTop - roofH;

    ctx.save();

    // Soft snow cushion at house foundation
    ctx.fillStyle = state.mode === 'day' ? '#ffffff' : 'rgba(225, 238, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, halfW + 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chimney (placed to left or right of roof slope)
    var chimX = house.index % 2 === 0 ? x + halfW * 0.48 : x - halfW * 0.56;
    var chimW = 18;
    var chimTop = peakY + roofH * 0.25;
    ctx.fillStyle = '#7c3c1e';
    ctx.fillRect(chimX - chimW * 0.5, chimTop, chimW, wallTop - chimTop + 12);
    ctx.strokeStyle = 'rgba(255, 245, 232, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(chimX - chimW * 0.5, chimTop + 6, chimW, 6);
    // Frosted chimney cap
    ctx.fillStyle = '#fff9f2';
    drawRoundedRect(ctx, chimX - chimW * 0.65, chimTop - 4, chimW * 1.3, 7, 3);
    ctx.fill();

    // Store chimney emission anchor on house for smoke update
    house._chimneyX = chimX;
    house._chimneyY = chimTop - 6;

    // Main Gingerbread Walls
    ctx.fillStyle = house.wallColor;
    drawRoundedRect(ctx, x - halfW, wallTop, w, wallH, 4);
    ctx.fill();

    // Subtle baked edge shading
    ctx.strokeStyle = '#5c2c14';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Gable triangle above wall
    ctx.fillStyle = house.wallColor;
    ctx.beginPath();
    ctx.moveTo(x - halfW + 2, wallTop + 2);
    ctx.lineTo(x, peakY + 4);
    ctx.lineTo(x + halfW - 2, wallTop + 2);
    ctx.closePath();
    ctx.fill();

    // Corner candy-cane / icing pilasters
    var postX = [x - halfW + 4, x + halfW - 4];
    for (var p = 0; p < postX.length; p++) {
      ctx.strokeStyle = '#fff8f0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(postX[p], wallTop + 4);
      ctx.lineTo(postX[p], y - 2);
      ctx.stroke();

      ctx.strokeStyle = house.accentColor;
      ctx.lineWidth = 5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(postX[p], wallTop + 4);
      ctx.lineTo(postX[p], y - 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Style-specific windows, doors & charm
    if (house.style === 'clockhouse') {
      // Tall center clockhouse: double door, flanking tall windows, glowing clockface!
      drawWindowPane(ctx, x - 48, wallTop + 16, 24, 34, house.lit, true);
      drawWindowPane(ctx, x + 24, wallTop + 16, 24, 34, house.lit, true);

      // Arched gingerbread double door
      ctx.fillStyle = '#542610';
      ctx.beginPath();
      ctx.moveTo(x - 16, y);
      ctx.lineTo(x - 16, y - 30);
      ctx.arc(x, y - 30, 16, Math.PI, 0, false);
      ctx.lineTo(x + 16, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Glowing Clockface on gable
      var clockY = wallTop - 22;
      if (house.lit) {
        drawWarmGlow(ctx, x, clockY, 34, state.mode === 'day' ? 0.35 : 0.85);
      }
      ctx.fillStyle = house.lit ? '#fff3bf' : '#cad8eb';
      ctx.beginPath();
      ctx.arc(x, clockY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Clock hands
      ctx.strokeStyle = '#4a2511';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, clockY);
      ctx.lineTo(x + Math.cos(state.time * 0.25 - 1.2) * 8, clockY + Math.sin(state.time * 0.25 - 1.2) * 8);
      ctx.moveTo(x, clockY);
      ctx.lineTo(x + Math.cos(state.time * 0.04 + 2.2) * 5.5, clockY + Math.sin(state.time * 0.04 + 2.2) * 5.5);
      ctx.stroke();
    } else if (house.style === 'bakery') {
      // Peppermint Bakery: big warm shop window + door + peppermint gable medallion
      drawWindowPane(ctx, x - 46, wallTop + 14, 40, 32, house.lit, false);
      // Striped shop awning
      for (var s = 0; s < 6; s++) {
        ctx.fillStyle = s % 2 === 0 ? '#e63946' : '#ffffff';
        ctx.fillRect(x - 49 + s * 7.6, wallTop + 9, 7.6, 8);
      }
      // Door
      ctx.fillStyle = '#5a2912';
      drawRoundedRect(ctx, x + 12, y - 40, 26, 40, 12);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Door window
      drawWindowPane(ctx, x + 19, y - 32, 12, 12, house.lit, true);
      // Peppermint medallion in gable
      drawPeppermintDisc(ctx, x, wallTop - 16, 12, 0.2);
    } else if (house.style === 'toyshop') {
      // Sugarplum Toy Shop: center door + flanking bow windows + wreath
      drawWindowPane(ctx, x - 56, wallTop + 14, 30, 28, house.lit, true);
      drawWindowPane(ctx, x + 26, wallTop + 14, 30, 28, house.lit, true);
      ctx.fillStyle = '#4e2310';
      drawRoundedRect(ctx, x - 14, y - 40, 28, 40, 13);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Festive wreath over door
      ctx.strokeStyle = '#2a9d8f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y - 30, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(x, y - 23, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Attic round window
      drawWindowPane(ctx, x - 10, wallTop - 26, 20, 20, house.lit, true);
    } else if (house.style === 'cafe') {
      // Hot Cocoa Cafe: twin glowing cafe windows, door, cocoa mug emblem
      drawWindowPane(ctx, x - 52, wallTop + 15, 32, 29, house.lit, false);
      drawWindowPane(ctx, x + 20, wallTop + 15, 32, 29, house.lit, false);
      ctx.fillStyle = '#5c2c14';
      drawRoundedRect(ctx, x - 12, y - 40, 24, 40, 10);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Cocoa mug sign in gable
      ctx.fillStyle = '#e63946';
      drawRoundedRect(ctx, x - 9, wallTop - 24, 16, 13, 3);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 8, wallTop - 17, 4, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - 4, wallTop - 24, 3, 0, Math.PI * 2);
      ctx.arc(x + 2, wallTop - 24, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Starlight Chalet & placed cottages
      drawWindowPane(ctx, x - 46, wallTop + 16, 26, 24, house.lit, false);
      drawWindowPane(ctx, x + 20, wallTop + 16, 26, 24, house.lit, false);
      ctx.fillStyle = '#562912';
      drawRoundedRect(ctx, x - 12, y - 36, 24, 36, 11);
      ctx.fill();
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2;
      ctx.stroke();
      drawWindowPane(ctx, x - 9, wallTop - 26, 18, 18, house.lit, true);
    }

    // Pitched Roof with snow frosting & scalloped royal icing
    var roofLeftX = x - halfW - 12;
    var roofRightX = x + halfW + 12;
    var eaveY = wallTop + 5;

    ctx.fillStyle = house.roofColor;
    ctx.beginPath();
    ctx.moveTo(roofLeftX, eaveY);
    ctx.lineTo(x, peakY);
    ctx.lineTo(roofRightX, eaveY);
    ctx.closePath();
    ctx.fill();

    // Thick piped snow icing along roof slopes
    ctx.strokeStyle = house.icingColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(roofLeftX, eaveY);
    ctx.lineTo(x, peakY);
    ctx.lineTo(roofRightX, eaveY);
    ctx.stroke();

    // Scalloped icing & icicles under roof slopes
    drawScallopedIcing(ctx, roofLeftX, eaveY, x, peakY + 2, 13, 7, house.icingColor);
    drawScallopedIcing(ctx, x, peakY + 2, roofRightX, eaveY, 13, 7, house.icingColor);
    drawIcicles(ctx, roofLeftX + 6, eaveY + 1, x - 6, peakY + 5, 16);
    drawIcicles(ctx, x + 6, peakY + 5, roofRightX - 6, eaveY + 1, 16);

    // Roof gumdrop / candy studs
    var roofCandies = ['#ff4d6d', '#ffd166', '#2ec4b6', '#ff4d6d', '#ffd166'];
    for (var rc = 0; rc < 5; rc++) {
      var t = (rc + 1) / 6;
      var lx = roofLeftX + (x - roofLeftX) * t;
      var ly = eaveY + (peakY - eaveY) * t;
      var rx = x + (roofRightX - x) * t;
      var ry = peakY + (eaveY - peakY) * t;
      ctx.fillStyle = roofCandies[rc];
      ctx.beginPath();
      ctx.arc(lx, ly - 1, 3.2, 0, Math.PI * 2);
      ctx.arc(rx, ry - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sugar star topper on Clockhouse
    if (house.style === 'clockhouse') {
      ctx.fillStyle = '#ffd166';
      drawFourPointStar(ctx, x, peakY - 12, 11, 4.2);
      ctx.fill();
    }

    ctx.restore();
  }

  // --- Droid Express Train (Locomotive + 3 Candy Cars) ---
  function getTrainCarPositions() {
    var headX = state.trainX;
    return [
      { kind: 'loco', x: headX, len: 68 },
      { kind: 'tender', x: headX - 68, len: 52 },
      { kind: 'coach', x: headX - 124, len: 54 },
      { kind: 'caboose', x: headX - 180, len: 50 }
    ];
  }

  function drawDroidExpress(ctx) {
    var cars = getTrainCarPositions();
    var isNight = state.mode !== 'day';

    // Clip train between tunnel mouths (x: 56 .. 1224) so it cleanly enters/exits hills!
    ctx.save();
    ctx.beginPath();
    ctx.rect(56, 400, 1168, 220);
    ctx.clip();

    // Draw couplings & cars back-to-front
    for (var i = cars.length - 1; i >= 0; i--) {
      var car = cars[i];
      var cy = getTrackY(car.x);
      var ang = getTrackAngle(car.x);

      ctx.save();
      ctx.translate(car.x, cy);
      ctx.rotate(ang);

      // Wheels
      var wheelOffsets = car.kind === 'loco' ? [-20, -6, 12, 23] : [-15, 15];
      for (var w = 0; w < wheelOffsets.length; w++) {
        var wx = wheelOffsets[w];
        var wr = car.kind === 'loco' && w < 2 ? 5.5 : 4.5;
        ctx.fillStyle = '#2b2d42';
        ctx.beginPath();
        ctx.arc(wx, -wr + 1, wr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      if (car.kind === 'loco') {
        // Locomotive: Gingerbread-red & brass boiler, smokestack, cowcatcher, DROID badge, headlight!
        // Cowcatcher
        ctx.fillStyle = '#d4a373';
        ctx.beginPath();
        ctx.moveTo(24, -4);
        ctx.lineTo(35, -1);
        ctx.lineTo(24, -12);
        ctx.closePath();
        ctx.fill();

        // Boiler
        ctx.fillStyle = '#c1121f';
        drawRoundedRect(ctx, -10, -25, 36, 18, 5);
        ctx.fill();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Brass boiler bands & "DROID" nameplate
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(2, -25, 3, 18);
        ctx.fillRect(15, -25, 3, 18);

        ctx.fillStyle = '#3d1e0d';
        drawRoundedRect(ctx, -5, -21, 24, 9, 2);
        ctx.fill();
        ctx.fillStyle = '#ffe599';
        ctx.font = 'bold 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DROID', 7, -16.3);

        // Smokestack
        ctx.fillStyle = '#2b2d42';
        ctx.beginPath();
        ctx.moveTo(15, -25);
        ctx.lineTo(13, -36);
        ctx.lineTo(23, -36);
        ctx.lineTo(21, -25);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(12, -38, 12, 3);

        // Cab
        ctx.fillStyle = '#9b2226';
        drawRoundedRect(ctx, -31, -33, 22, 26, 3);
        ctx.fill();
        // Cab roof icing
        ctx.fillStyle = '#fff9f2';
        drawRoundedRect(ctx, -33, -36, 26, 4.5, 2);
        ctx.fill();
        // Glowing cab window
        ctx.fillStyle = '#ffe082';
        drawRoundedRect(ctx, -26, -29, 12, 10, 2);
        ctx.fill();

        // Headlight & warm beam cone
        if (isNight) {
          var beamGrad = ctx.createLinearGradient(28, -20, 118, -20);
          beamGrad.addColorStop(0, 'rgba(255, 236, 153, 0.55)');
          beamGrad.addColorStop(1, 'rgba(255, 236, 153, 0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(28, -21);
          ctx.lineTo(118, -38);
          ctx.lineTo(118, -2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(28, -20, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (car.kind === 'tender') {
        // Candy Tender loaded with peppermint swirls
        ctx.fillStyle = '#8b4513';
        drawRoundedRect(ctx, -23, -22, 46, 15, 3);
        ctx.fill();
        ctx.strokeStyle = '#fff9f2';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawPeppermintDisc(ctx, -10, -24, 7, state.time * 0.6);
        drawPeppermintDisc(ctx, 2, -26, 7.5, -state.time * 0.5);
        drawPeppermintDisc(ctx, 13, -23, 6.5, state.time * 0.4);
      } else if (car.kind === 'coach') {
        // Gingerbread Passenger Coach with glowing windows & roof gifts
        ctx.fillStyle = '#a45a2a';
        drawRoundedRect(ctx, -25, -29, 50, 22, 4);
        ctx.fill();
        ctx.fillStyle = '#fff9f2';
        drawRoundedRect(ctx, -27, -32, 54, 4.5, 2);
        ctx.fill();
        // 3 warm passenger windows
        for (var gw = -18; gw <= 10; gw += 14) {
          ctx.fillStyle = '#ffd166';
          drawRoundedRect(ctx, gw, -24, 9, 9, 2);
          ctx.fill();
        }
        // Gifts on roof
        ctx.fillStyle = '#e63946';
        ctx.fillRect(-12, -39, 9, 7);
        ctx.fillStyle = '#2ec4b6';
        ctx.fillRect(3, -40, 10, 8);
      } else {
        // Cranberry-red Festive Caboose
        ctx.fillStyle = '#d62828';
        drawRoundedRect(ctx, -23, -27, 46, 20, 3);
        ctx.fill();
        // Cupola
        drawRoundedRect(ctx, -9, -35, 18, 9, 2);
        ctx.fill();
        ctx.fillStyle = '#fff9f2';
        drawRoundedRect(ctx, -25, -30, 50, 4, 2);
        ctx.fill();
        drawRoundedRect(ctx, -11, -37, 22, 3.5, 1.5);
        ctx.fill();
        ctx.fillStyle = '#ffe082';
        ctx.fillRect(-14, -22, 8, 8);
        ctx.fillRect(6, -22, 8, 8);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // --- Hidden Collectible Treats ---
  function drawTreat(ctx, treat) {
    if (treat.collected) return;
    var bob = Math.sin(state.time * 2.6 + treat.x * 0.03) * 1.8;
    var pulse = 0.55 + 0.45 * Math.sin(state.time * 3.4 + treat.y * 0.05);
    var x = treat.x;
    var y = treat.y + bob;

    ctx.save();
    ctx.translate(x, y);

    // Subtle inviting sparkle aura
    var aura = ctx.createRadialGradient(0, 0, 3, 0, 0, 22);
    aura.addColorStop(0, 'rgba(255, 236, 153, ' + (0.34 + pulse * 0.24).toFixed(2) + ')');
    aura.addColorStop(1, 'rgba(255, 236, 153, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    // Draw distinct candy icon
    if (treat.kind === 'peppermint') {
      drawPeppermintDisc(ctx, 0, 0, 11.5, state.time * 0.4);
    } else if (treat.kind === 'star') {
      ctx.fillStyle = '#d4843e';
      ctx.strokeStyle = '#fff9f2';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var ang = (i * Math.PI) / 5 - Math.PI * 0.5;
        var rad = i % 2 === 0 ? 12.5 : 5.5;
        var sx = Math.cos(ang) * rad;
        var sy = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (treat.kind === 'candycane') {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-3, 10);
      ctx.lineTo(-3, -6);
      ctx.arc(2, -6, 5, Math.PI, 0, false);
      ctx.stroke();
      ctx.strokeStyle = '#e63946';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (treat.kind === 'lollipop') {
      ctx.strokeStyle = '#fff8f0';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath();
      ctx.arc(0, -3, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -3, 5.5, 0, Math.PI * 1.4);
      ctx.stroke();
    } else if (treat.kind === 'gumdrops') {
      var drops = [
        { dx: -5, dy: 3, c: '#2ec4b6' },
        { dx: 5, dy: 3, c: '#ffd166' },
        { dx: 0, dy: -4, c: '#ff4d6d' }
      ];
      for (var g = 0; g < drops.length; g++) {
        ctx.fillStyle = drops[g].c;
        ctx.beginPath();
        ctx.arc(drops[g].dx, drops[g].dy, 6.2, Math.PI, 0, false);
        ctx.lineTo(drops[g].dx + 6.2, drops[g].dy + 4);
        ctx.lineTo(drops[g].dx - 6.2, drops[g].dy + 4);
        ctx.closePath();
        ctx.fill();
      }
    } else if (treat.kind === 'cookie') {
      ctx.fillStyle = '#e8b97e';
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5ee';
      ctx.beginPath();
      ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e63946';
      ctx.beginPath();
      ctx.arc(-2.5, -1, 1.5, 0, Math.PI * 2);
      ctx.arc(3, 1.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (treat.kind === 'cocoa') {
      ctx.fillStyle = '#e63946';
      drawRoundedRect(ctx, -8, -5, 14, 13, 3);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(7, 1, 3.8, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4, -6, 3, 0, Math.PI * 2);
      ctx.arc(1, -6, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Frosted Pretzel
      ctx.strokeStyle = '#b56735';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(-4, -2, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4, -2, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fff8f0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 1, 7, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Tiny twinkling 4-point glint on corner
    var glintScale = 0.6 + pulse * 0.6;
    ctx.fillStyle = 'rgba(255, 255, 255, ' + (0.55 + pulse * 0.45).toFixed(2) + ')';
    drawFourPointStar(ctx, 10, -10, 5.2 * glintScale, 1.4 * glintScale);
    ctx.fill();

    ctx.restore();
  }

  // --- Smoke, Steam, Snowfall, Wind & Fireworks ---
  function updateAndDrawSmoke(ctx, dt) {
    // Emit smoke from lit houses
    for (var i = 0; i < state.houses.length; i++) {
      spawnSmokeForHouse(state.houses[i], dt);
    }
    for (var j = 0; j < state.placedItems.length; j++) {
      var item = state.placedItems[j];
      if (item.type === 'cottage') {
        spawnSmokeForHouse(item, dt);
      }
    }

    // Emit steam from Droid Express smokestack while inside tunnel bounds
    if (state.trainX > 52 && state.trainX < 1230 && Math.random() < dt * 16) {
      var stackX = state.trainX + 18;
      var stackY = getTrackY(stackX) - 38;
      state.trainSteam.push({
        x: stackX,
        y: stackY,
        vx: -26 + (state.mode === 'blizzard' ? 40 : 0) + (Math.random() - 0.5) * 10,
        vy: -26 - Math.random() * 14,
        r: 4 + Math.random() * 3,
        life: 0,
        maxLife: 1.15
      });
    }

    // Update & draw chimney smoke
    for (var s = state.smokePuffs.length - 1; s >= 0; s--) {
      var p = state.smokePuffs[s];
      p.life += dt;
      if (p.life >= p.maxLife) {
        state.smokePuffs.splice(s, 1);
        continue;
      }
      var wind = state.mode === 'blizzard' ? 44 : 10;
      p.x += (p.vx + wind) * dt;
      p.y += p.vy * dt;
      p.r += dt * 6.5;
      var alpha = (1 - p.life / p.maxLife) * 0.42;
      ctx.fillStyle = 'rgba(240, 246, 255, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Update & draw train steam
    for (var k = state.trainSteam.length - 1; k >= 0; k--) {
      var st = state.trainSteam[k];
      st.life += dt;
      if (st.life >= st.maxLife) {
        state.trainSteam.splice(k, 1);
        continue;
      }
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      st.r += dt * 8.5;
      var a = (1 - st.life / st.maxLife) * 0.55;
      ctx.fillStyle = 'rgba(255, 255, 255, ' + a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function spawnSmokeForHouse(house, dt) {
    if (!house.lit || house._chimneyX === undefined) return;
    if (Math.random() < dt * 3.4) {
      state.smokePuffs.push({
        x: house._chimneyX + (Math.random() - 0.5) * 3,
        y: house._chimneyY,
        vx: (Math.random() - 0.35) * 10,
        vy: -18 - Math.random() * 10,
        r: 4 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.9 + Math.random() * 0.6
      });
    }
  }

  function updateAndDrawSnow(ctx, dt, vp) {
    var isBlizzard = state.mode === 'blizzard';
    var activeCount = Math.round((state.snowfall / 100) * 190) + (isBlizzard ? 90 : 0);
    activeCount = Math.min(state.flakes.length, activeCount);

    var windX = isBlizzard ? 175 : 14;
    var speedMult = isBlizzard ? 2.05 : 1;
    var spanW = vp.viewRight - vp.viewLeft + 80;
    var spanH = vp.viewBottom - vp.viewTop + 60;

    ctx.save();
    for (var i = 0; i < activeCount; i++) {
      var f = state.flakes[i];
      f.y += f.speedY * speedMult * dt;
      f.x += (windX + f.drift + Math.sin(state.time * 1.6 + f.phase) * (isBlizzard ? 26 : 12)) * dt;

      if (f.y > vp.viewBottom + 20) {
        f.y = vp.viewTop - 18 - Math.random() * 25;
        f.x = vp.viewLeft - 30 + Math.random() * spanW;
      }
      if (f.x > vp.viewRight + 40) {
        f.x = vp.viewLeft - 35;
      } else if (f.x < vp.viewLeft - 40) {
        f.x = vp.viewRight + 35;
      }

      if (f.y < vp.viewTop - 25 || f.y > vp.viewBottom + 25) continue;

      ctx.fillStyle = 'rgba(255, 255, 255, ' + f.alpha.toFixed(2) + ')';
      ctx.beginPath();
      if (isBlizzard) {
        ctx.ellipse(f.x, f.y, f.radius * 1.45, f.radius * 0.85, 0.45, 0, Math.PI * 2);
      } else {
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    // Blizzard wind streaks & cold storm mist
    if (isBlizzard) {
      ctx.fillStyle = 'rgba(215, 228, 245, 0.11)';
      ctx.fillRect(vp.viewLeft, vp.viewTop, vp.viewRight - vp.viewLeft, vp.viewBottom - vp.viewTop);

      ctx.lineCap = 'round';
      for (var w = 0; w < state.windStreaks.length; w++) {
        var st = state.windStreaks[w];
        st.x += st.speed * dt;
        st.y += st.speed * 0.24 * dt;
        if (st.x > vp.viewRight + 100) {
          st.x = vp.viewLeft - st.len - 40;
          st.y = vp.viewTop + Math.random() * spanH;
        }
        if (st.y > vp.viewBottom + 40) {
          st.y = vp.viewTop - 20;
        }
        ctx.strokeStyle = 'rgba(235, 244, 255, ' + st.alpha.toFixed(2) + ')';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x + st.len, st.y + st.len * 0.24);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function updateAndDrawCelebrationAndSparkles(ctx, dt) {
    // Process queued staggered fireworks
    for (var q = state.fireworkQueue.length - 1; q >= 0; q--) {
      state.fireworkQueue[q].delay -= dt;
      if (state.fireworkQueue[q].delay <= 0) {
        var item = state.fireworkQueue[q];
        state.fireworkQueue.splice(q, 1);
        launchFireworkBurst(item.x, item.y);
      }
    }

    // Fireworks particles
    for (var i = state.fireworks.length - 1; i >= 0; i--) {
      var fw = state.fireworks[i];
      fw.life += dt;
      if (fw.life >= fw.maxLife) {
        state.fireworks.splice(i, 1);
        continue;
      }
      fw.vy += 92 * dt; // gravity
      fw.vx *= 0.985;
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      var alpha = Math.max(0, 1 - fw.life / fw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, fw.size * (0.5 + alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Treat/house sparkles
    for (var j = state.sparkles.length - 1; j >= 0; j--) {
      var sp = state.sparkles[j];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        state.sparkles.splice(j, 1);
        continue;
      }
      sp.vy += 110 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      var a = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.color;
      if (sp.star) {
        drawFourPointStar(ctx, sp.x, sp.y, sp.size * 1.4, sp.size * 0.45);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // --- Main Render Frame ---
  function renderFrame(nowMs) {
    if (!state.canvas || !state.ctx) return;
    if (!state.lastFrameMs) state.lastFrameMs = nowMs;
    var dt = Math.min(0.05, Math.max(0.001, (nowMs - state.lastFrameMs) / 1000));
    state.lastFrameMs = nowMs;
    state.time += dt;

    // Smooth pointer parallax easing
    state.pointerX += (state.targetPointerX - state.pointerX) * Math.min(1, dt * 6);
    state.pointerY += (state.targetPointerY - state.pointerY) * Math.min(1, dt * 6);

    // Advance Droid Express train smoothly
    state.trainX += state.trainSpeed * dt;
    if (state.trainX > 1470) {
      state.trainX = -10;
    }

    var ctx = state.ctx;
    var vp = getViewport(state.cssWidth, state.cssHeight);

    ctx.save();
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.clearRect(0, 0, vp.cssWidth, vp.cssHeight);

    // Apply logical world transform
    ctx.translate(vp.offsetX, vp.offsetY);
    ctx.scale(vp.scale, vp.scale);

    // 1. Sky, stars, moon/sun, aurora
    drawSkyAndAtmosphere(ctx, vp);

    // 2. Parallax mountains & snowy hills
    drawMountainsAndHills(ctx, vp);

    // 3. Back-terrace placed items & built-in houses (sorted by y)
    var midScenery = [];
    for (var t = 0; t < GUMDROP_PINES.length; t++) {
      if (GUMDROP_PINES[t].y < 520) {
        midScenery.push({ kind: 'pine', y: GUMDROP_PINES[t].y, ref: GUMDROP_PINES[t] });
      }
    }
    for (var l = 0; l < STREETLAMPS.length; l++) {
      midScenery.push({ kind: 'lamp', y: STREETLAMPS[l].y, ref: STREETLAMPS[l] });
    }
    for (var h = 0; h < state.houses.length; h++) {
      midScenery.push({ kind: 'house', y: state.houses[h].y, ref: state.houses[h] });
    }
    for (var p = 0; p < state.placedItems.length; p++) {
      if (state.placedItems[p].y < 540) {
        midScenery.push({ kind: state.placedItems[p].type, y: state.placedItems[p].y, ref: state.placedItems[p] });
      }
    }
    midScenery.sort(function (a, b) { return a.y - b.y; });

    for (var mIdx = 0; mIdx < midScenery.length; mIdx++) {
      var mItem = midScenery[mIdx];
      if (mItem.kind === 'pine') drawGumdropPine(ctx, mItem.ref);
      else if (mItem.kind === 'lamp') drawStreetlamp(ctx, mItem.ref);
      else if (mItem.kind === 'house' || mItem.kind === 'cottage') drawGingerbreadHouse(ctx, mItem.ref);
      else if (mItem.kind === 'candycane') drawPlacedCandyCane(ctx, mItem.ref);
      else if (mItem.kind === 'snowman') drawSnowman(ctx, mItem.ref);
    }

    // 4. Frozen creek, embankment, foreground snow
    drawCreekAndGround(ctx, vp);

    // 5. Arched bridge, rail track, Droid Express train, and hill tunnel portals
    drawBridgeAndTrack(ctx, vp);
    drawDroidExpress(ctx);
    drawTunnelMound(ctx, 'left');
    drawTunnelMound(ctx, 'right');

    // 6. Chimney smoke & train steam
    updateAndDrawSmoke(ctx, dt);

    // 7. Foreground pines, snowmen & foreground placed items (y >= 540)
    var fgScenery = [];
    for (var ft = 0; ft < GUMDROP_PINES.length; ft++) {
      if (GUMDROP_PINES[ft].y >= 520) {
        fgScenery.push({ kind: 'pine', y: GUMDROP_PINES[ft].y, ref: GUMDROP_PINES[ft] });
      }
    }
    for (var fs = 0; fs < BUILTIN_SNOWMEN.length; fs++) {
      fgScenery.push({ kind: 'snowman', y: BUILTIN_SNOWMEN[fs].y, ref: BUILTIN_SNOWMEN[fs] });
    }
    for (var fp = 0; fp < state.placedItems.length; fp++) {
      if (state.placedItems[fp].y >= 540) {
        fgScenery.push({ kind: state.placedItems[fp].type, y: state.placedItems[fp].y, ref: state.placedItems[fp] });
      }
    }
    fgScenery.sort(function (a, b) { return a.y - b.y; });

    for (var fIdx = 0; fIdx < fgScenery.length; fIdx++) {
      var fItem = fgScenery[fIdx];
      if (fItem.kind === 'pine') drawGumdropPine(ctx, fItem.ref);
      else if (fItem.kind === 'cottage') drawGingerbreadHouse(ctx, fItem.ref);
      else if (fItem.kind === 'candycane') drawPlacedCandyCane(ctx, fItem.ref);
      else if (fItem.kind === 'snowman') drawSnowman(ctx, fItem.ref);
    }

    // 8. 8 Hidden Collectible Treats (always drawn above scenery so they remain visible & clickable)
    for (var tr = 0; tr < state.treats.length; tr++) {
      drawTreat(ctx, state.treats[tr]);
    }

    // 9. Sky Fireworks & Celebration/Collect Sparkles
    updateAndDrawCelebrationAndSparkles(ctx, dt);

    // 10. Dynamic Snowfall & Blizzard Wind
    updateAndDrawSnow(ctx, dt, vp);

    ctx.restore();

    state.rafId = window.requestAnimationFrame(renderFrame);
  }

  // --- Canvas Sizing & Listeners ---
  function syncCanvasSize() {
    if (!state.canvas) return;
    var rect = state.canvas.getBoundingClientRect();
    var cssW = Math.max(1, Math.round(rect.width) || state.canvas.clientWidth || WORLD_WIDTH);
    var cssH = Math.max(1, Math.round(rect.height) || state.canvas.clientHeight || WORLD_HEIGHT);
    var dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));

    state.cssWidth = cssW;
    state.cssHeight = cssH;
    state.dpr = dpr;

    var targetW = Math.round(cssW * dpr);
    var targetH = Math.round(cssH * dpr);
    if (state.canvas.width !== targetW || state.canvas.height !== targetH) {
      state.canvas.width = targetW;
      state.canvas.height = targetH;
    }
  }

  function handlePointerMove(ev) {
    if (!state.canvas) return;
    var rect = state.canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    var nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    var ny = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
    state.targetPointerX = Math.max(-1, Math.min(1, nx));
    state.targetPointerY = Math.max(-1, Math.min(1, ny));
  }

  function handlePointerLeave() {
    state.targetPointerX = 0;
    state.targetPointerY = 0;
  }

  // --- Public API ---
  function init(canvas) {
    if (!canvas) return;

    if (state.rafId !== null) {
      window.cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
    if (state.resizeObserver) {
      state.resizeObserver.disconnect();
      state.resizeObserver = null;
    }
    if (state.canvas && state.listenersBound) {
      state.canvas.removeEventListener('pointermove', handlePointerMove);
      state.canvas.removeEventListener('pointerleave', handlePointerLeave);
      state.listenersBound = false;
    }

    state.canvas = canvas;
    state.ctx = canvas.getContext ? canvas.getContext('2d') : null;
    syncCanvasSize();

    if (typeof window.ResizeObserver === 'function') {
      state.resizeObserver = new window.ResizeObserver(function () {
        syncCanvasSize();
      });
      state.resizeObserver.observe(canvas);
    }
    window.addEventListener('resize', syncCanvasSize);

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    state.listenersBound = true;

    state.lastFrameMs = 0;
    if (state.ctx && typeof window.requestAnimationFrame === 'function') {
      state.rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function setMode(mode) {
    if (MODES[mode]) {
      state.mode = mode;
    }
  }

  function getMode() {
    return state.mode;
  }

  function setSnowfall(amount0to100) {
    var num = Number(amount0to100);
    if (!isFinite(num)) return;
    state.snowfall = Math.max(0, Math.min(100, Math.round(num)));
  }

  function getSnowfall() {
    return state.snowfall;
  }

  function pointHitsHouse(wx, wy, house) {
    var halfW = house.width * 0.5 + 6;
    var wallH = house.height - house.roofHeight;
    var wallTop = house.y - wallH;
    var peakY = wallTop - house.roofHeight;
    // Bounding box + sloped roof check
    if (wx < house.x - halfW - 6 || wx > house.x + halfW + 6) return false;
    if (wy > house.y + 6 || wy < peakY - 6) return false;
    if (wy >= wallTop) return true;
    // Inside roof triangle
    var t = (wy - peakY) / Math.max(1, wallTop - peakY);
    var allowedHalf = (halfW + 10) * t + 10;
    return Math.abs(wx - house.x) <= allowedHalf;
  }

  function hitTest(clientX, clientY) {
    var mapped = clientToWorld(clientX, clientY);
    if (!mapped) return null;
    var wx = mapped.worldX;
    var wy = mapped.worldY;
    var vp = mapped.viewport;

    // 1. Prioritize uncollected treats first (with touch-friendly radius on mobile)
    var treatRadius = Math.max(24, Math.min(34, 16 / Math.max(0.25, vp.scale)));
    for (var i = 0; i < state.treats.length; i++) {
      var tr = state.treats[i];
      if (tr.collected) continue;
      var dist = Math.hypot(wx - tr.x, wy - tr.y);
      if (dist <= treatRadius) {
        return {
          type: 'treat',
          id: tr.id,
          item: { id: tr.id, name: tr.name, kind: tr.kind, x: tr.x, y: tr.y },
          worldX: wx,
          worldY: wy
        };
      }
    }

    // 2. Check houses (user-placed cottages front-to-back, then built-in houses)
    var allHouses = [];
    for (var p = 0; p < state.placedItems.length; p++) {
      if (state.placedItems[p].type === 'cottage') {
        allHouses.push(state.placedItems[p]);
      }
    }
    for (var h = 0; h < state.houses.length; h++) {
      allHouses.push(state.houses[h]);
    }
    allHouses.sort(function (a, b) { return b.y - a.y; });

    for (var k = 0; k < allHouses.length; k++) {
      var house = allHouses[k];
      if (pointHitsHouse(wx, wy, house)) {
        return {
          type: 'house',
          id: house.id,
          item: {
            id: house.id,
            name: house.name,
            lit: house.lit,
            isPlaced: !!house.isPlaced,
            index: house.index
          },
          worldX: wx,
          worldY: wy
        };
      }
    }

    // 3. Check Droid Express train (only while visible between tunnels)
    if (wx >= 56 && wx <= 1224) {
      var cars = getTrainCarPositions();
      for (var c = 0; c < cars.length; c++) {
        var car = cars[c];
        var cy = getTrackY(car.x);
        if (Math.abs(wx - car.x) <= car.len * 0.55 && wy >= cy - 42 && wy <= cy + 6) {
          return {
            type: 'train',
            id: 'droid-express',
            item: { id: 'droid-express', name: 'Droid Express', trainX: state.trainX },
            worldX: wx,
            worldY: wy
          };
        }
      }
    }

    // 4. Fallback to ground
    return {
      type: 'ground',
      worldX: wx,
      worldY: wy
    };
  }

  function findHouseById(houseId) {
    for (var i = 0; i < state.houses.length; i++) {
      if (state.houses[i].id === houseId) return state.houses[i];
    }
    for (var j = 0; j < state.placedItems.length; j++) {
      if (state.placedItems[j].type === 'cottage' && state.placedItems[j].id === houseId) {
        return state.placedItems[j];
      }
    }
    return null;
  }

  function toggleHouseLight(houseId) {
    var house = findHouseById(houseId);
    if (!house) return null;
    house.lit = !house.lit;
    spawnHouseToggleSparkles(house);
    return house.lit;
  }

  function getTreatCounts() {
    var collected = 0;
    for (var i = 0; i < state.treats.length; i++) {
      if (state.treats[i].collected) collected++;
    }
    return {
      collected: collected,
      total: state.treats.length
    };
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
    spawnTreatSparkles(target.x, target.y);

    var counts = getTreatCounts();
    return {
      collected: counts.collected,
      total: counts.total,
      justCompleted: counts.collected === counts.total,
      treat: {
        id: target.id,
        name: target.name,
        kind: target.kind,
        x: target.x,
        y: target.y
      }
    };
  }

  function placeItem(type, clientX, clientY) {
    if (!PLACE_TYPES[type]) return null;
    var mapped = clientToWorld(clientX, clientY);
    if (!mapped) return null;

    var clamped = clampGroundPosition(mapped.worldX, mapped.worldY);
    var seq = state.nextPlacedSeq++;
    var id = 'placed-' + type + '-' + seq;

    if (type === 'cottage') {
      var palettes = [
        { wall: '#a85c30', roof: '#70341a', accent: '#e63946' },
        { wall: '#b46939', roof: '#5e2f19', accent: '#2a9d8f' },
        { wall: '#9a5328', roof: '#69321b', accent: '#f4a261' }
      ];
      var pal = palettes[(seq - 1) % palettes.length];
      state.placedItems.push({
        id: id,
        type: 'cottage',
        name: 'Cozy Cottage #' + seq,
        style: 'chalet',
        isPlaced: true,
        x: clamped.worldX,
        y: clamped.worldY,
        width: 96,
        height: 82,
        roofHeight: 46,
        lit: true,
        index: 4 + seq,
        wallColor: pal.wall,
        roofColor: pal.roof,
        accentColor: pal.accent,
        icingColor: '#fff9f2'
      });
    } else if (type === 'candycane') {
      state.placedItems.push({
        id: id,
        type: 'candycane',
        x: clamped.worldX,
        y: clamped.worldY
      });
    } else if (type === 'snowman') {
      var scarves = ['#e63946', '#2a9d8f', '#f4a261', '#7209b7'];
      state.placedItems.push({
        id: id,
        type: 'snowman',
        x: clamped.worldX,
        y: clamped.worldY,
        scale: 0.9,
        hatColor: '#264653',
        scarfColor: scarves[(seq - 1) % scarves.length],
        phase: seq * 0.9
      });
    }

    return {
      id: id,
      type: type,
      worldX: clamped.worldX,
      worldY: clamped.worldY
    };
  }

  function clearPlacedItems() {
    var removed = state.placedItems.length;
    state.placedItems = [];
    return removed;
  }

  function getDebugState() {
    var counts = getTreatCounts();
    var houseList = [];
    for (var i = 0; i < state.houses.length; i++) {
      houseList.push({ id: state.houses[i].id, lit: state.houses[i].lit });
    }
    for (var j = 0; j < state.placedItems.length; j++) {
      if (state.placedItems[j].type === 'cottage') {
        houseList.push({ id: state.placedItems[j].id, lit: state.placedItems[j].lit });
      }
    }
    return {
      mode: state.mode,
      snowfall: state.snowfall,
      treatsCollected: counts.collected,
      treatsTotal: counts.total,
      placedCount: state.placedItems.length,
      houses: houseList,
      trainX: Math.round(state.trainX * 10) / 10
    };
  }

  window.GingerbreadVillage.Scene = {
    init: init,
    setMode: setMode,
    getMode: getMode,
    setSnowfall: setSnowfall,
    getSnowfall: getSnowfall,
    hitTest: hitTest,
    toggleHouseLight: toggleHouseLight,
    collectTreat: collectTreat,
    getTreatCounts: getTreatCounts,
    placeItem: placeItem,
    clearPlacedItems: clearPlacedItems,
    triggerCelebration: triggerCelebration,
    getDebugState: getDebugState
  };
})();
