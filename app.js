// Rose Manor: Death of the Gardener: English Illustrated 4-Act Investigation Engine
(function () {
  const DATA = window.ROSE_MANOR_DATA;
  const STORAGE_KEY = "rose_manor_english_v6";
  const MAX_HINTS = 2;

  function getDifficulty(diffId) {
    return DATA.difficulties.find((d) => d.id === diffId) || DATA.difficulties[0];
  }

  function cleanPublicTitle(rawTitle) {
    return String(rawTitle || "").replace(/^P\d\s*·\s*/, "").trim();
  }

  function scrollToTopInstant() {
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
    const cs = document.getElementById("center-stage");
    if (cs) cs.scrollTop = 0;
  }

  function createDefaultState(diffId = "standard", view = "laptop") {
    const diff = getDifficulty(diffId);
    return {
      onCover: true,
      started: false,
      inPrologue: false,
      prologueStage: 1, // 1: Gate | 2: Invitation | 4: Grand Hall | 5: Unmasking
      hallSceneId: "six_masks",
      unmaskIndex: 0,
      revealedMasks: [],
      completedDossiers: [],
      expandedCharBios: [],
      activeTestimonyCharId: null,
      heardTestimonies: [],
      collapsedActs: [],
      view, // 'laptop' | 'tv'
      difficulty: diff.id,
      activePanel: "act1", // 'act1' | 'manor' | 'timeline' | 'deduction' | 'verdict' | 'collection' | 'characters' | 'maps'
      act1Step: 0, // 0: Act 1 Intro | 1..5: Findings 1..5 | 6: Initial Testimonies
      act1MaxStep: 0,
      act1Completed: false,
      act2Step: 0, // 0: Act 2 Intro | 1: Search Manor & Digital Archives
      act2MaxStep: 0,
      act2Completed: false,
      act3Completed: false,
      act4Step: 0, // 0: Final Verdict Intro | 1: Questions
      verdictQuestionIdx: 0, // 0..4 for the 5 handwritten verdict questions
      slotsUsed: 0,
      maxSlots: diff.slots,
      deductionLocked: false,
      readCards: [],
      readTestimonies: false,
      unlockedCards: ["P1", "P2", "P3", "P4", "P5"],
      slotHistory: [],
      unlockedHints: [],
      scratchpad: {
        red: { num: "", note: "" },
        white: { num: "", note: "" },
        black: { num: "", note: "" },
        yellow: { num: "", note: "" },
        pink: { num: "", note: "" },
        blue: { num: "", note: "" }
      },
      pinnedCards: [],
      teamNotes: [],
      indictment: {
        q1_killers: [],
        q1_accomplice: "",
        q2_mask: "",
        q3: "",
        q6: ""
      },
      indictmentSubmitted: false,
      moralChoice: null,
      updatedAt: Date.now()
    };
  }

  let state = createDefaultState();
  let currentModalCardId = null;
  let lightboxGallery = { items: null, index: 0 };
  let unmaskTimerId = null;
  let liveSync = { available: false, roomCode: null, timer: null, pushing: false };

  function clearUnmaskTimers() {
    if (unmaskTimerId) {
      clearInterval(unmaskTimerId);
      unmaskTimerId = null;
    }
  }

  // Build lookup dictionary of all cards by ID
  const CARD_MAP = {};
  DATA.publicCards.forEach((c) => (CARD_MAP[c.id] = { ...c, category: "public" }));
  DATA.locations.forEach((loc) => {
    CARD_MAP[loc.cards.A.id] = { ...loc.cards.A, category: "location", locId: loc.id, slot: "A" };
    CARD_MAP[loc.cards.B.id] = { ...loc.cards.B, category: "location", locId: loc.id, slot: "B" };
  });
  DATA.archives.forEach((a) => (CARD_MAP[a.id] = { ...a, category: "archive" }));
  DATA.confrontations.forEach((c) => (CARD_MAP[c.id] = { ...c, category: "confrontation" }));

  // ================= PERSISTENCE & OPTIONAL LAN SYNC =================
  function saveState(skipPush = false) {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    if (!skipPush && liveSync.roomCode && liveSync.available) {
      pushRoomState();
    }
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.unlockedCards)) {
        const base = createDefaultState(parsed.difficulty || "standard", parsed.view || "laptop");
        const merged = {
          ...base,
          ...parsed,
          indictment: {
            ...base.indictment,
            ...(parsed.indictment || {}),
            q1_killers: Array.isArray(parsed.indictment && parsed.indictment.q1_killers)
              ? parsed.indictment.q1_killers
              : []
          }
        };
        if (!Array.isArray(merged.slotHistory) || merged.slotHistory.length === 0) {
          const nonPublic = merged.unlockedCards.filter((id) => {
            const c = CARD_MAP[id];
            return c && (c.category === "location" || c.category === "archive");
          });
          merged.slotHistory = nonPublic.map((cid, idx) => ({
            type: "card",
            cardId: cid,
            clock: formatClock(idx + 1)
          }));
        }
        if (merged.indictmentSubmitted) {
          merged.act1Completed = true;
          merged.act2Completed = true;
          merged.act3Completed = true;
        }
        return merged;
      }
    } catch (_) {}
    return null;
  }

  async function checkLiveServer() {
    if (window.location.protocol === "file:" || window.location.hostname.endsWith("github.io")) return;
    try {
      const res = await fetch("/api/ping", { cache: "no-store" });
      if (res.ok) liveSync.available = true;
    } catch (_) {
      liveSync.available = false;
    }
  }

  async function pushRoomState() {
    if (!liveSync.available || !liveSync.roomCode || liveSync.pushing) return;
    liveSync.pushing = true;
    try {
      await fetch(`/api/room/${encodeURIComponent(liveSync.roomCode)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shared: {
            difficulty: state.difficulty,
            act1Step: state.act1Step,
            act1MaxStep: state.act1MaxStep,
            act1Completed: state.act1Completed,
            act2Step: state.act2Step,
            act2MaxStep: state.act2MaxStep,
            act2Completed: state.act2Completed,
            act3Completed: state.act3Completed,
            slotsUsed: state.slotsUsed,
            maxSlots: state.maxSlots,
            deductionLocked: state.deductionLocked,
            readCards: state.readCards,
            readTestimonies: state.readTestimonies,
            unlockedCards: state.unlockedCards,
            slotHistory: state.slotHistory,
            unlockedHints: state.unlockedHints,
            scratchpad: state.scratchpad,
            teamNotes: state.teamNotes,
            indictment: state.indictment,
            indictmentSubmitted: state.indictmentSubmitted,
            moralChoice: state.moralChoice,
            updatedAt: state.updatedAt
          }
        })
      });
    } catch (_) {}
    liveSync.pushing = false;
  }

  async function pollRoomState() {
    if (!liveSync.available || !liveSync.roomCode || liveSync.pushing) return;
    try {
      const res = await fetch(`/api/room/${encodeURIComponent(liveSync.roomCode)}`, { cache: "no-store" });
      if (!res.ok) return;
      const payload = await res.json();
      if (payload && payload.shared && payload.shared.updatedAt > state.updatedAt) {
        Object.assign(state, payload.shared);
        saveState(true);
        renderAll();
      }
    } catch (_) {}
  }

  function joinLiveRoom(code) {
    const clean = (code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    if (!clean) return;
    liveSync.roomCode = clean;
    if (liveSync.timer) clearInterval(liveSync.timer);
    pushRoomState();
    liveSync.timer = setInterval(pollRoomState, 1600);
    showToast(`Connected to Live Team Room: ${clean} (Teammates on this server can join with code ${clean}!)`);
  }

  // ================= HELPERS & ACT STATE =================
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatClock(slots) {
    const totalMinutes = 30 + slots * 30;
    const hrs24 = Math.floor(totalMinutes / 60) % 24;
    const mins = totalMinutes % 60;
    const ampm = hrs24 < 12 ? "AM" : "PM";
    const hrs12 = hrs24 === 0 ? 12 : hrs24 > 12 ? hrs24 - 12 : hrs24;
    return `${hrs12}:${String(mins).padStart(2, "0")} ${ampm}`;
  }

  function getEndClock() {
    return formatClock(state.maxSlots);
  }

  function isInvestigationClosed() {
    return state.deductionLocked || state.act2Completed || state.slotsUsed >= state.maxSlots || state.indictmentSubmitted;
  }

  function setAct1Step(step) {
    const clamped = Math.max(0, Math.min(6, step));
    state.act1Step = clamped;
    state.act1MaxStep = Math.max(state.act1MaxStep || 0, clamped);
    if (clamped >= 1 && clamped <= 5) {
      const pubCard = DATA.publicCards[clamped - 1];
      if (pubCard && !state.readCards.includes(pubCard.id)) {
        state.readCards.push(pubCard.id);
      }
    }
    if (clamped === 6) {
      state.readTestimonies = true;
    }
  }

  function setAct2Step(step) {
    const clamped = Math.max(0, Math.min(1, step));
    state.act2Step = clamped;
    state.act2MaxStep = Math.max(state.act2MaxStep || 0, clamped);
  }

  function getActiveTopStage() {
    const p = state.activePanel || "act1";
    if (p === "act1") return "act1";
    if (p === "manor") return "act2";
    if (p === "deduction") return "act4";
    if (p === "verdict") return "verdict";
    return null;
  }

  function navigateToTopStage(stage) {
    if (stage === "act1") {
      state.activePanel = "act1";
    } else if (stage === "act2") {
      if (!state.act1Completed) {
        showToast("Please complete Act 1 before moving on to Act 2.");
        return;
      }
      state.activePanel = "manor";
    } else if (stage === "act4" || stage === "act3") {
      if (!state.act2Completed) {
        showToast("Please complete Act 2 before moving on to Act 3 / Final Verdict.");
        return;
      }
      state.activePanel = "deduction";
    } else if (stage === "verdict") {
      if (!state.indictmentSubmitted) {
        showToast("Submit your Final Verdict first to unlock The Full Story.");
        return;
      }
      state.activePanel = "verdict";
    }
    saveState(true);
    renderAll();
    scrollToTopInstant();
  }

  function showToast(msg) {
    const box = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.3s";
      setTimeout(() => el.remove(), 320);
    }, 3800);
  }

  function openArtLightbox(src, caption, galleryItems = null, galleryIdx = 0) {
    if (!src) return;
    const lb = document.getElementById("art-lightbox");
    const frame = lb ? lb.querySelector(".art-lightbox-frame") : null;
    const img = document.getElementById("art-lightbox-img");
    const cap = document.getElementById("art-lightbox-caption");
    const nav = document.getElementById("art-lightbox-nav");
    const counter = document.getElementById("art-lightbox-counter");

    if (Array.isArray(galleryItems) && galleryItems.length > 1) {
      lightboxGallery = { items: galleryItems, index: galleryIdx };
      if (nav) nav.classList.remove("hidden");
      if (counter) counter.textContent = `${galleryIdx + 1} / ${galleryItems.length}`;
    } else {
      lightboxGallery = { items: null, index: 0 };
      if (nav) nav.classList.add("hidden");
    }

    if (frame) {
      frame.classList.remove("tall-scroll");
      frame.scrollTop = 0;
    }
    img.onload = () => {
      if (frame && img.naturalWidth > 0 && img.naturalHeight > img.naturalWidth * 1.55) {
        frame.classList.add("tall-scroll");
        frame.scrollTop = 0;
      }
    };
    img.src = src;
    img.alt = caption || "Rose Manor Oil Painting";
    cap.textContent = caption || "";
    lb.classList.remove("hidden");
  }

  function stepLightboxGallery(delta) {
    if (!lightboxGallery.items || !lightboxGallery.items.length) return;
    const len = lightboxGallery.items.length;
    const nextIdx = (lightboxGallery.index + delta + len) % len;
    const item = lightboxGallery.items[nextIdx];
    openArtLightbox(item.src, item.caption, lightboxGallery.items, nextIdx);
  }

  function closeArtLightbox() {
    lightboxGallery = { items: null, index: 0 };
    document.getElementById("art-lightbox").classList.add("hidden");
  }

  function renderEvidenceGalleryHtml(images, compact = false) {
    if (!images || !images.length) return "";
    const single = images.length === 1 ? "single-plate" : "";
    return `<div class="evidence-gallery ${single}">
      ${images
        .map((img) => {
          const plateCls = img.tallStrip
            ? "tall-strip-plate"
            : img.fit === "contain"
            ? "contain-doc-plate"
            : "";
          const zoomLabel = img.tallStrip
            ? "📹 Scroll Strip or Click to Enlarge"
            : img.fit === "contain"
            ? "📄 Inspect Document"
            : "🔍 Inspect Painting";
          return `<div class="evidence-plate ${plateCls}">
            <div class="evidence-plate-imgwrap" data-zoom-src="${escapeHtml(img.src)}" data-zoom-cap="${escapeHtml(img.caption || "")}">
              <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption || "")}" loading="lazy" />
              ${compact ? "" : `<span class="art-zoom-pill">${zoomLabel}</span>`}
            </div>
            ${img.caption ? `<div class="evidence-plate-cap">${escapeHtml(img.caption)}</div>` : ""}
          </div>`;
        })
        .join("")}
    </div>`;
  }

  // ================= PAGE 1 (COVER), PAGE 2 (SETUP) & PROLOGUE =================
  function formatMusicLabel() {
    return window.RoseAudio.isEnabled() ? "🔊 Music: ON" : "🔇 Music: OFF";
  }

  function renderCover() {
    document.body.dataset.view = state.view;
    document.getElementById("cover-audio-btn").textContent = formatMusicLabel();

    const saved = loadSavedState();
    const resumeBtn = document.getElementById("btn-cover-resume");
    if (saved && saved.started) {
      resumeBtn.classList.remove("hidden");
      document.getElementById("lbl-cover-resume").textContent =
        `Resume Saved Investigation (${formatClock(saved.slotsUsed)})`;
    } else {
      resumeBtn.classList.add("hidden");
    }
  }

  function renderWelcome() {
    document.body.dataset.view = state.view;

    document.getElementById("welcome-audio-btn").textContent = formatMusicLabel();
    document.getElementById("welcome-title").textContent = DATA.meta.title;
    document.getElementById("welcome-subtitle").textContent = DATA.meta.subtitle;

    const currentDiff = getDifficulty(state.difficulty);
    document.getElementById("brief-max-pill").textContent = `🔎 Max ${currentDiff.slots} Evidence Slots`;
    document.getElementById("brief-slots-inline").textContent = `${currentDiff.slots} evidence slots`;

    const diffGrid = document.getElementById("difficulty-picker-grid");
    diffGrid.innerHTML = DATA.difficulties
      .map(
        (d) => `<button class="choice-card compact-slot-card ${state.difficulty === d.id ? "selected" : ""}" data-pick-diff="${escapeHtml(d.id)}">
          ${d.recommended ? `<div class="choice-badge">RECOMMENDED</div>` : ""}
          <div style="display:flex;align-items:center;gap:8px">
            <span class="choice-icon" style="font-size:1.25rem">${d.icon}</span>
            <span class="choice-title">${escapeHtml(d.title)}</span>
          </div>
          <div class="compact-slot-value">${escapeHtml(d.slotsLabel)}</div>
        </button>`
      )
      .join("");

    document.getElementById("pick-view-laptop").classList.toggle("selected", state.view === "laptop");
    document.getElementById("pick-view-tv").classList.toggle("selected", state.view === "tv");

    const saved = loadSavedState();
    const resumeBtn = document.getElementById("btn-resume-game");
    if (saved && saved.started) {
      resumeBtn.classList.remove("hidden");
      document.getElementById("lbl-resume-btn").textContent =
        `Resume Saved Case (${formatClock(saved.slotsUsed)} · ${saved.unlockedCards.length} clues unsealed)`;
    } else {
      resumeBtn.classList.add("hidden");
    }
  }

  // ================= GRAND HALL NARRATOR VOICE ENGINE =================
  let narratorState = {
    playing: false,
    audioEl: null,
    usingSpeechSynth: false,
    paraIndex: 0
  };

  function updateNarratorButtonUI() {
    const iconEl = document.getElementById("narration-play-icon");
    const lblEl = document.getElementById("narration-play-label");
    if (!iconEl || !lblEl) return;
    if (narratorState.playing) {
      iconEl.textContent = "⏹";
      lblEl.textContent = "Stop Narrator Voice";
    } else {
      iconEl.textContent = "▶";
      lblEl.textContent = "Play Narrator Voice";
    }
  }

  function stopPrologueNarration() {
    narratorState.playing = false;
    if (narratorState.audioEl) {
      try {
        narratorState.audioEl.pause();
        narratorState.audioEl.currentTime = 0;
      } catch (_) {}
      narratorState.audioEl = null;
    }
    if (narratorState.usingSpeechSynth && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    narratorState.usingSpeechSynth = false;
    updateNarratorButtonUI();
  }

  function startSpeechSynthFallback() {
    const paras = DATA.prologue.arrival || [];
    const capEl = document.getElementById("narration-live-caption");
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      if (capEl) {
        capEl.textContent = "🎙️ Narrator Audio Placeholder: Ready for Creative Lead's voice recording (prologue_narration.mp3). Click 'Show Full Text' to read.";
      }
      showToast("🎙️ Narrator Voice Placeholder: Ready for Creative studio recording!");
      narratorState.playing = false;
      updateNarratorButtonUI();
      return;
    }

    window.speechSynthesis.cancel();
    narratorState.playing = true;
    narratorState.usingSpeechSynth = true;
    narratorState.paraIndex = 0;
    updateNarratorButtonUI();

    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const preferredVoice =
      voices.find((v) => /^en/i.test(v.lang) && /(Daniel|Arthur|Oliver|Alex|Samantha|Google UK English Male)/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null;

    function speakNext(idx) {
      if (!narratorState.playing || idx >= paras.length) {
        narratorState.playing = false;
        narratorState.usingSpeechSynth = false;
        updateNarratorButtonUI();
        return;
      }
      if (capEl) {
        capEl.textContent = paras[idx];
      }
      const utt = new SpeechSynthesisUtterance(paras[idx]);
      if (preferredVoice) utt.voice = preferredVoice;
      utt.rate = 0.93;
      utt.pitch = 0.92;
      utt.onend = () => {
        if (narratorState.playing) speakNext(idx + 1);
      };
      utt.onerror = () => {
        narratorState.playing = false;
        updateNarratorButtonUI();
      };
      window.speechSynthesis.speak(utt);
    }

    speakNext(0);
  }

  function togglePrologueNarration() {
    if (narratorState.playing) {
      stopPrologueNarration();
      return;
    }

    // First check for Creative Lead's studio recording: assets/04_Audio/prologue_narration.mp3
    const studioSrc = "assets/04_Audio/prologue_narration.mp3";
    try {
      const audio = new Audio(studioSrc);
      let handled = false;
      audio.addEventListener("canplaythrough", () => {
        if (handled) return;
        handled = true;
        narratorState.playing = true;
        narratorState.audioEl = audio;
        updateNarratorButtonUI();
        const capEl = document.getElementById("narration-live-caption");
        if (capEl) capEl.textContent = "🎙️ Playing Narrator Recording: 12:30 AM Arrival at the Grand Hall...";
        audio.play().catch(() => startSpeechSynthFallback());
      });
      audio.addEventListener("ended", () => {
        stopPrologueNarration();
      });
      audio.addEventListener("error", () => {
        if (handled) return;
        handled = true;
        startSpeechSynthFallback();
      });
      audio.load();
    } catch (_) {
      startSpeechSynthFallback();
    }
  }

  function getUnmaskSequence() {
    return [...DATA.characters].sort((a, b) => (a.unmaskOrder || 99) - (b.unmaskOrder || 99));
  }

  function renderPrologue() {
    const p = DATA.prologue;
    const stage = state.prologueStage || 1;
    const musicLabel = formatMusicLabel();

    [
      "prologue-audio-btn-1",
      "prologue-audio-btn-2",
      "prologue-audio-btn-4",
      "prologue-audio-btn-5"
    ].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.textContent = musicLabel;
    });

    [1, 2, 4, 5].forEach((n) => {
      const el = document.getElementById(`prologue-stage-${n}`);
      if (el) el.classList.toggle("hidden", stage !== n);
    });

    if (stage !== 4 && narratorState.playing) {
      stopPrologueNarration();
    }

    // STAGE 1: Rose Gate
    const gateImg = document.getElementById("gate-pure-img");
    if (gateImg) {
      gateImg.src = p.gateScene.src;
      gateImg.alt = p.gateScene.caption;
    }

    // STAGE 2: The Unsigned Invitation + Full Uncropped Thorn Letter Painting
    document.getElementById("prologue-letter-box").innerHTML = p.letter
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");

    const env = p.envelopeRelic;
    document.getElementById("prologue-envelope-box").innerHTML = `
      <div class="letter-full-art-frame">
        <img src="${escapeHtml(env.src)}" alt="Unsigned invitation pressed with a rose thorn" />
      </div>
    `;

    // STAGE 4: Grand Hall (6 Cloaked Guests + Scene Switcher + Narrator Voice & Creative Note)
    const hallScenes = p.hallScenes || [
      { id: "six_masks", label: "🎭 Six Masked Guests", src: p.hallGuestsScene.src, caption: p.hallGuestsScene.caption }
    ];
    const activeHall = hallScenes.find((s) => s.id === state.hallSceneId) || hallScenes[0];
    const hallImgEl = document.getElementById("grand-hall-guests-img");
    if (hallImgEl && activeHall) {
      hallImgEl.src = activeHall.src;
      hallImgEl.setAttribute("data-zoom-src", activeHall.src);
      hallImgEl.setAttribute("data-zoom-cap", activeHall.caption);
    }
    const hallThumbsEl = document.getElementById("grand-hall-thumbs-bar");
    if (hallThumbsEl) {
      hallThumbsEl.innerHTML = hallScenes
        .map(
          (sc) => `<button type="button" class="hall-scene-chip ${sc.id === activeHall.id ? "active" : ""}" data-pick-hall-scene="${escapeHtml(sc.id)}">
            ${escapeHtml(sc.label)}
          </button>`
        )
        .join("");
    }
    document.getElementById("narration-transcript-drawer").innerHTML = p.arrival
      .map((para) => `<p>${escapeHtml(para)}</p>`).join("");
    updateNarratorButtonUI();

    // STAGE 5: One-by-One Interactive Guest Unmasking & Dossier Discovery
    if (stage === 5) {
      renderUnmaskStage();
    } else {
      clearUnmaskTimers();
    }
  }

  function renderUnmaskDotsHtml(seq, activeIdx) {
    if (!Array.isArray(state.revealedMasks)) state.revealedMasks = [];
    const allEveryoneRevealed = seq.every(
      (person) => !person.maskedPortrait || state.revealedMasks.includes(person.id)
    );
    return seq
      .map((person, i) => {
        const done = !person.maskedPortrait || state.revealedMasks.includes(person.id);
        const label = done ? person.name.split(" ")[0] : `Figure ${i + 1}`;
        return `<button type="button" class="unmask-dot-btn ${i === activeIdx ? "active" : ""} ${
          done ? "revealed" : ""
        }" ${allEveryoneRevealed ? `data-unmask-jump="${i}"` : "disabled"} title="${
          allEveryoneRevealed
            ? `View ${person.name}`
            : "Reveal all characters first to jump freely between tabs"
        }">
          ${done ? "✓ " : ""}${escapeHtml(label)}
        </button>`;
      })
      .join("");
  }

  function renderUnmaskStage() {
    clearUnmaskTimers();
    const seq = getUnmaskSequence();
    const idx = Math.max(0, Math.min(state.unmaskIndex || 0, seq.length - 1));
    state.unmaskIndex = idx;
    const ch = seq[idx];
    if (!Array.isArray(state.revealedMasks)) state.revealedMasks = [];
    if (!Array.isArray(state.completedDossiers)) state.completedDossiers = [];

    // Housekeeper wears no mask per story rules, so she starts unmasked automatically
    const hasMaskLayer = Boolean(ch.maskedPortrait);
    const isRevealed = !hasMaskLayer || state.revealedMasks.includes(ch.id);
    const isCompleted = state.completedDossiers.includes(ch.id);
    const isLast = idx === seq.length - 1;
    const readyLabel = isLast ? "Begin Manor Investigation (12:30 AM) →" : "Next Person →";

    document.getElementById("unmask-counter-label").textContent =
      `CHARACTER DISCOVERY · ${idx + 1} OF ${seq.length}`;

    document.getElementById("unmask-dots-bar").innerHTML = renderUnmaskDotsHtml(seq, idx);

    const roseColor = ch.color === "#8c96a6" ? "#cbd5e1" : ch.color;

    document.getElementById("unmask-showcase-card").innerHTML = `
      <div class="unmask-card-col">
        <div class="unmask-portrait-stack">
          <div class="unmask-base-face">
            <img src="${escapeHtml(ch.portrait)}" alt="${escapeHtml(ch.name)}" />
          </div>
          ${
            hasMaskLayer
              ? `<div class="unmask-top-mask-card ${isRevealed ? "dissolved" : ""}" id="active-mask-overlay">
                  <img src="${escapeHtml(ch.maskedPortrait)}" alt="Masked Figure" />
                </div>`
              : ""
          }
        </div>
      </div>

      <div class="unmask-info-col ${isRevealed ? "" : "veiled"}" id="active-unmask-info">
        <div>
          <h2 class="dossier-person-name">${escapeHtml(ch.name)}</h2>
          <div class="dossier-rose-code" style="color:${roseColor}">${escapeHtml(ch.codename.toUpperCase())}</div>
          <div class="dossier-stats-line">${escapeHtml(ch.meta)}</div>
        </div>

        <div class="mask-emblem-row">
          ${
            ch.maskIcon
              ? `<img class="mask-emblem-thumb" style="cursor:default;transform:none" src="${escapeHtml(ch.maskIcon)}" alt="${escapeHtml(ch.maskLabel)}" />`
              : ""
          }
          <span style="font-size:0.82rem;color:var(--gold-soft)">Mask: ${escapeHtml(ch.maskLabel)}</span>
        </div>

        <div class="dossier-field-block">
          <div class="dossier-subject-label">Short Bio</div>
          <div class="dossier-field-text">${escapeHtml(ch.bio)}</div>
        </div>

        <div class="dossier-field-block">
          <div class="dossier-subject-label">Relationship with the Victim</div>
          <div class="dossier-field-text">${escapeHtml(ch.victimRelation || "")}</div>
        </div>

        <div class="dossier-field-block">
          <div class="dossier-subject-label">Connections in the Manor</div>
          <div class="dossier-field-text">${escapeHtml(ch.otherRelations || "")}</div>
        </div>

        <div class="detective-paper-note">
          <div class="detective-paper-label">Detective's Field Note</div>
          <div class="detective-paper-handwriting">${escapeHtml(ch.detectiveNote || "")}</div>
        </div>
      </div>
    `;

    const prevBtn = document.getElementById("btn-unmask-prev");
    const nextBtn = document.getElementById("btn-unmask-next");
    if (prevBtn) {
      prevBtn.disabled = false;
      prevBtn.textContent = idx === 0 ? "← Back to Grand Hall" : "← Previous Person";
    }

    if (!nextBtn) return;

    if (isCompleted) {
      nextBtn.disabled = false;
      nextBtn.textContent = readyLabel;
      return;
    }

    // Automatic Sequence:
    // 1) If masked & unrevealed -> hold mask for 5 seconds, then auto-reveal face & dossier
    // 2) Give 20 seconds to read dossier before unlocking Next Person ->
    let phase = isRevealed ? "read" : "mask";
    let secsLeft = phase === "mask" ? 5 : 20;

    function updateCountdownBtn() {
      const btn = document.getElementById("btn-unmask-next");
      if (!btn) return;
      if (phase === "mask") {
        btn.disabled = true;
        btn.textContent = `Revealing Face in ${secsLeft}s...`;
      } else if (secsLeft > 0) {
        btn.disabled = true;
        btn.textContent = isLast
          ? `Begin Investigation in ${secsLeft}s...`
          : `Next Person in ${secsLeft}s...`;
      } else {
        btn.disabled = false;
        btn.textContent = readyLabel;
      }
    }

    updateCountdownBtn();

    unmaskTimerId = setInterval(() => {
      if (!state.inPrologue || state.prologueStage !== 5) {
        clearUnmaskTimers();
        return;
      }
      secsLeft -= 1;
      if (phase === "mask" && secsLeft <= 0) {
        triggerActiveMaskReveal(ch.id);
        phase = "read";
        secsLeft = 20;
        updateCountdownBtn();
        return;
      }
      if (phase === "read" && secsLeft <= 0) {
        clearUnmaskTimers();
        if (!Array.isArray(state.completedDossiers)) state.completedDossiers = [];
        if (!state.completedDossiers.includes(ch.id)) {
          state.completedDossiers.push(ch.id);
        }
        saveState(true);
        document.getElementById("unmask-dots-bar").innerHTML = renderUnmaskDotsHtml(seq, idx);
        updateCountdownBtn();
        return;
      }
      updateCountdownBtn();
    }, 1000);
  }

  function triggerActiveMaskReveal(charId) {
    if (!Array.isArray(state.revealedMasks)) state.revealedMasks = [];
    if (!state.revealedMasks.includes(charId)) {
      state.revealedMasks.push(charId);
      saveState(true);
      window.RoseAudio.playClueUnlock();
    }

    const overlay = document.getElementById("active-mask-overlay");
    const infoCol = document.getElementById("active-unmask-info");
    if (overlay) overlay.classList.add("dissolved");
    if (infoCol) infoCol.classList.remove("veiled");

    const seq = getUnmaskSequence();
    const dotsEl = document.getElementById("unmask-dots-bar");
    if (dotsEl) {
      dotsEl.innerHTML = renderUnmaskDotsHtml(seq, state.unmaskIndex || 0);
    }
  }

  // ================= MAIN RENDER ORCHESTRATOR =================
  function renderAll() {
    document.body.dataset.view = state.view;

    const coverEl = document.getElementById("cover-screen");
    const welcomeEl = document.getElementById("welcome-screen");
    const prologueEl = document.getElementById("prologue-screen");
    const topBar = document.getElementById("top-bar");
    const shell = document.getElementById("app-shell");

    if (!state.started) {
      clearUnmaskTimers();
      prologueEl.classList.add("hidden");
      topBar.classList.add("hidden");
      shell.classList.add("hidden");
      if (state.onCover !== false) {
        coverEl.classList.remove("hidden");
        welcomeEl.classList.add("hidden");
        renderCover();
      } else {
        coverEl.classList.add("hidden");
        welcomeEl.classList.remove("hidden");
        renderWelcome();
      }
      return;
    }

    coverEl.classList.add("hidden");
    welcomeEl.classList.add("hidden");

    if (state.inPrologue) {
      prologueEl.classList.remove("hidden");
      topBar.classList.add("hidden");
      shell.classList.add("hidden");
      renderPrologue();
      return;
    }

    clearUnmaskTimers();
    prologueEl.classList.add("hidden");
    topBar.classList.remove("hidden");
    shell.classList.remove("hidden");

    if (!state.activePanel) state.activePanel = "act1";

    // Preserve horizontal scroll positions across re-renders (e.g. unlocking a card in modal)
    const savedScrolls = {};
    [
      "manor-blocks-track",
      "collection-blocks-track",
      "act1-finding-horiz-track",
      "testimonies-horiz-track",
      "characters-horiz-track",
      "maps-horiz-track"
    ].forEach((tid) => {
      const el = document.getElementById(tid);
      if (el) savedScrolls[tid] = el.scrollLeft;
    });
    const savedWinY = window.scrollY;

    renderTopBar();
    renderLeftRail();
    renderCompassBanner();
    renderAct1Panel();
    renderManorPanel();
    renderTimelinePanel();
    renderDeductionPanel();
    renderVerdictPanel();
    renderCollectionPanel();
    renderCharactersPanel();
    renderMapsPanel();
    renderStageActionDock();

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${state.activePanel}`);
    });

    Object.entries(savedScrolls).forEach(([tid, left]) => {
      const el = document.getElementById(tid);
      if (el && left > 0) el.scrollLeft = left;
    });
    if (savedWinY > 0) window.scrollTo(0, savedWinY);
  }

  function renderTopBar() {
    document.getElementById("header-title").textContent = DATA.meta.title;
    const diff = getDifficulty(state.difficulty);

    const modeLbl = document.getElementById("header-mode-label");
    if (modeLbl) {
      modeLbl.textContent = diff.title + (liveSync.roomCode ? ` · LIVE [${liveSync.roomCode}]` : "");
    }

    const remaining = Math.max(0, state.maxSlots - state.slotsUsed);
    const clockPill = document.getElementById("clock-pill");
    const clockTimeEl = document.getElementById("clock-time");
    const clockSlotsEl = document.getElementById("clock-slots");
    if (clockTimeEl) clockTimeEl.textContent = formatClock(state.slotsUsed);
    if (clockSlotsEl) {
      clockSlotsEl.textContent = state.indictmentSubmitted
        ? "Case Closed"
        : isInvestigationClosed()
        ? `${getEndClock()} · Slots Locked`
        : `${remaining} slot${remaining === 1 ? "" : "s"} left`;
    }
    if (clockPill) {
      clockPill.classList.toggle("warning", !isInvestigationClosed() && remaining <= 3 && remaining > 0);
      clockPill.classList.toggle("overtime", isInvestigationClosed() && !state.indictmentSubmitted);
    }

    const activeTop = getActiveTopStage();
    const topStages = [
      { id: "act1", elId: "top-btn-act1", unlocked: true, label: "Act 1" },
      { id: "act2", elId: "top-btn-act2", unlocked: Boolean(state.act1Completed), label: "Act 2" },
      { id: "act4", elId: "top-btn-act4", unlocked: Boolean(state.act2Completed), label: "Act 3" },
      { id: "verdict", elId: "top-btn-verdict", unlocked: Boolean(state.indictmentSubmitted), label: "The Full Story" }
    ];

    topStages.forEach((st) => {
      const btn = document.getElementById(st.elId);
      if (!btn) return;
      btn.disabled = !st.unlocked;
      btn.classList.toggle("active", activeTop === st.id);
      btn.innerHTML = `<span>${st.unlocked ? st.label : "🔒 " + st.label}</span>`;
    });
  }

  function renderLeftRail() {
    const filledSlots = Array.isArray(state.slotHistory) ? state.slotHistory.length : state.slotsUsed;

    document.getElementById("rail-reference-nav").innerHTML = `
      <button class="rail-nav-btn ${state.activePanel === "collection" ? "active" : ""}" data-open-panel="collection">
        <span>Evidence Collection</span>
        <span class="tab-badge">${filledSlots}/${state.maxSlots}</span>
      </button>
      <button class="rail-nav-btn ${state.activePanel === "characters" ? "active" : ""}" data-open-panel="characters">
        <span>Characters</span>
      </button>
      <button class="rail-nav-btn ${state.activePanel === "maps" ? "active" : ""}" data-open-panel="maps">
        <span>Manor Maps</span>
      </button>
      <button class="rail-nav-btn ${state.activePanel === "timeline" ? "active" : ""}" data-open-panel="timeline">
        <span>Deduction Notes</span>
      </button>
    `;

    // Progressive page-by-page Act tree
    const act1Pages = [
      { step: 0, title: "Entering the Manor" },
      { step: 1, title: cleanPublicTitle(DATA.publicCards[0].title) },
      { step: 2, title: cleanPublicTitle(DATA.publicCards[1].title) },
      { step: 3, title: cleanPublicTitle(DATA.publicCards[2].title) },
      { step: 4, title: cleanPublicTitle(DATA.publicCards[3].title) },
      { step: 5, title: cleanPublicTitle(DATA.publicCards[4].title) },
      { step: 6, title: "Initial Testimonies" }
    ];
    const maxStep = state.act1Completed ? 6 : state.act1MaxStep || 0;
    const unlockedAct1Pages = act1Pages.filter((p) => p.step <= maxStep);

    const act1SubHtml = `
      <div class="rail-subpage-list">
        ${unlockedAct1Pages
          .map(
            (p) => `<button class="rail-subpage-btn ${
              state.activePanel === "act1" && (state.act1Step || 0) === p.step ? "active" : ""
            }" data-act1-jump="${p.step}">
              ${escapeHtml(p.title)}
            </button>`
          )
          .join("")}
      </div>
    `;

    const act2Unlocked = Boolean(state.act1Completed);
    const maxAct2Step = state.act2Completed ? 1 : state.act2MaxStep || 0;
    const act2SubHtml = act2Unlocked
      ? `<div class="rail-subpage-list">
          <button class="rail-subpage-btn ${state.activePanel === "manor" && (state.act2Step || 0) === 0 ? "active" : ""}" data-act2-jump="0">
            Act 2 Intro
          </button>
          ${
            maxAct2Step >= 1
              ? `<button class="rail-subpage-btn ${state.activePanel === "manor" && state.act2Step === 1 ? "active" : ""}" data-act2-jump="1">
                  Search Manor Grounds
                </button>`
              : ""
          }
        </div>`
      : "";

    const act4Unlocked = Boolean(state.act2Completed);
    const act4SubHtml = act4Unlocked
      ? `<div class="rail-subpage-list">
          <button class="rail-subpage-btn ${state.activePanel === "deduction" ? "active" : ""}" data-open-panel="deduction">
            Submit Final Verdict
          </button>
        </div>`
      : "";

    const verdictUnlocked = Boolean(state.indictmentSubmitted);
    const verdictSubHtml = verdictUnlocked
      ? `<div class="rail-subpage-list">
          <button class="rail-subpage-btn ${state.activePanel === "verdict" ? "active" : ""}" data-open-panel="verdict">
            Full Story Unraveled
          </button>
        </div>`
      : "";

    const activeTop = getActiveTopStage();
    if (!Array.isArray(state.collapsedActs)) state.collapsedActs = [];
    const isCollapsed = (id) => state.collapsedActs.includes(id);

    document.getElementById("rail-act-tree").innerHTML = `
      <div>
        <div class="rail-act-row">
          <button class="rail-nav-btn rail-act-labeled-btn ${activeTop === "act1" ? "active" : ""}" data-toggle-act-collapse="act1">
            <span class="rail-act-main">Act 1</span>
            <span class="rail-act-note">Entering the Manor</span>
          </button>
          <button type="button" class="rail-collapse-btn" data-toggle-act-collapse="act1" title="${isCollapsed("act1") ? "Expand Act 1" : "Collapse Act 1"}">
            ${isCollapsed("act1") ? "▸" : "▾"}
          </button>
        </div>
        ${isCollapsed("act1") ? "" : act1SubHtml}
      </div>

      <div>
        <div class="rail-act-row">
          <button class="rail-nav-btn rail-act-labeled-btn ${activeTop === "act2" ? "active" : ""}" data-toggle-act-collapse="act2" ${act2Unlocked ? "" : "disabled"}>
            <span class="rail-act-main">Act 2</span>
            <span class="rail-act-note">Manor Search</span>
          </button>
          ${
            act2Unlocked
              ? `<button type="button" class="rail-collapse-btn" data-toggle-act-collapse="act2" title="${isCollapsed("act2") ? "Expand Act 2" : "Collapse Act 2"}">
                  ${isCollapsed("act2") ? "▸" : "▾"}
                </button>`
              : ""
          }
        </div>
        ${isCollapsed("act2") ? "" : act2SubHtml}
      </div>

      <div>
        <div class="rail-act-row">
          <button class="rail-nav-btn rail-act-labeled-btn ${activeTop === "act4" ? "active" : ""}" data-toggle-act-collapse="act4" ${act4Unlocked ? "" : "disabled"}>
            <span class="rail-act-main">Act 3</span>
            <span class="rail-act-note">Final Verdict</span>
          </button>
          ${
            act4Unlocked
              ? `<button type="button" class="rail-collapse-btn" data-toggle-act-collapse="act4" title="${isCollapsed("act4") ? "Expand Act 3" : "Collapse Act 3"}">
                  ${isCollapsed("act4") ? "▸" : "▾"}
                </button>`
              : ""
          }
        </div>
        ${isCollapsed("act4") ? "" : act4SubHtml}
      </div>

      <div>
        <div class="rail-act-row">
          <button class="rail-nav-btn rail-act-labeled-btn ${activeTop === "verdict" ? "active" : ""}" data-toggle-act-collapse="verdict" ${verdictUnlocked ? "" : "disabled"}>
            <span class="rail-act-main">The Full Story</span>
          </button>
          ${
            verdictUnlocked
              ? `<button type="button" class="rail-collapse-btn" data-toggle-act-collapse="verdict" title="${isCollapsed("verdict") ? "Expand The Full Story" : "Collapse The Full Story"}">
                  ${isCollapsed("verdict") ? "▸" : "▾"}
                </button>`
              : ""
          }
        </div>
        ${isCollapsed("verdict") ? "" : verdictSubHtml}
      </div>
    `;

    const diff = getDifficulty(state.difficulty);
    const hintBtn = document.getElementById("btn-open-hints");
    if (!diff.allowHints) {
      document.getElementById("hint-count-pill").textContent = "Sealed";
      hintBtn.title = "Hint Cards are disabled in Hardboiled Mode";
    } else {
      document.getElementById("hint-count-pill").textContent = `${state.unlockedHints.length}/${MAX_HINTS}`;
      hintBtn.title = `Open Official Hint Cards (Max ${MAX_HINTS} allowed · -1 pt each)`;
    }
  }

  function renderCompassBanner() {
    const el = document.getElementById("compass-banner");
    if (!el) return;
    // Keep pages distraction-free
    el.classList.add("hidden");
  }

  // ================= STICKY BOTTOM ACTION DOCK =================
  function renderStageActionDock() {
    const dock = document.getElementById("stage-action-dock");
    if (!dock) return;

    const panel = state.activePanel || "act1";

    if (panel === "act1") {
      const step = Math.max(0, Math.min(6, state.act1Step || 0));
      if (step === 0) {
        dock.classList.remove("hidden");
        dock.innerHTML = `
          <div class="stage-dock-left">
            <span class="stage-dock-meta">ACT 1 · ENTERING THE MANOR</span>
          </div>
          <div class="stage-dock-right">
            <button class="primary-cta" data-act1-goto="1" type="button">
              <span>Begin Initial Site Inspection</span> →
            </button>
          </div>
        `;
        return;
      }

      if (step >= 1 && step <= 5) {
        const prevLabel = step === 1 ? "Act 1 Intro" : cleanPublicTitle(DATA.publicCards[step - 2].title);
        const nextLabel =
          step < 5 ? cleanPublicTitle(DATA.publicCards[step].title) : "Initial Testimonies";
        dock.classList.remove("hidden");
        dock.innerHTML = `
          <div class="stage-dock-left">
            <button class="secondary-cta" data-act1-goto="${step - 1}" type="button">
              ← ${escapeHtml(prevLabel)}
            </button>
          </div>
          <div class="stage-dock-right">
            <span class="stage-dock-meta">Step ${step} of 6</span>
            <button class="primary-cta" data-act1-goto="${step + 1}" type="button">
              ${escapeHtml(nextLabel)} →
            </button>
          </div>
        `;
        return;
      }

      // Step 6: Initial Testimonies
      dock.classList.remove("hidden");
      dock.innerHTML = `
        <div class="stage-dock-left">
          <button class="secondary-cta" data-act1-goto="5" type="button">
            ← ${escapeHtml(cleanPublicTitle(DATA.publicCards[4].title))}
          </button>
        </div>
        <div class="stage-dock-right">
          <span class="stage-dock-meta">Step 6 of 6</span>
          <button class="primary-cta" id="btn-complete-act1" type="button">
            ${state.act1Completed ? "Go to Act 2 →" : "Complete Act 1 & Begin Act 2 →"}
          </button>
        </div>
      `;
      return;
    }

    if (panel === "manor") {
      if ((state.act2Step || 0) === 0) {
        dock.classList.remove("hidden");
        dock.innerHTML = `
          <div class="stage-dock-left">
            <span class="stage-dock-meta">ACT 2 · ${state.maxSlots} EVIDENCE SLOTS</span>
          </div>
          <div class="stage-dock-right">
            <button class="primary-cta" data-act2-goto="1" type="button">
              <span>Begin Manor Search</span> →
            </button>
          </div>
        `;
        return;
      }

      const locked = isInvestigationClosed();
      const remaining = Math.max(0, state.maxSlots - state.slotsUsed);
      dock.classList.remove("hidden");
      dock.innerHTML = `
        <div class="stage-dock-left">
          <span class="stage-dock-meta">
            ${locked ? "Evidence Slots Locked" : `${remaining} Slot${remaining === 1 ? "" : "s"} Left`}
          </span>
        </div>
        <div class="stage-dock-right">
          <button class="primary-cta" id="btn-complete-act2" type="button">
            ${state.act2Completed ? "Proceed to Act 3 →" : "Complete Act 2 & Unlock Act 3 →"}
          </button>
        </div>
      `;
      return;
    }

    if (panel === "deduction" && (state.act4Step || 0) === 0 && !state.indictmentSubmitted) {
      dock.classList.remove("hidden");
      dock.innerHTML = `
        <div class="stage-dock-left">
          <span class="stage-dock-meta">ACT 3 · 4 QUESTIONS · 13 PTS MAX</span>
        </div>
        <div class="stage-dock-right">
          <button class="primary-cta" data-act4-goto="1" type="button">
            <span>Open Verdict Letter</span> →
          </button>
        </div>
      `;
      return;
    }

    dock.classList.add("hidden");
    dock.innerHTML = "";
  }

  // ================= ACT 1: INTRO & SEQUENTIAL SCROLL-DOWN INITIAL FINDINGS =================
  function renderAct1Panel() {
    const container = document.getElementById("panel-act1");
    if (!container) return;

    const step = Math.max(0, Math.min(6, state.act1Step || 0));

    // Step 0: Act 1 Intro Page (CTA pinned in bottom action dock)
    if (step === 0) {
      container.innerHTML = `
        <div class="act1-intro-stage act-intro-compact">
          <div class="act1-intro-kicker">ACT 1</div>
          <div class="act-intro-header-row">
            <h2 class="act1-intro-title">Entering the Manor</h2>
          </div>
          <p class="act1-intro-lead">
            The masks have been lowered in the Grand Hall, and the collapsed mountain road blocks county police until 7:30 AM.
            Begin with your initial site inspection of the crime scene, security logs, evening schedule, masquerade rules, and opening statements.
          </p>
          <div class="act1-intro-art">
            <img src="assets/07_Story/Opening/N03_Unmasking.jpg" alt="The six guests lowering their masks inside the Grand Hall" />
          </div>
        </div>
      `;
      return;
    }

    // Steps 1 to 5: Horizontal Left-Right Scroll Initial Findings
    if (step >= 1 && step <= 5) {
      const card = DATA.publicCards[step - 1];
      const cleanTitle = cleanPublicTitle(card.title);
      const prevLabel = step === 1 ? "Act 1 Intro" : cleanPublicTitle(DATA.publicCards[step - 2].title);
      const nextLabel =
        step < 5 ? cleanPublicTitle(DATA.publicCards[step].title) : "Initial Testimonies";

      const horizCards = [];

      (card.images || []).forEach((img) => {
        const isFillBox = Boolean(img.fillBox);
        const isFillCrop = Boolean(img.fillCrop);
        const isFootageEnlarge = card.id === "P3" && Boolean(img.tallStrip);
        const isContain = !isFillBox && !isFillCrop && !isFootageEnlarge && img.fit === "contain";
        const cropStyle = img.cropPos ? `style="object-position:${escapeHtml(img.cropPos)}"` : "";

        if (isFillBox) {
          // Preliminary Forensics: fill entire card box, cropped cleanly so all text is visible
          horizCards.push(`
            <div class="finding-horiz-card finding-fullbox-card">
              <div class="finding-horiz-media finding-fullbox-media"
                   data-zoom-src="${escapeHtml(img.src)}"
                   data-zoom-cap="${escapeHtml(cleanTitle)}"
                   style="cursor:zoom-in">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(cleanTitle)}" ${cropStyle} />
                <button class="finding-enlarge-icon-btn" type="button" title="Enlarge Full Document"
                  data-zoom-src="${escapeHtml(img.src)}" data-zoom-cap="${escapeHtml(cleanTitle)}">⛶</button>
              </div>
            </div>
          `);
        } else if (isFootageEnlarge) {
          // Greenhouse CCTV Strip: full-width scrollable preview filling the card + Enlarge button
          horizCards.push(`
            <div class="finding-horiz-card finding-footage-card">
              <div class="finding-footage-scrollwrap">
                <img src="${escapeHtml(img.src)}" alt="CAM-05 Greenhouse Entrance Security Footage" />
              </div>
              <button class="finding-enlarge-icon-btn finding-enlarge-pill-btn" type="button"
                data-zoom-src="${escapeHtml(img.src)}" data-zoom-cap="CAM-05 Greenhouse Entrance Security Footage">
                ⛶ Enlarge Full Screen
              </button>
            </div>
          `);
        } else {
          horizCards.push(`
            <div class="finding-horiz-card">
              <div class="finding-horiz-media ${isContain ? "contain-media" : ""} ${isFillCrop ? "fill-crop-media" : ""}">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption || cleanTitle)}" ${cropStyle} />
                ${
                  img.enlargeIcon
                    ? `<button class="finding-enlarge-icon-btn" type="button" title="Enlarge"
                        data-zoom-src="${escapeHtml(img.src)}" data-zoom-cap="${escapeHtml(cleanTitle)}">⛶</button>`
                    : ""
                }
              </div>
              ${
                img.caption || img.inlineQuote
                  ? `<div class="finding-horiz-body">
                      ${img.caption ? `<p>${escapeHtml(img.caption)}</p>` : ""}
                      ${img.inlineQuote ? `<div class="finding-inline-quote">${escapeHtml(img.inlineQuote)}</div>` : ""}
                    </div>`
                  : ""
              }
            </div>
          `);
        }

        // For P3 Greenhouse Entrance: place Time & What the Footage Captures as a dedicated 3rd box!
        if (img.inlineTable) {
          const headers = img.inlineTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
          const rows = img.inlineTable.rows
            .map((r) => `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.text)}</td></tr>`)
            .join("");
          horizCards.push(`
            <div class="finding-horiz-card">
              <div class="finding-horiz-body finding-horiz-text-card">
                <h3 style="font-family:var(--font-serif);color:var(--gold-soft);font-size:1.18rem;margin-bottom:8px">Greenhouse Entrance Log (CAM-05)</h3>
                <table class="evidence-table" style="margin:0">
                  <thead><tr>${headers}</tr></thead>
                  <tbody>${rows}</tbody>
                </table>
                ${img.inlineNote ? `<div class="finding-inline-note" style="margin-top:12px;font-size:0.98rem">${escapeHtml(img.inlineNote)}</div>` : ""}
              </div>
            </div>
          `);
        }
      });

      if (card.announcementBox) {
        horizCards.push(`
          <div class="finding-horiz-card">
            <div class="finding-horiz-body finding-horiz-text-card">
              <h3 class="midnight-return-heading" style="font-size:1.25rem;margin-bottom:8px">${escapeHtml(card.announcementBox.title)}</h3>
              ${(card.announcementBox.paragraphs || []).map((p) => `<p style="font-family:var(--font-serif);margin-bottom:8px">${escapeHtml(p)}</p>`).join("")}
            </div>
          </div>
        `);
      }

      if (card.table) {
        const headers = card.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
        const rows = card.table.rows
          .map((r) => `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.text)}</td></tr>`)
          .join("");
        horizCards.push(`
          <div class="finding-horiz-card" style="flex:0 0 min(640px, 90vw)">
            <div class="finding-horiz-body finding-horiz-text-card">
              <h3 style="font-family:var(--font-serif);color:var(--gold-soft);font-size:1.18rem;margin-bottom:8px">Evening Schedule</h3>
              <table class="evidence-table" style="margin:0">
                <thead><tr>${headers}</tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>
        `);
      }

      container.innerHTML = `
        <div class="act1-finding-page" style="max-width:1280px">
          <div class="fixed-stage-header">
            <div class="section-kicker">INITIAL SITE INSPECTION · STEP ${step} OF 6</div>
            <div class="stage-title-row">
              <h2 class="act1-finding-title">${escapeHtml(cleanTitle)}</h2>
            </div>
            <div class="fixed-scroll-controls">
              <button class="ctrl-btn" type="button" data-hscroll-target="act1-finding-horiz-track" data-hscroll-dir="-1">← Scroll Left</button>
              <button class="ctrl-btn" type="button" data-hscroll-target="act1-finding-horiz-track" data-hscroll-dir="1">Scroll Right →</button>
            </div>
          </div>

          <div class="finding-horiz-track" id="act1-finding-horiz-track">
            ${horizCards.join("")}
          </div>
        </div>
      `;
      return;
    }

    // Step 6: Initial Testimonies (Click-to-Reveal, One Testimony Open at a Time)
    if (!Array.isArray(state.heardTestimonies)) state.heardTestimonies = [];
    const activeTestId = state.activeTestimonyCharId || null;

    const testimoniesHtml = getUnmaskSequence()
      .map((ch) => {
        const roseColor = ch.color === "#8c96a6" ? "#e2e8f0" : ch.color;
        const isOpen = activeTestId === ch.id;
        const isHeard = state.heardTestimonies.includes(ch.id);

        return `<div class="horiz-card-item ${isOpen ? "testimony-open" : ""}" style="border-top: 3px solid ${ch.color}">
          <div class="char-face-header" style="cursor:pointer" data-toggle-testimony="${escapeHtml(ch.id)}">
            <img src="${escapeHtml(ch.portrait)}" alt="${escapeHtml(ch.name)}" loading="lazy" />
            <div class="suspect-portrait-gradient">
              <div class="suspect-codename" style="color:#fffaf0">${escapeHtml(ch.name)}</div>
              <div style="font-size:0.84rem;font-weight:800;letter-spacing:0.14em;color:${roseColor};text-transform:uppercase">${escapeHtml(ch.codename)}</div>
              <div class="suspect-meta" style="margin-top:3px;font-size:0.86rem">${escapeHtml(ch.meta)}</div>
            </div>
          </div>

          <button class="testimony-reveal-btn ${isOpen ? "active" : ""}" type="button" data-toggle-testimony="${escapeHtml(ch.id)}">
            <span>${isOpen ? "Hide Statement ▴" : ch.testimony ? "🎙️ Reveal Statement ▾" : "📄 View Victim Note ▾"}</span>
            ${isHeard && !isOpen ? `<span class="testimony-heard-pill">✓ Heard</span>` : ""}
          </button>

          ${
            isOpen
              ? `<div style="padding:16px 18px;flex:1">
                  ${
                    ch.testimony
                      ? `<div class="testimony-quote" style="font-size:1.04rem;line-height:1.66">
                          <div style="font-family:var(--font-sans);font-size:0.82rem;color:var(--gold-bright);margin-bottom:6px;font-weight:700">12:30 AM Opening Statement:</div>
                          <div>${escapeHtml(ch.testimony)}</div>
                        </div>`
                      : `<div style="font-size:1rem;color:var(--gold-soft);font-style:italic;line-height:1.6">${escapeHtml(ch.otherRelations || "")}</div>`
                  }
                </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    container.innerHTML = `
      <div class="act1-finding-page" style="max-width:1280px">
        <div class="fixed-stage-header">
          <div class="section-kicker">INITIAL SITE INSPECTION · OPENING STATEMENTS</div>
          <div class="stage-title-row">
            <h2 class="act1-finding-title">12:30 AM Initial Testimonies</h2>
          </div>
          <div class="fixed-scroll-controls">
            <button class="ctrl-btn" type="button" data-hscroll-target="testimonies-horiz-track" data-hscroll-dir="-1">← Scroll Left</button>
            <button class="ctrl-btn" type="button" data-hscroll-target="testimonies-horiz-track" data-hscroll-dir="1">Scroll Right →</button>
            <span class="act2-single-line-desc">Click any character to reveal their statement — one testimony opens at a time.</span>
          </div>
        </div>

        <div class="horiz-cards-track" id="testimonies-horiz-track">
          ${testimoniesHtml}
        </div>
      </div>
    `;
  }

  // ================= CHARACTERS PAGE (HORIZONTAL SCROLL · FACE FIRST + DROPDOWN DETAILS) =================
  function renderCharactersPanel() {
    const container = document.getElementById("panel-characters");
    if (!container) return;

    if (!Array.isArray(state.expandedCharBios)) state.expandedCharBios = [];
    const showStatements = Boolean(state.act1Completed || state.readTestimonies);

    const cardsHtml = getUnmaskSequence()
      .map((ch) => {
        const roseColor = ch.color === "#8c96a6" ? "#e2e8f0" : ch.color;
        const isExpanded = state.expandedCharBios.includes(ch.id);

        return `<div class="horiz-card-item" style="border-top: 3px solid ${ch.color}">
          <div class="char-face-header" style="cursor:pointer" data-toggle-char-bio="${escapeHtml(ch.id)}">
            <img src="${escapeHtml(ch.portrait)}" alt="${escapeHtml(ch.name)}" loading="lazy" />
            <div class="suspect-portrait-gradient">
              <div class="suspect-codename" style="color:#fffaf0">${escapeHtml(ch.name)}</div>
              <div style="font-size:0.78rem;font-weight:800;letter-spacing:0.14em;color:${roseColor};text-transform:uppercase">${escapeHtml(ch.codename)}</div>
            </div>
          </div>

          <button class="char-dropdown-btn ${isExpanded ? "expanded" : ""}" type="button" data-toggle-char-bio="${escapeHtml(ch.id)}">
            <span>${isExpanded ? "Hide Character Details" : "View Character Details"}</span>
            <span class="char-dropdown-chevron">▾</span>
          </button>

          ${
            isExpanded
              ? `<div class="suspect-body">
                  <div style="font-size:0.8rem;color:#e2d4be">${escapeHtml(ch.meta)}</div>
                  <div style="display:flex;align-items:center;gap:7px">
                    ${
                      ch.maskIcon
                        ? `<img src="${escapeHtml(ch.maskIcon)}" alt="${escapeHtml(ch.maskLabel)}"
                                style="width:28px;height:19px;object-fit:contain;filter:drop-shadow(0 1px 4px rgba(0,0,0,0.85))" />`
                        : ""
                    }
                    <span style="font-size:0.76rem;color:var(--gold-soft)">Mask: ${escapeHtml(ch.maskLabel)}</span>
                  </div>

                  <div class="suspect-bio">
                    <div class="dossier-subject-label">Short Bio</div>
                    <p>${escapeHtml(ch.bio)}</p>
                    <div class="dossier-subject-label" style="margin-top:8px">Relationship with the Victim</div>
                    <p style="color:var(--text-muted)">${escapeHtml(ch.victimRelation || "")}</p>
                    <div class="dossier-subject-label" style="margin-top:8px">Connections in the Manor</div>
                    <p style="color:var(--text-muted)">${escapeHtml(ch.otherRelations || "")}</p>
                  </div>

                  <div class="detective-paper-note" style="padding:11px 14px 11px 18px">
                    <div class="detective-paper-label">Detective's Field Note</div>
                    <div class="detective-paper-handwriting" style="font-size:0.93rem">${escapeHtml(ch.detectiveNote || "")}</div>
                  </div>

                  ${
                    showStatements && ch.testimony
                      ? `<div class="testimony-quote">
                          <div style="font-family:var(--font-sans);font-size:0.73rem;color:var(--gold-bright);margin-bottom:4px;font-weight:700">12:30 AM Opening Statement:</div>
                          <div>${escapeHtml(ch.testimony)}</div>
                        </div>`
                      : ""
                  }
                </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    container.innerHTML = `
      <div class="fixed-stage-header">
        <div class="fixed-stage-left">
          <div class="section-kicker">REVEALED IDENTITIES</div>
          <h2 class="section-title">Characters at Rose Manor</h2>
          <div class="fixed-scroll-controls">
            <button class="ctrl-btn" type="button" data-hscroll-target="characters-horiz-track" data-hscroll-dir="-1">← Scroll Left</button>
            <button class="ctrl-btn" type="button" data-hscroll-target="characters-horiz-track" data-hscroll-dir="1">Scroll Right →</button>
          </div>
        </div>
      </div>
      <div class="horiz-cards-track" id="characters-horiz-track">${cardsHtml}</div>
    `;
  }

  // ================= ENLARGED UNCLICKABLE MANOR MAPS PAGE (HORIZONTAL LEFT-RIGHT SCROLL) =================
  function renderMapsPanel() {
    const container = document.getElementById("panel-maps");
    if (!container) return;

    const mapsHtml = (DATA.atlasMaps || [])
      .map(
        (m, idx) => `<div class="map-horiz-card" data-gallery-group="maps" data-gallery-index="${idx}" style="cursor:zoom-in">
          <img src="${escapeHtml(m.src)}" alt="${escapeHtml(m.title)}" />
          <button type="button" class="finding-enlarge-icon-btn finding-enlarge-pill-btn" data-gallery-group="maps" data-gallery-index="${idx}">
            ⛶ Enlarge Map
          </button>
        </div>`
      )
      .join("");

    container.innerHTML = `
      <div class="fixed-stage-header">
        <div class="fixed-stage-left">
          <div class="section-kicker">ROSE MANOR ESTATE ATLAS</div>
          <h2 class="section-title">Manor Maps</h2>
          <div class="fixed-scroll-controls">
            <button class="ctrl-btn" type="button" data-hscroll-target="maps-horiz-track" data-hscroll-dir="-1">← Scroll Left</button>
            <button class="ctrl-btn" type="button" data-hscroll-target="maps-horiz-track" data-hscroll-dir="1">Scroll Right →</button>
          </div>
        </div>
      </div>
      <div class="maps-horiz-track" id="maps-horiz-track">
        ${mapsHtml}
      </div>
    `;
  }

  // ================= EVIDENCE COLLECTION PAGE (LARGER PHOTOS + HINT-UNLOCKED MASTER TIMELINE) =================
  function buildDynamicTimelineHtml() {
    const events = [];
    const readIds = state.act1Completed
      ? Array.from(new Set([...DATA.publicCards.map((c) => c.id), ...state.readCards]))
      : state.readCards;

    state.unlockedCards.forEach((id) => {
      if (!readIds.includes(id) && !state.indictmentSubmitted) return;
      const c = CARD_MAP[id];
      if (c && c.timelineEvents) {
        c.timelineEvents.forEach((ev) => events.push(ev));
      }
    });
    state.teamNotes.forEach((n) => {
      events.push({
        time: n.time || "NOTE",
        actor: "note",
        isNote: true,
        noteId: n.id,
        text: n.text,
        source: "TEAM"
      });
    });

    function timeSortKey(tStr) {
      const m12 = /^(\d{1,2}):(\d{2})\s*([AP]M)$/i.exec((tStr || "").trim());
      if (m12) {
        let hh = parseInt(m12[1], 10);
        const mm = parseInt(m12[2], 10);
        const ampm = m12[3].toUpperCase();
        if (ampm === "AM") {
          if (hh === 12) hh = 0;
        } else if (hh < 12) {
          hh += 12;
        }
        if (hh < 12) hh += 24;
        return hh * 60 + mm;
      }
      const m24 = /^(\d{1,2}):(\d{2})/.exec((tStr || "").trim());
      if (!m24) return 9999;
      let hh = parseInt(m24[1], 10);
      const mm = parseInt(m24[2], 10);
      if (hh < 12) hh += 24;
      return hh * 60 + mm;
    }
    events.sort((a, b) => timeSortKey(a.time) - timeSortKey(b.time));

    if (!events.length) {
      return `<p style="font-size:0.88rem;color:var(--text-muted)">Read findings and uncover evidence to populate timestamped events onto your Master Timeline.</p>`;
    }

    return `<div class="timeline-track">
      ${events
        .map((ev) => {
          const ch = DATA.characters.find((c) => c.id === ev.actor);
          const srcCard = CARD_MAP[ev.source];
          const srcLabel = srcCard ? cleanPublicTitle(srcCard.title) : "Evidence";
          return `<div class="tl-item ${ev.conflict ? "conflict" : ""}">
            <div class="tl-time-row">
              <span class="tl-time">
                ${
                  ch
                    ? `<img class="tl-mini-face" src="${escapeHtml(ch.portrait)}" alt="${escapeHtml(ch.name)}" style="border-color:${ch.color}" />`
                    : `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--gold-bright)"></span>`
                }
                ${escapeHtml(ev.time)}
                ${ev.conflict ? `<span style="color:#fecdd3;font-size:0.72rem;margin-left:4px;">⚠ ALIBI CONFLICT</span>` : ""}
              </span>
              ${
                ev.isNote
                  ? `<button class="tl-source-btn" data-del-note="${escapeHtml(ev.noteId)}">✕ Delete</button>`
                  : `<button class="tl-source-btn" data-open-card="${escapeHtml(ev.source)}">${escapeHtml(srcLabel)}</button>`
              }
            </div>
            <div style="font-size:0.88rem;color:var(--text-main)">${escapeHtml(ev.text)}</div>
          </div>`;
        })
        .join("")}
    </div>`;
  }

  function renderCollectionPanel() {
    const container = document.getElementById("panel-collection");
    if (!container) return;

    const publicSlotsHtml = DATA.publicCards
      .map((c, idx) => {
        const isRead = state.act1Completed || state.readCards.includes(c.id);
        const cleanTitle = cleanPublicTitle(c.title);
        if (!isRead) {
          return `<div class="evidence-slot-card empty-slot">
            <div class="slot-num-tag">INITIAL FINDING 0${idx + 1}</div>
            <div style="font-size:1.35rem;opacity:0.4">📄</div>
            <div style="font-family:var(--font-serif);font-size:0.9rem">Not Yet Read</div>
          </div>`;
        }
        const thumb = c.images && c.images[0] ? c.images[0].src : "";
        return `<div class="evidence-slot-card filled-slot">
          <span class="slot-num-tag" style="color:var(--emerald-soft)">INITIAL FINDING 0${idx + 1}</span>
          <div style="cursor:pointer;display:flex;flex-direction:column;gap:8px;flex:1" data-open-card="${escapeHtml(c.id)}">
            ${thumb ? `<div class="doc-tile-thumb"><img src="${escapeHtml(thumb)}" alt="${escapeHtml(cleanTitle)}" loading="lazy" /></div>` : ""}
            <div class="doc-tile-title">${escapeHtml(cleanTitle)}</div>
          </div>
        </div>`;
      })
      .join("");

    const testimoniesTileHtml =
      state.act1Completed || state.readTestimonies
        ? `<div class="evidence-slot-card filled-slot" style="cursor:pointer" data-act1-jump="6">
            <span class="slot-num-tag" style="color:var(--emerald-soft)">OPENING STATEMENTS</span>
            <div class="doc-tile-thumb"><img src="assets/07_Story/Opening/N03_Unmasking.jpg" alt="12:30 AM Initial Testimonies" loading="lazy" /></div>
            <div class="doc-tile-title">12:30 AM Initial Testimonies</div>
          </div>`
        : `<div class="evidence-slot-card empty-slot">
            <div class="slot-num-tag">OPENING STATEMENTS</div>
            <div style="font-size:1.35rem;opacity:0.4">🎭</div>
            <div style="font-family:var(--font-serif);font-size:0.9rem">Not Yet Read</div>
          </div>`;

    const history = Array.isArray(state.slotHistory) ? state.slotHistory : [];
    const filledCount = Math.min(state.maxSlots, history.length);

    let evidenceSlotsHtml = "";
    for (let i = 0; i < state.maxSlots; i++) {
      const slotNum = String(i + 1).padStart(2, "0");
      const entry = history[i];
      if (!entry) {
        evidenceSlotsHtml += `
          <div class="evidence-slot-card empty-slot">
            <div class="slot-num-tag">EVIDENCE SLOT ${slotNum}</div>
            <div style="font-size:1.45rem;opacity:0.38">🔎</div>
            <div style="font-family:var(--font-serif);font-size:0.92rem">Blank Evidence Slot</div>
          </div>
        `;
      } else {
        const card = CARD_MAP[entry.cardId];
        if (!card) continue;
        const thumb = card.images && card.images[0] ? card.images[0].src : "";
        evidenceSlotsHtml += `
          <div class="evidence-slot-card filled-slot">
            <span class="slot-num-tag">SLOT ${slotNum} · ${escapeHtml(entry.clock || "")}</span>
            <div style="cursor:pointer;display:flex;flex-direction:column;gap:8px;flex:1" data-open-card="${escapeHtml(card.id)}">
              ${thumb ? `<div class="doc-tile-thumb"><img src="${escapeHtml(thumb)}" alt="${escapeHtml(card.title)}" loading="lazy" /></div>` : ""}
              <div class="doc-tile-title">${escapeHtml(card.title)}</div>
            </div>
          </div>
        `;
      }
    }

    const diff = getDifficulty(state.difficulty);
    const timelineUnlocked = state.unlockedHints.includes("H1_TIMELINE") || state.indictmentSubmitted;
    const hintsLeft = Math.max(0, MAX_HINTS - state.unlockedHints.length);

    const timelineHintSectionHtml = timelineUnlocked
      ? `<div class="block-horiz-panel">
          <h3>⏱️ Master Timeline (Updates Live as You Read More Evidence)</h3>
          <form id="form-add-note" style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
            <input type="text" id="note-time-input" placeholder="10:46 PM" style="width:105px;padding:7px 10px;border-radius:8px;border:1px solid rgba(207,161,86,0.3);background:#120b07;color:#fffaf0;font-family:var(--font-mono)" />
            <input type="text" id="note-text-input" placeholder="Add a timestamped deduction note..." style="flex:1;min-width:180px;padding:7px 10px;border-radius:8px;border:1px solid rgba(207,161,86,0.3);background:#120b07;color:#fffaf0" />
            <button type="submit" class="ctrl-btn" style="border-color:var(--gold-bright)">+ Add Note</button>
          </form>
          ${buildDynamicTimelineHtml()}
        </div>`
      : `<div class="block-horiz-panel" style="border-style:dashed;display:flex;flex-direction:column;justify-content:center;gap:14px">
          <div>
            <h3 style="margin-bottom:6px">🔒 Synchronized Master Timeline</h3>
            <p style="font-size:0.9rem;color:var(--text-muted)">
              Unlock the Master Timeline as a Hint (-1 pt) to automatically plot timestamps from every clue you read (${hintsLeft} of ${MAX_HINTS} Hints remaining).
            </p>
          </div>
          <div>
            ${
              diff.allowHints && hintsLeft > 0
                ? `<button class="ctrl-btn" style="border-color:var(--gold-bright)" data-unlock-hint="H1_TIMELINE">💡 Unlock Master Timeline (-1 pt)</button>`
                : `<span style="font-size:0.84rem;color:var(--text-dim)">${!diff.allowHints ? "Hints Sealed in Hardboiled Mode" : "No Hints Remaining"}</span>`
            }
          </div>
        </div>`;

    container.innerHTML = `
      <div class="fixed-stage-header">
        <div class="fixed-stage-left">
          <div class="section-kicker">DETECTIVE CASE LOCKER</div>
          <h2 class="section-title">Evidence Collection</h2>
          <div class="fixed-scroll-controls">
            <button class="ctrl-btn" type="button" data-hscroll-target="collection-blocks-track" data-hscroll-dir="-1">← Scroll Left</button>
            <button class="ctrl-btn" type="button" data-hscroll-target="collection-blocks-track" data-hscroll-dir="1">Scroll Right →</button>
          </div>
        </div>
      </div>

      <div class="blocks-horiz-track" id="collection-blocks-track">
        <div class="block-horiz-panel">
          <h3>📂 Public Initial Findings</h3>
          <div class="collection-slots-grid">
            ${publicSlotsHtml}
            ${testimoniesTileHtml}
          </div>
        </div>

        <div class="block-horiz-panel">
          <h3>🔎 Investigation Evidence Slots (${filledCount} / ${state.maxSlots} Filled)</h3>
          <div class="collection-slots-grid">
            ${evidenceSlotsHtml}
          </div>
        </div>

        ${timelineHintSectionHtml}
      </div>
    `;
  }

  // ================= ACT 2: INTRO + CLEAN VISUAL SEARCH BOARD =================
  function renderManorPanel() {
    const container = document.getElementById("panel-manor");
    if (!container) return;

    // Act 2 Step 0: Dedicated Act 2 Intro Page (CTA pinned in bottom action dock)
    if ((state.act2Step || 0) === 0) {
      container.innerHTML = `
        <div class="act1-intro-stage act-intro-compact">
          <div class="act1-intro-kicker">ACT 2</div>
          <div class="act-intro-header-row">
            <h2 class="act1-intro-title">Search Manor Grounds</h2>
          </div>
          <p class="act1-intro-lead">
            Each uncovered evidence fills up 1 evidence slot and is stored in your Evidence Collection. You have <strong>${state.maxSlots} slots</strong>.
          </p>
          <div class="act1-intro-art">
            <img src="assets/03_Scenes/S01_Rose_Manor.jpg" alt="Rose Manor Estate at Midnight" />
          </div>
        </div>
      `;
      return;
    }

    const locked = isInvestigationClosed();
    const remaining = Math.max(0, state.maxSlots - state.slotsUsed);

    const scenesStripHtml = DATA.manorScenes
      .map(
        (sc, idx) => `<button class="scene-mini-card" type="button" data-gallery-group="passages" data-gallery-index="${idx}">
          <div class="search-card-media">
            <img src="${escapeHtml(sc.src)}" alt="${escapeHtml(sc.title)}" loading="lazy" />
          </div>
          <div class="search-card-footer">
            <div class="search-card-title">${escapeHtml(sc.title)}</div>
            <div class="search-card-tag">${escapeHtml(sc.tag)}</div>
          </div>
        </button>`
      )
      .join("");

    const locCardsHtml = DATA.locations
      .map((loc) => {
        const idA = loc.cards.A.id;
        const idB = loc.cards.B.id;
        const hasA = state.unlockedCards.includes(idA);
        const hasB = state.unlockedCards.includes(idB);
        const canSearchB = hasA;

        return `<div class="search-unified-card">
          <div class="search-card-media search-card-media-dark">
            <img src="${escapeHtml(loc.sceneImage)}" alt="${escapeHtml(loc.name)}" loading="lazy" />
            <div class="search-card-overlay-actions">
              <button class="preview-slot-btn ${hasA ? "unlocked" : ""}"
                type="button"
                data-card-action="${idA}"
                ${!hasA && locked ? "disabled" : ""}>
                ${
                  hasA
                    ? "✓ Evidence A"
                    : locked
                    ? "Evidence A (Locked)"
                    : "Evidence A · 1 Slot"
                }
              </button>
              <button class="preview-slot-btn ${hasB ? "unlocked" : ""}"
                type="button"
                data-card-action="${idB}"
                ${!hasB && (!canSearchB || locked) ? "disabled" : ""}>
                ${
                  hasB
                    ? "✓ Evidence B"
                    : !canSearchB
                    ? "Evidence B (Unlock A first)"
                    : locked
                    ? "Evidence B (Locked)"
                    : "Evidence B · 1 Slot"
                }
              </button>
            </div>
          </div>
          <div class="search-card-footer">
            <div class="search-card-title">${escapeHtml(loc.name)}</div>
          </div>
        </div>`;
      })
      .join("");

    const archivesHtml = DATA.archives
      .map((arch) => {
        const has = state.unlockedCards.includes(arch.id);
        const thumb = arch.images && arch.images[0] ? arch.images[0] : null;

        return `<div class="search-unified-card">
          <div class="search-card-media search-card-media-dark">
            ${thumb ? `<img src="${escapeHtml(thumb.src)}" alt="${escapeHtml(arch.title)}" loading="lazy" />` : ""}
            <div class="search-card-overlay-actions single-action">
              <button class="preview-slot-btn ${has ? "unlocked" : ""}"
                type="button"
                data-card-action="${arch.id}"
                ${!has && locked ? "disabled" : ""}>
                ${
                  has
                    ? "✓ Read Archive"
                    : locked
                    ? "Locked"
                    : "Uncover · 1 Slot"
                }
              </button>
            </div>
          </div>
          <div class="search-card-footer">
            <div class="search-card-title">${escapeHtml(arch.title)}</div>
          </div>
        </div>`;
      })
      .join("");

    container.innerHTML = `
      <div class="fixed-stage-header">
        <div class="section-kicker">ACT 2 · MANOR INVESTIGATION</div>
        <div class="stage-title-row">
          <h2 class="section-title">Search Manor Grounds</h2>
        </div>
        <div class="fixed-scroll-controls">
          <button class="ctrl-btn" type="button" data-hscroll-target="manor-blocks-track" data-hscroll-dir="-1">← Scroll Left</button>
          <button class="ctrl-btn" type="button" data-hscroll-target="manor-blocks-track" data-hscroll-dir="1">Scroll Right →</button>
          <span class="act2-single-line-desc">Each uncovered evidence fills up 1 evidence slot and is stored in your Evidence Collection.</span>
        </div>
      </div>

      <div class="blocks-horiz-track act2-blocks-track" id="manor-blocks-track">
        <div class="block-horiz-panel act2-block-passages">
          <h3>Estate Passages, Corridors &amp; Blind Spots</h3>
          <div class="act2-grid-3">${scenesStripHtml}</div>
        </div>

        <div class="block-horiz-panel act2-block-locations">
          <h3>Manor Locations</h3>
          <div class="act2-grid-4">${locCardsHtml}</div>
        </div>

        <div class="block-horiz-panel act2-block-archives">
          <h3>Manor Digital Archives</h3>
          <div class="act2-grid-3">${archivesHtml}</div>
        </div>
      </div>
    `;
  }

  // ================= ACT 3: SPOILER-FREE EDITABLE DEDUCTION NOTEPAD =================
  function renderTimelinePanel() {
    const container = document.getElementById("panel-timeline");
    if (!container) return;

    if (!state.scratchpad) {
      state.scratchpad = {
        red: { num: "", note: "" },
        white: { num: "", note: "" },
        black: { num: "", note: "" },
        yellow: { num: "", note: "" },
        pink: { num: "", note: "" },
        blue: { num: "", note: "" }
      };
    }

    const suspects = DATA.characters.filter((c) => !c.isVictim && !c.isStaff);
    const scratchRowsHtml = suspects
      .map((s) => {
        const entry = state.scratchpad[s.id] || { num: "", note: "" };
        return `<div class="editable-scratch-row">
          <div style="display:flex;align-items:center;gap:10px">
            <img class="pairing-avatar" src="${escapeHtml(s.portrait)}" alt="${escapeHtml(s.name)}" style="border-color:${s.color}" />
            <div>
              <div style="font-family:var(--font-serif);font-weight:700;color:#fffaf0">${escapeHtml(s.name)}</div>
              <div style="font-size:0.74rem;color:var(--gold-soft);text-transform:uppercase;letter-spacing:0.08em">${escapeHtml(s.codename)}</div>
            </div>
          </div>
          <input
            type="text"
            class="scratch-input"
            placeholder="Location"
            value="${escapeHtml(entry.num || "")}"
            data-scratch-who="${escapeHtml(s.id)}"
            data-scratch-field="num"
          />
          <input
            type="text"
            class="scratch-input"
            placeholder="Write your team's notes on where they were & what they did..."
            value="${escapeHtml(entry.note || "")}"
            data-scratch-who="${escapeHtml(s.id)}"
            data-scratch-field="note"
          />
        </div>`;
      })
      .join("");

    const remaining = Math.max(0, state.maxSlots - state.slotsUsed);
    const canResumeAct2 = state.deductionLocked && remaining > 0 && !state.indictmentSubmitted;

    container.innerHTML = `
      <div class="fixed-stage-header" style="padding-bottom:12px;border-bottom:1px solid rgba(207,161,86,0.2)">
        <div class="section-kicker">CASE FILES · AVAILABLE ANYTIME</div>
        <div class="stage-title-row">
          <h2 class="section-title">Deduction Notes</h2>
          <div class="fixed-stage-nav">
            ${canResumeAct2 ? `<button class="ctrl-btn" id="btn-reopen-act2">↩ Resume Act 2 (${remaining} slots left)</button>` : ""}
            <button class="secondary-cta fixed-nav-btn" data-open-panel="collection">🗂️ Open Evidence Collection</button>
          </div>
        </div>
        <p class="section-desc">
          Jot down suspect locations, alibis, and theories anytime during your investigation. Your notes save automatically.
        </p>
      </div>

      <div class="card-box">
        <h3>📝 Editable Suspect &amp; Timeline Notes</h3>
        <div class="editable-scratch-list">
          ${scratchRowsHtml}
        </div>
      </div>
    `;
  }

  // ================= OFFICIAL 13-PT FINAL VERDICT SCORING (4 QUESTIONS) =================
  function evaluateOfficialScore() {
    const rub = DATA.indictmentRubric;
    const ans = state.indictment;
    const maxTotal = rub.maxPoints || 13;
    const breakdown = [];

    // Q1: Killer (1 or 2 names allowed; 5 pts if solely Blue Rose, 3 pts if Blue Rose + 1 other name, 0 pts if missed)
    const pickedKillers = Array.isArray(ans.q1_killers) ? ans.q1_killers : [];
    const killerRight = pickedKillers.includes(rub.q1.correct);
    let pts1a = 0;
    if (killerRight) {
      pts1a = pickedKillers.length === 1 ? 5 : 3;
    }
    breakdown.push({ label: "Q1 · Identity of the Killer", earned: pts1a, max: 5 });

    // Q2: Accomplice (2 pts)
    const pts1b = ans.q1_accomplice === rub.q1.correctAccomplice ? 2 : 0;
    breakdown.push({ label: "Q2 · Accomplice", earned: pts1b, max: 2 });

    // Q3: Mask worn during the crime (3 pts)
    const pts2 = ans.q2_mask === rub.q2.correct ? 3 : 0;
    breakdown.push({ label: "Q3 · Mask Worn During the Crime", earned: pts2, max: 3 });

    // Q4: True Cause of Death (3 pts)
    const pts3 = ans.q3 === rub.q3.correct ? 3 : 0;
    breakdown.push({ label: "Q4 · True Cause of Death", earned: pts3, max: 3 });

    const rawScore = pts1a + pts1b + pts2 + pts3;
    const hintPenalty = state.unlockedHints.length;
    let finalScore = Math.max(0, rawScore - hintPenalty);
    const capped = !killerRight && finalScore > 4;
    if (capped) finalScore = 4;

    return { rawScore, hintPenalty, finalScore, maxTotal, killerRight, capped, breakdown };
  }

  // ================= ACT 3 (FINAL VERDICT): SINGLE-PAGE HANDWRITTEN LETTER (4 QUESTIONS + STAMP) =================
  function renderDeductionPanel() {
    const container = document.getElementById("panel-deduction");
    if (!container) return;

    // Step 0: Dedicated Final Verdict Intro Page (CTA pinned in bottom action dock)
    if ((state.act4Step || 0) === 0 && !state.indictmentSubmitted) {
      container.innerHTML = `
        <div class="act1-intro-stage act-intro-compact">
          <div class="act1-intro-kicker">ACT 3</div>
          <div class="act-intro-header-row">
            <h2 class="act1-intro-title">Final Verdict</h2>
          </div>
          <p class="act1-intro-subtitle">Alright Detective, Ready to Turn In Your Killer?</p>
          <p class="act1-intro-lead">
            County police will clear the landslide at 7:30 AM. Answer all <strong>4 questions</strong> on your official verdict letter, place your detective seal upon it, and submit for up to <strong>13 points</strong>.
          </p>
          <div class="act1-intro-art">
            <img src="assets/07_Story/Opening/N02_Six_Masks.jpg" alt="The six suspects waiting in the Grand Hall" />
          </div>
        </div>
      `;
      return;
    }

    const rub = DATA.indictmentRubric;
    const ans = state.indictment;
    const lockedSub = state.indictmentSubmitted;
    const pickedKillers = Array.isArray(ans.q1_killers) ? ans.q1_killers : [];
    const qIdx = Math.max(0, Math.min(3, state.verdictQuestionIdx || 0));
    state.verdictQuestionIdx = qIdx;

    const questions = [
      {
        num: 1,
        roman: "I",
        title: rub.q1.title,
        hint: "Check 1 or 2 suspects (5 pts for sole killer, 3 pts if 2 selected)",
        answered: pickedKillers.length > 0,
        twoCol: true,
        renderOptions: () =>
          rub.q1.options
            .map((o) => {
              const checked = pickedKillers.includes(o.id);
              return `<label class="letter-check-item ${checked ? "checked" : ""}">
                <input type="checkbox" value="${o.id}" data-ind-killer="${o.id}" ${checked ? "checked" : ""} ${lockedSub ? "disabled" : ""} />
                <span class="letter-ink-box">${checked ? "✓" : ""}</span>
                <span class="letter-option-text">${escapeHtml(o.text)}</span>
              </label>`;
            })
            .join("")
      },
      {
        num: 2,
        roman: "II",
        title: rub.q1.accompliceTitle || "2. Was there an accomplice?",
        hint: "Check one answer (2 pts)",
        answered: Boolean(ans.q1_accomplice),
        twoCol: true,
        renderOptions: () =>
          rub.q1.accompliceOptions
            .map((o) => {
              const checked = ans.q1_accomplice === o.id;
              return `<label class="letter-check-item ${checked ? "checked" : ""}">
                <input type="radio" name="ind_q1_acc" value="${o.id}" data-ind-field="q1_accomplice" ${checked ? "checked" : ""} ${lockedSub ? "disabled" : ""} />
                <span class="letter-ink-box">${checked ? "✓" : ""}</span>
                <span class="letter-option-text">${escapeHtml(o.text)}</span>
              </label>`;
            })
            .join("")
      },
      {
        num: 3,
        roman: "III",
        title: rub.q2.title,
        hint: "Check one mask (3 pts)",
        answered: Boolean(ans.q2_mask),
        twoCol: true,
        renderOptions: () =>
          rub.q2.maskOptions
            .map((o) => {
              const checked = ans.q2_mask === o.id;
              return `<label class="letter-check-item ${checked ? "checked" : ""}">
                <input type="radio" name="ind_q2_mask" value="${o.id}" data-ind-field="q2_mask" ${checked ? "checked" : ""} ${lockedSub ? "disabled" : ""} />
                <span class="letter-ink-box">${checked ? "✓" : ""}</span>
                <span class="letter-option-text">${escapeHtml(o.text)}</span>
              </label>`;
            })
            .join("")
      },
      {
        num: 4,
        roman: "IV",
        title: rub.q3.title,
        hint: "Check the true cause of death (3 pts)",
        answered: Boolean(ans.q3),
        twoCol: false,
        renderOptions: () =>
          rub.q3.options
            .map((o) => {
              const checked = ans.q3 === o.id;
              return `<label class="letter-check-item ${checked ? "checked" : ""}">
                <input type="radio" name="ind_q3" value="${o.id}" data-ind-field="q3" ${checked ? "checked" : ""} ${lockedSub ? "disabled" : ""} />
                <span class="letter-ink-box">${checked ? "✓" : ""}</span>
                <span class="letter-option-text">${escapeHtml(o.text)}</span>
              </label>`;
            })
            .join("")
      }
    ];

    const currentQ = questions[qIdx];
    const allAnswered = questions.every((q) => q.answered);
    const isLastQ = qIdx === questions.length - 1;

    const stepPillsHtml = questions
      .map(
        (q, i) => `<button type="button"
          class="letter-step-pill ${i === qIdx ? "active" : ""} ${q.answered ? "done" : ""}"
          data-verdict-q="${i}">
          <span>Q${q.num}</span>${q.answered ? " ✓" : ""}
        </button>`
      )
      .join("");

    container.innerHTML = `
      <div class="verdict-single-stage">
        <div class="verdict-letter-sheet ${lockedSub ? "is-stamped" : ""}" id="verdict-letter-sheet">
          <div class="verdict-letter-head">
            <div class="verdict-letter-crest">ROSE MANOR · DETECTIVE'S OFFICIAL INDICTMENT</div>
            <div class="verdict-letter-steps">${stepPillsHtml}</div>
          </div>

          <div class="verdict-letter-body">
            <div class="verdict-q-meta">Question ${currentQ.num} of ${questions.length} · ${escapeHtml(currentQ.hint)}</div>
            <h2 class="verdict-letter-question">${escapeHtml(currentQ.title)}</h2>
            <div class="verdict-letter-options ${currentQ.twoCol ? "two-col-options" : ""}">
              ${currentQ.renderOptions()}
            </div>
          </div>

          <div class="verdict-letter-footer">
            <div>
              ${
                qIdx > 0
                  ? `<button type="button" class="letter-nav-btn" data-verdict-q="${qIdx - 1}">← Previous Question</button>`
                  : `<span class="letter-footer-note">Check your answer on the letter to continue</span>`
              }
            </div>

            <div class="verdict-letter-right-action">
              ${
                lockedSub
                  ? `<button type="button" class="primary-cta" data-top-stage="verdict">Open The Full Story →</button>`
                  : !isLastQ
                  ? `<button type="button" class="letter-next-btn" data-verdict-next="1" ${currentQ.answered ? "" : "disabled"}>
                      Next Question →
                    </button>`
                  : `<button type="button" class="wax-stamp-submit-btn ${allAnswered ? "ready" : ""}" id="btn-submit-indictment" ${allAnswered ? "" : "disabled"}>
                      <span class="wax-seal-emblem">🥀</span>
                      <span class="wax-stamp-text">
                        <strong>Stamp &amp; Submit Verdict</strong>
                        <small>${allAnswered ? "Press to seal & unravel the truth" : "Answer all 4 questions first"}</small>
                      </span>
                    </button>`
              }
            </div>
          </div>

          <div class="verdict-ink-stamp-mark" aria-hidden="true">
            <span>ROSE MANOR</span>
            <strong>VERDICT SEALED</strong>
            <span>COUNTY POLICE</span>
          </div>
        </div>
      </div>
    `;
  }

  // ================= THE FULL STORY UNRAVELED & ENDINGS =================
  function renderVerdictPanel() {
    const container = document.getElementById("panel-verdict");
    if (!container) return;
    if (!state.indictmentSubmitted) {
      container.innerHTML = "";
      return;
    }
    const res = evaluateOfficialScore();
    let rankTitle = "";
    if (res.finalScore >= 11) {
      rankTitle = "🏆 The True Gardener: You pruned away every single lie";
    } else if (res.finalScore >= 8) {
      rankTitle = "🎖️ Master Detective: The killer is caught, only minor details lingered";
    } else if (res.finalScore >= 5) {
      rankTitle = "🔎 Junior Detective: You caught the right culprit, yet couldn't explain it all";
    } else {
      rankTitle = "🥀 Pricked by Thorns: The roses deceived you";
    }

    const breakdownRows = res.breakdown
      .map(
        (b) => `<tr>
          <td>${escapeHtml(b.label)}</td>
          <td style="font-family:var(--font-mono);font-weight:700;color:${b.earned === b.max ? "var(--emerald-soft)" : "var(--gold-soft)"}">${b.earned} / ${b.max}</td>
        </tr>`
      )
      .join("");

    const blueChar = DATA.characters.find((c) => c.id === "blue");
    const monologueHtml = DATA.truthReveal.monologue
      .map((p) => `<p style="margin-bottom:12px">${escapeHtml(p)}</p>`)
      .join("");

    let endingSectionHtml = "";
    if (!res.killerRight) {
      const we = DATA.truthReveal.wrongEnding;
      endingSectionHtml = `
        <div class="card-box gate-box" style="margin-top:20px">
          <h3>🥀 ${escapeHtml(we.title)}</h3>
          ${we.image ? renderEvidenceGalleryHtml([{ src: we.image, caption: we.caption || we.title }]) : ""}
          ${we.text.map((p) => `<p style="margin-bottom:10px;font-family:var(--font-serif)">${escapeHtml(p)}</p>`).join("")}
        </div>
      `;
    } else {
      const mc = DATA.truthReveal.moralChoice;
      const chosenObj = state.moralChoice ? mc[state.moralChoice] : null;
      const chosenGallery = chosenObj
        ? chosenObj.images
          ? chosenObj.images
          : chosenObj.image
          ? [{ src: chosenObj.image, caption: chosenObj.caption || chosenObj.title }]
          : []
        : [];
      endingSectionHtml = `
        <div class="card-box gate-box" style="margin-top:20px">
          <h3>⚖️ ${escapeHtml(mc.prompt)}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0">
            <button class="choice-card ${state.moralChoice === "exposeAll" ? "selected" : ""}" data-moral-pick="exposeAll">
              <div class="choice-title">🌅 ${escapeHtml(mc.exposeAll.label)}</div>
            </button>
            <button class="choice-card ${state.moralChoice === "killerOnly" ? "selected" : ""}" data-moral-pick="killerOnly">
              <div class="choice-title">🎭 ${escapeHtml(mc.killerOnly.label)}</div>
            </button>
          </div>
          ${
            chosenObj
              ? `<div style="margin-top:16px;padding:18px;border-radius:12px;background:rgba(10,6,4,0.52);border-left:3px solid var(--gold-bright);font-family:var(--font-serif)">
                  <h4 style="color:var(--gold-soft);font-size:1.18rem;margin-bottom:12px">${escapeHtml(chosenObj.title)}</h4>
                  ${chosenGallery.length ? `<div style="margin-bottom:14px">${renderEvidenceGalleryHtml(chosenGallery)}</div>` : ""}
                  ${chosenObj.text.map((p) => `<p style="margin-bottom:10px">${escapeHtml(p)}</p>`).join("")}
                </div>`
              : ""
          }
        </div>
      `;
    }

    const attemptsGalleryHtml = DATA.truthReveal.motivesTable
      .filter((m) => m.image)
      .map(
        (m) => `<div class="evidence-plate">
          <div class="evidence-plate-imgwrap" style="height:175px" data-zoom-src="${escapeHtml(m.image)}" data-zoom-cap="${escapeHtml(m.caption || m.rose)}">
            <img src="${escapeHtml(m.image)}" alt="${escapeHtml(m.rose)}" loading="lazy" />
            <span class="art-zoom-pill">🔍 Inspect</span>
          </div>
          <div class="evidence-plate-cap">${escapeHtml(m.caption || m.rose)}</div>
        </div>`
      )
      .join("");

    const motivesRows = DATA.truthReveal.motivesTable
      .map(
        (m) => `<tr>
          <td style="font-family:var(--font-serif);font-weight:700">${escapeHtml(m.rose)}</td>
          <td>${escapeHtml(m.motive)}</td>
          <td>${escapeHtml(m.attempt)}</td>
          <td>${escapeHtml(m.whyFailed)}</td>
        </tr>`
      )
      .join("");

    const hiddenRelsHtml = DATA.truthReveal.hiddenRelationships
      .map((r) => `<li><span>🥀</span><span>${escapeHtml(r)}</span></li>`)
      .join("");

    const chronRows = DATA.truthReveal.fullChronology
      .map(
        (row) => `<tr>
          <td>${escapeHtml(row.time)}</td>
          <td>${escapeHtml(row.text)}</td>
        </tr>`
      )
      .join("");

    container.innerHTML = `
      <div class="card-box" style="border-color:var(--gold-bright);text-align:center;margin-bottom:22px">
        <div class="section-kicker">THE FULL STORY UNRAVELED · OFFICIAL SCORE</div>
        <h2 style="font-family:var(--font-serif);font-size:2.2rem;color:#fffaf0;margin:6px 0">${res.finalScore} / ${res.maxTotal} PTS</h2>
        <div style="font-family:var(--font-serif);font-size:1.18rem;color:var(--gold-soft);font-weight:700">${escapeHtml(rankTitle)}</div>
        <div style="font-size:0.84rem;color:var(--text-muted);margin-top:8px">
          Verdict Delivered at ${formatClock(state.slotsUsed)} (${state.slotsUsed} / ${state.maxSlots} turns used)
          · Hint Penalty: -${res.hintPenalty} pt${res.hintPenalty === 1 ? "" : "s"}
          ${res.capped ? " · (Capped at 5 pts because Question 1 missed the true killer)" : ""}
        </div>

        <table class="evidence-table" style="max-width:620px;margin:16px auto 0;text-align:left">
          <thead><tr><th>Scoring Item</th><th>Points</th></tr></thead>
          <tbody>${breakdownRows}</tbody>
        </table>
      </div>

      <div class="card-box" style="font-family:var(--font-serif);font-size:1.05rem;line-height:1.76">
        <h3>💙 The Truth (Read Aloud): The Wrong Note in ‘The Winter Rose’</h3>
        <div class="truth-showcase">
          <div class="truth-art-stack">
            <div class="oil-frame zoomable-art" style="height:210px"
                 data-zoom-src="${escapeHtml(DATA.truthReveal.confessionImage || (blueChar && blueChar.portrait) || "")}"
                 data-zoom-cap="Dawn in the Grand Hall: Elena Ward (Blue Rose) confesses the truth of Clara Linwood's death">
              <img src="${escapeHtml(DATA.truthReveal.confessionImage || (blueChar && blueChar.portrait) || "")}" alt="Elena Ward's Dawn Confession" />
              <span class="art-zoom-pill">🔍 Inspect</span>
            </div>
            ${
              DATA.truthReveal.alibiTrickImage
                ? `<div class="oil-frame zoomable-art" style="height:190px"
                        data-zoom-src="${escapeHtml(DATA.truthReveal.alibiTrickImage)}"
                        data-zoom-cap="The Music Room Alibi Trick: Mannequin Stand #8 wearing the Blue Rose mask before the auto-player grand piano">
                    <img src="${escapeHtml(DATA.truthReveal.alibiTrickImage)}" alt="Stand #8 and Auto-Player Grand Piano" />
                    <span class="art-zoom-pill">🔍 Inspect</span>
                  </div>`
                : ""
            }
            <div class="oil-frame zoomable-art" style="height:190px"
                 data-zoom-src="${escapeHtml(DATA.truthReveal.heroImage)}"
                 data-zoom-cap="Cultivar L-06: ‘Colorless’ blooming at dawn in the Glass Greenhouse">
              <img src="${escapeHtml(DATA.truthReveal.heroImage)}" alt="The Colorless Rose" />
              <span class="art-zoom-pill">🔍 Inspect</span>
            </div>
          </div>
          <div>${monologueHtml}</div>
        </div>
      </div>

      ${endingSectionHtml}

      <div class="card-box" style="margin-top:20px">
        <h3>🌹 The Six Roses: Motives &amp; Six Murder Attempts</h3>
        <p style="font-size:0.88rem;color:var(--gold-soft);font-style:italic;margin-bottom:14px">
          ${escapeHtml(DATA.truthReveal.corePrinciple)}
        </p>
        ${attemptsGalleryHtml ? `<div class="attempts-oil-grid">${attemptsGalleryHtml}</div>` : ""}
        <table class="evidence-table">
          <thead>
            <tr>
              <th>Codename</th>
              <th>Motive</th>
              <th>Weapon &amp; Method</th>
              <th>Why It Failed / Succeeded</th>
            </tr>
          </thead>
          <tbody>${motivesRows}</tbody>
        </table>
      </div>

      ${
        DATA.truthReveal.flashbackImages && DATA.truthReveal.flashbackImages.length
          ? `<div class="card-box" style="margin-top:20px">
              <h3>🔥 Twenty Years Ago: The Crime Behind ‘Colorless’</h3>
              ${renderEvidenceGalleryHtml(DATA.truthReveal.flashbackImages)}
            </div>`
          : ""
      }

      <div class="card-box" style="margin-top:20px">
        <h3>🕸️ Hidden Relationships Beneath the Masks</h3>
        <ul class="goal-list">${hiddenRelsHtml}</ul>
      </div>

      <div class="card-box" style="margin-top:20px">
        <h3>🕰️ Complete Chronological Reconstruction of the Night</h3>
        ${
          DATA.truthReveal.reconstructionMap
            ? `<div style="margin-bottom:16px">
                <div class="atlas-plate-stage" data-zoom-src="${escapeHtml(DATA.truthReveal.reconstructionMap)}" data-zoom-cap="PLATE 04 · The Borrowed Mask: Complete Movement Reconstruction of Blue Rose &amp; All Five Guests">
                  <img src="${escapeHtml(DATA.truthReveal.reconstructionMap)}" alt="Plate 04: The Borrowed Mask Movement Reconstruction" loading="lazy" />
                  <span class="art-zoom-pill">🔍 Click Plate 04 Reconstruction Map to Enlarge</span>
                </div>
              </div>`
            : ""
        }
        <table class="evidence-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>What Truly Happened at Rose Manor</th>
            </tr>
          </thead>
          <tbody>${chronRows}</tbody>
        </table>
      </div>
    `;
  }

  // ================= MODALS (CARD READER & SETTINGS/HINTS) =================
  function renderCardBodyHtml(card, compact = false) {
    let html = renderEvidenceGalleryHtml(card.images, compact);

    if (card.images) {
      card.images.forEach((img) => {
        if (img.inlineQuote) {
          html += `<div class="finding-inline-quote">${escapeHtml(img.inlineQuote)}</div>`;
        }
        if (img.inlineTable) {
          const headers = img.inlineTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
          const rows = img.inlineTable.rows
            .map((r) => `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.text)}</td></tr>`)
            .join("");
          html += `<table class="evidence-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
        }
        if (img.inlineNote) {
          html += `<p style="font-style:italic;color:var(--gold-soft);text-align:center">${escapeHtml(img.inlineNote)}</p>`;
        }
      });
    }

    if (card.announcementBox) {
      html += `<div class="midnight-return-box" style="margin:6px 0">
        <h3 style="color:#fffaf0;margin-bottom:8px">${escapeHtml(card.announcementBox.title)}</h3>
        ${(card.announcementBox.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>`;
    }

    if (card.table) {
      const headers = card.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
      const rows = card.table.rows
        .map((r) => {
          if (r.mask !== undefined) {
            return `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.mask)}</td><td>${escapeHtml(r.text)}</td></tr>`;
          }
          return `<tr><td>${escapeHtml(r.time)}</td><td>${escapeHtml(r.text)}</td></tr>`;
        })
        .join("");
      html += `<table class="evidence-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
    }

    const paras = card.content || [];
    html += paras.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    return html;
  }

  function openCardModal(cardId) {
    const card = CARD_MAP[cardId];
    if (!card) return;
    currentModalCardId = cardId;

    if (!state.readCards.includes(cardId)) {
      state.readCards.push(cardId);
      saveState(true);
      renderTopBar();
      renderLeftRail();
      if (state.activePanel === "collection") renderCollectionPanel();
    }

    const kickerMap = {
      public: "INITIAL SITE FINDING",
      location: "MANOR LOCATION EVIDENCE",
      archive: "MANOR DIGITAL ARCHIVE",
      confrontation: "CONFRONTATION CONFESSION"
    };

    const displayTitle = card.category === "public" ? cleanPublicTitle(card.title) : card.title;
    document.getElementById("modal-kicker").textContent = kickerMap[card.category] || "EVIDENCE";
    document.getElementById("modal-title").textContent = displayTitle;
    document.getElementById("modal-body").innerHTML = renderCardBodyHtml(card, false);

    document.getElementById("modal-footer").innerHTML = `
      <span style="font-size:0.78rem;color:var(--text-muted)">Click any painting to enlarge · Esc closes</span>
    `;

    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function unlockOrOpenCard(cardId) {
    const card = CARD_MAP[cardId];
    if (!card) return;
    if (state.unlockedCards.includes(cardId)) {
      openCardModal(cardId);
      return;
    }

    if (isInvestigationClosed()) {
      showToast("Investigation slots are locked! Review your Evidence Collection and complete your deduction.");
      return;
    }

    if (card.category === "location" && card.slot === "B") {
      const loc = DATA.locations.find((l) => l.id === card.locId);
      if (loc && !state.unlockedCards.includes(loc.cards.A.id)) {
        showToast(`Uncover "${loc.cards.A.shortLabel || loc.cards.A.title}" before uncovering "${card.shortLabel || card.title}".`);
        return;
      }
    }

    state.slotsUsed += 1;
    state.unlockedCards.push(cardId);
    if (!Array.isArray(state.slotHistory)) state.slotHistory = [];
    state.slotHistory.push({
      type: "card",
      cardId,
      clock: formatClock(state.slotsUsed)
    });

    if (state.slotsUsed >= state.maxSlots) {
      state.deductionLocked = true;
      state.act2Completed = true;
      state.act3Completed = true;
      showToast(`🕰️ ${getEndClock()} reached! All ${state.maxSlots} evidence slots are filled. Act 3 / Final Verdict is now unlocked!`);
    }
    window.RoseAudio.playClueUnlock();
    saveState();
    renderAll();
    openCardModal(cardId);
  }

  function openSyncAndHintsModal(focusHints = false) {
    const diff = getDifficulty(state.difficulty);
    currentModalCardId = null;

    if (focusHints) {
      document.getElementById("modal-kicker").textContent = `DETECTIVE ASSISTANCE · MAX ${MAX_HINTS} HINTS ALLOWED`;
      document.getElementById("modal-title").textContent = `Official Hint Cards (${state.unlockedHints.length}/${MAX_HINTS} Used · -1 pt each)`;

      let hintsBlock = "";
      if (!diff.allowHints) {
        hintsBlock = `<div class="card-box" style="padding:16px;border-color:var(--crimson)">
          <strong>🥀 Hardboiled Mode Active</strong>
          <p style="font-size:0.86rem;color:var(--text-muted);margin-top:4px">Official Hint Cards are sealed shut under Hardboiled rules.</p>
        </div>`;
      } else {
        const limitReached = state.unlockedHints.length >= MAX_HINTS;
        const hintsHtml = DATA.hints
          .map((h) => {
            const opened = state.unlockedHints.includes(h.id);
            return `<div class="card-box" style="padding:14px;margin-bottom:10px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
                <strong style="color:var(--gold-soft)">${escapeHtml(h.title)}</strong>
                ${
                  opened
                    ? `<span class="tab-badge">Unlocked</span>`
                    : `<button class="ctrl-btn" data-unlock-hint="${h.id}" ${limitReached ? "disabled" : ""}>💡 Unlock (-1 pt)</button>`
                }
              </div>
              ${
                opened
                  ? `<p style="margin-top:8px;color:#fffaf0;font-family:var(--font-serif)">${escapeHtml(h.text)}</p>
                     ${
                       h.isTimelineUnlock
                         ? `<div style="margin-top:10px"><button class="secondary-cta" style="padding:7px 14px;font-size:0.84rem" data-open-panel="collection" id="btn-goto-timeline-in-collection">🗂️ View Master Timeline in Evidence Collection →</button></div>`
                         : ""
                     }`
                  : ""
              }
            </div>`;
          })
          .join("");
        hintsBlock = `<div>
          <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px">Only ${MAX_HINTS} hints are allowed for this game (-1 point each).</p>
          ${hintsHtml}
        </div>`;
      }

      document.getElementById("modal-body").innerHTML = hintsBlock;
      document.getElementById("modal-footer").innerHTML = `<span></span>`;
      document.getElementById("modal-backdrop").classList.remove("hidden");
      return;
    }

    document.getElementById("modal-kicker").textContent = "DISPLAY · AUDIO · TEAM SYNC · CASE CONTROLS";
    document.getElementById("modal-title").textContent = "Settings";

    const displayAudioBlock = `
      <div class="card-box" style="padding:16px;margin-bottom:14px">
        <h3 style="margin-bottom:12px">🎛️ Display, Audio &amp; Story Controls</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
          <button class="ctrl-btn" style="justify-content:center;padding:10px 14px" id="btn-settings-view">
            ${state.view === "tv" ? "📺 Screen: TV / Projector" : "💻 Screen: Laptop / Desktop"}
          </button>
          <button class="ctrl-btn" style="justify-content:center;padding:10px 14px" id="btn-settings-audio">
            ${window.RoseAudio.isEnabled() ? "🔊 Music: ON" : "🔇 Music: OFF"}
          </button>
          <button class="ctrl-btn" style="justify-content:center;padding:10px 14px" id="btn-settings-fullscreen">
            ⛶ Toggle Fullscreen
          </button>
          <button class="ctrl-btn" style="justify-content:center;padding:10px 14px" id="btn-settings-prologue">
            📜 Re-read Opening Story
          </button>
        </div>
      </div>
    `;

    const syncSection = liveSync.available
      ? `<div class="card-box" style="padding:14px;margin-bottom:14px;border-color:var(--emerald)">
          <h3>🟢 Live Multi-Device Team Room Sync (Server Active)</h3>
          <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:10px">
            Enter the same 4-letter Room Code on your living-room TV and teammates' laptops on this LAN server to synchronize every unsealed card, timeline event, and worksheet live!
          </p>
          <div style="display:flex;gap:8px">
            <input id="input-room-code" type="text" maxlength="8" value="${escapeHtml(liveSync.roomCode || "ROSE")}"
              style="padding:8px 12px;border-radius:8px;border:1px solid var(--gold-bright);background:#120b07;color:#fffaf0;font-family:var(--font-mono);text-transform:uppercase;width:130px" />
            <button class="primary-cta" style="padding:8px 18px" id="btn-join-room">Connect Live Room</button>
          </div>
        </div>`
      : `<div class="card-box" style="padding:14px;margin-bottom:14px">
          <h3>🔗 Shareable Team Snapshot Code (Serverless)</h3>
          <p style="font-size:0.83rem;color:var(--text-muted);margin-bottom:10px">
            Running in standalone mode (run <code>python3 server.py</code> for automatic multi-device LAN sync). You can also copy or import a snapshot code anytime:
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="ctrl-btn" id="btn-copy-snapshot">📋 Copy Progress Code</button>
            <button class="ctrl-btn" id="btn-import-snapshot">📥 Import Progress Code</button>
          </div>
        </div>`;

    document.getElementById("modal-body").innerHTML = `
      ${displayAudioBlock}
      ${syncSection}
      <div class="card-box" style="padding:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <strong>Return to Title Screen / Reset Case</strong>
          <div style="font-size:0.8rem;color:var(--text-muted)">Change difficulty / turn allowance or clear progress for a fresh playthrough</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="ctrl-btn" id="btn-back-lobby">Title Screen</button>
          <button class="ctrl-btn" style="border-color:var(--crimson-bright);color:#fecdd3" id="btn-hard-reset">🗑️ Reset All</button>
        </div>
      </div>
    `;
    document.getElementById("modal-footer").innerHTML = `<span></span>`;
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  // ================= EVENT DELEGATION =================
  function playCoverOverviewVideo() {
    const frame = document.getElementById("cover-video-frame");
    if (!frame) return;
    const videoSrc = "assets/05_Video/case_overview.mp4";

    // Attempt to play real Creative asset if dropped in; otherwise display clean placeholder notice
    const vid = document.createElement("video");
    vid.src = videoSrc;
    vid.controls = true;
    vid.autoplay = true;
    vid.style.width = "100%";
    vid.style.height = "100%";
    vid.style.objectFit = "cover";

    vid.addEventListener("loadeddata", () => {
      frame.innerHTML = "";
      frame.appendChild(vid);
    });

    vid.addEventListener("error", () => {
      showToast("🎬 1–2 Min Case Overview Video Placeholder: Ready for Creative Lead's video file!");
    });
  }

  function bindEvents() {
    function onClick(id, fn) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", fn);
    }

    onClick("cover-audio-btn", () => {
      window.RoseAudio.toggleAmbient();
      renderAll();
    });

    onClick("btn-play-overview-video", playCoverOverviewVideo);

    onClick("btn-goto-setup", () => {
      state.onCover = false;
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-back-to-cover", () => {
      state.onCover = true;
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-cover-resume", () => {
      const saved = loadSavedState();
      if (saved) {
        state = saved;
        state.onCover = false;
        state.inPrologue = false;
        renderAll();
      }
    });

    onClick("welcome-audio-btn", () => {
      window.RoseAudio.toggleAmbient();
      renderAll();
    });

    document.querySelectorAll("[data-pick-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = btn.dataset.pickView;
        renderAll();
      });
    });

    onClick("btn-start-game", () => {
      const keepView = state.view;
      const keepDiff = state.difficulty;
      state = createDefaultState(keepDiff, keepView);
      state.onCover = false;
      state.started = true;
      state.inPrologue = true;
      state.prologueStage = 1;
      window.RoseAudio.playPianoMotif(false);
      saveState();
      renderAll();
      scrollToTopInstant();
    });

    // Prologue Navigation & Audio Controls (Stages 1, 2, 4, 5)
    [
      "prologue-audio-btn-1",
      "prologue-audio-btn-2",
      "prologue-audio-btn-4",
      "prologue-audio-btn-5"
    ].forEach((id) => {
      onClick(id, () => {
        window.RoseAudio.toggleAmbient();
        renderAll();
      });
    });

    function finishPrologueIntoManor() {
      clearUnmaskTimers();
      stopPrologueNarration();
      state.inPrologue = false;
      state.activePanel = "act1";
      setAct1Step(0);
      saveState();
      renderAll();
      scrollToTopInstant();
    }

    onClick("btn-gate-back", () => {
      state.started = false;
      state.onCover = false;
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-gate-next", () => {
      state.prologueStage = 2;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-letter-back", () => {
      state.prologueStage = 1;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-letter-next", () => {
      state.prologueStage = 4;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-hall-back", () => {
      stopPrologueNarration();
      state.prologueStage = 2;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-hall-next", () => {
      stopPrologueNarration();
      state.prologueStage = 5;
      state.unmaskIndex = 0;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-unmask-back", () => {
      clearUnmaskTimers();
      state.prologueStage = 4;
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-unmask-skip", () => {
      const seq = getUnmaskSequence();
      state.revealedMasks = seq.map((c) => c.id);
      state.completedDossiers = seq.map((c) => c.id);
      finishPrologueIntoManor();
    });

    onClick("btn-unmask-prev", () => {
      clearUnmaskTimers();
      if ((state.unmaskIndex || 0) <= 0) {
        state.prologueStage = 4;
      } else {
        state.unmaskIndex -= 1;
      }
      saveState(true);
      renderAll();
      scrollToTopInstant();
    });

    onClick("btn-unmask-next", () => {
      const nextBtn = document.getElementById("btn-unmask-next");
      if (nextBtn && nextBtn.disabled) return;
      clearUnmaskTimers();
      const seq = getUnmaskSequence();
      const idx = Math.max(0, Math.min(state.unmaskIndex || 0, seq.length - 1));
      if (idx >= seq.length - 1) {
        finishPrologueIntoManor();
      } else {
        state.unmaskIndex = idx + 1;
        saveState(true);
        renderAll();
        scrollToTopInstant();
      }
    });

    onClick("btn-toggle-narration", togglePrologueNarration);

    onClick("btn-toggle-transcript", () => {
      const drawer = document.getElementById("narration-transcript-drawer");
      const btn = document.getElementById("btn-toggle-transcript");
      if (!drawer || !btn) return;
      const isHidden = drawer.classList.toggle("hidden");
      btn.textContent = isHidden ? "📜 View Grand Hall Script" : "📜 Hide Grand Hall Script";
    });

    onClick("btn-resume-game", () => {
      const saved = loadSavedState();
      if (saved) {
        state = saved;
        state.onCover = false;
        state.inPrologue = false;
        renderAll();
      }
    });

    onClick("btn-home-title", () => {
      state.inPrologue = true;
      state.prologueStage = 1;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    onClick("btn-sync-menu", () => openSyncAndHintsModal(false));
    onClick("btn-open-hints", () => openSyncAndHintsModal(true));

    onClick("btn-modal-close", closeModal);
    onClick("modal-backdrop", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });

    onClick("btn-close-lightbox", closeArtLightbox);
    onClick("btn-lightbox-prev", () => stepLightboxGallery(-1));
    onClick("btn-lightbox-next", () => stepLightboxGallery(1));
    onClick("art-lightbox", (e) => {
      if (e.target.id === "art-lightbox" || e.target.classList.contains("art-lightbox-inner")) {
        closeArtLightbox();
      }
    });

    document.body.addEventListener("click", (e) => {
      const hscrollBtn = e.target.closest("[data-hscroll-target]");
      if (hscrollBtn) {
        const track = document.getElementById(hscrollBtn.dataset.hscrollTarget);
        const dir = parseInt(hscrollBtn.dataset.hscrollDir, 10) || 1;
        if (track && typeof track.scrollBy === "function") {
          track.scrollBy({ left: dir * 340, behavior: "smooth" });
        }
        return;
      }

      const toggleTestimonyEl = e.target.closest("[data-toggle-testimony]");
      if (toggleTestimonyEl) {
        const cid = toggleTestimonyEl.dataset.toggleTestimony;
        const track = document.getElementById("testimonies-horiz-track");
        const prevLeft = track ? track.scrollLeft : 0;
        if (!Array.isArray(state.heardTestimonies)) state.heardTestimonies = [];
        if (state.activeTestimonyCharId === cid) {
          state.activeTestimonyCharId = null;
        } else {
          state.activeTestimonyCharId = cid;
          if (!state.heardTestimonies.includes(cid)) {
            state.heardTestimonies.push(cid);
          }
          window.RoseAudio.playClueUnlock();
        }
        saveState(true);
        renderAct1Panel();
        const newTrack = document.getElementById("testimonies-horiz-track");
        if (newTrack && prevLeft > 0) newTrack.scrollLeft = prevLeft;
        return;
      }

      const toggleBioEl = e.target.closest("[data-toggle-char-bio]");
      if (toggleBioEl) {
        const cid = toggleBioEl.dataset.toggleCharBio;
        if (!Array.isArray(state.expandedCharBios)) state.expandedCharBios = [];
        const pos = state.expandedCharBios.indexOf(cid);
        if (pos >= 0) state.expandedCharBios.splice(pos, 1);
        else state.expandedCharBios.push(cid);
        saveState(true);
        renderCharactersPanel();
        return;
      }

      const collapseBtn = e.target.closest("[data-toggle-act-collapse]");
      if (collapseBtn) {
        if (collapseBtn.disabled) return;
        const actId = collapseBtn.dataset.toggleActCollapse;
        if (!Array.isArray(state.collapsedActs)) state.collapsedActs = [];
        const pos = state.collapsedActs.indexOf(actId);
        if (pos >= 0) state.collapsedActs.splice(pos, 1);
        else state.collapsedActs.push(actId);
        saveState(true);
        renderLeftRail();
        return;
      }

      const galleryEl = e.target.closest("[data-gallery-group]");
      if (galleryEl && galleryEl.dataset.galleryGroup === "passages") {
        const idx = parseInt(galleryEl.dataset.galleryIndex, 10) || 0;
        const items = DATA.manorScenes.map((sc) => ({
          src: sc.src,
          caption: `${sc.title}: ${sc.note}`
        }));
        const picked = items[idx] || items[0];
        if (picked) openArtLightbox(picked.src, picked.caption, items, idx);
        return;
      }

      if (galleryEl && galleryEl.dataset.galleryGroup === "maps") {
        const idx = parseInt(galleryEl.dataset.galleryIndex, 10) || 0;
        const items = (DATA.atlasMaps || []).map((m) => ({
          src: m.src,
          caption: `${m.title} — ${m.subtitle}`
        }));
        const picked = items[idx] || items[0];
        if (picked) openArtLightbox(picked.src, picked.caption, items, idx);
        return;
      }

      const topStageBtn = e.target.closest("[data-top-stage]");
      if (topStageBtn) {
        if (topStageBtn.disabled) return;
        navigateToTopStage(topStageBtn.dataset.topStage);
        return;
      }

      const openPanelBtn = e.target.closest("[data-open-panel]");
      if (openPanelBtn) {
        const targetPanel = openPanelBtn.dataset.openPanel;
        if (targetPanel === "manor" && !state.act1Completed) {
          showToast("Please complete Act 1 first.");
          return;
        }
        if (targetPanel === "deduction" && !state.act2Completed) {
          showToast("Please complete Act 2 first.");
          return;
        }
        if (targetPanel === "verdict" && !state.indictmentSubmitted) {
          showToast("Submit your Final Verdict first to unlock The Full Story.");
          return;
        }
        closeModal();
        state.activePanel = targetPanel;
        saveState(true);
        renderAll();
        scrollToTopInstant();
        return;
      }

      const act1GotoBtn = e.target.closest("[data-act1-goto]");
      if (act1GotoBtn) {
        const nextStep = parseInt(act1GotoBtn.dataset.act1Goto, 10) || 0;
        state.activePanel = "act1";
        setAct1Step(nextStep);
        saveState();
        renderAll();
        scrollToTopInstant();
        return;
      }

      const act1JumpBtn = e.target.closest("[data-act1-jump]");
      if (act1JumpBtn) {
        const jumpStep = parseInt(act1JumpBtn.dataset.act1Jump, 10) || 0;
        const maxAllowed = state.act1Completed ? 6 : state.act1MaxStep || 0;
        if (jumpStep <= maxAllowed) {
          state.activePanel = "act1";
          setAct1Step(jumpStep);
          saveState(true);
          renderAll();
          scrollToTopInstant();
        }
        return;
      }

      const act2GotoBtn = e.target.closest("[data-act2-goto]");
      if (act2GotoBtn) {
        const nextStep = parseInt(act2GotoBtn.dataset.act2Goto, 10) || 0;
        state.activePanel = "manor";
        setAct2Step(nextStep);
        saveState();
        renderAll();
        scrollToTopInstant();
        return;
      }

      const act2JumpBtn = e.target.closest("[data-act2-jump]");
      if (act2JumpBtn && state.act1Completed) {
        const jumpStep = parseInt(act2JumpBtn.dataset.act2Jump, 10) || 0;
        const maxAllowed = state.act2Completed ? 1 : state.act2MaxStep || 0;
        if (jumpStep <= maxAllowed) {
          state.activePanel = "manor";
          setAct2Step(jumpStep);
          saveState(true);
          renderAll();
          scrollToTopInstant();
        }
        return;
      }

      if (e.target.closest("#btn-complete-act1")) {
        DATA.publicCards.forEach((c) => {
          if (!state.readCards.includes(c.id)) state.readCards.push(c.id);
        });
        state.readTestimonies = true;
        state.act1MaxStep = 6;
        state.act1Completed = true;
        state.activePanel = "manor";
        setAct2Step(0);
        window.RoseAudio.playClueUnlock();
        saveState();
        renderAll();
        scrollToTopInstant();
        showToast("Act 1 Complete! Act 2 is now unlocked.");
        return;
      }

      if (e.target.closest("#btn-complete-act2")) {
        state.deductionLocked = true;
        state.act2MaxStep = 1;
        state.act2Completed = true;
        state.act3Completed = true;
        state.act4Step = 0;
        state.verdictQuestionIdx = 0;
        state.activePanel = "deduction";
        window.RoseAudio.playClueUnlock();
        saveState();
        renderAll();
        scrollToTopInstant();
        showToast("Act 2 Complete! Evidence slots locked. Act 3 / Final Verdict is now unlocked.");
        return;
      }

      const verdictQBtn = e.target.closest("[data-verdict-q]");
      if (verdictQBtn) {
        const targetIdx = parseInt(verdictQBtn.dataset.verdictQ, 10);
        if (!Number.isNaN(targetIdx)) {
          state.verdictQuestionIdx = Math.max(0, Math.min(3, targetIdx));
          saveState(true);
          renderDeductionPanel();
        }
        return;
      }

      if (e.target.closest("[data-verdict-next]")) {
        const btn = e.target.closest("[data-verdict-next]");
        if (btn && btn.disabled) return;
        state.verdictQuestionIdx = Math.min(3, (state.verdictQuestionIdx || 0) + 1);
        saveState(true);
        renderDeductionPanel();
        return;
      }

      const act4GotoBtn = e.target.closest("[data-act4-goto]");
      if (act4GotoBtn) {
        state.act4Step = parseInt(act4GotoBtn.dataset.act4Goto, 10) || 0;
        state.activePanel = "deduction";
        saveState(true);
        renderAll();
        scrollToTopInstant();
        return;
      }

      const hallSceneEl = e.target.closest("[data-pick-hall-scene]");
      if (hallSceneEl) {
        state.hallSceneId = hallSceneEl.dataset.pickHallScene;
        renderPrologue();
        return;
      }

      const unmaskJumpEl = e.target.closest("[data-unmask-jump]");
      if (unmaskJumpEl) {
        if (unmaskJumpEl.disabled) return;
        clearUnmaskTimers();
        state.unmaskIndex = parseInt(unmaskJumpEl.dataset.unmaskJump, 10) || 0;
        saveState(true);
        renderUnmaskStage();
        scrollToTopInstant();
        return;
      }

      const diffEl = e.target.closest("[data-pick-diff]");
      if (diffEl) {
        state.difficulty = diffEl.dataset.pickDiff;
        state.maxSlots = getDifficulty(state.difficulty).slots;
        renderWelcome();
        return;
      }

      const zoomEl = e.target.closest("[data-zoom-src]");
      if (zoomEl) {
        e.stopPropagation();
        openArtLightbox(zoomEl.dataset.zoomSrc, zoomEl.dataset.zoomCap);
        return;
      }

      const openCardEl = e.target.closest("[data-open-card]");
      if (openCardEl) {
        openCardModal(openCardEl.dataset.openCard);
        return;
      }

      const cardActionEl = e.target.closest("[data-card-action]");
      if (cardActionEl) {
        unlockOrOpenCard(cardActionEl.dataset.cardAction);
        return;
      }

      if (e.target.closest("#btn-reopen-act2")) {
        if (state.slotsUsed < state.maxSlots && !state.indictmentSubmitted) {
          state.deductionLocked = false;
          state.activePanel = "manor";
          setAct2Step(1);
          saveState();
          renderAll();
          scrollToTopInstant();
          showToast("Resumed Act 2 Investigation with your remaining evidence slots!");
        }
        return;
      }

      if (e.target.closest("#btn-submit-indictment")) {
        const btn = e.target.closest("#btn-submit-indictment");
        if (btn && btn.disabled) return;
        const sheet = document.getElementById("verdict-letter-sheet");
        if (sheet && !sheet.classList.contains("is-stamped")) {
          sheet.classList.add("is-stamped");
          window.RoseAudio.playClueUnlock();
          setTimeout(() => submitFinalIndictment(), 720);
        } else {
          submitFinalIndictment();
        }
        return;
      }

      const moralEl = e.target.closest("[data-moral-pick]");
      if (moralEl) {
        state.moralChoice = moralEl.dataset.moralPick;
        saveState();
        renderVerdictPanel();
        return;
      }

      const delNoteEl = e.target.closest("[data-del-note]");
      if (delNoteEl) {
        state.teamNotes = state.teamNotes.filter((n) => n.id !== delNoteEl.dataset.delNote);
        saveState();
        renderCollectionPanel();
        return;
      }

      const hintEl = e.target.closest("[data-unlock-hint]");
      if (hintEl) {
        const hid = hintEl.dataset.unlockHint;
        if (!state.unlockedHints.includes(hid)) {
          if (state.unlockedHints.length >= MAX_HINTS) {
            showToast(`Only ${MAX_HINTS} hints are allowed for this game!`);
            return;
          }
          state.unlockedHints.push(hid);
          window.RoseAudio.playClueUnlock();
          saveState();
          renderAll();
          const modalOpen = !document.getElementById("modal-backdrop").classList.contains("hidden");
          if (modalOpen) openSyncAndHintsModal(true);
        }
        return;
      }

      if (e.target.closest("#btn-join-room")) {
        const inp = document.getElementById("input-room-code");
        if (inp) joinLiveRoom(inp.value);
        closeModal();
        renderTopBar();
        return;
      }

      if (e.target.closest("#btn-copy-snapshot")) {
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
        navigator.clipboard?.writeText(encoded);
        showToast("Copied team snapshot code to clipboard!");
        return;
      }

      if (e.target.closest("#btn-import-snapshot")) {
        const raw = window.prompt("Paste your teammate's snapshot code:");
        if (raw) {
          try {
            const parsed = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
            if (parsed && Array.isArray(parsed.unlockedCards)) {
              const base = createDefaultState(parsed.difficulty || "standard", state.view);
              state = { ...base, ...parsed, view: state.view };
              saveState();
              closeModal();
              renderAll();
              showToast("Team progress imported!");
            }
          } catch (_) {
            showToast("Invalid snapshot code.");
          }
        }
        return;
      }

      if (e.target.closest("#btn-settings-view")) {
        state.view = state.view === "laptop" ? "tv" : "laptop";
        saveState(true);
        renderAll();
        openSyncAndHintsModal(false);
        return;
      }

      if (e.target.closest("#btn-settings-audio")) {
        window.RoseAudio.toggleAmbient();
        renderAll();
        openSyncAndHintsModal(false);
        return;
      }

      if (e.target.closest("#btn-settings-fullscreen")) {
        toggleFullscreen();
        return;
      }

      if (e.target.closest("#btn-settings-prologue")) {
        closeModal();
        state.inPrologue = true;
        state.prologueStage = 1;
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (e.target.closest("#btn-back-lobby")) {
        state.started = false;
        state.onCover = true;
        closeModal();
        renderAll();
        return;
      }

      if (e.target.closest("#btn-hard-reset")) {
        const keepView = state.view;
        const keepDiff = state.difficulty;
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState(keepDiff, keepView);
        closeModal();
        renderAll();
        return;
      }
    });

    document.body.addEventListener("input", (e) => {
      if (e.target.dataset && e.target.dataset.scratchWho) {
        const who = e.target.dataset.scratchWho;
        const field = e.target.dataset.scratchField;
        if (!state.scratchpad) state.scratchpad = {};
        if (!state.scratchpad[who]) state.scratchpad[who] = { num: "", note: "" };
        state.scratchpad[who][field] = e.target.value;
        saveState();
      }
    });

    document.body.addEventListener("change", (e) => {
      if (e.target.dataset.indKiller) {
        const kid = e.target.dataset.indKiller;
        if (!Array.isArray(state.indictment.q1_killers)) state.indictment.q1_killers = [];
        if (e.target.checked) {
          if (state.indictment.q1_killers.length >= 2) {
            e.target.checked = false;
            showToast("You can select up to 2 names for Question 1A.");
            return;
          }
          if (!state.indictment.q1_killers.includes(kid)) state.indictment.q1_killers.push(kid);
        } else {
          state.indictment.q1_killers = state.indictment.q1_killers.filter((x) => x !== kid);
        }
        saveState();
        renderDeductionPanel();
        return;
      }

      if (e.target.dataset.indField) {
        state.indictment[e.target.dataset.indField] = e.target.value;
        saveState();
        renderDeductionPanel();
        return;
      }
    });

    document.body.addEventListener("submit", (e) => {
      if (e.target.id === "form-add-note") {
        e.preventDefault();
        const tInp = document.getElementById("note-time-input");
        const txtInp = document.getElementById("note-text-input");
        const text = (txtInp.value || "").trim();
        if (!text) return;
        state.teamNotes.push({
          id: "n_" + Date.now(),
          time: (tInp.value || "NOTE").trim(),
          text
        });
        tInp.value = "";
        txtInp.value = "";
        saveState();
        renderCollectionPanel();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      const lightboxOpen = !document.getElementById("art-lightbox").classList.contains("hidden");
      const modalOpen = !document.getElementById("modal-backdrop").classList.contains("hidden");

      if (e.key === "Escape") {
        if (lightboxOpen) {
          closeArtLightbox();
          return;
        }
        if (modalOpen) {
          closeModal();
          return;
        }
      }

      if (lightboxOpen && lightboxGallery.items && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        stepLightboxGallery(e.key === "ArrowLeft" ? -1 : 1);
        return;
      }

      if (!lightboxOpen && !modalOpen && state.started && !state.inPrologue) {
        const stageMap = {
          "1": "act1",
          "2": "act2",
          "3": "act4",
          "4": "verdict"
        };
        if (stageMap[e.key]) {
          navigateToTopStage(stageMap[e.key]);
        } else if (e.key === "f" || e.key === "F") {
          toggleFullscreen();
        }
      }
    });
  }

  function submitFinalIndictment() {
    const ans = state.indictment;
    const killers = Array.isArray(ans.q1_killers) ? ans.q1_killers : [];
    if (killers.length === 0 || !ans.q1_accomplice || !ans.q2_mask || !ans.q3) {
      showToast("Please answer all 4 questions before stamping and submitting your Final Verdict!");
      return;
    }
    state.deductionLocked = true;
    state.act1Completed = true;
    state.act2Completed = true;
    state.act3Completed = true;
    state.act4Step = 1;
    state.indictmentSubmitted = true;
    state.activePanel = "verdict";
    window.RoseAudio.playPianoMotif(true);
    saveState();
    renderAll();
    scrollToTopInstant();
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
    currentModalCardId = null;
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // ================= WARM CANDLELIT STORM RAIN CANVAS =================
  function initRainCanvas() {
    const canvas = document.getElementById("rain-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const drops = Array.from({ length: 70 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 12 + Math.random() * 20,
      speed: 3.5 + Math.random() * 4.5,
      alpha: 0.06 + Math.random() * 0.14
    }));

    function frame() {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const d of drops) {
        ctx.strokeStyle = `rgba(232, 208, 172, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2.5, d.y + d.len);
        ctx.stroke();
        d.y += d.speed;
        d.x -= 0.4;
        if (d.y > h) {
          d.y = -25;
          d.x = Math.random() * w;
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ================= BOOTSTRAP =================
  initRainCanvas();
  bindEvents();
  checkLiveServer().then(() => renderAll());
  renderAll();
})();
