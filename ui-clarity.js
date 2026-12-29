// ==========================================
// GoonOS™ ui-clarity.js — Pillar 1
// Command Palette (Ctrl+K), Quick-Jump Rail,
// Battle Guide Modal & Streamlined Clean HUD
// ==========================================

(function () {
  const API = window.GoonAPI;
  const cmdModal = document.getElementById("cmdPaletteModal");
  const cmdBtn = document.getElementById("cmdPaletteBtn");
  const cmdClose = document.getElementById("closeCmdPaletteBtn");
  const cmdInput = document.getElementById("cmdPaletteInput");
  const cmdList = document.getElementById("cmdPaletteList");
  const cleanBtn = document.getElementById("cleanHudBtn");
  const railEl = document.getElementById("quickNavRail");
  const guideBtn = document.getElementById("battleGuideBtn");
  const guideModal = document.getElementById("battleGuideModal");
  const guideClose = document.getElementById("closeBattleGuideBtn");
  const guideTabs = document.getElementById("battleGuideTabs");
  const guideBody = document.getElementById("battleGuideBody");

  const CLEAN_KEY = "goonos_clean_hud";
  let cleanMode = localStorage.getItem(CLEAN_KEY) === "1";

  function applyCleanMode(on, silent = false) {
    cleanMode = !!on;
    document.body.classList.toggle("clean-hud", cleanMode);
    if (cleanBtn) {
      cleanBtn.title = cleanMode ? "Exit Clean View (Restore Floating Widgets)" : "Toggle Clean View / Streamlined HUD";
      cleanBtn.textContent = cleanMode ? "✨" : "🧼";
    }
    try { localStorage.setItem(CLEAN_KEY, cleanMode ? "1" : "0"); } catch { /* ignore */ }
    if (!silent) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "clean_hud_toggled", on: cleanMode } }));
      if (API && API.showToast) {
        API.showToast(cleanMode ? "🧼 Clean View ON — floating clutter hidden!" : "✨ Full Chaos HUD restored!");
      }
    }
  }
  applyCleanMode(cleanMode, true);

  cleanBtn?.addEventListener("click", () => applyCleanMode(!cleanMode));

  // ==========================================
  // 1. FLOATING QUICK-JUMP SECTION RAIL
  // ==========================================
  const RAIL_SECTIONS = [
    { id: "nexusSection", icon: "🌐", label: "System Nexus" },
    { id: "arcadeSection", icon: "🕹️", label: "Arcade" },
    { id: "shopSection", icon: "🏪", label: "Shop (36)" },
    { id: "questsSection", icon: "📋", label: "Quests" },
    { id: "forgeSection", icon: "⚗️", label: "Crafting Forge" },
    { id: "porkTerminal", icon: "🦎", label: "Pork AI & Hero" },
    { id: "congressSection", icon: "🏛️", label: "Congress Hearing" },
    { id: "keynoteSection", icon: "🎤", label: "Tech Keynote" },
    { id: "storySection", icon: "🕒", label: "3:14 AM Story" },
    { id: "soundboard", icon: "🔊", label: "Soundboard" },
    { id: "pricing", icon: "💳", label: "360+ Plans" },
    { id: "deepVault", icon: "🖥️", label: "Server Basement" }
  ];

  let railCollapsed = false;
  function buildRail() {
    if (!railEl) return;
    const valid = RAIL_SECTIONS.filter((s) => document.querySelector(`#${s.id}`));
    railEl.innerHTML = `
      <button class="qnr-toggle" title="Collapse/Expand Map">MAP</button>
      ${valid.map((s) => `<button class="qnr-item" data-target="${s.id}" aria-label="${s.label}">${s.icon}<span class="qnr-tip">${s.label}</span></button>`).join("")}
    `;
    railEl.querySelector(".qnr-toggle")?.addEventListener("click", () => {
      railCollapsed = !railCollapsed;
      railEl.classList.toggle("rail-collapsed", railCollapsed);
      railEl.querySelector(".qnr-toggle").textContent = railCollapsed ? "+" : "MAP";
    });
    railEl.querySelectorAll(".qnr-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const el = document.querySelector(`#${btn.dataset.target}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    // Scroll spy highlight
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        railEl.querySelectorAll(".qnr-item").forEach((b) => {
          b.classList.toggle("active", b.dataset.target === id);
        });
      });
    }, { rootMargin: "-28% 0px -58% 0px", threshold: 0 });
    valid.forEach((s) => {
      const el = document.querySelector(`#${s.id}`);
      if (el) observer.observe(el);
    });
  }
  buildRail();

  // ==========================================
  // 2. COMMAND PALETTE (Ctrl+K / ⌘ Jump)
  // ==========================================
  let cmdItems = [];
  let filteredItems = [];
  let selectedIdx = 0;

  function buildCmdIndex() {
    const items = [];
    // Actions
    items.push(
      { cat: "Actions", icon: "🖥️", name: "Open GoonOS Desktop", desc: "Launch the 26-app interactive operating system", tag: "OS", run: () => window.GoonOS?.openOS() },
      { cat: "Actions", icon: "📖", name: "Open Boss & Minion Codex", desc: "Inspect all 3 bosses and 11 animated SVG minions", tag: "Codex", run: () => document.getElementById("openCodexBtn")?.click() },
      { cat: "Actions", icon: "🏆", name: "Open Trophy Room (100)", desc: "Filter achievements across Combat, OS, Tycoon & Comedy", tag: "Trophies", run: () => document.getElementById("trophyBtn")?.click() },
      { cat: "Actions", icon: "❓", name: "Open Battle Guide & Controls", desc: "Read counters for Greg's plans, mirrors, traps & bosses", tag: "Guide", run: () => openBattleGuide() },
      { cat: "Actions", icon: "🧼", name: cleanMode ? "Disable Clean View HUD" : "Enable Clean View HUD", desc: "Toggle floating widgets, ads & ticker clutter", tag: "View", run: () => applyCleanMode(!cleanMode) },
      { cat: "Actions", icon: "🌙", name: "Restore Dark Mode & Fix Chaos", desc: "Clear tilt/light mode/drunk filters immediately", tag: "Fix", run: () => document.getElementById("resetChaosBtn")?.click() },
      { cat: "Actions", icon: "🚀", name: "Pivot to AI (+Valuation)", desc: "Instant buzzword funding boost", tag: "Action", run: () => document.getElementById("pivotBtn")?.click() }
    );

    // Boss challenges (only if unlocked!)
    if (API && API.isGregUnlocked && API.isGregUnlocked()) {
      items.push(
        { cat: "Bosses", icon: "⚔️", name: "Respawn Greg", desc: "Launch Greg chaos battle (Wave 1+)", tag: "Boss", run: () => document.getElementById("respawnGregBtn")?.click() },
        { cat: "Bosses", icon: "👑", name: "Challenge Wave 6+ Raid", desc: "Skip straight to Minion Overlord Greg", tag: "Boss", run: () => document.getElementById("respawnWave6Btn")?.click() },
        { cat: "Bosses", icon: "🐍", name: "Challenge Brad Chadley Hydra", desc: "Fight Boss #2 — 3-headed 10x Mega-VC Hydra", tag: "Boss", run: () => document.getElementById("challengeBradBtn")?.click() },
        { cat: "Bosses", icon: "🧩", name: "Challenge Sentient <div> Titan", desc: "Fight Boss #3 — CSS glitch-cube with weakpoints", tag: "Boss", run: () => document.getElementById("challengeDivBtn")?.click() }
      );
    }

    // Sections
    RAIL_SECTIONS.forEach((s) => {
      items.push({
        cat: "Sections",
        icon: s.icon,
        name: s.label,
        desc: `Jump smoothly to #${s.id}`,
        tag: "Zone",
        run: () => document.querySelector(`#${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
      });
    });

    // All GoonOS Apps
    const meta = window.GoonOS && window.GoonOS.getAppMeta ? window.GoonOS.getAppMeta() : {};
    Object.entries(meta).forEach(([appId, m]) => {
      items.push({
        cat: "GoonOS Apps",
        icon: (m.title || "🖥️").split(" ")[0],
        name: m.title || appId,
        desc: `Launch ${appId} inside GoonOS Desktop`,
        tag: "App",
        run: () => window.GoonOS?.openOS(appId)
      });
    });

    // Shop Upgrades
    document.querySelectorAll(".shop-card").forEach((card) => {
      const h3 = card.querySelector("h3")?.textContent?.trim();
      const cost = card.querySelector(".shop-cost")?.textContent?.trim() || "";
      const ico = card.querySelector(".shop-ico")?.textContent?.trim() || "🏪";
      if (!h3) return;
      items.push({
        cat: "Shop Upgrades",
        icon: ico,
        name: h3,
        desc: cost,
        tag: "Shop",
        run: () => {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          card.classList.add("cmd-highlight");
          setTimeout(() => card.classList.remove("cmd-highlight"), 1400);
        }
      });
    });

    // Achievements
    if (window.GoonArcade && window.GoonArcade.getTrophies) {
      const unl = window.GoonArcade.getUnlockedSet ? window.GoonArcade.getUnlockedSet() : new Set();
      window.GoonArcade.getTrophies().forEach((t) => {
        items.push({
          cat: "Trophies",
          icon: unl.has(t.id) ? t.icon : "🔒",
          name: `${t.name}${unl.has(t.id) ? " ✓" : ""}`,
          desc: t.desc,
          tag: t.cat || "Trophy",
          run: () => document.getElementById("trophyBtn")?.click()
        });
      });
    }

    return items;
  }

  function renderCmdList() {
    if (!cmdList) return;
    if (filteredItems.length === 0) {
      cmdList.innerHTML = `<div class="cmd-empty">No matches found — try "flappy", "brad", "forge", "dark", or "brisket".</div>`;
      return;
    }
    let html = "";
    let lastCat = "";
    filteredItems.forEach((it, idx) => {
      if (it.cat !== lastCat) {
        html += `<div class="cmd-cat-label">${it.cat}</div>`;
        lastCat = it.cat;
      }
      html += `
        <button class="cmd-item ${idx === selectedIdx ? "selected" : ""}" data-idx="${idx}">
          <span class="cmd-item-ico">${it.icon}</span>
          <span class="cmd-item-text">
            <strong>${it.name}</strong>
            <small>${it.desc}</small>
          </span>
          <span class="cmd-item-tag">${it.tag}</span>
        </button>
      `;
    });
    cmdList.innerHTML = html;
    cmdList.querySelectorAll(".cmd-item").forEach((b) => {
      b.addEventListener("click", () => runCmdItem(Number(b.dataset.idx)));
    });
    cmdList.querySelector(".cmd-item.selected")?.scrollIntoView({ block: "nearest" });
  }

  function filterCmds(q) {
    const query = (q || "").trim().toLowerCase();
    if (!query) {
      filteredItems = cmdItems.slice(0, 42);
    } else {
      const tokens = query.split(/\s+/);
      filteredItems = cmdItems.filter((it) => {
        const hay = `${it.name} ${it.desc} ${it.cat} ${it.tag}`.toLowerCase();
        return tokens.every((tk) => hay.includes(tk));
      }).slice(0, 40);
    }
    selectedIdx = 0;
    renderCmdList();
  }

  function runCmdItem(idx) {
    const it = filteredItems[idx];
    if (!it) return;
    closeCmdPalette();
    try { it.run(); } catch { /* ignore */ }
  }

  function openCmdPalette() {
    if (!cmdModal) return;
    cmdItems = buildCmdIndex();
    cmdModal.hidden = false;
    if (cmdInput) cmdInput.value = "";
    filterCmds("");
    setTimeout(() => cmdInput?.focus(), 30);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "cmd_palette_opened" } }));
  }

  function closeCmdPalette() {
    if (cmdModal) cmdModal.hidden = true;
  }

  cmdBtn?.addEventListener("click", openCmdPalette);
  cmdClose?.addEventListener("click", closeCmdPalette);
  cmdModal?.addEventListener("click", (e) => { if (e.target === cmdModal) closeCmdPalette(); });
  cmdInput?.addEventListener("input", (e) => filterCmds(e.target.value));
  cmdInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filteredItems.length) { selectedIdx = (selectedIdx + 1) % filteredItems.length; renderCmdList(); }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filteredItems.length) { selectedIdx = (selectedIdx - 1 + filteredItems.length) % filteredItems.length; renderCmdList(); }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCmdItem(selectedIdx);
    } else if (e.key === "Escape") {
      closeCmdPalette();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && cmdModal.hidden) openCmdPalette();
      else closeCmdPalette();
    } else if (e.key === "Escape") {
      if (cmdModal && !cmdModal.hidden) closeCmdPalette();
      if (guideModal && !guideModal.hidden) closeBattleGuide();
    }
  });

  // ==========================================
  // 3. BATTLE GUIDE & CONTROLS MODAL
  // ==========================================
  const GUIDE_DATA = {
    basics: [
      { title: "🖱️ Bonk Greg & Minions Directly", text: "Click Greg or any floating minion to deal bonk damage and build your Combo multiplier (x1 → x5). Upgrade your damage in the Shop with Titanium Bonk & VC Sniper Scope!" },
      { title: "⚡ HUD Buttons & Cooldowns", text: "Zap fires an orbital beam (-40 HP). Shield reflects Greg's attacks for 6s. Brisket Bait costs 10 🥩 and distracts Greg for 4s. Hose puts out burning cards; Repair heals shattered cards." },
      { title: "🔄 Next-Wave Popup Rule", text: "The Victory / Next-Wave popup can ONLY be closed using its explicit Cancel/Stop or Next Wave buttons so stray combat clicks never accidentally dismiss your reward." }
    ],
    counters: [
      { title: "🪞 Mirror Aura (Pink Shimmer on Greg)", text: "Wave 7+ Greg activates a Mirror Aura that reflects Pork Boy's strikes! Counter it immediately by manually BONKING Greg yourself — shattering the mirror deals +30 bonus damage and unlocks a trophy!" },
      { title: "🥩 Fake A5 Wagyu Brisket Lures", text: "A suspicious golden button saying 'A5 WAGYU BRISKET?' spawns mid-fight. Click it before its 2.4s timer expires to smash the decoy for +20 🪙 and -25 HP to Greg (otherwise it stuns Pork Boy)." },
      { title: "🤡 Deceptive Trap Buttons", text: "Fake 'DESTROY GREG' buttons heal/buff Greg if clicked directly! Always click the tiny 🗑️ Disarm button in their corner for +25 🪙 Coins & +15 DMG to Greg." },
      { title: "👻 Spectral Illusions (0 DMG)", text: "Translucent purple Greg clones fire harmless fake fireballs. Click them once to pop them in a puff of smoke (+15 Score, 0 risk to your HP)." }
    ],
    porkboy: [
      { title: "🦸 Unlocking & Upgrading Pork Boy", text: "Ask Mark Pork AI to 'Summon Pork Boy' to unlock him permanently. Earn 9 evolution upgrades across the Bunker, Server Basement, Shop, GoonOS Arcade, and Pork AI — every upgrade visibly adds armor/gear to his SVG!" },
      { title: "💥 3 Active Skills + Team-Up Ultimate", text: "When Pork Boy is deployed, 4 clickable skill buttons appear in the HUD: Cosmic Spatula Slam (AoE minions), Brisket Shield Dome (heal + 3 blocks), Series-Ω Nova (massive blast + wipes illusions/traps), and Team-Up Ultimate (changes with your hired Desktop Buddies!)." },
      { title: "🧥 Hero Wardrobe Skins", text: "Unlock Tuxedo CEO, Samurai Brisket, Cyber-Mecha, and Space-Suit Pork inside Mark Pork AI's terminal for real passive stat bonuses (+DMG, +HP, faster cooldowns, extra coins)." }
    ],
    bosses: [
      { title: "🐍 Boss #2: Brad Chadley — 10x Mega-VC Hydra", text: "Three-headed Patagonia-vest boss! Throws Term Sheets, manipulates $GOON stock, and summons Unicorn Interns. Bonk any head — Watch for his 'Bridge Round' heal glow!" },
      { title: "🧩 Boss #3: The Sentient <div class='uncentered'>", text: "A rogue glitch-cube titan that warps cards off-center and spawns CSS Bug swarms. Click its glowing neon Weakpoint nodes (margin:auto, flex:center, z-index) to shatter its armor!" },
      { title: "📖 Bestiary Codex", text: "Click 📖 in the top header to inspect animated SVG previews, abilities, counters, and your lifetime kill count across all 3 Bosses and 11 Minion types." }
    ],
    os: [
      { title: "💻 GoonTerm.exe Secret Commands", text: "Try 'help', 'repair', 'greg zap', 'greg clear', 'boss list', 'codex', 'quests', 'forge', or 'run flappy' / 'run crypto' / 'run worldhq' inside the desktop terminal!" },
      { title: "⚗️ Forge & Quests Synergy", text: "Use Battle Potions crafted in the Silicon Valley Forge (Brisket Rage, Firewall Elixir, Omega Espresso) during tough boss waves, and complete rotating Quests for massive Coin/Equity payouts." }
    ]
  };

  let activeGuideTab = "basics";

  function renderBattleGuide() {
    if (!guideTabs || !guideBody) return;
    const labels = [
      ["basics", "⚔️ Basics"],
      ["counters", "🧠 Counters"],
      ["porkboy", "🦸 Pork Boy"],
      ["bosses", "🐍 Alt Bosses"],
      ["os", "🖥️ OS & Forge"]
    ];
    guideTabs.innerHTML = labels.map(([k, lbl]) => `<button class="guide-tab ${activeGuideTab === k ? "active" : ""}" data-tab="${k}">${lbl}</button>`).join("");
    guideTabs.querySelectorAll(".guide-tab").forEach((b) => {
      b.addEventListener("click", () => {
        activeGuideTab = b.dataset.tab;
        renderBattleGuide();
      });
    });
    const cards = GUIDE_DATA[activeGuideTab] || [];
    guideBody.innerHTML = cards.map((c) => `
      <div class="guide-card">
        <h4>${c.title}</h4>
        <p>${c.text}</p>
      </div>
    `).join("");
  }

  function openBattleGuide() {
    if (!guideModal) return;
    renderBattleGuide();
    guideModal.hidden = false;
  }

  function closeBattleGuide() {
    if (guideModal) guideModal.hidden = true;
  }

  guideBtn?.addEventListener("click", openBattleGuide);
  guideClose?.addEventListener("click", closeBattleGuide);
  guideModal?.addEventListener("click", (e) => { if (e.target === guideModal) closeBattleGuide(); });

  window.GoonClarity = {
    openCmdPalette,
    closeCmdPalette,
    openBattleGuide,
    toggleCleanHud: () => applyCleanMode(!cleanMode),
    isCleanHud: () => cleanMode
  };
})();

// ==========================================
// UI Clarity Diagnostics & Keyboard Shortcuts
// ==========================================
(function () {
  const modalBox = document.querySelector("#cmdPaletteModal .cmd-modal-box");
  if (!modalBox) return;

  const strip = document.createElement("div");
  strip.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:8px 4px 2px;border-top:1px solid rgba(255,255,255,0.08);margin-top:6px;";
  strip.innerHTML = `
    <span style="font-size:0.7rem;color:#94a3b8;font-weight:700;">Accent:</span>
    <button data-acc="lime" style="padding:3px 9px;border-radius:999px;border:1px solid #a8ff35;background:rgba(168,255,53,0.16);color:#a8ff35;font-size:0.68rem;font-weight:800;cursor:pointer;">Neon Lime</button>
    <button data-acc="cyan" style="padding:3px 9px;border-radius:999px;border:1px solid #38bdf8;background:rgba(56,189,248,0.16);color:#38bdf8;font-size:0.68rem;font-weight:800;cursor:pointer;">Midnight Cyan</button>
    <button data-acc="amber" style="padding:3px 9px;border-radius:999px;border:1px solid #f59e0b;background:rgba(245,158,11,0.16);color:#fcd34d;font-size:0.68rem;font-weight:800;cursor:pointer;">BBQ Ember</button>
    <button data-acc="pink" style="padding:3px 9px;border-radius:999px;border:1px solid #ec4899;background:rgba(236,72,153,0.16);color:#f9a8d4;font-size:0.68rem;font-weight:800;cursor:pointer;">Vaporwave</button>
  `;
  modalBox.appendChild(strip);

  const ACCENTS = {
    lime: { a1: "#a8ff35", a2: "#38bdf8" },
    cyan: { a1: "#38bdf8", a2: "#818cf8" },
    amber: { a1: "#f59e0b", a2: "#ef4444" },
    pink: { a1: "#f472b6", a2: "#a855f7" }
  };

  function applyAccent(key) {
    const c = ACCENTS[key];
    if (!c) return;
    document.documentElement.style.setProperty("--accent", c.a1);
    document.documentElement.style.setProperty("--accent-2", c.a2);
    try { localStorage.setItem("goonos_accent", key); } catch { /* ignore */ }
  }
  const savedAcc = localStorage.getItem("goonos_accent");
  if (savedAcc && ACCENTS[savedAcc]) applyAccent(savedAcc);

  strip.querySelectorAll("[data-acc]").forEach((b) => {
    b.addEventListener("click", () => {
      applyAccent(b.dataset.acc);
      window.GoonAPI?.showToast?.(`🎨 Switched accent preset to ${b.textContent}!`);
    });
  });
})();

// ==========================================
// Rotating Founder Tips Strip (Command Palette)
// ==========================================
(function () {
  const modalBox = document.querySelector("#cmdPaletteModal .cmd-modal-box");
  if (!modalBox) return;
  const TIPS = [
    "💡 Press Ctrl+K anytime to jump to any zone, app, shop item, or trophy.",
    "💡 Click 🧼 in the header to toggle Clean View when fighting high-wave bosses.",
    "💡 Defeat Greg's pink Mirror Aura by manually bonking him for +30 bonus DMG!",
    "💡 Disarm fake 'DESTROY GREG' trap buttons via their tiny 🗑️ icon for +25 🪙.",
    "💡 Ask Mark Pork AI for 'Summon Pork Boy' to unlock your hero ally permanently.",
    "💡 Type 'run flappy', 'run 2048', 'run mines', or 'boss brad' in GoonTerm.exe!",
    "💡 Type 'pork' or 'goon' on the keyboard outside inputs for a secret +$100B burst.",
    "💡 Press Shift+D anytime to snap straight back to crisp Dark Mode."
  ];
  const tipEl = document.createElement("div");
  tipEl.style.cssText = "font-size:0.72rem;color:#94a3b8;text-align:center;padding-top:6px;";
  tipEl.textContent = TIPS[0];
  modalBox.appendChild(tipEl);
  let idx = 0;
  setInterval(() => {
    idx = (idx + 1) % TIPS.length;
    tipEl.textContent = TIPS[idx];
  }, 5500);
})();
