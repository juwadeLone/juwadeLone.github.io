(function (global) {
  'use strict';

  var ns = (global.GingerbreadVillage = global.GingerbreadVillage || {});

  var muted = true;
  var audioCtx = null;
  var masterGain = null;
  var activeNodes = new Set();

  function getAudioContextCtor() {
    return global.AudioContext || global.webkitAudioContext || null;
  }

  function ensureContext(createIfMissing) {
    if (audioCtx) {
      if (audioCtx.state === 'closed') {
        audioCtx = null;
        masterGain = null;
      } else {
        return audioCtx;
      }
    }

    if (!createIfMissing) {
      return null;
    }

    var Ctor = getAudioContextCtor();
    if (!Ctor) {
      return null;
    }

    try {
      audioCtx = new Ctor();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.72, audioCtx.currentTime);

      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        var compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
        compressor.knee.setValueAtTime(18, audioCtx.currentTime);
        compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
        compressor.attack.setValueAtTime(0.005, audioCtx.currentTime);
        compressor.release.setValueAtTime(0.18, audioCtx.currentTime);
        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);
      } else {
        masterGain.connect(audioCtx.destination);
      }

      return audioCtx;
    } catch (_err) {
      audioCtx = null;
      masterGain = null;
      return null;
    }
  }

  function resumeContext(ctx) {
    if (!ctx || typeof ctx.resume !== 'function') {
      return;
    }
    if (ctx.state === 'suspended') {
      try {
        var p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      } catch (_err) {
        // Ignore browser autoplay restrictions safely
      }
    }
  }

  function stopAllActiveNodes() {
    activeNodes.forEach(function (entry) {
      try {
        if (entry.gain && audioCtx) {
          var now = audioCtx.currentTime;
          entry.gain.gain.cancelScheduledValues(now);
          entry.gain.gain.setValueAtTime(0.0001, now);
        }
        if (entry.osc && typeof entry.osc.stop === 'function') {
          entry.osc.stop();
        }
      } catch (_err) {
        // Node may already be stopped
      }
    });
    activeNodes.clear();
  }

  function preparePlayback() {
    if (muted) {
      return null;
    }
    var ctx = ensureContext(true);
    if (!ctx || !masterGain) {
      return null;
    }
    resumeContext(ctx);
    return ctx;
  }

  function registerOscillator(osc, gainNode) {
    var entry = { osc: osc, gain: gainNode };
    activeNodes.add(entry);
    osc.onended = function () {
      activeNodes.delete(entry);
      try {
        osc.disconnect();
        gainNode.disconnect();
      } catch (_err) {
        // Ignore cleanup errors
      }
    };
  }

  function playCelestaNote(ctx, freq, startOffset, duration, peakGain, harmonicLevel) {
    if (!ctx || !masterGain || muted || !isFinite(freq) || freq <= 0) {
      return;
    }
    try {
      var start = ctx.currentTime + Math.max(0, startOffset || 0);
      var dur = Math.max(0.08, duration || 0.45);
      var level = Math.max(0.005, Math.min(0.45, peakGain || 0.16));
      var harmMix = typeof harmonicLevel === 'number' ? harmonicLevel : 0.28;

      var noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.0001, start);
      noteGain.gain.linearRampToValueAtTime(level, start + 0.01);
      noteGain.gain.exponentialRampToValueAtTime(level * 0.32, start + dur * 0.35);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      noteGain.connect(masterGain);

      var fundamental = ctx.createOscillator();
      fundamental.type = 'sine';
      fundamental.frequency.setValueAtTime(freq, start);
      fundamental.connect(noteGain);
      registerOscillator(fundamental, noteGain);
      fundamental.start(start);
      fundamental.stop(start + dur + 0.02);

      if (harmMix > 0) {
        var overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(0.0001, start);
        overtoneGain.gain.linearRampToValueAtTime(level * harmMix, start + 0.006);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + dur * 0.45);
        overtoneGain.connect(masterGain);

        var overtone = ctx.createOscillator();
        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, start);
        overtone.connect(overtoneGain);
        registerOscillator(overtone, overtoneGain);
        overtone.start(start);
        overtone.stop(start + dur * 0.48 + 0.02);
      }
    } catch (_err) {
      // Never throw from Web Audio scheduling
    }
  }

  function playWarmTone(ctx, type, freqStart, freqEnd, startOffset, duration, peakGain) {
    if (!ctx || !masterGain || muted) {
      return;
    }
    try {
      var start = ctx.currentTime + Math.max(0, startOffset || 0);
      var dur = Math.max(0.06, duration || 0.25);
      var level = Math.max(0.005, Math.min(0.4, peakGain || 0.14));

      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(level, start + 0.025);
      gain.gain.setValueAtTime(level * 0.85, start + dur * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      gain.connect(masterGain);

      var osc = ctx.createOscillator();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freqStart, start);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, start + dur * 0.4);
      }
      osc.connect(gain);
      registerOscillator(osc, gain);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    } catch (_err) {
      // Ignore audio errors safely
    }
  }

  function playUnmuteConfirmation() {
    var ctx = preparePlayback();
    if (!ctx) {
      return;
    }
    playCelestaNote(ctx, 659.25, 0.01, 0.35, 0.13, 0.25); // E5
    playCelestaNote(ctx, 783.99, 0.09, 0.45, 0.15, 0.3);  // G5
    playCelestaNote(ctx, 1046.5, 0.18, 0.55, 0.12, 0.32); // C6
  }

  function normalizeHouseIndex(houseIndex) {
    if (typeof houseIndex === 'number' && isFinite(houseIndex)) {
      return Math.abs(Math.floor(houseIndex));
    }
    if (typeof houseIndex === 'string') {
      var match = houseIndex.match(/\d+/);
      if (match) {
        return parseInt(match[0], 10);
      }
      var hash = 0;
      for (var i = 0; i < houseIndex.length; i += 1) {
        hash = (hash * 31 + houseIndex.charCodeAt(i)) | 0;
      }
      return Math.abs(hash);
    }
    return 0;
  }

  var AudioAPI = {
    isMuted: function () {
      return muted;
    },

    setMuted: function (nextMuted) {
      var targetMuted = Boolean(nextMuted);
      var wasMuted = muted;
      muted = targetMuted;

      if (muted) {
        if (masterGain && audioCtx) {
          try {
            var now = audioCtx.currentTime;
            masterGain.gain.cancelScheduledValues(now);
            masterGain.gain.setValueAtTime(0, now);
          } catch (_err) {
            // Ignore gain errors
          }
        }
        stopAllActiveNodes();
        return muted;
      }

      var ctx = ensureContext(true);
      if (ctx && masterGain) {
        resumeContext(ctx);
        try {
          var t = ctx.currentTime;
          masterGain.gain.cancelScheduledValues(t);
          masterGain.gain.setValueAtTime(0.72, t);
        } catch (_err2) {
          // Ignore gain errors
        }
      }

      if (wasMuted) {
        playUnmuteConfirmation();
      }
      return muted;
    },

    toggleMute: function () {
      return AudioAPI.setMuted(!muted);
    },

    unlock: function () {
      if (muted) {
        return;
      }
      var ctx = ensureContext(true);
      if (ctx) {
        resumeContext(ctx);
      }
    },

    playHouseChime: function (houseIndex, lit) {
      var ctx = preparePlayback();
      if (!ctx) {
        return;
      }

      var idx = normalizeHouseIndex(houseIndex);
      var isLit = lit !== false;

      // Bright major triads for lights-on; cozy lower intervals for lights-dimmed
      var litChords = [
        [523.25, 659.25, 783.99],   // C5 E5 G5
        [587.33, 739.99, 880.0],    // D5 F#5 A5
        [659.25, 830.61, 987.77],   // E5 G#5 B5
        [698.46, 880.0, 1046.5],    // F5 A5 C6
        [783.99, 987.77, 1174.66]   // G5 B5 D6
      ];
      var dimIntervals = [
        [523.25, 392.0], // C5 -> G4
        [587.33, 440.0], // D5 -> A4
        [493.88, 392.0], // B4 -> G4
        [440.0, 349.23], // A4 -> F4
        [523.25, 349.23] // C5 -> F4
      ];

      if (isLit) {
        var chord = litChords[idx % litChords.length];
        playCelestaNote(ctx, chord[0], 0.0, 0.55, 0.15, 0.25);
        playCelestaNote(ctx, chord[1], 0.06, 0.58, 0.14, 0.28);
        playCelestaNote(ctx, chord[2], 0.12, 0.72, 0.16, 0.34);
      } else {
        var interval = dimIntervals[idx % dimIntervals.length];
        playCelestaNote(ctx, interval[0], 0.0, 0.4, 0.11, 0.14);
        playCelestaNote(ctx, interval[1], 0.09, 0.5, 0.1, 0.1);
      }
    },

    playTreatCollect: function (collectedCount, totalCount) {
      var ctx = preparePlayback();
      if (!ctx) {
        return;
      }

      var scale = [
        523.25, // C5
        587.33, // D5
        659.25, // E5
        783.99, // G5
        880.0,  // A5
        1046.5, // C6
        1174.66,// D6
        1318.51,// E6
        1567.98 // G6
      ];

      var count = Math.max(1, Number(collectedCount) || 1);
      var total = Math.max(count, Number(totalCount) || 8);
      var ratio = Math.min(1, Math.max(0, (count - 1) / Math.max(1, total - 1)));
      var baseIdx = Math.min(scale.length - 3, Math.round(ratio * (scale.length - 3)));

      playCelestaNote(ctx, scale[baseIdx], 0.0, 0.36, 0.14, 0.3);
      playCelestaNote(ctx, scale[baseIdx + 1], 0.07, 0.42, 0.15, 0.34);
      playCelestaNote(ctx, scale[baseIdx + 2], 0.14, 0.62, 0.17, 0.4);
    },

    playPlaceItem: function (itemType) {
      var ctx = preparePlayback();
      if (!ctx) {
        return;
      }

      if (itemType === 'cottage') {
        playWarmTone(ctx, 'sine', 220, 293.66, 0.0, 0.16, 0.14);
        playCelestaNote(ctx, 392.0, 0.03, 0.42, 0.14, 0.22);  // G4
        playCelestaNote(ctx, 493.88, 0.09, 0.46, 0.14, 0.24); // B4
        playCelestaNote(ctx, 587.33, 0.15, 0.56, 0.16, 0.28); // D5
      } else if (itemType === 'candycane') {
        playWarmTone(ctx, 'triangle', 420, 660, 0.0, 0.1, 0.11);
        playCelestaNote(ctx, 659.25, 0.03, 0.34, 0.14, 0.34);  // E5
        playCelestaNote(ctx, 880.0, 0.09, 0.42, 0.15, 0.36);   // A5
        playCelestaNote(ctx, 1108.73, 0.15, 0.52, 0.14, 0.4);  // C#6
      } else if (itemType === 'snowman') {
        playCelestaNote(ctx, 587.33, 0.0, 0.42, 0.13, 0.32);   // D5
        playCelestaNote(ctx, 739.99, 0.07, 0.48, 0.14, 0.35);  // F#5
        playCelestaNote(ctx, 880.0, 0.14, 0.58, 0.15, 0.38);   // A5
        playCelestaNote(ctx, 1479.98, 0.2, 0.46, 0.08, 0.4);   // F#6 frost sparkle
      } else {
        playCelestaNote(ctx, 523.25, 0.0, 0.38, 0.14, 0.28);
        playCelestaNote(ctx, 783.99, 0.08, 0.48, 0.15, 0.3);
      }
    },

    playTrainWhistle: function () {
      var ctx = preparePlayback();
      if (!ctx) {
        return;
      }

      // Cozy two-tone holiday train chime/whistle (warm chorded flutes)
      // First toot
      playWarmTone(ctx, 'triangle', 349.23, 349.23, 0.0, 0.24, 0.11);  // F4
      playWarmTone(ctx, 'sine', 440.0, 440.0, 0.0, 0.24, 0.1);        // A4
      playWarmTone(ctx, 'sine', 523.25, 523.25, 0.0, 0.24, 0.09);     // C5

      // Second longer toot with subtle harmonic lift
      playWarmTone(ctx, 'triangle', 349.23, 349.23, 0.29, 0.48, 0.12);
      playWarmTone(ctx, 'sine', 440.0, 440.0, 0.29, 0.48, 0.11);
      playWarmTone(ctx, 'sine', 587.33, 523.25, 0.29, 0.48, 0.1);
    },

    playCelebration: function () {
      var ctx = preparePlayback();
      if (!ctx) {
        return;
      }

      // Joyful music-box holiday fanfare in C major
      var melody = [
        { freq: 523.25, time: 0.0, dur: 0.32, gain: 0.15 },  // C5
        { freq: 659.25, time: 0.11, dur: 0.32, gain: 0.15 }, // E5
        { freq: 783.99, time: 0.22, dur: 0.34, gain: 0.16 }, // G5
        { freq: 1046.5, time: 0.34, dur: 0.44, gain: 0.18 }, // C6
        { freq: 880.0, time: 0.5, dur: 0.32, gain: 0.15 },   // A5
        { freq: 987.77, time: 0.62, dur: 0.34, gain: 0.16 }, // B5
        { freq: 1046.5, time: 0.76, dur: 0.55, gain: 0.19 }, // C6
        { freq: 783.99, time: 0.96, dur: 0.35, gain: 0.14 }, // G5
        { freq: 1046.5, time: 1.1, dur: 0.75, gain: 0.18 },  // C6
        { freq: 1318.51, time: 1.16, dur: 0.8, gain: 0.15 }, // E6
        { freq: 1567.98, time: 1.22, dur: 0.85, gain: 0.13 } // G6
      ];

      // Warm bass accompaniment
      playCelestaNote(ctx, 261.63, 0.0, 0.7, 0.11, 0.1);   // C4
      playCelestaNote(ctx, 349.23, 0.5, 0.55, 0.11, 0.1);  // F4
      playCelestaNote(ctx, 392.0, 0.76, 0.55, 0.11, 0.1);  // G4
      playCelestaNote(ctx, 261.63, 1.1, 0.95, 0.13, 0.12); // C4

      for (var i = 0; i < melody.length; i += 1) {
        var n = melody[i];
        playCelestaNote(ctx, n.freq, n.time, n.dur, n.gain, 0.34);
      }
    }
  };

  ns.Audio = AudioAPI;
})(window);
