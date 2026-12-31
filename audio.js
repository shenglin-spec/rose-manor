// Rose Manor Audio Engine
// Plays the studio background soundtrack (Rose Manor BGM storm loop.wav) across the entire game,
// with Web Audio synthesizer cues and automatic fallback if offline audio fails to load.

window.RoseAudio = (function () {
  let ctx = null;
  let muted = true; // Starts muted until player toggles Music: ON
  let rainNode = null;
  let rainGain = null;
  let themeAudio = null;
  let themeFailed = false;
  let themePlaying = false;

  const BGM_SOURCES = [
    "assets/sound/Rose_Manor_BGM_storm_loop.m4a",
    "assets/04_Audio/cover_theme.mp3"
  ];
  let sourceIdx = 0;

  function initCustomThemeHook() {
    if (themeAudio) return;
    try {
      const a = new Audio(BGM_SOURCES[sourceIdx]);
      a.loop = true;
      a.preload = "auto";
      a.volume = 0.48;

      a.addEventListener("playing", () => {
        themePlaying = true;
        themeFailed = false;
        stopRain();
      });

      a.addEventListener("pause", () => {
        themePlaying = false;
      });

      a.addEventListener("error", () => {
        if (sourceIdx + 1 < BGM_SOURCES.length) {
          sourceIdx += 1;
          a.src = BGM_SOURCES[sourceIdx];
          a.load();
          if (!muted) {
            a.play().catch(() => {
              themeFailed = true;
              startRain();
            });
          }
        } else {
          themeFailed = true;
          themePlaying = false;
          if (!muted) {
            startRain();
          }
        }
      });

      themeAudio = a;
    } catch (_) {
      themeFailed = true;
    }
  }

  // Pre-initialize audio element so browser buffers metadata immediately
  if (typeof window !== "undefined" && typeof Audio !== "undefined") {
    initCustomThemeHook();
  }

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  function startRain() {
    const c = ensureCtx();
    if (!c || rainNode) return;
    const bufferSize = c.sampleRate * 3;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 1.8;
    }
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 680;
    filter.Q.value = 0.7;

    rainGain = c.createGain();
    rainGain.gain.value = 0.045;

    source.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(c.destination);
    source.start();
    rainNode = source;
  }

  function stopRain() {
    if (rainNode) {
      try {
        rainNode.stop();
        rainNode.disconnect();
      } catch (_) {}
      rainNode = null;
      rainGain = null;
    }
  }

  function toggleAmbient() {
    initCustomThemeHook();
    muted = !muted;
    if (!muted) {
      if (themeAudio && !themeFailed) {
        const playPromise = themeAudio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            startRain();
            playPianoMotif(false);
          });
        }
      } else {
        startRain();
        playPianoMotif(false);
      }
    } else {
      if (themeAudio) {
        try {
          themeAudio.pause();
        } catch (_) {}
      }
      themePlaying = false;
      stopRain();
    }
    return !muted;
  }

  function playTone(freq, duration, delay = 0, type = "sine", vol = 0.07) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);

    gain.gain.setValueAtTime(0.0001, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + duration + 0.05);
  }

  // Winter Rose minor piano motif (only played over BGM when demonstrating the wrong note clue)
  function playPianoMotif(withWrongNote = false) {
    if (muted) return;
    if (!withWrongNote && themePlaying) return;
    const notes = withWrongNote
      ? [293.66, 349.23, 440.0, 622.25, 554.37]
      : [293.66, 349.23, 440.0, 659.25, 587.33];
    notes.forEach((n, idx) => {
      playTone(n, 1.1, idx * 0.24, "triangle", 0.06);
    });
  }

  function playClueUnlock() {
    playTone(523.25, 0.3, 0, "sine", 0.045);
    playTone(659.25, 0.45, 0.1, "sine", 0.045);
  }

  function playShatterSting() {
    playTone(220.0, 0.65, 0, "sawtooth", 0.045);
    playTone(277.18, 0.8, 0.09, "triangle", 0.06);
    playTone(440.0, 1.0, 0.2, "triangle", 0.06);
  }

  function playMiss() {
    playTone(196.0, 0.28, 0, "sine", 0.045);
    playTone(174.61, 0.42, 0.14, "sine", 0.045);
  }

  return {
    isEnabled: () => !muted,
    isStudioBgmActive: () => themePlaying,
    toggleAmbient,
    playPianoMotif,
    playClueUnlock,
    playShatterSting,
    playMiss
  };
})();
