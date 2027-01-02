// Rose Manor: Death of the Gardener — 4-Stage Party Deduction Engine
(function () {
  const DATA = window.ROSE_MANOR_DATA;
  const STORAGE_KEY = "rose_manor_party_v2";
  const SUSPECT_IDS = ["red", "white", "black", "yellow", "blue", "pink"];
  const IRONCLAD_IDS = DATA.cards.filter((c) => c.ironclad).map((c) => c.id);

  const CARD_BY_ID = {};
  DATA.cards.forEach((c) => (CARD_BY_ID[c.id] = c));
  const CHAR_BY_ID = {};
  DATA.characters.forEach((c) => (CHAR_BY_ID[c.id] = c));

  function createDefaultState(view = "laptop") {
    return {
      screen: "home", // 'home' | 'rules' | 'game'
      activeTab: "public", // 'public' | 'investigate' | 'flipped' | 'accusation'
      publicSubTab: "letter", // 'letter' | 'envelopes' | 'case' | 'cctv' | 'maps' | 'schedule' | 'characters'
      stage: 0, // 0 = opening public review before Stage 1; 1..4 = investigation stages; 5 = accusation unlocked
      pointsLeft: 0,
      flippedIds: [],
      openedEnvelopes: [],
      compareIds: [], // up to 2 items: 'card:<id>' or 'char:<id>'
      view,
      // Accusation flow
      accPhase: "speech", // 'speech' | 'vote' | 'quiz' | 'ending' | 'truth' | 'envelope_choice' | 'review'
      votes: { red: 0, white: 0, black: 0, yellow: 0, blue: 0, pink: 0 },
      accusedId: null,
      quizIndex: 0,
      quizAnswers: [], // array of selected option indices
      endingId: null,
      envelopeChoiceId: null,
      updatedAt: Date.now()
    };
  }

  let state = createDefaultState();
  let speechTimerInterval = null;
  let speechSeconds = 60;
  let countdownInterval = null;

  function saveState() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.flippedIds)) {
        return { ...createDefaultState(parsed.view || "laptop"), ...parsed };
      }
    } catch (_) {}
    return null;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.3s ease";
      setTimeout(() => el.remove(), 320);
    }, 2400);
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ================= FORENSIC SVGs (FINGERPRINTS, EARRING, SCALES, WAVEFORM) =================
  function renderFingerprintSvg(fpId, color = "#e8be74", size = 44) {
    // 7 visually distinct ridge patterns; White (fp_white) matches Pillbox, Pink (fp_pink) matches Tool Shed
    const patterns = {
      fp_red: `
        <path d="M12,38 Q22,12 32,38" />
        <path d="M8,34 Q22,6 36,34" />
        <path d="M16,40 Q22,20 28,40" />
        <path d="M6,26 Q22,2 38,26" />
        <path d="M19,40 Q22,28 25,40" />`,
      fp_white: `
        <ellipse cx="22" cy="21" rx="4.5" ry="6.5" />
        <ellipse cx="22" cy="21" rx="8.5" ry="11.5" />
        <path d="M9,35 C8,18 13,6 22,6 C31,6 36,18 35,35" />
        <path d="M14,39 C17,33 27,33 30,39" />
        <path d="M6,28 C6,10 13,3 22,3 C31,3 38,10 38,28" />`,
      fp_black: `
        <path d="M6,32 Q22,22 38,32" />
        <path d="M6,26 Q22,15 38,26" />
        <path d="M7,20 Q22,8 37,20" />
        <path d="M9,14 Q22,3 35,14" />
        <path d="M8,38 Q22,30 36,38" />`,
      fp_yellow: `
        <path d="M10,38 C10,16 20,10 28,16 C34,21 32,34 22,34 C16,34 15,24 21,21 C26,19 28,26 24,29" />
        <path d="M6,32 C6,10 18,4 31,11 C38,16 38,32 30,39" />
        <path d="M14,40 C19,38 25,38 29,40" />`,
      fp_blue: `
        <path d="M34,38 C34,16 24,10 16,16 C10,21 12,34 22,34 C28,34 29,24 23,21 C18,19 16,26 20,29" />
        <path d="M38,32 C38,10 26,4 13,11 C6,16 6,32 14,39" />
        <path d="M15,40 C20,38 25,38 30,40" />`,
      fp_pink: `
        <path d="M7,36 L22,12 L37,36" />
        <path d="M11,39 L22,19 L33,39" />
        <path d="M16,40 L22,27 L28,40" />
        <path d="M6,28 L22,5 L38,28" />
        <line x1="22" y1="27" x2="22" y2="41" />`,
      fp_housekeeper: `
        <circle cx="22" cy="22" r="3" />
        <path d="M14,22 A8,8 0 1,1 30,22" />
        <path d="M10,26 A12,12 0 1,1 34,26" />
        <path d="M7,32 A16,16 0 1,1 37,32" />
        <path d="M13,38 Q22,32 31,38" />`
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="Fingerprint ${fpId}">
      ${patterns[fpId] || patterns.fp_red}
    </svg>`;
  }

  function renderEarringSvg(size = 56) {
    // Identical silver 5-petal small flower earring used in BOTH White Mask lining AND Blue Rose's sewing kit
    return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" fill="none" aria-label="Silver small flower earring">
      <path d="M30,8 C36,8 39,14 34,20" stroke="#cfd8e3" stroke-width="2.2" stroke-linecap="round"/>
      <g transform="translate(30,34)" fill="#dfe6ee" stroke="#9aa7b8" stroke-width="1.3">
        <ellipse cx="0" cy="-9" rx="4.2" ry="6.5"/>
        <ellipse cx="8.5" cy="-2.8" rx="4.2" ry="6.5" transform="rotate(72 8.5 -2.8)"/>
        <ellipse cx="5.2" cy="7.3" rx="4.2" ry="6.5" transform="rotate(144 5.2 7.3)"/>
        <ellipse cx="-5.2" cy="7.3" rx="4.2" ry="6.5" transform="rotate(216 -5.2 7.3)"/>
        <ellipse cx="-8.5" cy="-2.8" rx="4.2" ry="6.5" transform="rotate(288 -8.5 -2.8)"/>
        <circle cx="0" cy="0" r="3.4" fill="#ffffff" stroke="#7d8a9c"/>
      </g>
    </svg>`;
  }

  function renderDiagram(diagramId) {
    if (!diagramId) return "";
    switch (diagramId) {
      case "scale_scarf_05mm":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 120" fill="none">
            <rect x="0" y="0" width="420" height="120" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">FORENSIC CLOSE-UP · NECK LIGATURE MARK + COPPER FLECKS</text>
            <rect x="16" y="36" width="388" height="32" rx="4" fill="#2d1c16" stroke="#634535"/>
            ${Array.from({ length: 24 }, (_, i) => {
              const x = 28 + i * 15;
              return `<line x1="${x}" y1="39" x2="${x + 7}" y2="65" stroke="#c77a42" stroke-width="2.2"/>`;
            }).join("")}
            <circle cx="105" cy="52" r="2.2" fill="#f3b268"/><circle cx="240" cy="48" r="2.2" fill="#f3b268"/><circle cx="315" cy="56" r="2.2" fill="#f3b268"/>
            <line x1="28" y1="88" x2="103" y2="88" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="28" y1="82" x2="28" y2="94" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="43" y1="84" x2="43" y2="92" stroke="#f0dbb3" stroke-width="1.2"/>
            <line x1="58" y1="84" x2="58" y2="92" stroke="#f0dbb3" stroke-width="1.2"/>
            <line x1="73" y1="84" x2="73" y2="92" stroke="#f0dbb3" stroke-width="1.2"/>
            <line x1="88" y1="84" x2="88" y2="92" stroke="#f0dbb3" stroke-width="1.2"/>
            <line x1="103" y1="82" x2="103" y2="94" stroke="#f0dbb3" stroke-width="1.6"/>
            <text x="116" y="92" fill="#f0dbb3" font-size="12" font-family="monospace">Spiral pitch: 0.5 mm (copper dust in grooves)</text>
            <text x="16" y="111" fill="#c5b49c" font-size="10.5" font-family="sans-serif">Also noted: Needle puncture on left neck · Top two collar buttons unbuttoned</text>
          </svg>
        </div>`;

      case "bronze_mask_strap":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 96" fill="none">
            <rect x="0" y="0" width="420" height="96" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">MASK STRAP WEAVE · DIAMOND-LATTICE METAL BRAID</text>
            <g stroke="#b8986b" stroke-width="1.6">
              ${Array.from({ length: 14 }, (_, i) => {
                const x = 20 + i * 26;
                return `<polygon points="${x},54 ${x + 13},40 ${x + 26},54 ${x + 13},68" fill="rgba(184,152,107,0.12)"/>`;
              }).join("")}
            </g>
            <text x="16" y="86" fill="#c5b49c" font-size="11" font-family="sans-serif">Lead residue inside forehead dent (did not penetrate) · Small round hole in west glass pane</text>
          </svg>
        </div>`;

      case "new_gloves_thorn":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 155" fill="none">
            <rect x="0" y="0" width="420" height="155" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">TURNED-OUT RIGHT GLOVE · GIFT CARD</text>
            <rect x="18" y="34" width="175" height="106" rx="10" fill="#231914" stroke="#5b4331"/>
            <path d="M96,118 L106,66 L116,118 Z" fill="#6b3022" stroke="#d99768" stroke-width="1.4"/>
            <circle cx="106" cy="64" r="5" fill="#82c985" opacity="0.85"/>
            <ellipse cx="128" cy="66" rx="5" ry="3" fill="#e8be74"/>
            <circle cx="122" cy="66" r="2.5" fill="#e8be74"/>
            <text x="28" y="132" fill="#c5b49c" font-size="10" font-family="monospace">Rose thorn + sap (ant unharmed)</text>
            <rect x="214" y="38" width="188" height="98" rx="6" fill="#f3e7cf" stroke="#cfa156" stroke-width="1.5"/>
            <text x="230" y="72" fill="#2b1b12" font-size="13" font-family="Georgia,serif" font-style="italic">“May the blossoms</text>
            <text x="230" y="92" fill="#2b1b12" font-size="13" font-family="Georgia,serif" font-style="italic">flourish.”</text>
            <text x="330" y="120" fill="#2f5fa8" font-size="13" font-family="Georgia,serif" font-weight="bold">— Blue</text>
          </svg>
        </div>`;

      case "greenhouse_floor_map":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 130" fill="none">
            <rect x="0" y="0" width="420" height="130" rx="8" fill="#131c22"/>
            <text x="16" y="22" fill="#9ce6cb" font-size="11" font-family="monospace">23:00–23:05 MISTING SPRINKLERS · DRY / WET BOUNDARY</text>
            <rect x="16" y="34" width="388" height="82" rx="6" fill="#1c2a33" stroke="#3c5e72"/>
            <ellipse cx="220" cy="74" rx="82" ry="26" fill="#3a2c21" stroke="#cfa156" stroke-dasharray="4 3"/>
            <text x="164" y="78" fill="#f0dbb3" font-size="11" font-family="monospace">DRY GRAVEL (UNDER BODY)</text>
            <g fill="#7bb6d4" opacity="0.85">
              <ellipse cx="48" cy="74" rx="6" ry="3"/><ellipse cx="68" cy="68" rx="6" ry="3"/>
              <ellipse cx="88" cy="74" rx="6" ry="3"/><ellipse cx="108" cy="68" rx="6" ry="3"/>
              <ellipse cx="108" cy="84" rx="6" ry="3"/><ellipse cx="88" cy="88" rx="6" ry="3"/>
              <ellipse cx="68" cy="84" rx="6" ry="3"/><ellipse cx="48" cy="88" rx="6" ry="3"/>
            </g>
            <text x="26" y="52" fill="#9ce6cb" font-size="10" font-family="monospace">Small shoeprints in &amp; out (on WET gravel)</text>
          </svg>
        </div>`;

      case "study_wine_note":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 90" fill="none">
            <rect x="0" y="0" width="420" height="90" rx="8" fill="#17100b"/>
            <rect x="18" y="14" width="384" height="62" rx="6" fill="#f3e7cf" stroke="#cfa156"/>
            <text x="34" y="42" fill="#2b1b12" font-size="14" font-family="Georgia,serif" font-style="italic">“10:15 PM, to the Gardener.”</text>
            <text x="330" y="64" fill="#b31d2c" font-size="14" font-family="Georgia,serif" font-weight="bold">— Red</text>
          </svg>
        </div>`;

      case "botanical_nightbell":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 155" fill="none">
            <rect x="0" y="0" width="420" height="155" rx="8" fill="#f2e6cf" stroke="#cfa156" stroke-width="1.5"/>
            <text x="20" y="28" fill="#5e3a20" font-size="11" font-family="monospace">BOTANICAL ATLAS · PAGE 114</text>
            <text x="20" y="54" fill="#22150c" font-size="20" font-family="Georgia,serif" font-weight="bold">Nightbell</text>
            <text x="20" y="72" fill="#6b513b" font-size="12" font-family="Georgia,serif" font-style="italic">Campanula noctis</text>
            <text x="20" y="98" fill="#2b1b12" font-size="12" font-family="sans-serif">• Toxic sap, completely tasteless when mixed in wine.</text>
            <text x="20" y="118" fill="#2b1b12" font-size="12" font-family="sans-serif">• Onset delayed by 1 full hour after ingestion:</text>
            <text x="28" y="136" fill="#8f1826" font-size="12" font-family="sans-serif" font-weight="bold">First crimson rash, followed by deep coma.</text>
            <ellipse cx="386" cy="26" rx="14" ry="8" fill="#c92439" opacity="0.72" transform="rotate(-18 386 26)"/>
            <text x="328" y="48" fill="#8f1826" font-size="9.5" font-family="monospace">Lipstick smudge</text>
          </svg>
        </div>`;

      case "rooftop_ammo":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 82" fill="none">
            <rect x="0" y="0" width="420" height="82" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">ROOFTOP RECOVERED AMMUNITION</text>
            <rect x="18" y="34" width="120" height="34" rx="6" fill="rgba(179,29,44,0.28)" stroke="#d93848"/>
            <text x="30" y="55" fill="#ffb8bf" font-size="11" font-family="monospace">1× LIVE (SPENT)</text>
            <rect x="150" y="34" width="250" height="34" rx="6" fill="rgba(207,161,86,0.12)" stroke="#cfa156"/>
            <text x="164" y="55" fill="#f0dbb3" font-size="11" font-family="monospace">7× BLANKS REMAINING IN MAGAZINE</text>
          </svg>
        </div>`;

      case "balcony_cufflink":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 82" fill="none">
            <rect x="0" y="0" width="420" height="82" rx="8" fill="#17100b"/>
            <circle cx="52" cy="41" r="24" fill="#d9ad5b" stroke="#fff0cc" stroke-width="2"/>
            <text x="43" y="49" fill="#21140b" font-size="24" font-family="Georgia,serif" font-weight="bold">A</text>
            <text x="92" y="36" fill="#f0dbb3" font-size="13" font-family="Georgia,serif">Gold cufflink engraved with “A” (Ashford)</text>
            <text x="92" y="56" fill="#c5b49c" font-size="11" font-family="monospace">Found beside crowbar &amp; 2 missing stone planters</text>
          </svg>
        </div>`;

      case "toolshed_blood_fp":
        return `<div class="diagram-plate">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="padding:8px;border-radius:8px;background:rgba(179,29,44,0.2);border:1px solid #d93848">
                ${renderFingerprintSvg("fp_pink", "#ff6b78", 54)}
              </div>
              <div>
                <div style="font-family:var(--font-mono);font-size:0.74rem;color:#ff9aa4">BLOODY FINGERPRINT ON SHARD</div>
                <div style="font-size:0.86rem;color:var(--text-muted)">Compare with Character Cards</div>
              </div>
            </div>
            <div style="padding:10px 14px;border-radius:8px;background:#f2e6cf;color:#21140b;font-family:var(--font-mono);font-size:0.84rem;font-weight:700">
              CABINET ALARM · 22:47
            </div>
          </div>
        </div>`;

      case "pillbox_biometric":
        return `<div class="diagram-plate">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:12px">
              <div style="padding:8px;border-radius:8px;background:rgba(45,157,120,0.18);border:1px solid #9ce6cb">
                ${renderFingerprintSvg("fp_white", "#9ce6cb", 54)}
              </div>
              <div>
                <div style="font-family:var(--font-mono);font-size:0.74rem;color:#9ce6cb">SAVED BIOMETRIC PRINT</div>
                <div style="font-size:0.86rem;color:var(--text-muted)">Same finger opened both times</div>
              </div>
            </div>
            <div style="padding:10px 14px;border-radius:8px;background:#0e1b18;border:1px solid #2d9d78;color:#9ce6cb;font-family:var(--font-mono);font-size:0.84rem">
              OPENED: 22:43<br/>OPENED: 22:51<br/><span style="color:#ff8590">23:30 DOSE: RED TABLETS (FULL)</span>
            </div>
          </div>
        </div>`;

      case "white_mask_earring":
        return `<div class="diagram-plate">
          <div style="display:grid;grid-template-columns:1fr auto;gap:14px;align-items:center">
            <div>
              <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--gold);margin-bottom:6px">STRAP HOLES &amp; LINING DETAIL</div>
              <svg viewBox="0 0 260 56" fill="none">
                <rect x="6" y="18" width="248" height="20" rx="10" fill="#2c1e16" stroke="#cfa156"/>
                <circle cx="48" cy="28" r="3.5" fill="#0b0705" stroke="#8f7d66"/>
                <circle cx="96" cy="28" r="5" fill="#e8be74"/>
                <circle cx="144" cy="28" r="3.5" fill="#0b0705" stroke="#8f7d66"/>
                <circle cx="192" cy="28" r="3.5" fill="#0b0705" stroke="#8f7d66"/>
                <circle cx="234" cy="28" r="5.5" fill="#0b0705" stroke="#d93848" stroke-width="2"/>
                <text x="72" y="12" fill="#e8be74" font-size="9.5" font-family="monospace">2nd (Buckled)</text>
                <text x="180" y="52" fill="#ff9aa4" font-size="9.5" font-family="monospace">Last (Most worn)</text>
              </svg>
            </div>
            <div style="text-align:center;padding:8px 12px;border-radius:10px;background:rgba(207,161,86,0.1);border:1px solid var(--border-strong)">
              ${renderEarringSvg(54)}
              <div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--gold-soft)">Snagged in lining</div>
            </div>
          </div>
        </div>`;

      case "access_log_table":
        return `<div class="diagram-plate">
          <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--gold);margin-bottom:8px">MANOR RFID ACCESS LOG · CORRIDOR STILL: 22:45</div>
          <table class="data-table" style="margin-top:0;font-size:0.84rem">
            <thead><tr><th>Time</th><th>Mask Chip</th><th>Location</th></tr></thead>
            <tbody>
              <tr><td>22:28</td><td style="color:#7ab0ff">Blue</td><td>Music Room — IN</td></tr>
              <tr><td>22:33</td><td style="color:#f5ecdc">White</td><td>Cloakroom — IN</td></tr>
              <tr><td>22:41</td><td style="color:#f5ecdc">White</td><td>Greenhouse — IN</td></tr>
              <tr><td>22:53</td><td style="color:#f5ecdc">White</td><td>Greenhouse — OUT</td></tr>
              <tr><td>23:05</td><td style="color:#f5ecdc">White</td><td>Cloakroom — OUT</td></tr>
              <tr><td>23:10</td><td style="color:#7ab0ff">Blue</td><td>Music Room — OUT</td></tr>
            </tbody>
          </table>
        </div>`;

      case "luggage_red":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 132" fill="none">
            <rect x="0" y="0" width="420" height="132" rx="8" fill="#1b110e"/>
            <text x="16" y="22" fill="#d93848" font-size="11" font-family="monospace">FALSE BOTTOM · RED ROSE'S VANITY CASE</text>
            <rect x="18" y="34" width="128" height="84" rx="8" fill="#261814" stroke="#8c454e"/>
            <rect x="64" y="48" width="36" height="54" rx="6" fill="rgba(220,235,245,0.16)" stroke="#cfd8e3"/>
            <rect x="68" y="64" width="28" height="24" fill="#f2e6cf"/>
            <text x="70" y="79" fill="#8f1826" font-size="8.5" font-family="monospace" font-weight="bold">Nightb..</text>
            <rect x="162" y="34" width="240" height="84" rx="6" fill="#f2e6cf" stroke="#cfa156"/>
            <text x="174" y="58" fill="#2b1b12" font-size="11.5" font-family="Georgia,serif">“I still have the tape.</text>
            <text x="174" y="78" fill="#2b1b12" font-size="11.5" font-family="Georgia,serif">You owe me more than a film.”</text>
            <text x="292" y="104" fill="#5e3a20" font-size="11" font-family="Georgia,serif" font-style="italic">— The Gardener</text>
          </svg>
        </div>`;

      case "luggage_white":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 138" fill="none">
            <rect x="0" y="0" width="420" height="138" rx="8" fill="#171412"/>
            <text x="16" y="22" fill="#e6e1d6" font-size="11" font-family="monospace">WHITE ROSE'S MEDICAL CASE</text>
            <rect x="18" y="34" width="182" height="90" rx="8" fill="#231c18" stroke="#857a6e"/>
            <text x="28" y="54" fill="#f0dbb3" font-size="10.5" font-family="monospace">2× EMPTY AMPOULES</text>
            <text x="28" y="74" fill="#c5b49c" font-size="10" font-family="sans-serif">Sedative — Alone: slowed reflexes.</text>
            <text x="28" y="92" fill="#ff9aa4" font-size="10" font-family="sans-serif" font-weight="bold">With red tablets: respiratory arrest.</text>
            <rect x="212" y="34" width="190" height="90" rx="6" fill="#f2e6cf" stroke="#cfa156"/>
            <text x="224" y="54" fill="#5e3a20" font-size="9.5" font-family="monospace">MANOR SECURITY MANUAL</text>
            <text x="224" y="80" fill="#2b1b12" font-size="11" font-family="Georgia,serif">Access sensors log every</text>
            <text x="224" y="98" fill="#2b1b12" font-size="11" font-family="Georgia,serif">mask's movements.</text>
            <line x1="224" y1="84" x2="386" y2="84" stroke="#b31d2c" stroke-width="2"/>
            <line x1="224" y1="102" x2="342" y2="102" stroke="#b31d2c" stroke-width="2"/>
          </svg>
        </div>`;

      case "luggage_black":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 124" fill="none">
            <rect x="0" y="0" width="420" height="124" rx="8" fill="#14161a"/>
            <text x="16" y="22" fill="#8c96a6" font-size="11" font-family="monospace">BLACK ROSE'S HARD CASE</text>
            <rect x="18" y="34" width="248" height="74" rx="6" fill="#1e2229" stroke="#535c6b"/>
            <path d="M34,76 L108,76 L124,62 L248,62 L248,70 L132,70 L118,86 L34,86 Z" fill="#0d0f12" stroke="#6f7a8c" stroke-dasharray="3 2"/>
            <text x="34" y="52" fill="#9ea8b8" font-size="10" font-family="monospace">EMPTY RIFLE CUTOUT · 8 LIVE ROUNDS MISSING</text>
            <rect x="280" y="34" width="122" height="74" rx="6" fill="#2a1d17" stroke="#d93848"/>
            <text x="292" y="64" fill="#f0dbb3" font-size="11" font-family="Georgia,serif">Photo tucked in lid:</text>
            <text x="292" y="84" fill="#ff9aa4" font-size="11.5" font-family="Georgia,serif" font-weight="bold">Celeste Vance</text>
          </svg>
        </div>`;

      case "luggage_yellow":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 124" fill="none">
            <rect x="0" y="0" width="420" height="124" rx="8" fill="#1b160e"/>
            <text x="16" y="22" fill="#e0a938" font-size="11" font-family="monospace">YELLOW ROSE'S DUFFEL BAG</text>
            <rect x="18" y="34" width="222" height="74" rx="6" fill="#f2e6cf" stroke="#cfa156"/>
            <text x="30" y="56" fill="#5e3a20" font-size="10" font-family="monospace">DRAFT WILL (3 DEBT NOTICES BELOW)</text>
            <text x="30" y="84" fill="#2b1b12" font-size="13" font-family="Georgia,serif">Heir: Julian Ashford</text>
            <line x1="68" y1="80" x2="195" y2="80" stroke="#b31d2c" stroke-width="2.5"/>
            <rect x="252" y="34" width="150" height="74" rx="6" fill="#24201c" stroke="#9e958a"/>
            <text x="264" y="64" fill="#e6e1d6" font-size="10.5" font-family="monospace">SCUFFED GLOVES</text>
            <text x="264" y="84" fill="#c5b49c" font-size="10" font-family="sans-serif">Dusted in pale stone powder</text>
          </svg>
        </div>`;

      case "luggage_blue":
        // CRITICAL: Shows the music player screen AND the open sewing kit containing the IDENTICAL silver flower earring!
        return `<div class="diagram-plate">
          <div style="display:grid;grid-template-columns:1.25fr 0.95fr;gap:14px;align-items:stretch">
            <div style="padding:14px;border-radius:10px;background:#0e1522;border:1px solid #4a80d4">
              <div style="font-family:var(--font-mono);font-size:0.72rem;color:#8bb8ff;margin-bottom:8px">PORTABLE MUSIC PLAYER</div>
              <div style="font-family:var(--font-serif);font-size:1.08rem;color:#fff6e6;margin-bottom:6px">Last Played: “The Winter Rose”</div>
              <div style="font-family:var(--font-mono);font-size:0.84rem;color:#9ce6cb">Duration: 26:00</div>
              <div style="font-family:var(--font-mono);font-size:0.84rem;color:#e8be74;margin-top:4px">Recorded: Today 20:40</div>
            </div>
            <div style="padding:12px;border-radius:10px;background:#1e1612;border:1px solid rgba(207,161,86,0.45);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted)">OPEN SEWING KIT</div>
              <div style="display:flex;align-items:center;gap:10px">
                <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
                  <rect x="6" y="10" width="12" height="26" rx="3" fill="#4a80d4" stroke="#8bb8ff"/>
                  <line x1="26" y1="8" x2="36" y2="38" stroke="#cfd8e3" stroke-width="2"/>
                </svg>
                ${renderEarringSvg(54)}
              </div>
            </div>
          </div>
        </div>`;

      case "luggage_pink":
        return `<div class="diagram-plate">
          <div style="padding:12px;border-radius:8px;background:#f2e6cf;color:#2b1b12;font-family:Georgia,serif;font-size:0.9rem">
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:#8f1826;margin-bottom:4px">INTERVIEW NOTEBOOK &amp; PHOTO REVERSE</div>
            <p style="margin-bottom:6px"><strong>Notebook:</strong> “My father Thomas Fletcher was not the arsonist. Clara Linwood had a child, taken in by relatives under a new surname. Where?”</p>
            <p style="margin:0"><strong>Back of photo:</strong> “14th birthday — L-06 bloomed. Spring, twenty years ago.”</p>
          </div>
        </div>`;

      case "luggage_housekeeper":
        return `<div class="diagram-plate">
          <div style="padding:12px;border-radius:8px;background:#f2e6cf;color:#2b1b12;font-family:Georgia,serif;font-size:0.92rem">
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:#5e3a20;margin-bottom:4px">CONCERT PROGRAM · PENCIL MARGIN NOTE</div>
            <p style="margin:0"><em>Next to Movement II of “The Winter Rose”:</em><br/>
            <strong>“8:54 PM — paused half a beat, missed one note. What's wrong with Miss Ward today?”</strong></p>
          </div>
        </div>`;

      case "garden_path_height":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 138" fill="none">
            <rect x="0" y="0" width="420" height="138" rx="8" fill="#0d1216"/>
            <text x="16" y="20" fill="#9ce6cb" font-size="11" font-family="monospace">CAM-04 · 22:56 · HEIGHT REFERENCE (STONE LANTERN = 150 cm)</text>
            <line x1="60" y1="32" x2="60" y2="124" stroke="#6f7a8c" stroke-width="1.2"/>
            <line x1="54" y1="36" x2="380" y2="36" stroke="#475361" stroke-dasharray="3 3"/>
            <text x="16" y="40" fill="#9ea8b8" font-size="9.5" font-family="monospace">180 cm</text>
            <line x1="54" y1="52" x2="380" y2="52" stroke="#cfa156" stroke-dasharray="3 3"/>
            <text x="16" y="56" fill="#e8be74" font-size="9.5" font-family="monospace">170 cm</text>
            <line x1="54" y1="68" x2="380" y2="68" stroke="#cfa156" stroke-dasharray="3 3"/>
            <text x="16" y="72" fill="#e8be74" font-size="9.5" font-family="monospace">160 cm</text>
            <line x1="54" y1="84" x2="380" y2="84" stroke="#9ce6cb" stroke-dasharray="3 3"/>
            <text x="16" y="88" fill="#9ce6cb" font-size="9.5" font-family="monospace">150 cm</text>
            <!-- Stone lantern top right at 150 cm line -->
            <rect x="118" y="84" width="26" height="40" fill="#525d69"/>
            <polygon points="112,84 150,84 131,74" fill="#6b7785"/>
            <text x="98" y="134" fill="#9ce6cb" font-size="9" font-family="monospace">Lantern (150 cm)</text>
            <!-- Cloaked White-Mask Figure peaking at ~166 cm -->
            <ellipse cx="256" cy="64" rx="10" ry="12" fill="#f5ecdc"/>
            <path d="M236,124 L244,76 L268,76 L276,124 Z" fill="#1e242b" stroke="#6f7a8c"/>
            <text x="292" y="64" fill="#e8be74" font-size="11" font-family="monospace">Figure ≈ 160–170 cm</text>
          </svg>
        </div>`;

      case "mask_gallery_plaque":
        return `<div class="diagram-plate">
          <div style="padding:12px 14px;border-radius:8px;background:#231811;border:1px solid var(--border-strong);font-family:var(--font-serif);color:var(--gold-soft)">
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gold);margin-bottom:4px">GALLERY WALL PLAQUE</div>
            “Every Rose Night mask contains an embedded chip. Estate access sensors identify wearers solely by this chip.”
          </div>
        </div>`;

      case "study_audio_waveform":
        // CRITICAL: Continuous piano wave from 22:32 to 22:55 with a VISUAL BREAK at 22:46 (NOT mentioned in text!)
        // and a loud spike at 22:48 while piano wave continues!
        return `<div class="diagram-plate">
          <svg viewBox="0 0 460 165" fill="none">
            <rect x="0" y="0" width="460" height="165" rx="8" fill="#120e0b"/>
            <text x="14" y="20" fill="#cfa156" font-size="10.5" font-family="monospace">STUDY VOICE-ACTIVATED RECORDER · 22:30 — 22:55</text>
            <!-- Time axis -->
            <line x1="20" y1="138" x2="440" y2="138" stroke="#6f5d4b"/>
            ${[
              { t: "22:30", x: 20 },
              { t: "22:32", x: 54 },
              { t: "22:40", x: 188 },
              { t: "22:43", x: 238 },
              { t: "22:46", x: 289 },
              { t: "22:48", x: 322 },
              { t: "22:55", x: 440 }
            ]
              .map(
                (m) => `
              <line x1="${m.x}" y1="30" x2="${m.x}" y2="142" stroke="rgba(207,161,86,0.16)"/>
              <text x="${m.x - 14}" y="155" fill="#c5b49c" font-size="9" font-family="monospace">${m.t}</text>`
              )
              .join("")}
            <!-- Upper track: room voices & 22:48 gunshot peak -->
            <line x1="20" y1="68" x2="440" y2="68" stroke="#3a2a1e"/>
            <!-- 22:43 voice burst -->
            <path d="M232,68 L236,54 L240,80 L244,50 L248,78 L252,58 L256,68" stroke="#ff9aa4" stroke-width="1.6"/>
            <text x="180" y="42" fill="#ff9aa4" font-size="9" font-family="monospace">22:43 Voice (film/tape)</text>
            <!-- 22:48 loud spike -->
            <path d="M318,68 L321,30 L324,96 L327,48 L331,74 L335,68" stroke="#ff5c6c" stroke-width="2.2"/>
            <text x="334" y="42" fill="#ff8590" font-size="9" font-family="monospace">22:48 Spike + “What was that?”</text>
            <!-- Lower track: distant piano music 22:32..22:55 with a clean pause right at 22:46 (x=286..295) -->
            <text x="22" y="102" fill="#7ab0ff" font-size="9" font-family="monospace">Distant piano:</text>
            <path d="${Array.from({ length: 78 }, (_, i) => {
              const x = 54 + i * 5;
              if (x > 440) return "";
              // Visual break at 22:46 (x = 285..295)
              if (x >= 285 && x <= 295) return `M${x},118 L${x + 4},118 `;
              const amp = i % 2 === 0 ? -9 : 9;
              return `${i === 0 || x === 299 ? "M" : "L"}${x},${118 + amp} `;
            }).join("")}" stroke="#7ab0ff" stroke-width="1.6"/>
          </svg>
        </div>`;

      case "terrace_mannequin_8":
        return `<div class="diagram-plate">
          <div style="font-family:var(--font-mono);font-size:0.78rem;color:var(--gold-soft)">
            BASE PLATE STAMP: <strong style="color:var(--gold-bright)">#8</strong> · Draped in black cloak · Both arms extended straight forward (piano posture) · No paint or rose marks on face
          </div>
        </div>`;

      case "music_room_speaker":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 128" fill="none">
            <rect x="0" y="0" width="420" height="128" rx="8" fill="#14110f"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">MUSIC ROOM AMPLIFIER · POWER ON</text>
            <rect x="24" y="34" width="110" height="78" rx="8" fill="#211d1a" stroke="#6b5c4d" stroke-width="1.5"/>
            <circle cx="79" cy="74" r="24" fill="#12100e" stroke="#4d433a" stroke-width="2"/>
            <circle cx="118" cy="46" r="4.5" fill="#2ee6a6"/>
            <text x="92" y="49" fill="#9ce6cb" font-size="8.5" font-family="monospace">ON</text>
            <path d="M134,88 C190,88 210,108 264,96 C300,88 320,76 350,86" stroke="#cfd8e3" stroke-width="2.5" stroke-linecap="round"/>
            <rect x="350" y="83" width="18" height="6" rx="2" fill="#e8be74"/>
            <text x="166" y="64" fill="#f0dbb3" font-size="11.5" font-family="sans-serif">Volume turned high · Audio cable plugged in,</text>
            <text x="166" y="82" fill="#ff9aa4" font-size="11.5" font-family="sans-serif">other end dangling empty by the piano bench</text>
          </svg>
        </div>`;

      case "scale_piano_05mm":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 108" fill="none">
            <rect x="0" y="0" width="420" height="108" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">SLACK BASS STRING · COPPER WINDING + GREY WOOL FIBERS</text>
            <rect x="16" y="34" width="388" height="24" rx="4" fill="#291c14" stroke="#634535"/>
            ${Array.from({ length: 24 }, (_, i) => {
              const x = 28 + i * 15;
              return `<line x1="${x}" y1="36" x2="${x + 7}" y2="56" stroke="#d9894a" stroke-width="2.4"/>`;
            }).join("")}
            <path d="M150,42 C158,34 170,52 178,44" stroke="#b9c0c7" stroke-width="2"/>
            <path d="M270,48 C280,38 292,54 300,45" stroke="#b9c0c7" stroke-width="2"/>
            <line x1="28" y1="78" x2="103" y2="78" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="28" y1="72" x2="28" y2="84" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="103" y1="72" x2="103" y2="84" stroke="#f0dbb3" stroke-width="1.6"/>
            <text x="116" y="82" fill="#9ce6cb" font-size="12" font-family="monospace">Coil pitch: 0.5 mm (matches scarf ligature)</text>
          </svg>
        </div>`;

      case "scale_wire_2mm":
        return `<div class="diagram-plate">
          <svg viewBox="0 0 420 108" fill="none">
            <rect x="0" y="0" width="420" height="108" rx="8" fill="#17100b"/>
            <text x="16" y="22" fill="#cfa156" font-size="11" font-family="monospace">TRELLIS COPPER WIRE · WIDE SPIRAL WRAP</text>
            <rect x="16" y="34" width="388" height="24" rx="4" fill="#291c14" stroke="#634535"/>
            ${Array.from({ length: 7 }, (_, i) => {
              const x = 28 + i * 56;
              return `<line x1="${x}" y1="36" x2="${x + 22}" y2="56" stroke="#d9894a" stroke-width="3.2"/>`;
            }).join("")}
            <line x1="28" y1="78" x2="140" y2="78" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="28" y1="72" x2="28" y2="84" stroke="#f0dbb3" stroke-width="1.6"/>
            <line x1="140" y1="72" x2="140" y2="84" stroke="#f0dbb3" stroke-width="1.6"/>
            <text x="154" y="82" fill="#ff9aa4" font-size="12" font-family="monospace">Spiral pitch: 2.0 mm (Work slip: tied rose canes yesterday)</text>
          </svg>
        </div>`;

      case "gardener_journal_entry":
        return `<div class="diagram-plate">
          <div style="padding:14px 16px;border-radius:8px;background:#f2e6cf;color:#2b1b12;font-family:Georgia,serif;font-size:0.92rem;line-height:1.7">
            <div style="font-weight:700;border-bottom:1px solid #c2a57a;padding-bottom:4px;margin-bottom:8px">Pruning — Tonight</div>
            <div><strong>Red:</strong> in the glass. &nbsp;·&nbsp; <strong>Black:</strong> magazine swapped.</div>
            <div><strong>Yellow:</strong> keep him away from my car. &nbsp;·&nbsp; <strong>Blue:</strong> gifted me new gloves.</div>
            <div><strong>Pink:</strong> digging into that fire.</div>
            <div style="margin-top:4px;color:#5e3a20"><strong>White:</strong> thornless. The only stem that needs no pruning.</div>
          </div>
        </div>`;

      case "safe_fire_archive":
        return `<div class="diagram-plate">
          <div style="padding:14px 16px;border-radius:8px;background:#231811;border:1px solid var(--border-strong);font-size:0.88rem;line-height:1.7">
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gold);margin-bottom:6px">GREENHOUSE FIRE ARCHIVE · 20 YEARS AGO</div>
            <div><strong>Deceased:</strong> Rose Breeder Clara Linwood</div>
            <div><strong>Death Certificate Signed:</strong> Dr. Simon Hale</div>
            <div><strong>Case Closure Signed:</strong> Officer Marcus Cole</div>
            <div><strong>Eyewitness Statement:</strong> Celeste Vance</div>
            <div><strong>Responsible Party:</strong> Electrician Thomas Fletcher</div>
          </div>
        </div>`;

      default:
        return "";
    }
  }

  // ================= AUDIO & VIEW HELPERS =================
  function syncAudioButtons() {
    const isMuted = !window.RoseAudio || !window.RoseAudio.isEnabled();
    const label = isMuted ? "🔇 Music: OFF" : "🔊 Music: ON";
    ["home-audio-btn", "rules-audio-btn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = label;
    });
    const topBtn = document.getElementById("btn-toggle-audio");
    if (topBtn) topBtn.textContent = isMuted ? "🔇" : "🔊";
  }

  function toggleAudio() {
    if (!window.RoseAudio) return;
    window.RoseAudio.toggleAmbient();
    syncAudioButtons();
  }

  function applyView() {
    document.body.setAttribute("data-view", state.view || "laptop");
    const homeBtn = document.getElementById("home-view-btn");
    if (homeBtn) homeBtn.textContent = state.view === "tv" ? "📺 TV View" : "💻 Laptop View";
    const topBtn = document.getElementById("btn-toggle-view");
    if (topBtn) topBtn.textContent = state.view === "tv" ? "📺" : "💻";
  }

  function toggleView() {
    state.view = state.view === "tv" ? "laptop" : "tv";
    applyView();
    saveState();
    showToast(state.view === "tv" ? "Switched to TV / Projector text size" : "Switched to Laptop / Desktop view");
  }

  // ================= LIGHTBOX & MODAL =================
  function openLightbox(src, caption) {
    const lb = document.getElementById("art-lightbox");
    document.getElementById("art-lightbox-img").src = src;
    document.getElementById("art-lightbox-caption").textContent = caption || "";
    lb.classList.remove("hidden");
  }

  function closeLightbox() {
    document.getElementById("art-lightbox").classList.add("hidden");
  }

  function openModal({ kicker, title, bodyHtml, footerHtml = "", wide = false }) {
    const card = document.getElementById("modal-card");
    card.classList.toggle("wide", !!wide);
    document.getElementById("modal-kicker").textContent = kicker || "EVIDENCE";
    document.getElementById("modal-title").textContent = title || "";
    document.getElementById("modal-body").innerHTML = bodyHtml;
    document.getElementById("modal-footer").innerHTML = footerHtml;
    document.getElementById("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  }

  // ================= COMPARE SIDE-BY-SIDE =================
  function toggleCompareItem(key) {
    const idx = state.compareIds.indexOf(key);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
      showToast("Removed from Compare tray");
    } else {
      if (state.compareIds.length >= 2) {
        state.compareIds.shift();
      }
      state.compareIds.push(key);
      showToast("Added to Compare Side-by-Side");
    }
    saveState();
    renderAll();
  }

  function getComparableItems() {
    const items = [];
    state.flippedIds.forEach((cid) => {
      const c = CARD_BY_ID[cid];
      if (c) items.push({ key: `card:${cid}`, label: `[Clue · S${c.stage}] ${c.title}` });
    });
    DATA.characters.forEach((ch) => {
      items.push({ key: `char:${ch.id}`, label: `[Character] ${ch.codename} · ${ch.name}` });
    });
    return items;
  }

  function renderComparePaneContent(key) {
    if (!key) {
      return `<p style="color:var(--text-dim);font-style:italic">Choose a flipped clue or character card above to inspect side by side.</p>`;
    }
    if (key.startsWith("card:")) {
      const c = CARD_BY_ID[key.slice(5)];
      if (!c) return "";
      return `
        ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.title)}" data-zoom-src="${esc(c.image)}" data-zoom-cap="${esc(c.title)}" style="width:100%;max-height:210px;object-fit:cover;border-radius:8px;margin-bottom:10px;cursor:zoom-in"/>` : ""}
        <h3 style="font-family:var(--font-serif);color:var(--gold-soft);margin-bottom:6px">${esc(c.title)}</h3>
        <p style="font-size:0.9rem;margin-bottom:8px">${esc(c.revealedText)}</p>
        ${renderDiagram(c.diagram)}
        ${(c.inImageCallouts || []).map((t) => `<div class="in-image-callout">${esc(t)}</div>`).join("")}
      `;
    }
    if (key.startsWith("char:")) {
      const ch = CHAR_BY_ID[key.slice(5)];
      if (!ch) return "";
      return `
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
          <img src="${esc(ch.photo)}" alt="${esc(ch.name)}" data-zoom-src="${esc(ch.photo)}" data-zoom-cap="${esc(ch.codename + ' · ' + ch.name)}" style="width:84px;height:106px;object-fit:cover;border-radius:8px;cursor:zoom-in"/>
          <div>
            <div style="font-family:var(--font-serif);font-size:1.1rem;color:${ch.color}">${esc(ch.codename)} · ${esc(ch.name)}</div>
            <div style="font-size:0.82rem;color:var(--text-muted)">${esc(ch.stats)}</div>
            <div class="char-fp-box" style="margin-top:8px">
              ${renderFingerprintSvg(ch.fingerprintId, ch.color, 46)}
              <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--text-muted)">Fingerprint</span>
            </div>
          </div>
        </div>
        <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:8px">${esc(ch.relation)}</p>
        <div class="char-quote">${esc(ch.statement)}</div>
      `;
    }
    return "";
  }

  function openCompareModal() {
    const items = getComparableItems();
    const leftKey = state.compareIds[0] || (items[0] ? items[0].key : "");
    const rightKey = state.compareIds[1] || (items[1] ? items[1].key : "");

    const makeOptions = (selected) =>
      `<option value="">— Select Clue or Character —</option>` +
      items.map((it) => `<option value="${esc(it.key)}" ${it.key === selected ? "selected" : ""}>${esc(it.label)}</option>`).join("");

    openModal({
      kicker: "SIDE-BY-SIDE COMPARISON",
      title: "Compare Clues & Characters",
      wide: true,
      bodyHtml: `
        <div class="compare-grid">
          <div class="compare-pane">
            <select class="compare-select" id="compare-select-left">${makeOptions(leftKey)}</select>
            <div id="compare-pane-left">${renderComparePaneContent(leftKey)}</div>
          </div>
          <div class="compare-pane">
            <select class="compare-select" id="compare-select-right">${makeOptions(rightKey)}</select>
            <div id="compare-pane-right">${renderComparePaneContent(rightKey)}</div>
          </div>
        </div>
      `,
      footerHtml: `<button class="secondary-cta" id="btn-compare-clear" type="button">Clear Tray</button><button class="primary-cta" id="btn-compare-done" type="button">Close</button>`
    });

    const selL = document.getElementById("compare-select-left");
    const selR = document.getElementById("compare-select-right");
    selL.addEventListener("change", () => {
      state.compareIds[0] = selL.value;
      document.getElementById("compare-pane-left").innerHTML = renderComparePaneContent(selL.value);
      saveState();
      updateTopBar();
    });
    selR.addEventListener("change", () => {
      state.compareIds[1] = selR.value;
      document.getElementById("compare-pane-right").innerHTML = renderComparePaneContent(selR.value);
      saveState();
      updateTopBar();
    });
    document.getElementById("btn-compare-clear").addEventListener("click", () => {
      state.compareIds = [];
      saveState();
      closeModal();
      renderAll();
    });
    document.getElementById("btn-compare-done").addEventListener("click", closeModal);
  }

  // ================= CARD FLIP & READER =================
  function openCardModal(cardId) {
    const c = CARD_BY_ID[cardId];
    if (!c) return;
    const pinned = state.compareIds.includes(`card:${c.id}`);
    openModal({
      kicker: `STAGE ${c.stage} · INVESTIGATED`,
      title: c.title,
      bodyHtml: `
        ${c.image ? `<img src="${esc(c.image)}" alt="${esc(c.title)}" data-zoom-src="${esc(c.image)}" data-zoom-cap="${esc(c.title)}" style="width:100%;max-height:320px;object-fit:cover;border-radius:10px;border:1px solid var(--border-subtle);margin-bottom:14px;cursor:zoom-in"/>` : ""}
        <p style="font-size:1.02rem;line-height:1.68;margin-bottom:10px">${esc(c.revealedText)}</p>
        ${renderDiagram(c.diagram)}
        ${(c.inImageCallouts || []).map((t) => `<div class="in-image-callout">${esc(t)}</div>`).join("")}
      `,
      footerHtml: `
        <button class="secondary-cta" id="btn-modal-compare" type="button">${pinned ? "✓ In Compare Tray" : "⚖️ Put Side-by-Side"}</button>
        <button class="primary-cta" id="btn-modal-ok" type="button">Done</button>
      `
    });
    document.getElementById("btn-modal-compare").addEventListener("click", () => {
      toggleCompareItem(`card:${c.id}`);
      openCompareModal();
    });
    document.getElementById("btn-modal-ok").addEventListener("click", closeModal);
  }

  function promptFlipCard(cardId) {
    const c = CARD_BY_ID[cardId];
    if (!c) return;
    if (state.flippedIds.includes(cardId)) {
      openCardModal(cardId);
      return;
    }
    if (state.pointsLeft <= 0) {
      showToast("No Deep-Dive Points left in this stage.");
      return;
    }
    openModal({
      kicker: "CONFIRM DEEP-DIVE (1 POINT)",
      title: `Investigate “${c.title}”?`,
      bodyHtml: `
        <p style="font-size:1rem;color:var(--text-main);margin-bottom:12px">
          Are you sure you want to investigate <strong>“${esc(c.title)}”</strong>? Once flipped, it cannot be undone.
        </p>
        <p style="font-size:0.9rem;color:var(--text-muted);font-style:italic">Appearance: ${esc(c.previewLook)}</p>
        <p style="margin-top:12px;font-family:var(--font-mono);font-size:0.82rem;color:var(--gold)">
          Points after flipping: ${state.pointsLeft - 1} left in Stage ${state.stage}
        </p>
      `,
      footerHtml: `
        <button class="secondary-cta" id="btn-cancel-flip" type="button">Discuss More</button>
        <button class="primary-cta" id="btn-confirm-flip" type="button">Flip Open (1 pt)</button>
      `
    });
    document.getElementById("btn-cancel-flip").addEventListener("click", closeModal);
    document.getElementById("btn-confirm-flip").addEventListener("click", () => {
      state.pointsLeft = Math.max(0, state.pointsLeft - 1);
      state.flippedIds.push(cardId);
      saveState();
      renderAll();
      openCardModal(cardId);
    });
  }

  function startStage(stageNum) {
    const st = DATA.stages.find((s) => s.id === stageNum);
    if (!st) return;
    state.stage = stageNum;
    state.pointsLeft = st.points;
    state.activeTab = "investigate";
    saveState();
    renderAll();
    scrollToTop();
    showToast(`${st.code}: ${st.title} (${st.points} Deep-Dive Points)`);
  }

  function enterAccusation() {
    state.stage = 5;
    state.activeTab = "accusation";
    saveState();
    renderAll();
    scrollToTop();
  }

  // ================= RENDERERS =================
  function renderRules() {
    const r = DATA.rules;
    const html = `
      <h1 class="section-title" style="margin-bottom:6px">${esc(r.title)}</h1>
      <ul class="rules-list">
        ${r.bullets.map((b, i) => `<li><span class="rule-num">${i + 1}</span><span>${esc(b)}</span></li>`).join("")}
      </ul>
      <div class="eyebrow" style="margin-top:20px">STAGE &amp; POINT SCHEDULE (16 POINTS · 30 CARDS)</div>
      <table class="data-table">
        <thead>
          <tr><th>Stage</th><th>Theme</th><th>New Cards</th><th>Available</th><th>Points</th><th>Unflipped After</th></tr>
        </thead>
        <tbody>
          ${r.stageTable
            .map(
              (row) => `<tr>
              <td><strong>${esc(row.stage)}</strong></td>
              <td>${esc(row.title)}</td>
              <td>+${row.added}</td>
              <td>${row.available}</td>
              <td style="color:var(--gold-bright);font-weight:700">${row.points} pts</td>
              <td>${row.remaining}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
    document.getElementById("rules-content").innerHTML = html;
  }

  function updateTopBar() {
    const stageLbl = document.getElementById("top-stage-label");
    const pointsPill = document.getElementById("top-points-pill");
    const pointsText = document.getElementById("top-points-text");
    const badgeStage = document.getElementById("badge-stage-num");
    const badgeFlipped = document.getElementById("badge-flipped-count");
    const tabAcc = document.getElementById("tab-btn-accusation");
    const compBadge = document.getElementById("compare-count-badge");

    if (state.stage === 0) {
      stageLbl.textContent = "Opening · Public Clues";
      pointsText.textContent = "Opening · 0 pts needed";
      pointsPill.classList.remove("empty");
      badgeStage.textContent = "Start";
    } else if (state.stage >= 1 && state.stage <= 4) {
      const st = DATA.stages[state.stage - 1];
      stageLbl.textContent = `${st.code} · ${st.title}`;
      pointsText.textContent = `Deep-Dive Points: ${state.pointsLeft} left`;
      pointsPill.classList.toggle("empty", state.pointsLeft === 0);
      badgeStage.textContent = `S${state.stage}`;
    } else {
      stageLbl.textContent = "Finale · Accusation & Truth";
      pointsText.textContent = "All 16 points spent";
      pointsPill.classList.add("empty");
      badgeStage.textContent = "Done";
    }

    badgeFlipped.textContent = String(state.flippedIds.length);

    const accUnlocked = state.stage === 5 || (state.stage === 4 && state.pointsLeft === 0);
    tabAcc.disabled = !accUnlocked;
    tabAcc.innerHTML = accUnlocked ? `<span>⚖️ Accusation</span>` : `<span>🔒 Accusation</span>`;

    const validComp = state.compareIds.filter(Boolean).length;
    compBadge.textContent = String(validComp);
    compBadge.classList.toggle("hidden", validComp === 0);

    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === state.activeTab);
    });
  }

  function renderPublicPanel() {
    const pub = DATA.publicOpening;
    const subTabs = [
      { id: "letter", label: "1. Gardener's Letter" },
      { id: "envelopes", label: "2. Six Envelopes" },
      { id: "case", label: "3. Case & Body" },
      { id: "cctv", label: "4. Greenhouse CCTV" },
      { id: "maps", label: "5. Manor Maps" },
      { id: "schedule", label: "6. Schedule & Rules" },
      { id: "characters", label: "7. Character Cards (7)" }
    ];

    let body = "";
    if (state.publicSubTab === "letter") {
      body = `
        <div class="paper-card letter-grid">
          <div class="letter-paper">
            <div class="eyebrow" style="margin-bottom:10px">PUBLIC CLUE · 0 POINTS</div>
            <h2 style="font-family:var(--font-serif);color:var(--gold-soft);margin-bottom:14px">${esc(pub.gardenerLetter.title)}</h2>
            <p><strong>${esc(pub.gardenerLetter.salutation)}</strong></p>
            ${pub.gardenerLetter.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
            <div class="letter-sig">${esc(pub.gardenerLetter.signature)}</div>
          </div>
          <div>
            <img src="${esc(pub.gardenerLetter.image)}" alt="The Gardener's Letter" data-zoom-src="${esc(pub.gardenerLetter.image)}" data-zoom-cap="The Gardener's Letter" style="width:100%;border-radius:12px;border:1px solid var(--border-strong);cursor:zoom-in"/>
          </div>
        </div>
      `;
    } else if (state.publicSubTab === "envelopes") {
      body = `
        <p style="color:var(--text-muted);margin-bottom:16px">Click any wax-sealed envelope to inspect what its owner fears losing most.</p>
        <div class="envelopes-grid">
          ${pub.envelopes
            .map((env) => {
              const opened = state.openedEnvelopes.includes(env.id);
              return `
                <div class="envelope-card" data-open-envelope="${env.id}">
                  <div class="wax-seal-row">
                    <span class="wax-seal" style="background:${env.color}">${esc(env.waxLabel[0])}</span>
                    <span style="font-family:var(--font-mono);font-size:0.74rem;color:${opened ? "#9ce6cb" : "var(--gold)"}">${opened ? "OPENED" : "CLICK TO OPEN"}</span>
                  </div>
                  <h3 style="font-family:var(--font-serif);color:${env.color}">${esc(env.rose)} · ${esc(env.owner)}</h3>
                  ${
                    opened
                      ? `
                        ${env.image ? `<img src="${esc(env.image)}" alt="${esc(env.itemTitle)}" data-zoom-src="${esc(env.image)}" data-zoom-cap="${esc(env.rose + ' Envelope: ' + env.itemTitle)}" style="width:100%;height:132px;object-fit:cover;border-radius:8px;cursor:zoom-in"/>` : ""}
                        <div style="font-weight:700;color:var(--gold-soft)">${esc(env.itemTitle)}</div>
                        <p style="font-size:0.88rem;color:var(--text-muted)">${esc(env.description)}</p>
                        <div class="in-image-callout">${esc(env.inImageText)}</div>
                      `
                      : `<p style="font-size:0.88rem;color:var(--text-dim);font-style:italic">Sealed with ${esc(env.rose.toLowerCase())} wax. Click to break open.</p>`
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    } else if (state.publicSubTab === "case") {
      body = `
        <div class="paper-card" style="margin-bottom:18px">
          <div class="eyebrow">THE CASE</div>
          <h2 class="section-title" style="margin-bottom:12px">${esc(pub.caseBrief.title)}</h2>
          <img src="${esc(pub.caseBrief.image)}" alt="Six masks in the Grand Hall" data-zoom-src="${esc(pub.caseBrief.image)}" data-zoom-cap="Rose Manor — Six Masked Guests" style="width:100%;max-height:300px;object-fit:cover;border-radius:10px;border:1px solid var(--border-subtle);margin-bottom:14px;cursor:zoom-in"/>
          <p style="font-size:1.02rem">${esc(pub.caseBrief.text)}</p>
        </div>
        <div class="paper-card">
          <div class="eyebrow">SCENE &amp; BODY</div>
          <h2 class="section-title" style="margin-bottom:12px">${esc(pub.sceneAndBody.title)}</h2>
          <p style="font-size:1.02rem;margin-bottom:14px">${esc(pub.sceneAndBody.text)}</p>
          <div class="in-image-callout" style="margin-bottom:16px"><strong>Pocket Note:</strong> ${esc(pub.sceneAndBody.pocketNote)}</div>
          <div class="cards-grid">
            ${pub.sceneAndBody.images
              .map(
                (im) => `
              <div class="clue-card">
                <div class="clue-thumb-wrap" data-zoom-src="${esc(im.src)}" data-zoom-cap="${esc(im.caption)}">
                  <img src="${esc(im.src)}" alt="${esc(im.caption)}"/>
                </div>
                <div class="clue-card-body"><p style="font-size:0.86rem;color:var(--text-muted)">${esc(im.caption)}</p></div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    } else if (state.publicSubTab === "cctv") {
      body = `
        <div class="paper-card">
          <div class="eyebrow">GREENHOUSE ENTRANCE CAMERA</div>
          <h2 class="section-title" style="margin-bottom:10px">${esc(pub.greenhouseCctv.title)}</h2>
          <p style="color:var(--text-muted);margin-bottom:16px">${esc(pub.greenhouseCctv.note)}</p>
          <img src="${esc(pub.greenhouseCctv.image)}" alt="Greenhouse Entrance CCTV" data-zoom-src="${esc(pub.greenhouseCctv.image)}" data-zoom-cap="Greenhouse Entrance CCTV" style="width:100%;max-height:360px;object-fit:contain;background:#0a0705;border-radius:10px;border:1px solid var(--border-subtle);margin-bottom:16px;cursor:zoom-in"/>
          <table class="data-table">
            <thead><tr><th>Time</th><th>Captured Event</th></tr></thead>
            <tbody>
              ${pub.greenhouseCctv.frames.map((f) => `<tr><td><strong>${esc(f.time)}</strong></td><td>${esc(f.label)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (state.publicSubTab === "maps") {
      body = `
        <div class="paper-card">
          <div class="eyebrow">ESTATE ARCHITECTURE</div>
          <h2 class="section-title" style="margin-bottom:8px">${esc(pub.manorMaps.title)}</h2>
          <p style="color:var(--gold-soft);font-weight:600;margin-bottom:10px">${esc(pub.manorMaps.travelNote)}</p>
          <ul style="margin:0 0 18px 20px;color:var(--text-muted);font-size:0.92rem">
            ${pub.manorMaps.highlights.map((h) => `<li style="margin-bottom:4px">${esc(h)}</li>`).join("")}
          </ul>
          <div class="cards-grid">
            ${pub.manorMaps.plates
              .map(
                (pl) => `
              <div class="clue-card">
                <div class="clue-thumb-wrap" style="height:210px" data-zoom-src="${esc(pl.src)}" data-zoom-cap="${esc(pl.title)}">
                  <img src="${esc(pl.src)}" alt="${esc(pl.title)}"/>
                </div>
                <div class="clue-card-body">
                  <div class="clue-card-title">${esc(pl.title)}</div>
                  <p style="font-size:0.82rem;color:var(--text-dim)">Click map to zoom full-screen</p>
                </div>
              </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    } else if (state.publicSubTab === "schedule") {
      body = `
        <div class="paper-card" style="margin-bottom:18px">
          <div class="eyebrow">TIMELINE</div>
          <h2 class="section-title" style="margin-bottom:10px">${esc(pub.schedule.title)}</h2>
          <table class="data-table">
            <thead><tr><th>Time</th><th>Event</th></tr></thead>
            <tbody>
              ${pub.schedule.rows.map((r) => `<tr><td><strong>${esc(r.time)}</strong></td><td>${esc(r.event)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
        <div class="paper-card">
          <div class="eyebrow">MASQUERADE PROTOCOL</div>
          <h2 class="section-title" style="margin-bottom:8px">${esc(pub.houseRules.title)}</h2>
          <p style="font-size:1.02rem">${esc(pub.houseRules.text)}</p>
        </div>
      `;
    } else if (state.publicSubTab === "characters") {
      body = `
        <p style="color:var(--text-muted);margin-bottom:14px">Unmasked photos taken after the murder, alongside each person's fingerprint, height, relationship, and opening statement. None of the three female guests are wearing earrings.</p>
        <div class="characters-grid">
          ${DATA.characters
            .map((ch) => {
              const pinned = state.compareIds.includes(`char:${ch.id}`);
              return `
                <article class="char-card">
                  <div class="char-card-top">
                    <div class="char-portrait-wrap" data-zoom-src="${esc(ch.photo)}" data-zoom-cap="${esc(ch.codename + ' · ' + ch.name)}">
                      <img src="${esc(ch.photo)}" alt="${esc(ch.name)}"/>
                    </div>
                    <div>
                      <div style="font-family:var(--font-serif);font-size:1.18rem;font-weight:700;color:${ch.color}">${esc(ch.codename)}</div>
                      <div style="font-size:1.02rem;font-weight:600;color:var(--text-main)">${esc(ch.name)}</div>
                      <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px">${esc(ch.stats)}</div>
                      <div class="char-fp-box">
                        ${renderFingerprintSvg(ch.fingerprintId, ch.color, 42)}
                        <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted)">Fingerprint</span>
                      </div>
                    </div>
                  </div>
                  <div class="char-card-body">
                    <p style="font-size:0.88rem;color:var(--text-muted)">${esc(ch.relation)}</p>
                    <div class="char-quote">${esc(ch.statement)}</div>
                    <div style="margin-top:auto;padding-top:6px">
                      <button class="card-btn ${pinned ? "active-pin" : ""}" data-compare-key="char:${ch.id}" type="button">
                        ${pinned ? "✓ In Compare Tray" : "⚖️ Compare Fingerprint / Card"}
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      `;
    }

    const startStageBanner =
      state.stage === 0
        ? `
          <div class="discussion-banner">
            <div>
              <div class="eyebrow">OPENING COMPLETE?</div>
              <div style="font-family:var(--font-serif);font-size:1.1rem;color:var(--gold-soft)">
                All public clues stay available at 0 points throughout the game. Ready to enter Stage 1?
              </div>
            </div>
            <button class="primary-cta" id="btn-enter-stage-1" type="button">Enter Stage 1: The Greenhouse (3 pts) →</button>
          </div>
        `
        : "";

    document.getElementById("panel-public").innerHTML = `
      <div class="section-header-bar">
        <div>
          <div class="eyebrow">OPENING · ALWAYS ACCESSIBLE (0 POINTS)</div>
          <h1 class="section-title">Public Case Files</h1>
        </div>
      </div>
      <div class="subtab-bar">
        ${subTabs.map((t) => `<button class="subtab-btn ${state.publicSubTab === t.id ? "active" : ""}" data-public-sub="${t.id}" type="button">${esc(t.label)}</button>`).join("")}
      </div>
      ${body}
      ${startStageBanner}
    `;
  }

  function renderClueCardHtml(c, options = {}) {
    const flipped = options.forceRevealed || state.flippedIds.includes(c.id);
    const pinned = state.compareIds.includes(`card:${c.id}`);
    const thumbSrc = flipped ? c.image : c.previewImage;
    let extraClass = flipped ? "flipped" : "";
    let keyBadge = "";

    if (options.reviewMode && c.ironclad) {
      const found = state.flippedIds.includes(c.id);
      extraClass += found ? " ironclad-found" : " ironclad-missed";
      keyBadge = found
        ? `<div class="in-image-callout" style="border-left-color:#2d9d78;color:#9ce6cb"><strong>Key Evidence:</strong> You found it.</div>`
        : `<div class="in-image-callout" style="border-left-color:#d93848;color:#ffadb5"><strong>Key Evidence:</strong> Available from Stage ${c.stage}.</div>`;
    }

    return `
      <article class="clue-card ${extraClass}">
        <div class="clue-thumb-wrap" data-card-thumb="${c.id}">
          ${
            thumbSrc
              ? `<img src="${esc(thumbSrc)}" alt="${esc(c.title)}"/>`
              : `<div class="clue-thumb-placeholder">
                  <span style="font-size:2rem">${c.group === "luggage" ? "🧳" : "🔎"}</span>
                  <span style="font-family:var(--font-mono);font-size:0.72rem;color:var(--gold)">${flipped ? "VISUAL DIAGRAM INSIDE" : "UNINSPECTED"}</span>
                </div>`
          }
          <span class="clue-stage-chip">Stage ${c.stage}</span>
          <span class="clue-status-badge ${flipped ? "investigated" : "unflipped"}">${flipped ? "Investigated" : "1 pt"}</span>
        </div>
        <div class="clue-card-body">
          <h3 class="clue-card-title">${esc(c.title)}</h3>
          ${
            flipped
              ? `
                <p class="clue-card-text">${esc(c.revealedText)}</p>
                ${keyBadge}
                <div class="clue-card-actions">
                  <button class="card-btn" data-open-card="${c.id}" type="button">Inspect Details</button>
                  ${!options.reviewMode ? `<button class="card-btn ${pinned ? "active-pin" : ""}" data-compare-key="card:${c.id}" type="button">${pinned ? "✓ Compare" : "⚖️ Compare"}</button>` : ""}
                </div>
              `
              : `
                <p class="clue-card-look">${esc(c.previewLook)}</p>
                <div class="clue-card-actions">
                  <button class="card-btn primary" data-flip-card="${c.id}" type="button" ${state.pointsLeft <= 0 ? "disabled" : ""}>
                    Deep-Dive (1 pt)
                  </button>
                </div>
              `
          }
        </div>
      </article>
    `;
  }

  function renderInvestigatePanel() {
    if (state.stage === 0) {
      document.getElementById("panel-investigate").innerHTML = `
        <div class="paper-card" style="text-align:center;padding:42px 24px">
          <div class="eyebrow">READY TO BEGIN?</div>
          <h2 class="section-title" style="margin:10px 0 12px">Review the Public Clues First</h2>
          <p style="color:var(--text-muted);max-width:560px;margin:0 auto 22px">
            Make sure everyone has seen the Gardener's Letter, the Six Envelopes, the Greenhouse CCTV, and the Character Cards. Then enter Stage 1 with 3 Deep-Dive Points.
          </p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <button class="secondary-cta" data-goto-tab="public" type="button">← Back to Public Clues</button>
            <button class="primary-cta" id="btn-enter-stage-1-alt" type="button">Enter Stage 1 (3 pts) →</button>
          </div>
        </div>
      `;
      return;
    }

    const activeStageNum = Math.min(4, state.stage);
    const st = DATA.stages[activeStageNum - 1];
    const currentStageCards = DATA.cards.filter((c) => c.stage === activeStageNum);
    const earlierUnflipped = DATA.cards.filter((c) => c.stage < activeStageNum && !state.flippedIds.includes(c.id));

    let currentCardsHtml = "";
    if (activeStageNum === 3) {
      const luggageCards = currentStageCards.filter((c) => c.group === "luggage");
      const otherCards = currentStageCards.filter((c) => c.group !== "luggage");
      currentCardsHtml = `
        <div class="group-heading">🧳 Personal Luggage Search (7)</div>
        <div class="luggage-intro-box">${esc(st.luggageIntro)}</div>
        <div class="cards-grid">${luggageCards.map((c) => renderClueCardHtml(c)).join("")}</div>
        <div class="group-heading">🔎 Other New Investigation Points (3)</div>
        <div class="cards-grid">${otherCards.map((c) => renderClueCardHtml(c)).join("")}</div>
      `;
    } else {
      currentCardsHtml = `
        <div class="group-heading">✨ New in ${esc(st.code)} (${currentStageCards.length})</div>
        <div class="cards-grid">${currentCardsHtml}${currentStageCards.map((c) => renderClueCardHtml(c)).join("")}</div>
      `;
    }

    const earlierHtml =
      earlierUnflipped.length > 0
        ? `
          <div class="group-heading" style="margin-top:32px">📂 Unchecked from Earlier Stages (${earlierUnflipped.length})</div>
          <div class="cards-grid">${earlierUnflipped.map((c) => renderClueCardHtml(c)).join("")}</div>
        `
        : "";

    let footerBanner = "";
    if (state.stage >= 1 && state.stage <= 3 && state.pointsLeft === 0) {
      footerBanner = `
        <div class="discussion-banner">
          <div>
            <div class="eyebrow">STAGE ${state.stage} POINTS SPENT</div>
            <div style="font-family:var(--font-serif);font-size:1.1rem;color:var(--gold-soft)">
              You're out of points for this stage. Before moving on, discuss what you've uncovered.
            </div>
            <div style="font-size:0.88rem;color:var(--text-muted);margin-top:4px">Discussion: ${esc(st.discussionPrompt)}</div>
          </div>
          <button class="primary-cta" id="btn-next-stage" type="button">Enter Stage ${state.stage + 1} →</button>
        </div>
      `;
    } else if (state.stage === 4 && state.pointsLeft === 0) {
      footerBanner = `
        <div class="discussion-banner">
          <div>
            <div class="eyebrow">ALL 16 POINTS SPENT</div>
            <div style="font-family:var(--font-serif);font-size:1.12rem;color:var(--gold-soft)">
              No points left. From here, it's up to you.
            </div>
          </div>
          <button class="primary-cta" id="btn-enter-accusation" type="button">We Know Who Did It →</button>
        </div>
      `;
    } else if (state.stage <= 4) {
      footerBanner = `
        <div class="discussion-banner">
          <div>
            <div class="eyebrow">TEAM DISCUSSION PROMPT</div>
            <div style="font-size:0.96rem;color:var(--text-main)">${esc(st.discussionPrompt)}</div>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.86rem;color:var(--gold-bright)">
            ${state.pointsLeft} point${state.pointsLeft === 1 ? "" : "s"} remaining in Stage ${state.stage}
          </div>
        </div>
      `;
    }

    document.getElementById("panel-investigate").innerHTML = `
      <div class="section-header-bar">
        <div>
          <div class="eyebrow">${esc(st.code)} OF 4 · ${state.flippedIds.length} OF 30 INVESTIGATED</div>
          <h1 class="section-title">${esc(st.title)}</h1>
        </div>
      </div>
      <div class="gardener-note-banner">
        <div class="gardener-note-label">THE GARDENER'S NOTE</div>
        <div class="gardener-note-quote">${esc(st.gardenerNote)}</div>
      </div>
      ${currentCardsHtml}
      ${earlierHtml}
      ${footerBanner}
    `;
  }

  function renderFlippedPanel() {
    const flippedCards = state.flippedIds.map((id) => CARD_BY_ID[id]).filter(Boolean);
    document.getElementById("panel-flipped").innerHTML = `
      <div class="section-header-bar">
        <div>
          <div class="eyebrow">EVIDENCE WALL</div>
          <h1 class="section-title">Investigated Clues (${flippedCards.length})</h1>
        </div>
        <button class="secondary-cta" id="btn-flipped-compare" type="button">⚖️ Compare Side-by-Side</button>
      </div>
      ${
        flippedCards.length === 0
          ? `<div class="paper-card" style="text-align:center;color:var(--text-muted)">No investigation cards flipped yet. Enter Stage 1 to start spending Deep-Dive Points.</div>`
          : `<div class="cards-grid">${flippedCards.map((c) => renderClueCardHtml(c)).join("")}</div>`
      }
    `;
  }

  function computeEnding() {
    const accused = state.accusedId;
    const correctQuiz = DATA.questions.reduce((acc, q, idx) => acc + (state.quizAnswers[idx] === q.correctIndex ? 1 : 0), 0);
    const ironcladFound = IRONCLAD_IDS.filter((id) => state.flippedIds.includes(id)).length;

    if (accused !== "blue") return "fooled";
    if (correctQuiz === 3 && ironcladFound >= 2) return "ironclad";
    if (correctQuiz >= 2 && ironcladFound >= 1) return "master";
    return "short";
  }

  function renderAccusationPanel() {
    const panel = document.getElementById("panel-accusation");
    const acc = DATA.accusation;

    if (state.accPhase === "speech") {
      panel.innerHTML = `
        <div class="gardener-note-banner">
          <div class="gardener-note-label">THE GARDENER'S FINAL NOTE</div>
          <div class="gardener-note-quote">${esc(acc.gardenerNote)}</div>
        </div>
        <div class="paper-card" style="text-align:center;padding:34px 24px">
          <div class="eyebrow">STEP 1 OF ACCUSATION</div>
          <h2 class="section-title" style="margin:8px 0 12px">${esc(acc.speechPrompt)}</h2>
          <p style="color:var(--text-muted);max-width:600px;margin:0 auto 22px">
            Review your ${state.flippedIds.length} investigated clues as needed, then give every player one minute to make their case before the group points together.
          </p>
          <div class="countdown-box" style="max-width:420px;margin:0 auto 22px">
            <div class="eyebrow">OPTIONAL 1-MINUTE SPEAKER TIMER</div>
            <div class="countdown-number" id="speech-timer-display">${speechSeconds}s</div>
            <div style="display:flex;gap:10px;justify-content:center">
              <button class="secondary-cta" id="btn-speech-start" type="button">Start 60s</button>
              <button class="secondary-cta" id="btn-speech-reset" type="button">Reset</button>
            </div>
          </div>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
            <button class="secondary-cta" data-goto-tab="flipped" type="button">Review Investigated Clues</button>
            <button class="primary-cta" id="btn-goto-vote" type="button">Ready to Point &amp; Vote →</button>
          </div>
        </div>
      `;
      return;
    }

    if (state.accPhase === "vote") {
      const counts = SUSPECT_IDS.map((id) => ({ id, count: state.votes[id] || 0 }));
      const maxVotes = Math.max(...counts.map((c) => c.count));
      const leaders = maxVotes > 0 ? counts.filter((c) => c.count === maxVotes) : [];
      const isTie = leaders.length > 1;
      const leaderChar = leaders.length === 1 ? CHAR_BY_ID[leaders[0].id] : null;

      panel.innerHTML = `
        <div class="paper-card">
          <div class="eyebrow">STEP 2 · GROUP ACCUSATION</div>
          <h2 class="section-title" style="margin-bottom:8px">${esc(acc.countdownPrompt)}</h2>
          <div class="countdown-box">
            <div class="countdown-number" id="point-countdown-num">3 · 2 · 1</div>
            <button class="secondary-cta" id="btn-run-countdown" type="button">▶ Run 3-2-1 Countdown</button>
          </div>

          <h3 style="font-family:var(--font-serif);color:var(--gold-soft);margin-top:20px">${esc(acc.votePrompt)}</h3>
          <div class="vote-grid">
            ${SUSPECT_IDS.map((id) => {
              const ch = CHAR_BY_ID[id];
              const v = state.votes[id] || 0;
              const isLead = maxVotes > 0 && v === maxVotes;
              return `
                <div class="vote-card ${isLead ? "leading" : ""}">
                  <img class="vote-mask-img" src="${esc(ch.maskIcon)}" alt="${esc(ch.codename)}"/>
                  <div style="font-family:var(--font-serif);font-weight:700;color:${ch.color}">${esc(ch.codename)}</div>
                  <div style="font-size:0.82rem;color:var(--text-muted)">${esc(ch.name)}</div>
                  <div class="vote-stepper">
                    <button class="step-btn" data-vote-dec="${id}" type="button">−</button>
                    <span class="vote-count-num">${v}</span>
                    <button class="step-btn" data-vote-inc="${id}" type="button">+</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          ${
            isTie
              ? `<div class="in-image-callout" style="border-left-color:#d93848;color:#ffadb5;margin-bottom:16px">${esc(acc.tieMessage)}</div>`
              : leaderChar
                ? `<div class="in-image-callout" style="margin-bottom:16px">Your team is accusing <strong>${esc(leaderChar.codename)} (${esc(leaderChar.name)})</strong>. Once submitted, this cannot be changed.</div>`
                : `<p style="color:var(--text-dim);margin-bottom:16px">Enter the vote counts above to lock in your accusation.</p>`
          }

          <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
            <button class="secondary-cta" id="btn-vote-back" type="button">← Think Again</button>
            <button class="primary-cta" id="btn-submit-vote" type="button" ${!leaderChar ? "disabled" : ""}>Submit Accusation →</button>
          </div>
        </div>
      `;
      return;
    }

    if (state.accPhase === "quiz") {
      const q = DATA.questions[state.quizIndex];
      const chosen = state.quizAnswers[state.quizIndex];
      const accused = CHAR_BY_ID[state.accusedId];

      panel.innerHTML = `
        <div class="paper-card">
          <div class="eyebrow">ACCUSED: ${esc(accused.codename.toUpperCase())} · QUESTION ${state.quizIndex + 1} OF ${DATA.questions.length}</div>
          <h2 class="section-title" style="margin:8px 0 18px">${esc(q.prompt)}</h2>
          <div>
            ${q.options
              .map(
                (opt, i) => `
              <button class="quiz-option-btn ${chosen === i ? "selected" : ""}" data-quiz-opt="${i}" type="button">
                ${esc(opt)}
              </button>`
              )
              .join("")}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:16px">
            <button class="primary-cta" id="btn-quiz-next" type="button" ${chosen === undefined ? "disabled" : ""}>
              ${state.quizIndex < DATA.questions.length - 1 ? "Next Question →" : "Reveal Ending →"}
            </button>
          </div>
        </div>
      `;
      return;
    }

    if (state.accPhase === "ending") {
      const end = DATA.endings[state.endingId];
      const accused = CHAR_BY_ID[state.accusedId];
      const correctQuiz = DATA.questions.reduce((acc, q, idx) => acc + (state.quizAnswers[idx] === q.correctIndex ? 1 : 0), 0);
      const ironcladFound = IRONCLAD_IDS.filter((id) => state.flippedIds.includes(id)).length;

      panel.innerHTML = `
        <div class="paper-card">
          <div class="eyebrow">${esc(end.badge)}</div>
          <h1 class="section-title" style="margin:6px 0 16px">${esc(end.title)}</h1>
          <img class="ending-hero" src="${esc(end.image)}" alt="${esc(end.title)}"/>
          <div style="font-family:var(--font-serif);font-size:1.1rem;line-height:1.8;margin-bottom:20px">
            ${end.paragraphs.map((p) => `<p style="margin-bottom:12px">${esc(p.replace("{suspect}", `${accused.codename} (${accused.name})`))}</p>`).join("")}
          </div>
          <div class="in-image-callout" style="margin-bottom:20px">
            Accused: <strong>${esc(accused.codename)}</strong> · Questions Correct: <strong>${correctQuiz}/3</strong> · Key Evidence Found: <strong>${ironcladFound}/3</strong>
          </div>
          <div style="display:flex;justify-content:flex-end">
            <button class="primary-cta" id="btn-goto-truth" type="button">Read the Full Truth →</button>
          </div>
        </div>
      `;
      return;
    }

    if (state.accPhase === "truth") {
      const tr = DATA.truth;
      const end = DATA.endings[state.endingId];
      panel.innerHTML = `
        <div class="paper-card" style="margin-bottom:20px">
          <div class="eyebrow">THE FULL TRUTH</div>
          <h1 class="section-title" style="margin-bottom:14px">That Night in Rose Manor</h1>
          <img class="ending-hero" src="${esc(tr.heroImage)}" alt="The Colorless Rose"/>
          <table class="data-table">
            <thead><tr><th>Time</th><th>What Truly Happened</th></tr></thead>
            <tbody>
              ${tr.thatNight.map((r) => `<tr><td><strong>${esc(r.time)}</strong></td><td>${esc(r.text)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="paper-card" style="margin-bottom:20px">
          <div class="eyebrow">SIX ATTEMPTS</div>
          <h2 class="section-title" style="margin-bottom:10px">The Six Thorns</h2>
          <table class="data-table">
            <thead><tr><th>Rose</th><th>What They Did</th><th>Why It Failed</th></tr></thead>
            <tbody>
              ${tr.sixThorns.map((r) => `<tr><td style="color:${r.color};font-weight:700">${esc(r.rose)}</td><td>${esc(r.act)}</td><td>${esc(r.whyFailed)}</td></tr>`).join("")}
            </tbody>
          </table>
          <div class="in-image-callout" style="margin-top:16px"><strong>The Fatal Wound:</strong> ${esc(tr.fatalWoundSummary)}</div>
        </div>

        <div class="paper-card" style="margin-bottom:20px">
          <div class="eyebrow">TWENTY YEARS AGO</div>
          <h2 class="section-title" style="margin-bottom:10px">Truth Behind the Six Envelopes</h2>
          <table class="data-table">
            <thead><tr><th>Envelope</th><th>What You Didn't Know</th></tr></thead>
            <tbody>
              ${tr.envelopesTruth.map((r) => `<tr><td style="color:${r.color};font-weight:700">${esc(r.rose)}</td><td>${esc(r.truth)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>

        <div class="paper-card" style="margin-bottom:20px">
          <div class="eyebrow">CONFESSION</div>
          <h2 class="section-title" style="margin-bottom:12px">Blue Rose's Confession</h2>
          <img class="ending-hero" src="${esc(tr.confessionImage)}" alt="Blue Rose's Confession"/>
          <div style="font-family:var(--font-serif);font-size:1.08rem;font-style:italic;line-height:1.85">
            ${tr.confession.map((p) => `<p style="margin-bottom:12px">${esc(p)}</p>`).join("")}
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:20px">
            <button class="primary-cta" id="btn-truth-next" type="button">
              ${end.allowEnvelopeChoice ? "Decide the Fate of the Envelopes →" : "See Post-Game Review (All 30 Clues) →"}
            </button>
          </div>
        </div>
      `;
      return;
    }

    if (state.accPhase === "envelope_choice") {
      const ec = DATA.envelopeChoice;
      const chosen = ec.options.find((o) => o.id === state.envelopeChoiceId);
      panel.innerHTML = `
        <div class="paper-card">
          <div class="eyebrow">FINAL CHOICE</div>
          <h1 class="section-title" style="margin-bottom:10px">${esc(ec.prompt)}</h1>
          ${
            !chosen
              ? `<div class="choice-two-col">
                  ${ec.options
                    .map(
                      (o) => `
                    <button class="choice-card-btn" data-env-choice="${o.id}" type="button">
                      <div style="font-family:var(--font-serif);font-size:1.18rem;color:var(--gold-soft);font-weight:700">${esc(o.title)}</div>
                      <span style="font-size:0.86rem;color:var(--text-muted)">Click to choose this epilogue →</span>
                    </button>`
                    )
                    .join("")}
                </div>`
              : `
                <img class="ending-hero" src="${esc(chosen.image)}" alt="${esc(chosen.title)}" style="margin-top:14px"/>
                <h2 style="font-family:var(--font-serif);color:var(--gold-bright);margin-bottom:10px">${esc(chosen.title)}</h2>
                <p style="font-family:var(--font-serif);font-size:1.12rem;line-height:1.8;margin-bottom:22px">${esc(chosen.outcome)}</p>
                <div style="display:flex;justify-content:flex-end">
                  <button class="primary-cta" id="btn-goto-review" type="button">Open Post-Game Review (All 30 Clues) →</button>
                </div>
              `
          }
        </div>
      `;
      return;
    }

    if (state.accPhase === "review") {
      panel.innerHTML = `
        <div class="section-header-bar">
          <div>
            <div class="eyebrow">POST-GAME REVIEW</div>
            <h1 class="section-title">${esc(DATA.review.title)}</h1>
            <p style="color:var(--text-muted);margin-top:4px">
              30 investigation points — you inspected ${state.flippedIds.length}. Now, all 30 are flipped open.
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="secondary-cta" id="btn-share-result" type="button">📤 Share with Friends</button>
            <button class="primary-cta" id="btn-play-again" type="button">🔄 Play Again</button>
          </div>
        </div>
        <div class="gardener-note-banner" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
          ${renderEarringSvg(50)}
          <div>
            <div class="gardener-note-label">HIDDEN VISUAL DETAIL · THE EARRING</div>
            <div style="color:#fff3de">${esc(DATA.review.earringCallout)}</div>
          </div>
        </div>
        <div class="cards-grid">
          ${DATA.cards.map((c) => renderClueCardHtml(c, { forceRevealed: true, reviewMode: true })).join("")}
        </div>
      `;
    }
  }

  function renderAll() {
    applyView();
    syncAudioButtons();

    const home = document.getElementById("screen-home");
    const rules = document.getElementById("screen-rules");
    const topBar = document.getElementById("top-bar");
    const shell = document.getElementById("app-shell");

    home.classList.toggle("hidden", state.screen !== "home");
    rules.classList.toggle("hidden", state.screen !== "rules");
    topBar.classList.toggle("hidden", state.screen !== "game");
    shell.classList.toggle("hidden", state.screen !== "game");

    if (state.screen === "home") {
      const saved = loadSavedState();
      document.getElementById("btn-home-resume").classList.toggle("hidden", !saved || saved.screen === "home");
      return;
    }

    if (state.screen === "rules") {
      renderRules();
      return;
    }

    updateTopBar();
    ["public", "investigate", "flipped", "accusation"].forEach((t) => {
      document.getElementById(`panel-${t}`).classList.toggle("hidden", state.activeTab !== t);
    });

    if (state.activeTab === "public") renderPublicPanel();
    if (state.activeTab === "investigate") renderInvestigatePanel();
    if (state.activeTab === "flipped") renderFlippedPanel();
    if (state.activeTab === "accusation") renderAccusationPanel();
  }

  function openSettingsMenu() {
    openModal({
      kicker: "GAME MENU",
      title: "Settings & Progress",
      bodyHtml: `
        <div style="display:flex;flex-direction:column;gap:12px">
          <button class="secondary-cta" id="menu-view-rules" type="button">📜 View Rules &amp; Stage Table</button>
          <button class="secondary-cta" id="menu-toggle-view" type="button">${state.view === "tv" ? "💻 Switch to Laptop View" : "📺 Switch to TV / Projector View"}</button>
          <button class="secondary-cta" id="menu-toggle-audio" type="button">${!window.RoseAudio || !window.RoseAudio.isEnabled() ? "🔊 Turn Storm Music ON" : "🔇 Turn Storm Music OFF"}</button>
          <button class="primary-cta" id="menu-reset-game" type="button" style="margin-top:8px">🔄 Start a Fresh Game</button>
        </div>
      `,
      footerHtml: `<button class="secondary-cta" id="menu-close" type="button">Close</button>`
    });
    document.getElementById("menu-view-rules").addEventListener("click", () => {
      closeModal();
      state.screen = "rules";
      renderAll();
    });
    document.getElementById("menu-toggle-view").addEventListener("click", () => {
      toggleView();
      closeModal();
    });
    document.getElementById("menu-toggle-audio").addEventListener("click", () => {
      toggleAudio();
      closeModal();
    });
    document.getElementById("menu-reset-game").addEventListener("click", () => {
      if (confirm("Reset all progress and start a new game?")) {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState(state.view);
        closeModal();
        renderAll();
      }
    });
    document.getElementById("menu-close").addEventListener("click", closeModal);
  }

  // ================= EVENT DELEGATION =================
  function bindEvents() {
    document.getElementById("btn-home-start").addEventListener("click", () => {
      state = createDefaultState(state.view);
      state.screen = "rules";
      saveState();
      renderAll();
      scrollToTop();
    });

    document.getElementById("btn-home-resume").addEventListener("click", () => {
      const saved = loadSavedState();
      if (saved) {
        state = saved;
        state.screen = "game";
        renderAll();
        scrollToTop();
      }
    });

    document.getElementById("btn-rules-back").addEventListener("click", () => {
      state.screen = state.stage > 0 ? "game" : "home";
      renderAll();
    });

    document.getElementById("btn-rules-ready").addEventListener("click", () => {
      state.screen = "game";
      if (state.stage === 0) state.activeTab = "public";
      saveState();
      renderAll();
      scrollToTop();
    });

    document.getElementById("home-audio-btn").addEventListener("click", toggleAudio);
    document.getElementById("rules-audio-btn").addEventListener("click", toggleAudio);
    document.getElementById("btn-toggle-audio").addEventListener("click", toggleAudio);
    document.getElementById("home-view-btn").addEventListener("click", toggleView);
    document.getElementById("btn-toggle-view").addEventListener("click", toggleView);
    document.getElementById("btn-open-compare").addEventListener("click", openCompareModal);
    document.getElementById("btn-open-menu").addEventListener("click", openSettingsMenu);
    document.getElementById("btn-home-logo").addEventListener("click", () => {
      state.activeTab = "public";
      saveState();
      renderAll();
    });

    document.querySelectorAll(".nav-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        const tab = btn.dataset.tab;
        if (tab === "accusation" && state.stage < 5) {
          enterAccusation();
          return;
        }
        state.activeTab = tab;
        saveState();
        renderAll();
        scrollToTop();
      });
    });

    document.getElementById("btn-modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
    document.getElementById("btn-close-lightbox").addEventListener("click", closeLightbox);
    document.getElementById("art-lightbox").addEventListener("click", (e) => {
      if (e.target.id === "art-lightbox") closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeLightbox();
        closeModal();
      }
    });

    // Delegated clicks inside main shell & modals
    document.addEventListener("click", (e) => {
      const zoomEl = e.target.closest("[data-zoom-src]");
      if (zoomEl) {
        openLightbox(zoomEl.dataset.zoomSrc, zoomEl.dataset.zoomCap || "");
        return;
      }

      const subBtn = e.target.closest("[data-public-sub]");
      if (subBtn) {
        state.publicSubTab = subBtn.dataset.publicSub;
        saveState();
        renderPublicPanel();
        return;
      }

      const envCard = e.target.closest("[data-open-envelope]");
      if (envCard) {
        const eid = envCard.dataset.openEnvelope;
        if (!state.openedEnvelopes.includes(eid)) {
          state.openedEnvelopes.push(eid);
          saveState();
          renderPublicPanel();
        }
        return;
      }

      if (e.target.id === "btn-enter-stage-1" || e.target.id === "btn-enter-stage-1-alt") {
        startStage(1);
        return;
      }

      if (e.target.id === "btn-next-stage") {
        startStage(state.stage + 1);
        return;
      }

      if (e.target.id === "btn-enter-accusation") {
        enterAccusation();
        return;
      }

      const gotoTab = e.target.closest("[data-goto-tab]");
      if (gotoTab) {
        state.activeTab = gotoTab.dataset.gotoTab;
        saveState();
        renderAll();
        scrollToTop();
        return;
      }

      const flipBtn = e.target.closest("[data-flip-card]");
      if (flipBtn) {
        promptFlipCard(flipBtn.dataset.flipCard);
        return;
      }

      const openCardBtn = e.target.closest("[data-open-card]");
      if (openCardBtn) {
        openCardModal(openCardBtn.dataset.openCard);
        return;
      }

      const thumbEl = e.target.closest("[data-card-thumb]");
      if (thumbEl) {
        const cid = thumbEl.dataset.cardThumb;
        if (state.flippedIds.includes(cid) || state.accPhase === "review") {
          openCardModal(cid);
        } else {
          promptFlipCard(cid);
        }
        return;
      }

      const cmpBtn = e.target.closest("[data-compare-key]");
      if (cmpBtn) {
        toggleCompareItem(cmpBtn.dataset.compareKey);
        return;
      }

      if (e.target.id === "btn-flipped-compare") {
        openCompareModal();
        return;
      }

      // Accusation flow
      if (e.target.id === "btn-speech-start") {
        if (speechTimerInterval) clearInterval(speechTimerInterval);
        speechTimerInterval = setInterval(() => {
          speechSeconds = Math.max(0, speechSeconds - 1);
          const disp = document.getElementById("speech-timer-display");
          if (disp) disp.textContent = `${speechSeconds}s`;
          if (speechSeconds === 0) clearInterval(speechTimerInterval);
        }, 1000);
        return;
      }

      if (e.target.id === "btn-speech-reset") {
        if (speechTimerInterval) clearInterval(speechTimerInterval);
        speechSeconds = 60;
        const disp = document.getElementById("speech-timer-display");
        if (disp) disp.textContent = "60s";
        return;
      }

      if (e.target.id === "btn-goto-vote") {
        if (speechTimerInterval) clearInterval(speechTimerInterval);
        state.accPhase = "vote";
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      if (e.target.id === "btn-run-countdown") {
        if (countdownInterval) clearInterval(countdownInterval);
        const steps = ["3", "2", "1", "POINT NOW!"];
        let idx = 0;
        const el = document.getElementById("point-countdown-num");
        if (el) el.textContent = steps[0];
        countdownInterval = setInterval(() => {
          idx += 1;
          if (el && steps[idx]) el.textContent = steps[idx];
          if (idx >= steps.length - 1) clearInterval(countdownInterval);
        }, 900);
        return;
      }

      const incBtn = e.target.closest("[data-vote-inc]");
      if (incBtn) {
        const id = incBtn.dataset.voteInc;
        state.votes[id] = (state.votes[id] || 0) + 1;
        saveState();
        renderAccusationPanel();
        return;
      }

      const decBtn = e.target.closest("[data-vote-dec]");
      if (decBtn) {
        const id = decBtn.dataset.voteDec;
        state.votes[id] = Math.max(0, (state.votes[id] || 0) - 1);
        saveState();
        renderAccusationPanel();
        return;
      }

      if (e.target.id === "btn-vote-back") {
        state.accPhase = "speech";
        saveState();
        renderAccusationPanel();
        return;
      }

      if (e.target.id === "btn-submit-vote") {
        const counts = SUSPECT_IDS.map((id) => ({ id, count: state.votes[id] || 0 }));
        const maxVotes = Math.max(...counts.map((c) => c.count));
        const leaders = counts.filter((c) => c.count === maxVotes);
        if (maxVotes <= 0 || leaders.length !== 1) return;
        state.accusedId = leaders[0].id;
        state.accPhase = "quiz";
        state.quizIndex = 0;
        state.quizAnswers = [];
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      const qOpt = e.target.closest("[data-quiz-opt]");
      if (qOpt) {
        state.quizAnswers[state.quizIndex] = Number(qOpt.dataset.quizOpt);
        saveState();
        renderAccusationPanel();
        return;
      }

      if (e.target.id === "btn-quiz-next") {
        if (state.quizIndex < DATA.questions.length - 1) {
          state.quizIndex += 1;
        } else {
          state.endingId = computeEnding();
          state.accPhase = "ending";
        }
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      if (e.target.id === "btn-goto-truth") {
        state.accPhase = "truth";
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      if (e.target.id === "btn-truth-next") {
        const end = DATA.endings[state.endingId];
        state.accPhase = end && end.allowEnvelopeChoice ? "envelope_choice" : "review";
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      const envChoice = e.target.closest("[data-env-choice]");
      if (envChoice) {
        state.envelopeChoiceId = envChoice.dataset.envChoice;
        saveState();
        renderAccusationPanel();
        return;
      }

      if (e.target.id === "btn-goto-review") {
        state.accPhase = "review";
        saveState();
        renderAccusationPanel();
        scrollToTop();
        return;
      }

      if (e.target.id === "btn-share-result") {
        const end = DATA.endings[state.endingId];
        const correctQuiz = DATA.questions.reduce((acc, q, idx) => acc + (state.quizAnswers[idx] === q.correctIndex ? 1 : 0), 0);
        const ironcladFound = IRONCLAD_IDS.filter((id) => state.flippedIds.includes(id)).length;
        const summary = `🥀 Rose Manor: Death of the Gardener\nEnding: ${end ? end.title : ""}\nQuiz: ${correctQuiz}/3 · Key Evidence: ${ironcladFound}/3 (${state.flippedIds.length}/30 clues inspected)`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(() => showToast("Result copied to clipboard!"));
        } else {
          showToast(summary);
        }
        return;
      }

      if (e.target.id === "btn-play-again") {
        localStorage.removeItem(STORAGE_KEY);
        state = createDefaultState(state.view);
        renderAll();
        scrollToTop();
      }
    });
  }

  // ================= RAIN BACKDROP =================
  function initRain() {
    const canvas = document.getElementById("rain-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let drops = [];
    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      drops = Array.from({ length: 70 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        len: 10 + Math.random() * 14,
        speed: 4 + Math.random() * 6
      }));
    }
    resize();
    window.addEventListener("resize", resize);
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(218, 190, 145, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      drops.forEach((d) => {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2, d.y + d.len);
        d.y += d.speed;
        d.x -= 0.7;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * canvas.width;
        }
      });
      ctx.stroke();
      requestAnimationFrame(tick);
    }
    tick();
  }

  // ================= BOOT =================
  function init() {
    const saved = loadSavedState();
    if (saved) state.view = saved.view || "laptop";
    bindEvents();
    initRain();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
