(function (global) {
  'use strict';

  var ns = (global.GingerbreadVillage = global.GingerbreadVillage || {});

  function seededRandom(seed) {
    var s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function makeCanvas(w, h) {
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function finishTexture(canvas, options) {
    var THREE = global.THREE;
    var opts = options || {};
    var tex = new THREE.CanvasTexture(canvas);
    if (opts.srgb !== false) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    if (opts.repeatX || opts.repeatY) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(opts.repeatX || 1, opts.repeatY || 1);
    }
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  // Baked gingerbread cookie dough texture + matching bump map
  function createGingerbreadPair(baseHex, edgeHex, seed) {
    var size = 512;
    var colorCanvas = makeCanvas(size, size);
    var bumpCanvas = makeCanvas(size, size);
    var ctx = colorCanvas.getContext('2d');
    var bctx = bumpCanvas.getContext('2d');
    var rand = seededRandom(seed || 101);

    ctx.fillStyle = baseHex || '#a75c2d';
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    // Subtle toasted edge vignette
    var grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.16,
      size * 0.5,
      size * 0.5,
      size * 0.72
    );
    grad.addColorStop(0, 'rgba(255, 200, 145, 0.12)');
    grad.addColorStop(0.65, 'rgba(130, 62, 24, 0.06)');
    grad.addColorStop(1, edgeHex || 'rgba(72, 30, 10, 0.36)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Cookie crumb pores and sugar crystals
    for (var i = 0; i < 3400; i++) {
      var x = rand() * size;
      var y = rand() * size;
      var r = 0.7 + rand() * 2.2;
      var dark = rand() > 0.45;
      ctx.fillStyle = dark
        ? 'rgba(66, 28, 10, ' + (0.06 + rand() * 0.11).toFixed(3) + ')'
        : 'rgba(235, 175, 118, ' + (0.05 + rand() * 0.09).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      var bVal = dark ? 95 + Math.floor(rand() * 24) : 140 + Math.floor(rand() * 28);
      bctx.fillStyle = 'rgb(' + bVal + ',' + bVal + ',' + bVal + ')';
      bctx.beginPath();
      bctx.arc(x, y, r * 1.1, 0, Math.PI * 2);
      bctx.fill();
    }

    // Fine cinnamon speckles
    for (var j = 0; j < 260; j++) {
      var sx = rand() * size;
      var sy = rand() * size;
      ctx.fillStyle = 'rgba(255, 242, 224, 0.12)';
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    return {
      map: finishTexture(colorCanvas, { srgb: true, repeatX: 1, repeatY: 1 }),
      bumpMap: finishTexture(bumpCanvas, { srgb: false, repeatX: 1, repeatY: 1 })
    };
  }

  // Scalloped cookie roof tiles + dusted powdered sugar
  function createRoofTilePair(roofHex, accentHex, seed) {
    var size = 512;
    var colorCanvas = makeCanvas(size, size);
    var bumpCanvas = makeCanvas(size, size);
    var ctx = colorCanvas.getContext('2d');
    var bctx = bumpCanvas.getContext('2d');
    var rand = seededRandom(seed || 202);

    ctx.fillStyle = roofHex || '#6d3419';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#686868';
    bctx.fillRect(0, 0, size, size);

    var rows = 8;
    var cols = 8;
    var rowH = size / rows;
    var colW = size / cols;

    for (var r = 0; r < rows + 1; r++) {
      var offset = (r % 2) * (colW * 0.5);
      for (var c = -1; c <= cols; c++) {
        var cx = c * colW + offset;
        var cy = r * rowH;

        // Tile body
        var shade = (rand() - 0.5) * 18;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx + colW * 0.5, cy, colW * 0.54, 0, Math.PI, false);
        ctx.closePath();

        var tileGrad = ctx.createLinearGradient(cx, cy - 4, cx, cy + rowH * 0.85);
        tileGrad.addColorStop(0, shade > 0 ? 'rgba(255, 195, 140, 0.12)' : 'rgba(40, 16, 6, 0.18)');
        tileGrad.addColorStop(0.75, 'rgba(0,0,0,0.03)');
        tileGrad.addColorStop(1, 'rgba(32, 12, 4, 0.42)');
        ctx.fillStyle = tileGrad;
        ctx.fill();

        // Subtle icing rim on each shingle
        ctx.strokeStyle = r < 2 ? 'rgba(255, 248, 240, 0.55)' : 'rgba(255, 240, 224, 0.24)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx + colW * 0.5, cy, colW * 0.52, 0.12, Math.PI - 0.12, false);
        ctx.stroke();
        ctx.restore();

        // Bump shingle
        var bGrad = bctx.createLinearGradient(cx, cy, cx, cy + rowH);
        bGrad.addColorStop(0, '#c8c8c8');
        bGrad.addColorStop(0.82, '#8a8a8a');
        bGrad.addColorStop(1, '#3e3e3e');
        bctx.fillStyle = bGrad;
        bctx.beginPath();
        bctx.arc(cx + colW * 0.5, cy, colW * 0.52, 0, Math.PI, false);
        bctx.fill();
      }
    }

    // Sugar dusting on upper part & scattered crumbs
    var snowGrad = ctx.createLinearGradient(0, 0, 0, size);
    snowGrad.addColorStop(0, 'rgba(255, 250, 246, 0.48)');
    snowGrad.addColorStop(0.32, 'rgba(255, 250, 246, 0.14)');
    snowGrad.addColorStop(1, 'rgba(255, 250, 246, 0.02)');
    ctx.fillStyle = snowGrad;
    ctx.fillRect(0, 0, size, size);

    for (var i = 0; i < 900; i++) {
      var px = rand() * size;
      var py = rand() * size;
      ctx.fillStyle = rand() > 0.35
        ? 'rgba(255, 250, 244, ' + (0.08 + rand() * 0.18).toFixed(2) + ')'
        : accentHex || 'rgba(255, 200, 140, 0.12)';
      ctx.fillRect(px, py, 1.8, 1.8);
    }

    return {
      map: finishTexture(colorCanvas, { srgb: true, repeatX: 2, repeatY: 2 }),
      bumpMap: finishTexture(bumpCanvas, { srgb: false, repeatX: 2, repeatY: 2 })
    };
  }

  // Peppermint candy-cane diagonal stripes
  function createCandyStripeTexture(stripeA, stripeB, stripeAccent) {
    var size = 256;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = stripeB || '#fff9f4';
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate(-Math.PI / 4);
    var span = size * 2;
    var step = 44;
    for (var x = -span; x < span; x += step) {
      ctx.fillStyle = stripeA || '#d9343b';
      ctx.fillRect(x, -span, 20, span * 2);
      if (stripeAccent) {
        ctx.fillStyle = stripeAccent;
        ctx.fillRect(x + 22, -span, 5, span * 2);
      }
    }
    ctx.restore();

    return finishTexture(canvas, { srgb: true, repeatX: 2, repeatY: 4 });
  }

  // Snow surface subtle sparkle & wind-drift bump
  function createSnowPair() {
    var size = 512;
    var colorCanvas = makeCanvas(size, size);
    var bumpCanvas = makeCanvas(size, size);
    var ctx = colorCanvas.getContext('2d');
    var bctx = bumpCanvas.getContext('2d');
    var rand = seededRandom(303);

    ctx.fillStyle = '#f2f7ff';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    for (var i = 0; i < 420; i++) {
      var x = rand() * size;
      var y = rand() * size;
      var rx = 18 + rand() * 55;
      var ry = 8 + rand() * 24;
      var alpha = 0.04 + rand() * 0.08;
      ctx.fillStyle = rand() > 0.5
        ? 'rgba(210, 228, 250, ' + alpha.toFixed(3) + ')'
        : 'rgba(255, 255, 255, ' + (alpha * 1.2).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * 0.4 - 0.2, 0, Math.PI * 2);
      ctx.fill();

      var bv = rand() > 0.5 ? 148 : 112;
      bctx.fillStyle = 'rgba(' + bv + ',' + bv + ',' + bv + ', 0.22)';
      bctx.beginPath();
      bctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      bctx.fill();
    }

    // Tiny icy glints
    for (var k = 0; k < 550; k++) {
      var gx = rand() * size;
      var gy = rand() * size;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(gx, gy, 1.5, 1.5);
      bctx.fillStyle = '#dedede';
      bctx.fillRect(gx, gy, 2, 2);
    }

    return {
      map: finishTexture(colorCanvas, { srgb: true, repeatX: 5, repeatY: 5 }),
      bumpMap: finishTexture(bumpCanvas, { srgb: false, repeatX: 5, repeatY: 5 })
    };
  }

  // Plaza cobblestone with sugar icing grout
  function createCobblePair() {
    var size = 512;
    var colorCanvas = makeCanvas(size, size);
    var bumpCanvas = makeCanvas(size, size);
    var ctx = colorCanvas.getContext('2d');
    var bctx = bumpCanvas.getContext('2d');
    var rand = seededRandom(404);

    ctx.fillStyle = '#e7eff9';
    ctx.fillRect(0, 0, size, size);
    bctx.fillStyle = '#484848';
    bctx.fillRect(0, 0, size, size);

    var rows = 8;
    var cols = 8;
    var cellW = size / cols;
    var cellH = size / rows;

    for (var r = 0; r < rows; r++) {
      var off = (r % 2) * (cellW * 0.5);
      for (var c = -1; c <= cols; c++) {
        var bx = c * cellW + off + 4;
        var by = r * cellH + 4;
        var bw = cellW - 8;
        var bh = cellH - 8;
        var tone = Math.floor(rand() * 28);
        var cr = 172 + tone;
        var cg = 136 + Math.floor(tone * 0.8);
        var cb = 114 + Math.floor(tone * 0.6);

        ctx.fillStyle = 'rgb(' + cr + ',' + cg + ',' + cb + ')';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 10);
        ctx.fill();

        // Light snow rim on stone
        ctx.strokeStyle = 'rgba(255, 252, 248, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();

        bctx.fillStyle = '#d4d4d4';
        bctx.beginPath();
        bctx.roundRect(bx, by, bw, bh, 10);
        bctx.fill();
      }
    }

    return {
      map: finishTexture(colorCanvas, { srgb: true, repeatX: 3, repeatY: 3 }),
      bumpMap: finishTexture(bumpCanvas, { srgb: false, repeatX: 3, repeatY: 3 })
    };
  }

  // Frozen river ice texture
  function createIcePair() {
    var size = 512;
    var colorCanvas = makeCanvas(size, size);
    var bumpCanvas = makeCanvas(size, size);
    var ctx = colorCanvas.getContext('2d');
    var bctx = bumpCanvas.getContext('2d');
    var rand = seededRandom(505);

    var grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#72b7e6');
    grad.addColorStop(0.5, '#9cd4f5');
    grad.addColorStop(1, '#5fa3d4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);

    // Subtle frozen cracks and frost swirls
    for (var i = 0; i < 42; i++) {
      var x = rand() * size;
      var y = rand() * size;
      ctx.strokeStyle = 'rgba(235, 248, 255, ' + (0.14 + rand() * 0.25).toFixed(2) + ')';
      ctx.lineWidth = 1 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (var s = 0; s < 4; s++) {
        x += (rand() - 0.5) * 90;
        y += (rand() - 0.5) * 60;
        ctx.lineTo(x, y);
      }
      ctx.stroke();

      bctx.strokeStyle = 'rgba(205, 205, 205, 0.38)';
      bctx.lineWidth = 1.5;
      bctx.stroke();
    }

    return {
      map: finishTexture(colorCanvas, { srgb: true, repeatX: 3, repeatY: 2 }),
      bumpMap: finishTexture(bumpCanvas, { srgb: false, repeatX: 3, repeatY: 2 })
    };
  }

  // Dark walnut diorama base wood texture
  function createWoodBaseTexture() {
    var size = 512;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');
    var rand = seededRandom(606);

    ctx.fillStyle = '#3a1d10';
    ctx.fillRect(0, 0, size, size);

    for (var y = 0; y < size; y += 3) {
      var alpha = 0.05 + rand() * 0.14;
      ctx.fillStyle = rand() > 0.4
        ? 'rgba(24, 10, 4, ' + alpha.toFixed(2) + ')'
        : 'rgba(105, 58, 30, ' + (alpha * 0.7).toFixed(2) + ')';
      ctx.fillRect(0, y, size, 1 + rand() * 3);
    }

    return finishTexture(canvas, { srgb: true, repeatX: 4, repeatY: 1 });
  }

  // Clockface texture for Frosting Clockhouse
  function createClockFaceTexture() {
    var size = 256;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');
    var cx = size / 2;
    var cy = size / 2;

    ctx.fillStyle = '#fff5e1';
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 6, 0, Math.PI * 2);
    ctx.fill();

    var glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, cx - 8);
    glow.addColorStop(0, '#fffdf7');
    glow.addColorStop(0.7, '#ffe8b8');
    glow.addColorStop(1, '#e6be7a');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6b3214';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 12, 0, Math.PI * 2);
    ctx.stroke();

    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      var r1 = cx - 28;
      var r2 = cx - (i % 3 === 0 ? 44 : 36);
      ctx.strokeStyle = '#4e220d';
      ctx.lineWidth = i % 3 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    return finishTexture(canvas, { srgb: true });
  }

  // DROID Express locomotive nameplate
  function createDroidPlaqueTexture() {
    var canvas = makeCanvas(256, 96);
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#8b1e24';
    ctx.fillRect(0, 0, 256, 96);

    ctx.strokeStyle = '#f8cf6e';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 80);

    ctx.fillStyle = '#fff8e8';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DROID', 128, 50);

    return finishTexture(canvas, { srgb: true });
  }

  // Shop wooden/gingerbread hanging sign
  function createShopSignTexture(title, bgHex, borderHex) {
    var canvas = makeCanvas(256, 96);
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = bgHex || '#4b2312';
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 88, 18);
    ctx.fill();

    ctx.strokeStyle = borderHex || '#fff4e2';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#fff9ef';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 128, 49);

    return finishTexture(canvas, { srgb: true });
  }

  // Soft glowing snowflake / sparkle sprite texture
  function createSoftSpriteTexture() {
    var size = 64;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');
    var cx = size / 2;

    var grad = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(240, 248, 255, 0.78)');
    grad.addColorStop(0.75, 'rgba(215, 235, 255, 0.2)');
    grad.addColorStop(1, 'rgba(215, 235, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    return finishTexture(canvas, { srgb: true });
  }

  // Engraved brass plaque for the diorama walnut pedestal
  function createBrassPlaqueTexture(text) {
    var canvas = makeCanvas(512, 128);
    var ctx = canvas.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, 512, 128);
    grad.addColorStop(0, '#c89238');
    grad.addColorStop(0.5, '#f6d57a');
    grad.addColorStop(1, '#b57b24');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(6, 6, 500, 116, 18);
    ctx.fill();

    ctx.strokeStyle = '#6b3e12';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 248, 220, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(14, 14, 484, 100, 12);
    ctx.stroke();

    // Corner rivets
    var rivets = [[28, 28], [484, 28], [28, 100], [484, 100]];
    for (var i = 0; i < rivets.length; i++) {
      ctx.fillStyle = '#704214';
      ctx.beginPath();
      ctx.arc(rivets[i][0], rivets[i][1], 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3b1d09';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || 'GINGERBREAD VILLAGE', 256, 66);

    return finishTexture(canvas, { srgb: true });
  }

  // Festive vertical striped awning / carousel canopy texture
  function createStripedAwningTexture(colorA, colorB, accentColor) {
    var size = 256;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');
    var stripes = 8;
    var sw = size / stripes;

    for (var i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? (colorA || '#c92a35') : (colorB || '#fff7ec');
      ctx.fillRect(i * sw, 0, sw, size);
      if (accentColor && i % 2 === 0) {
        ctx.fillStyle = accentColor;
        ctx.fillRect(i * sw + sw - 4, 0, 4, size);
      }
    }

    // Subtle fabric weave shading
    var shade = ctx.createLinearGradient(0, 0, 0, size);
    shade.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    shade.addColorStop(0.75, 'rgba(0, 0, 0, 0.02)');
    shade.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, size, size);

    return finishTexture(canvas, { srgb: true, repeatX: 2, repeatY: 1 });
  }

  // Spiral lollipop disc texture
  function createLollipopSwirlTexture(colorA, colorB) {
    var size = 256;
    var canvas = makeCanvas(size, size);
    var ctx = canvas.getContext('2d');
    var cx = size / 2;
    var cy = size / 2;

    ctx.fillStyle = colorB || '#fff9f2';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = colorA || '#e63946';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    var turns = 4.2;
    var steps = 180;
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var ang = t * Math.PI * 2 * turns;
      var rad = t * (size * 0.46);
      var x = cx + Math.cos(ang) * rad;
      var y = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Glossy candy highlight
    var gloss = ctx.createRadialGradient(cx - 32, cy - 32, 8, cx, cy, size * 0.5);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    gloss.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
    gloss.addColorStop(1, 'rgba(0, 0, 0, 0.12)');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, size, size);

    return finishTexture(canvas, { srgb: true });
  }

  ns.Textures = {
    createGingerbreadPair: createGingerbreadPair,
    createRoofTilePair: createRoofTilePair,
    createCandyStripeTexture: createCandyStripeTexture,
    createSnowPair: createSnowPair,
    createCobblePair: createCobblePair,
    createIcePair: createIcePair,
    createWoodBaseTexture: createWoodBaseTexture,
    createClockFaceTexture: createClockFaceTexture,
    createDroidPlaqueTexture: createDroidPlaqueTexture,
    createShopSignTexture: createShopSignTexture,
    createSoftSpriteTexture: createSoftSpriteTexture,
    createBrassPlaqueTexture: createBrassPlaqueTexture,
    createStripedAwningTexture: createStripedAwningTexture,
    createLollipopSwirlTexture: createLollipopSwirlTexture
  };
})(window);
