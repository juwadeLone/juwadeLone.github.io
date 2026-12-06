(function (global) {
  'use strict';

  var ns = (global.GingerbreadVillage = global.GingerbreadVillage || {});

  var VALID_MODES = ['day', 'dusk', 'night', 'blizzard'];
  var VALID_TOOLS = ['inspect', 'cottage', 'candycane', 'snowman', 'pine', 'villager', 'lollipop', 'lamp'];

  var TOOL_HINTS = {
    inspect:
      'Drag to orbit · Scroll to zoom · Click cottages, carousel, windmill, sleigh, skaters, 12 treats, or the Droid Express!',
    cottage:
      'Build mode (Cottage): Click on the snowy village ground to place a 3D gingerbread cottage.',
    candycane:
      'Build mode (Candy Cane): Click on the snowy village ground to plant a striped candy cane.',
    snowman:
      'Build mode (Snowman): Click on the snowy village ground to build a cheerful snowman.',
    pine:
      'Build mode (Pine Tree): Click on the snowy village ground to plant a frosted holiday pine.',
    villager:
      'Build mode (Gingerbread): Click on the snowy village ground to add a smiling gingerbread villager.',
    lollipop:
      'Build mode (Lollipop): Click on the snowy village ground to plant a giant swirl lollipop.',
    lamp:
      'Build mode (Lamp): Click on the snowy village ground to add a glowing candy-cane streetlamp.'
  };

  var PLACE_LABELS = {
    cottage: 'gingerbread cottage',
    candycane: 'candy cane',
    snowman: 'snowman',
    pine: 'frosted pine tree',
    villager: 'gingerbread villager',
    lollipop: 'giant swirl lollipop',
    lamp: 'candy-cane streetlamp'
  };

  var state = {
    tool: 'inspect',
    mode: 'night',
    snowfall: 45,
    celebrationUnlocked: false,
    initialized: false
  };

  var els = {};
  var toastTimer = null;
  var activePointer = null;
  var lastPointerHandled = null;

  function getScene() {
    return ns.Scene || null;
  }

  function getAudio() {
    return ns.Audio || null;
  }

  function cacheElements() {
    els.canvas = document.getElementById('village-canvas');
    els.toast = document.getElementById('village-toast');
    els.celebrationBanner = document.getElementById('celebration-banner');
    els.celebrationMessage = document.getElementById('celebration-message');
    els.celebrationClose = document.getElementById('celebration-close');
    els.snowfallSlider = document.getElementById('snowfall-slider');
    els.snowfallValue = document.getElementById('snowfall-value');
    els.modeButtons = Array.prototype.slice.call(
      document.querySelectorAll('.mode-btn[data-mode]')
    );
    els.candyCollected = document.getElementById('candy-collected');
    els.candyTotal = document.getElementById('candy-total');
    els.muteToggle = document.getElementById('mute-toggle');
    els.placeButtons = Array.prototype.slice.call(
      document.querySelectorAll('.place-btn[data-place-tool]')
    );
    els.viewButtons = Array.prototype.slice.call(
      document.querySelectorAll('.view-btn[data-view]')
    );
    els.clearPlacedBtn = document.getElementById('clear-placed-btn');
    els.hudHint = document.getElementById('hud-hint');
  }

  function showToast(message) {
    if (!els.toast || !message) {
      return;
    }
    if (toastTimer) {
      global.clearTimeout(toastTimer);
      toastTimer = null;
    }
    els.toast.textContent = message;
    els.toast.hidden = false;
    els.toast.classList.add('is-visible');
    toastTimer = global.setTimeout(function () {
      if (els.toast) {
        els.toast.classList.remove('is-visible');
        els.toast.hidden = true;
      }
      toastTimer = null;
    }, 2600);
  }

  function syncSnowfallUI(amount) {
    var clamped = Math.max(0, Math.min(100, Math.round(Number(amount) || 0)));
    state.snowfall = clamped;
    if (els.snowfallSlider) {
      els.snowfallSlider.value = String(clamped);
    }
    if (els.snowfallValue) {
      els.snowfallValue.textContent = clamped + '%';
    }
    var scene = getScene();
    if (scene && typeof scene.setSnowfall === 'function') {
      scene.setSnowfall(clamped);
    }
  }

  function syncModeUI(mode, options) {
    if (VALID_MODES.indexOf(mode) === -1) {
      return state.mode;
    }
    state.mode = mode;
    if (document.body) {
      document.body.dataset.mode = mode;
    }
    els.modeButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-mode') === mode;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    var scene = getScene();
    if (scene && typeof scene.setMode === 'function') {
      scene.setMode(mode);
    }

    var opts = options || {};
    if (!opts.preserveSnowfall && mode === 'blizzard' && state.snowfall < 75) {
      syncSnowfallUI(85);
    }
    return state.mode;
  }

  function syncCandyCounter() {
    var scene = getScene();
    if (!scene || typeof scene.getTreatCounts !== 'function') {
      return { collected: 0, total: 0 };
    }
    var counts = scene.getTreatCounts() || { collected: 0, total: 0 };
    var collected = Number(counts.collected) || 0;
    var total = Number(counts.total) || 0;

    if (els.candyCollected) {
      els.candyCollected.textContent = String(collected);
    }
    if (els.candyTotal) {
      els.candyTotal.textContent = String(total);
    }
    return { collected: collected, total: total };
  }

  function syncMuteUI() {
    var audio = getAudio();
    var isMuted = audio && typeof audio.isMuted === 'function' ? Boolean(audio.isMuted()) : true;
    if (els.muteToggle) {
      els.muteToggle.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
      els.muteToggle.classList.toggle('is-muted', isMuted);
      els.muteToggle.classList.toggle('is-unmuted', !isMuted);
      els.muteToggle.textContent = isMuted ? 'Muted' : 'Sound On';
    }
    return isMuted;
  }

  function setTool(tool) {
    if (VALID_TOOLS.indexOf(tool) === -1) {
      return state.tool;
    }
    state.tool = tool;

    els.placeButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute('data-place-tool') === tool;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (els.canvas) {
      els.canvas.dataset.tool = tool;
      els.canvas.style.cursor = tool === 'inspect' ? 'grab' : 'crosshair';
    }

    if (els.hudHint) {
      els.hudHint.textContent = TOOL_HINTS[tool] || TOOL_HINTS.inspect;
    }

    return state.tool;
  }

  function findHouseIndex(houseId) {
    var scene = getScene();
    if (scene && typeof scene.getDebugState === 'function') {
      var dbg = scene.getDebugState();
      if (dbg && Array.isArray(dbg.houses)) {
        for (var i = 0; i < dbg.houses.length; i += 1) {
          if (dbg.houses[i] && dbg.houses[i].id === houseId) {
            return i;
          }
        }
      }
    }
    return houseId;
  }

  function showCelebration(totalCount) {
    state.celebrationUnlocked = true;
    var scene = getScene();
    if (scene && typeof scene.triggerCelebration === 'function') {
      scene.triggerCelebration();
    }
    var audio = getAudio();
    if (audio && typeof audio.playCelebration === 'function') {
      audio.playCelebration();
    }
    if (els.celebrationMessage) {
      els.celebrationMessage.textContent =
        'Festive Surprise Unlocked! You found all ' +
        totalCount +
        ' hidden treats across Gingerbread Village!';
    }
    if (els.celebrationBanner) {
      els.celebrationBanner.hidden = false;
    }
  }

  function handleCanvasInteraction(clientX, clientY) {
    var scene = getScene();
    var audio = getAudio();

    if (audio && typeof audio.unlock === 'function') {
      audio.unlock();
    }
    if (!scene) {
      return;
    }

    if (state.tool !== 'inspect') {
      if (typeof scene.placeItem === 'function') {
        var placed = scene.placeItem(state.tool, clientX, clientY);
        if (placed) {
          if (audio && typeof audio.playPlaceItem === 'function') {
            audio.playPlaceItem(state.tool);
          }
          var itemLabel = PLACE_LABELS[state.tool] || state.tool;
          showToast('Placed a ' + itemLabel + ' in the village!');
        } else {
          showToast('Click on the snowy village ground to place decorations.');
        }
      }
      return;
    }

    if (typeof scene.hitTest !== 'function') {
      return;
    }

    var hit = scene.hitTest(clientX, clientY);
    if (!hit) {
      return;
    }

    if (hit.type === 'treat') {
      if (typeof scene.collectTreat === 'function') {
        var res = scene.collectTreat(hit.id);
        if (res) {
          if (els.candyCollected) {
            els.candyCollected.textContent = String(res.collected);
          }
          if (els.candyTotal) {
            els.candyTotal.textContent = String(res.total);
          }
          if (audio && typeof audio.playTreatCollect === 'function') {
            audio.playTreatCollect(res.collected, res.total);
          }
          var treatLabel =
            (hit.item && (hit.item.label || hit.item.name)) ||
            (res.treat && (res.treat.label || res.treat.name)) ||
            'sweet treat';
          showToast('Found ' + treatLabel + '! (' + res.collected + '/' + res.total + ')');

          if (res.justCompleted) {
            showCelebration(res.total);
          }
        }
      }
      return;
    }

    if (hit.type === 'house') {
      if (typeof scene.toggleHouseLight === 'function') {
        var lit = scene.toggleHouseLight(hit.id);
        if (lit !== null && lit !== undefined) {
          var houseIdx = findHouseIndex(hit.id);
          if (audio && typeof audio.playHouseChime === 'function') {
            audio.playHouseChime(houseIdx, Boolean(lit));
          }
          var houseLabel =
            (hit.item && (hit.item.label || hit.item.name)) || 'gingerbread cottage';
          showToast(
            lit ? 'Warm lights on at ' + houseLabel + '.' : 'Lights dimmed at ' + houseLabel + '.'
          );
        }
      }
      return;
    }

    if (hit.type === 'train') {
      if (audio && typeof audio.playTrainWhistle === 'function') {
        audio.playTrainWhistle();
      }
      showToast('All aboard the Droid Express!');
      return;
    }

    if (hit.type === 'carousel') {
      if (audio && typeof audio.playHouseChime === 'function') {
        audio.playHouseChime(2, true);
      }
      showToast('The Candy-Cane Carousel spins faster with holiday cheer!');
      return;
    }

    if (hit.type === 'windmill') {
      if (audio && typeof audio.playHouseChime === 'function') {
        audio.playHouseChime(4, true);
      }
      showToast('A winter breeze whirls the Gingerbread Windmill!');
      return;
    }

    if (hit.type === 'sleigh') {
      if (audio && typeof audio.playHouseChime === 'function') {
        audio.playHouseChime(1, true);
      }
      showToast("Jingle bells! Santa's sleigh and reindeer are ready for flight!");
      return;
    }

    if (hit.type === 'villager') {
      if (audio && typeof audio.playPlaceItem === 'function') {
        audio.playPlaceItem('snowman');
      }
      var vLabel = (hit.item && (hit.item.label || hit.item.name)) || 'Gingerbread Villager';
      showToast(vLabel + ' waves hello!');
    }
  }

  function bindEvents() {
    if (els.snowfallSlider) {
      var onSnowInput = function () {
        syncSnowfallUI(Number(els.snowfallSlider.value));
      };
      els.snowfallSlider.addEventListener('input', onSnowInput);
      els.snowfallSlider.addEventListener('change', onSnowInput);
    }

    els.modeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var audio = getAudio();
        if (audio && typeof audio.unlock === 'function') {
          audio.unlock();
        }
        var mode = btn.getAttribute('data-mode');
        syncModeUI(mode);
      });
    });

    if (els.muteToggle) {
      els.muteToggle.addEventListener('click', function () {
        var audio = getAudio();
        if (audio && typeof audio.toggleMute === 'function') {
          audio.toggleMute();
        }
        var nowMuted = syncMuteUI();
        showToast(nowMuted ? 'Music-box sound muted.' : 'Music-box sound on!');
      });
    }

    els.placeButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var audio = getAudio();
        if (audio && typeof audio.unlock === 'function') {
          audio.unlock();
        }
        var tool = btn.getAttribute('data-place-tool');
        setTool(tool);
      });
    });

    if (els.viewButtons && els.viewButtons.length) {
      els.viewButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var view = btn.getAttribute('data-view');
          var scene = getScene();
          if (scene && typeof scene.setCameraPreset === 'function') {
            scene.setCameraPreset(view);
          }
          els.viewButtons.forEach(function (b) {
            var active = b.getAttribute('data-view') === view;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });
    }

    if (els.clearPlacedBtn) {
      els.clearPlacedBtn.addEventListener('click', function () {
        var audio = getAudio();
        if (audio && typeof audio.unlock === 'function') {
          audio.unlock();
        }
        var scene = getScene();
        var removed =
          scene && typeof scene.clearPlacedItems === 'function' ? scene.clearPlacedItems() : 0;
        if (removed > 0) {
          showToast(
            'Cleared ' + removed + ' added decoration' + (removed === 1 ? '' : 's') + '.'
          );
        } else {
          showToast('No added decorations to clear.');
        }
      });
    }

    if (els.celebrationClose) {
      els.celebrationClose.addEventListener('click', function () {
        if (els.celebrationBanner) {
          els.celebrationBanner.hidden = true;
        }
      });
    }

    if (els.canvas) {
      els.canvas.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) {
          return;
        }
        activePointer = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY
        };
      });

      els.canvas.addEventListener('pointercancel', function () {
        activePointer = null;
      });

      els.canvas.addEventListener('pointerup', function (e) {
        if (!activePointer || activePointer.id !== e.pointerId) {
          return;
        }
        var dist = Math.hypot(e.clientX - activePointer.x, e.clientY - activePointer.y);
        activePointer = null;

        if (dist >= 10) {
          // Touch scroll or drag: suppress any trailing click near this release
          lastPointerHandled = {
            time: performance.now(),
            x: e.clientX,
            y: e.clientY
          };
          return;
        }

        lastPointerHandled = {
          time: performance.now(),
          x: e.clientX,
          y: e.clientY
        };
        handleCanvasInteraction(e.clientX, e.clientY);
      });

      els.canvas.addEventListener('click', function (e) {
        if (lastPointerHandled) {
          var elapsed = performance.now() - lastPointerHandled.time;
          var delta = Math.hypot(
            e.clientX - lastPointerHandled.x,
            e.clientY - lastPointerHandled.y
          );
          lastPointerHandled = null;
          if (elapsed < 450 && delta < 14) {
            return;
          }
        }
        handleCanvasInteraction(e.clientX, e.clientY);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (els.celebrationBanner && !els.celebrationBanner.hidden) {
          els.celebrationBanner.hidden = true;
        } else if (state.tool !== 'inspect') {
          setTool('inspect');
          showToast('Switched back to Explore mode.');
        }
      }
    });
  }

  function init() {
    if (state.initialized) {
      return;
    }
    state.initialized = true;

    cacheElements();

    var scene = getScene();
    if (els.canvas && scene && typeof scene.init === 'function') {
      scene.init(els.canvas);
    }

    if (els.celebrationBanner) {
      els.celebrationBanner.hidden = true;
    }

    var initialSnow = els.snowfallSlider ? Number(els.snowfallSlider.value) : 45;
    if (!isFinite(initialSnow)) {
      initialSnow = 45;
    }
    syncSnowfallUI(initialSnow);
    syncModeUI('night', { preserveSnowfall: true });
    syncCandyCounter();
    syncMuteUI();
    setTool('inspect');

    bindEvents();
  }

  if (document.readyState === 'complete') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }

  ns.Game = {
    getState: function () {
      var scene = getScene();
      var audio = getAudio();
      var dbg =
        scene && typeof scene.getDebugState === 'function' ? scene.getDebugState() : null;
      var counts =
        scene && typeof scene.getTreatCounts === 'function'
          ? scene.getTreatCounts()
          : { collected: 0, total: 0 };

      return {
        tool: state.tool,
        mode: dbg && dbg.mode ? dbg.mode : state.mode,
        snowfall: dbg && typeof dbg.snowfall === 'number' ? dbg.snowfall : state.snowfall,
        muted: audio && typeof audio.isMuted === 'function' ? Boolean(audio.isMuted()) : true,
        treatsCollected:
          dbg && typeof dbg.treatsCollected === 'number'
            ? dbg.treatsCollected
            : Number(counts && counts.collected) || 0,
        treatsTotal:
          dbg && typeof dbg.treatsTotal === 'number'
            ? dbg.treatsTotal
            : Number(counts && counts.total) || 0,
        placedCount: dbg && typeof dbg.placedCount === 'number' ? dbg.placedCount : 0,
        celebrationUnlocked: state.celebrationUnlocked
      };
    },
    setTool: setTool
  };
})(window);
