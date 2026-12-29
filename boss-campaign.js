// ==========================================
// GoonOS™ boss-campaign.js — Pillar 2
// Boss Intro Cutscenes, Brad Chadley Hydra,
// Sentient <div> Titan, 4 Custom SVG Minions
// (11 total!) & Interactive Bestiary Codex
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const GREG_AI = window.GoonGregAI;
  if (!API) return;

  const KILLS_KEY = "goonos_bestiary_kills";
  let killCounts = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KILLS_KEY) || "{}");
    if (saved && typeof saved === "object") killCounts = saved;
  } catch { /* ignore */ }

  function addKill(id) {
    killCounts[id] = (killCounts[id] || 0) + 1;
    try { localStorage.setItem(KILLS_KEY, JSON.stringify(killCounts)); } catch { /* ignore */ }
  }

  // Shop upgrade listeners for Boss Sniper Scope & CSS DevTools Beam
  let bossCritMult = 1;
  let weakpointBonusDmg = 0;

  if (window.GoonShop && window.GoonShop.registerUpgrades) {
    window.GoonShop.registerUpgrades({
      boss_crit: {
        cost: { coins: 190, shards: 4 },
        reusable: false,
        apply: () => { bossCritMult = 1.45; },
        msg: "🎯 VC Sniper Scope equipped! +45% damage vs Brad Hydra & <div> Titan!"
      },
      weakpoint_laser: {
        cost: { coins: 165, shards: 3 },
        reusable: false,
        apply: () => { weakpointBonusDmg = 35; },
        msg: "🔬 CSS DevTools Beam online! +35 DMG & bonus Shards on weakpoints!"
      }
    });
  }

  // ==========================================
  // 1. CUSTOM SVG ARTWORK FOR BOSSES
  // ==========================================
  const BRAD_SVG = `<svg viewBox="0 0 180 155" width="166" height="142" aria-hidden="true">
    <ellipse cx="90" cy="144" rx="54" ry="8" fill="rgba(0,0,0,0.45)"/>
    <!-- Patagonia Vest Torso -->
    <path d="M46 84 C46 68,134 68,134 84 L142 134 C142 142,38 142,38 134 Z" fill="#0f766e" stroke="#facc15" stroke-width="3"/>
    <path d="M74 72 L90 120 L106 72" fill="#f8fafc" stroke="#1e293b" stroke-width="2"/>
    <line x1="90" y1="86" x2="90" y2="134" stroke="#facc15" stroke-width="3"/>
    <text x="90" y="128" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="900" font-family="sans-serif">10X HYDRA</text>
    <!-- Left Hydra Head -->
    <g class="hydra-head-l">
      <path d="M58 84 Q34 72 28 48" fill="none" stroke="#14b8a6" stroke-width="14" stroke-linecap="round"/>
      <circle cx="28" cy="42" r="20" fill="#2dd4bf" stroke="#042f2e" stroke-width="3"/>
      <rect x="14" y="34" width="28" height="9" rx="4" fill="#0f172a"/>
      <circle cx="22" cy="38.5" r="2.5" fill="#facc15"/>
      <circle cx="34" cy="38.5" r="2.5" fill="#facc15"/>
      <path d="M20 50 Q28 57 36 50" fill="none" stroke="#042f2e" stroke-width="2.5"/>
    </g>
    <!-- Right Hydra Head -->
    <g class="hydra-head-r">
      <path d="M122 84 Q146 72 152 48" fill="none" stroke="#14b8a6" stroke-width="14" stroke-linecap="round"/>
      <circle cx="152" cy="42" r="20" fill="#2dd4bf" stroke="#042f2e" stroke-width="3"/>
      <rect x="138" y="34" width="28" height="9" rx="4" fill="#0f172a"/>
      <circle cx="146" cy="38.5" r="2.5" fill="#facc15"/>
      <circle cx="158" cy="38.5" r="2.5" fill="#facc15"/>
      <path d="M144 50 Q152 57 160 50" fill="none" stroke="#042f2e" stroke-width="2.5"/>
    </g>
    <!-- Center Crowned Hydra Head -->
    <g class="hydra-head-c">
      <path d="M90 80 L90 42" fill="none" stroke="#0d9488" stroke-width="18" stroke-linecap="round"/>
      <polygon points="70,18 78,4 90,14 102,4 110,18" fill="#facc15" stroke="#92400e" stroke-width="2"/>
      <circle cx="90" cy="36" r="23" fill="#5eead4" stroke="#042f2e" stroke-width="3"/>
      <rect x="72" y="27" width="36" height="10" rx="5" fill="#020617" stroke="#facc15" stroke-width="1.5"/>
      <rect x="76" y="30" width="28" height="4" rx="2" fill="#f43f5e"/>
      <path d="M78 46 Q90 56 102 46" fill="none" stroke="#042f2e" stroke-width="3" stroke-linecap="round"/>
      <text x="90" y="64" text-anchor="middle" fill="#042f2e" font-size="9" font-weight="900">TERM?</text>
    </g>
  </svg>`;

  const DIV_SVG = `<svg viewBox="0 0 180 155" width="166" height="142" aria-hidden="true">
    <ellipse cx="90" cy="144" rx="48" ry="7" fill="rgba(236,72,153,0.35)"/>
    <g class="div-glitch-cube">
      <rect x="28" y="24" width="116" height="96" rx="8" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="8 5"/>
      <rect x="44" y="36" width="110" height="86" rx="10" fill="#1e1b4b" stroke="#ec4899" stroke-width="3.5"/>
      <rect x="52" y="44" width="94" height="70" rx="6" fill="#0f172a" stroke="#a855f7" stroke-width="2"/>
      <text x="99" y="68" text-anchor="middle" fill="#f472b6" font-size="16" font-weight="900" font-family="monospace">&lt;div&gt;</text>
      <circle cx="80" cy="86" r="7" fill="#38bdf8"/>
      <circle cx="118" cy="88" r="9" fill="#facc15"/>
      <circle cx="82" cy="86" r="3" fill="#020617"/>
      <circle cx="115" cy="88" r="3.5" fill="#020617"/>
      <path d="M74 104 L88 100 L102 106 L116 99 L126 105" fill="none" stroke="#a8ff35" stroke-width="3" stroke-linecap="round"/>
    </g>
    <text x="20" y="36" fill="#ec4899" font-size="12" font-weight="900" font-family="monospace">!important</text>
    <text x="128" y="136" fill="#38bdf8" font-size="11" font-weight="900" font-family="monospace">z-index:∞</text>
  </svg>`;

  const GREG_PREVIEW_SVG = `<svg viewBox="0 0 120 120" width="96" height="96" aria-hidden="true">
    <path d="M30 60 C30 45,90 45,90 60 L96 104 C96 112,24 112,24 104 Z" fill="#7e22ce" stroke="#facc15" stroke-width="3"/>
    <path d="M38 28 Q26 10 38 6 Q44 16 48 26 Z" fill="#facc15"/>
    <path d="M82 28 Q94 10 82 6 Q76 16 72 26 Z" fill="#facc15"/>
    <ellipse cx="60" cy="44" rx="26" ry="22" fill="#a855f7" stroke="#facc15" stroke-width="2.5"/>
    <circle cx="50" cy="42" r="6" fill="#fef08a"/>
    <circle cx="70" cy="42" r="6" fill="#fef08a"/>
    <circle cx="51" cy="43" r="2.5" fill="#dc2626"/>
    <circle cx="71" cy="43" r="2.5" fill="#dc2626"/>
    <path d="M46 56 Q60 66 74 56" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  // ==========================================
  // 2. FOUR NEW ANIMATED SVG MINIONS (11 TOTAL!)
  // ==========================================
  const MATCHA_SVG = `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
    <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
    <g class="matcha-steam">
      <path d="M40 20 Q34 10 42 4" fill="none" stroke="#bbf7d0" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 20 Q66 10 58 4" fill="none" stroke="#bbf7d0" stroke-width="3" stroke-linecap="round"/>
    </g>
    <polygon points="28,36 72,36 64,88 36,88" fill="#16a34a" stroke="#dcfce7" stroke-width="2.5"/>
    <ellipse cx="50" cy="36" rx="22" ry="7" fill="#86efac" stroke="#14532d" stroke-width="2"/>
    <rect x="47" y="14" width="6" height="22" rx="3" fill="#f8fafc" transform="rotate(14 50 24)"/>
    <circle cx="42" cy="58" r="5" fill="#fef08a"/>
    <circle cx="58" cy="58" r="5" fill="#fef08a"/>
    <circle cx="43" cy="58" r="2.2" fill="#dc2626"/>
    <circle cx="59" cy="58" r="2.2" fill="#dc2626"/>
    <path d="M40 72 L50 67 L60 72" fill="none" stroke="#052e16" stroke-width="2.8" stroke-linecap="round"/>
    <text x="50" y="84" text-anchor="middle" fill="#dcfce7" font-size="8" font-weight="900">OAT</text>
  </svg>`;

  const LEGAL_SVG = `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
    <ellipse cx="50" cy="96" rx="22" ry="5" fill="rgba(0,0,0,0.35)"/>
    <line x1="14" y1="32" x2="86" y2="32" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="18" cy="24" rx="14" ry="5" fill="rgba(250,204,21,0.5)"/>
    <ellipse cx="82" cy="24" rx="14" ry="5" fill="rgba(250,204,21,0.5)"/>
    <rect x="26" y="34" width="48" height="44" rx="10" fill="#1e293b" stroke="#fbbf24" stroke-width="2.6"/>
    <rect x="33" y="44" width="34" height="16" rx="4" fill="#fef3c7"/>
    <text x="50" y="55" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="900">C&amp;D</text>
    <circle cx="40" cy="68" r="4" fill="#ef4444"/>
    <circle cx="60" cy="68" r="4" fill="#ef4444"/>
    <rect x="44" y="78" width="12" height="10" rx="3" fill="#b45309"/>
  </svg>`;

  const MIMIC_SVG = `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
    <ellipse cx="50" cy="96" rx="24" ry="6" fill="rgba(0,0,0,0.4)"/>
    <rect x="20" y="44" width="60" height="44" rx="8" fill="#581c87" stroke="#facc15" stroke-width="2.8"/>
    <path d="M18 44 Q50 18 82 44 Z" fill="#7e22ce" stroke="#facc15" stroke-width="2.8"/>
    <rect x="24" y="40" width="52" height="12" fill="#09090b"/>
    <polygon points="28,40 33,50 38,40 43,50 48,40 53,50 58,40 63,50 68,40" fill="#fff"/>
    <circle cx="38" cy="66" r="5" fill="#fef08a"/>
    <circle cx="62" cy="66" r="5" fill="#fef08a"/>
    <circle cx="38" cy="66" r="2.2" fill="#dc2626"/>
    <circle cx="62" cy="66" r="2.2" fill="#dc2626"/>
    <text x="50" y="83" text-anchor="middle" fill="#e9d5ff" font-size="9" font-weight="900">SYNERGY?</text>
  </svg>`;

  const SPIDER_SVG = `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
    <g class="spider-leg-l" stroke="#f43f5e" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M32 52 L10 38 L6 52"/><path d="M30 60 L6 58 L4 74"/><path d="M32 68 L12 80 L8 92"/>
    </g>
    <g class="spider-leg-r" stroke="#f43f5e" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M68 52 L90 38 L94 52"/><path d="M70 60 L94 58 L96 74"/><path d="M68 68 L88 80 L92 92"/>
    </g>
    <ellipse cx="50" cy="60" rx="22" ry="20" fill="#18181b" stroke="#f43f5e" stroke-width="2.6"/>
    <circle cx="42" cy="54" r="4.5" fill="#38bdf8"/>
    <circle cx="58" cy="54" r="4.5" fill="#38bdf8"/>
    <circle cx="36" cy="46" r="2.6" fill="#facc15"/>
    <circle cx="64" cy="46" r="2.6" fill="#facc15"/>
    <text x="50" y="72" text-anchor="middle" fill="#fda4af" font-size="9" font-weight="900" font-family="monospace">NaN</text>
  </svg>`;

  if (GREG_AI && GREG_AI.registerMinionType) {
    GREG_AI.registerMinionType(
      "matcha",
      { ico: "🍵", name: "Matcha Berserker", hp: 58, cls: "mini-matcha", interval: 6000 },
      MATCHA_SVG,
      ({ m, mx, my, pbActive, API: A }) => {
        if (m.alt && pbActive && window.GoonPorkBoy?.damagePorkBoy) {
          const pr = window.GoonPorkBoy.getRect();
          A.drawLightning(mx, my, pr.left + pr.width / 2, pr.top + pr.height / 2, "#4ade80");
          window.GoonPorkBoy.damagePorkBoy(14, "☕ OAT SPLASH!");
        } else {
          if (A.healGreg) A.healGreg(10, "MATCHA HASTE!");
          A.pushStock(15, "🍵 Matcha Berserker hyped oat-milk futures.");
          A.spawnFloatPop(mx, Math.max(75, my - 10), "🍵 CAFFEINE RAGE!", "#4ade80");
        }
      }
    );

    GREG_AI.registerMinionType(
      "legal",
      { ico: "📜", name: "Legal C&D Drone", hp: 52, cls: "mini-legal", interval: 6900 },
      LEGAL_SVG,
      ({ m, mx, my, API: A, WALLET: W, spawnGregTrapElement }) => {
        if (m.alt) {
          if (W && W.spend("coins", 8)) {
            A.spawnFloatPop(mx, Math.max(75, my - 10), "⚖️ -8 🪙 LEGAL FEE!", "#fbbf24");
          } else if (A.damageSite) {
            A.damageSite(4);
          }
        } else {
          if (spawnGregTrapElement) spawnGregTrapElement();
          A.spawnFloatPop(mx, Math.max(75, my - 10), "📜 CEASE & DESIST!", "#fde047");
        }
      }
    );

    GREG_AI.registerMinionType(
      "mimic",
      { ico: "🎁", name: "Buzzword Mimic", hp: 60, cls: "mini-mimic", interval: 6700 },
      MIMIC_SVG,
      ({ m, mx, my, API: A }) => {
        if (m.alt) {
          A.pushStock(-40, "🎁 Buzzword Mimic pivoted $GOON sideways!");
          A.spawnFloatPop(mx, Math.max(75, my - 10), "🧠 'AGENTIC WEB5'!", "#c084fc");
          if (A.damageSite) A.damageSite(4);
        } else {
          m.hp = Math.min(m.maxHp, m.hp + 12);
          const f = m.el.querySelector(".minion-hp-fill");
          if (f) f.style.width = `${(m.hp / m.maxHp) * 100}%`;
          A.spawnFloatPop(mx, Math.max(75, my - 10), "🎁 MIMIC CHOMP!", "#d8b4fe");
        }
      }
    );

    GREG_AI.registerMinionType(
      "spider",
      { ico: "🕷️", name: "Glitch Spider", hp: 48, cls: "mini-spider", interval: 6300 },
      SPIDER_SVG,
      ({ m, mx, my, API: A }) => {
        const targets = A.getVisibleTargetCards();
        const victim = targets[Math.floor(Math.random() * targets.length)];
        if (victim) {
          victim.classList.add(m.alt ? "div-uncentered" : "glitch-card");
          setTimeout(() => victim.classList.remove("div-uncentered"), 6500);
          const vr = victim.getBoundingClientRect();
          A.drawLightning(mx, my, vr.left + vr.width / 2, Math.max(95, vr.top + 28), "#f43f5e");
          A.spawnFloatPop(vr.left + vr.width / 2, Math.max(85, vr.top + 14), m.alt ? "🕷️ CSS SHIFT!" : "🕷️ NaN BITE!", "#fda4af");
        }
        if (A.damageSite) A.damageSite(3);
      }
    );
  }

  // ==========================================
  // 3. CUTSCENE & TRASH-TALK SYSTEM
  // ==========================================
  const cutsceneEl = document.getElementById("bossCutscene");
  const cutsceneSvg = document.getElementById("cutsceneSvg");
  const cutsceneTitle = document.getElementById("cutsceneTitle");
  const cutsceneSub = document.getElementById("cutsceneSub");
  const altBossLayer = document.getElementById("altBossLayer");

  function showBossCutscene(title, sub, svgHtml, duration = 2200) {
    if (!cutsceneEl) return;
    if (cutsceneTitle) cutsceneTitle.textContent = title;
    if (cutsceneSub) cutsceneSub.textContent = sub;
    if (cutsceneSvg) cutsceneSvg.innerHTML = svgHtml;
    cutsceneEl.hidden = false;
    API.playSound("siren");
    setTimeout(() => { cutsceneEl.hidden = true; }, duration);
  }

  function showTrashTalk(text) {
    const el = document.createElement("div");
    el.className = "boss-trash-banner";
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  }

  const BRAD_QUOTES = [
    "🐍 Brad: 'Let's circle back on your kneecaps.'",
    "🐍 Brad: 'My Patagonia vest holds $4B in pure vibes.'",
    "🐍 Brad: 'Down-round incoming! Say goodbye to $GOON!'",
    "🐍 Brad: 'Have you tried adding a chatbot to your sandwich?'",
    "🐍 Brad: 'Three heads = 30x synergistic leverage!'"
  ];

  const DIV_QUOTES = [
    "🧩 <div>: 'I refuse to center vertically. Ever.'",
    "🧩 <div>: 'margin: 0 auto CANNOT save you!'",
    "🧩 <div>: 'z-index: 9999999!important!!'",
    "🧩 <div>: 'Enjoy your horizontal scrollbar, mortal.'",
    "🧩 <div>: 'Your flexbox just became a crime scene.'"
  ];

  // ==========================================
  // 4. ALT BOSSES (BRAD HYDRA & SENTIENT <div>)
  // ==========================================
  let activeAltBoss = null;

  function clearWeakpoints() {
    document.querySelectorAll(".css-weakpoint").forEach((el) => el.remove());
  }

  function closeAltBoss() {
    if (!activeAltBoss) return;
    clearInterval(activeAltBoss.moveTimer);
    clearInterval(activeAltBoss.atkTimer);
    clearWeakpoints();
    document.querySelectorAll(".div-uncentered").forEach((c) => c.classList.remove("div-uncentered"));
    activeAltBoss.el.remove();
    activeAltBoss = null;
  }

  function spawnWeakpoint() {
    if (!activeAltBoss || activeAltBoss.id !== "div") return;
    if (document.querySelectorAll(".css-weakpoint").length >= 3) return;
    const labels = ["margin: auto;", "place-items: center;", "overflow: hidden;", "z-index: 1;"];
    const wp = document.createElement("button");
    wp.className = "css-weakpoint";
    wp.textContent = `🐛 ${labels[Math.floor(Math.random() * labels.length)]}`;
    wp.style.left = `${Math.max(40, Math.min(window.innerWidth - 200, 70 + Math.random() * (window.innerWidth - 270)))}px`;
    wp.style.top = `${Math.max(120, Math.min(window.innerHeight - 140, 130 + Math.random() * (window.innerHeight - 280)))}px`;
    wp.addEventListener("click", (e) => {
      e.stopPropagation();
      wp.remove();
      if (!activeAltBoss) return;
      const dmg = Math.round((45 + weakpointBonusDmg) * bossCritMult);
      damageAltBoss(dmg, "🔬 DEBUGGED!", "#38bdf8");
      if (WALLET) WALLET.add("shards", weakpointBonusDmg > 0 ? 2 : 1);
      API.playSound("laser");
    });
    document.body.appendChild(wp);
    setTimeout(() => wp.remove(), 7500);
  }

  function damageAltBoss(rawDmg, label = "BONK!", color = "#facc15") {
    if (!activeAltBoss) return;
    const dmg = Math.max(1, Math.round(rawDmg));
    activeAltBoss.hp = Math.max(0, activeAltBoss.hp - dmg);
    const fill = activeAltBoss.el.querySelector(".alt-boss-hp-fill");
    const sub = activeAltBoss.el.querySelector(".alt-boss-sub");
    if (fill) fill.style.width = `${(activeAltBoss.hp / activeAltBoss.maxHp) * 100}%`;
    if (sub) sub.textContent = `HP: ${activeAltBoss.hp} / ${activeAltBoss.maxHp} • Click boss to attack!`;
    activeAltBoss.el.classList.add("hit-flash");
    setTimeout(() => activeAltBoss?.el.classList.remove("hit-flash"), 140);
    const r = activeAltBoss.el.getBoundingClientRect();
    API.spawnFloatPop(r.left + r.width / 2, Math.max(70, r.top), `-${dmg} ${label}`, color);
    if (activeAltBoss.hp <= 0) {
      const wonId = activeAltBoss.id;
      const name = activeAltBoss.name;
      API.spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 34, ["#facc15", "#a8ff35", "#38bdf8", "#ec4899"]);
      API.launchConfetti(120);
      API.playSound("win");
      if (WALLET) {
        WALLET.add("coins", 160);
        WALLET.add("equity", 30);
        WALLET.add("shards", 6);
      }
      API.updateValuation(120);
      addKill(wonId);
      closeAltBoss();
      API.showToast(`🏆 DEFEATED ${name}! +160 🪙, +30 💎, +6 🔥, +$120B!`);
      if (API.addSlackMessage) API.addSlackMessage("Victory Bot", "VC", "#16a34a", `TEAM ALERT: ${name} has been eliminated from the cap table!`);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: wonId === "brad" ? "brad_defeated" : "div_defeated" } }));
    }
  }

  function spawnAltBoss(bossId) {
    if (!altBossLayer) return;
    if (activeAltBoss) closeAltBoss();
    const isBrad = bossId === "brad";
    const name = isBrad ? "Brad Chadley — VC Hydra" : "Sentient <div class='uncentered'>";
    const maxHp = isBrad ? 480 : 540;
    const svg = isBrad ? BRAD_SVG : DIV_SVG;

    showBossCutscene(
      isBrad ? "BRAD CHADLEY HYDRA" : "SENTIENT <DIV> TITAN",
      isBrad ? "The 10x Mega-VC demands 40% equity for a matcha!" : "Nothing on this webpage will ever be centered again!",
      svg
    );

    const el = document.createElement("div");
    el.className = `alt-boss-entity ${isBrad ? "boss-brad" : "boss-div"}`;
    el.style.left = `${Math.max(40, window.innerWidth * 0.5 - 115)}px`;
    el.style.top = `150px`;
    el.innerHTML = `
      <span class="alt-boss-bubble">${isBrad ? "🐍 SIGN MY TERM SHEET!" : "🧩 MARGIN: 0 AUTO FAILED!"}</span>
      <div class="alt-boss-svg-wrap">${svg}</div>
      <div class="alt-boss-name">${name}</div>
      <div class="alt-boss-hp-bar"><div class="alt-boss-hp-fill" style="width:100%"></div></div>
      <div class="alt-boss-sub">HP: ${maxHp} / ${maxHp} • Click boss to attack!</div>
      <div class="alt-boss-actions">
        <button class="ab-zap">⚡ Zap (-45)</button>
        <button class="ab-dismiss">✕ Leave</button>
      </div>
    `;

    el.addEventListener("click", (e) => {
      if (e.target.closest(".ab-zap") || e.target.closest(".ab-dismiss")) return;
      const base = (API.getBonkDamage ? API.getBonkDamage() : 20) + 8;
      API.playSound("duck");
      damageAltBoss(base * bossCritMult, "BONK!", isBrad ? "#2dd4bf" : "#f472b6");
    });

    let zapCd = 0;
    el.querySelector(".ab-zap").addEventListener("click", (e) => {
      e.stopPropagation();
      if (Date.now() < zapCd) return;
      zapCd = Date.now() + 3000;
      API.playSound("laser");
      damageAltBoss(45 * bossCritMult, "⚡ ZAP!", "#38bdf8");
    });
    el.querySelector(".ab-dismiss").addEventListener("click", (e) => {
      e.stopPropagation();
      closeAltBoss();
      API.showToast(`Dismissed ${name}.`);
    });

    altBossLayer.appendChild(el);
    activeAltBoss = { id: bossId, name, hp: maxHp, maxHp, el, moveTimer: null, atkTimer: null, tick: 0 };

    activeAltBoss.moveTimer = setInterval(() => {
      if (!activeAltBoss) return;
      const nx = 40 + Math.random() * Math.max(120, window.innerWidth - 280);
      const ny = 105 + Math.random() * Math.max(120, window.innerHeight - 310);
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
    }, 3600);

    activeAltBoss.atkTimer = setInterval(() => {
      if (!activeAltBoss) return;
      activeAltBoss.tick += 1;
      const br = el.getBoundingClientRect();
      const bx = br.left + br.width / 2;
      const by = br.top + br.height / 2;
      const bub = el.querySelector(".alt-boss-bubble");

      if (isBrad) {
        const line = BRAD_QUOTES[activeAltBoss.tick % BRAD_QUOTES.length];
        if (bub) bub.textContent = line.replace("🐍 Brad: ", "");
        showTrashTalk(line);
        const roll = activeAltBoss.tick % 4;
        if (roll === 0) {
          API.pushStock(-55, "🐍 Brad Hydra triggered a Bridge Down-Round!");
          API.spawnShockwave(bx, by, "#14b8a6");
        } else if (roll === 1) {
          if (API.spawnPrankPopup) API.spawnPrankPopup();
          API.spawnFloatPop(bx, Math.max(70, by), "📄 TERM SHEET BOMB!", "#facc15");
        } else if (roll === 2) {
          activeAltBoss.hp = Math.min(activeAltBoss.maxHp, activeAltBoss.hp + 20);
          API.spawnFloatPop(bx, Math.max(70, by), "🐍 +20 BRIDGE HEAL!", "#4ade80");
        } else {
          if (WALLET && WALLET.spend("coins", 8)) API.spawnFloatPop(bx, Math.max(70, by), "-8 🪙 MANAGEMENT FEE!", "#f87171");
        }
      } else {
        const line = DIV_QUOTES[activeAltBoss.tick % DIV_QUOTES.length];
        if (bub) bub.textContent = line.replace("🧩 <div>: ", "");
        showTrashTalk(line);
        spawnWeakpoint();
        const cards = API.getVisibleTargetCards();
        const victim = cards[Math.floor(Math.random() * cards.length)];
        if (victim) {
          victim.classList.add("div-uncentered");
          setTimeout(() => victim.classList.remove("div-uncentered"), 5500);
          const vr = victim.getBoundingClientRect();
          API.drawLightning(bx, by, vr.left + vr.width / 2, Math.max(95, vr.top + 30), "#ec4899");
          API.spawnFloatPop(vr.left + vr.width / 2, Math.max(85, vr.top + 14), "🧩 UNCENTERED!", "#f472b6");
        }
      }
      if (activeAltBoss) {
        const fill = activeAltBoss.el.querySelector(".alt-boss-hp-fill");
        const sub = activeAltBoss.el.querySelector(".alt-boss-sub");
        if (fill) fill.style.width = `${(activeAltBoss.hp / activeAltBoss.maxHp) * 100}%`;
        if (sub) sub.textContent = `HP: ${activeAltBoss.hp} / ${activeAltBoss.maxHp} • Click boss to attack!`;
      }
    }, 3900);
  }

  // Unlock hero challenge buttons after DNP completes
  const bradBtn = document.getElementById("challengeBradBtn");
  const divBtn = document.getElementById("challengeDivBtn");
  function syncBossButtons() {
    const unlocked = API.isGregUnlocked ? API.isGregUnlocked() : false;
    if (bradBtn) bradBtn.hidden = !unlocked;
    if (divBtn) divBtn.hidden = !unlocked;
  }
  syncBossButtons();
  bradBtn?.addEventListener("click", () => spawnAltBoss("brad"));
  divBtn?.addEventListener("click", () => spawnAltBoss("div"));
  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};
    if (d.type === "dnp_unleashed") syncBossButtons();
    if (d.type === "greg_defeated") addKill("greg");
    if (d.type === "minion_defeated" && d.kind) addKill(d.kind);
  });

  // ==========================================
  // 5. INTERACTIVE BESTIARY CODEX MODAL
  // ==========================================
  const codexModal = document.getElementById("codexModal");
  const openCodexBtn = document.getElementById("openCodexBtn");
  const closeCodexBtn = document.getElementById("closeCodexBtn");
  const codexTabs = document.getElementById("codexTabs");
  const codexGrid = document.getElementById("codexGrid");

  const BOSS_CODEX = [
    { id: "greg", name: "Greg — Chaos Gremlin", hp: "100–450+", svg: GREG_PREVIEW_SVG, lore: "Escaped Mark Pork's Hawaii bunker. Escalates from mischievous gremlin (Wave 1) to Void Emperor (Wave 10+) with mirrors, traps & minion pods.", abil: "Fireballs, Hammer, Vortex, Shatter, Mirror Aura", counter: "Pork Boy, Bonk to shatter Mirror, Brisket Bait" },
    { id: "brad", name: "Brad Chadley — VC Hydra", hp: "480", svg: BRAD_SVG, lore: "A three-headed Series-Z Hydra wearing a single oversized Patagonia vest. Never actually reads the deck before asking for 40% equity.", abil: "Bridge Down-Round, Term Sheet Bomb, Fee Drain, Heal", counter: "Bonk heads, VC Sniper Scope, Zap beam" },
    { id: "div", name: "Sentient <div class='uncentered'>", hp: "540", svg: DIV_SVG, lore: "Born from a 3:14 AM Friday CSS push. Teleports cards sideways and screams '!important' in binary.", abil: "Uncenter Cards, Spawn CSS Bugs, Weakpoint Shields", counter: "Click glowing Weakpoints, DevTools Beam" }
  ];

  const MINION_CODEX_META = {
    pyro: { lore: "Tiny flaming intern fueled by expired energy drinks.", abil: "Imp Fire & Cinder Volley", counter: "Click twice or Pork Boy Visor" },
    sab: { lore: "Rogue DevOps bot that flips racks & drops trap buttons.", abil: "Glitch Beam & Coin Theft", counter: "Disarm traps & bonk fast" },
    heal: { lore: "Smuggles oat-milk bandages directly to Greg.", abil: "Minion Heal & Greg Pulse Heal", counter: "Focus target FIRST!" },
    frost: { lore: "Freezes your best cards solid at -40°F.", abil: "Frostbolt & Chill Blast", counter: "Click frozen cards to shatter ice" },
    bomber: { lore: "Drops popup bombs & triggers micro-quakes.", abil: "Popup Bomb & TNT Blast", counter: "Clear Popups button / Zap" },
    vamp: { lore: "Steals your equity to keep Greg alive.", abil: "Life Drain & Siphon", counter: "Brisket Armor reduces drain" },
    nullbot: { lore: "Engineered purely to jam Pork Boy's spatula.", abil: "Pork Jammer & Chaos Barrier", counter: "Manual bonks shatter barrier" },
    matcha: { lore: "Over-caffeinated oat-milk goblin with zero chill.", abil: "Oat Splash & Matcha Haste", counter: "Cosmic Spatula Slam AoE" },
    legal: { lore: "Flies around issuing cease-and-desist invoices.", abil: "Legal Fee Drain & Trap Drop", counter: "Disarm trap button (+25 🪙)" },
    mimic: { lore: "Pretends to be a free swag chest until it bites.", abil: "Buzzword Pivot & Mimic Chomp", counter: "Series-Ω Nova wipes it fast" },
    spider: { lore: "Eight legs of pure NaN undefined chaos.", abil: "CSS Shift & NaN Bite", counter: "Focus before cards tilt" }
  };

  let codexTab = "all";

  function renderCodex() {
    if (!codexTabs || !codexGrid) return;
    const tabs = [
      ["all", "All (14)"],
      ["bosses", "👑 Bosses (3)"],
      ["minions", "👾 Minions (11)"]
    ];
    codexTabs.innerHTML = tabs.map(([k, lbl]) => `<button class="codex-tab ${codexTab === k ? "active" : ""}" data-tab="${k}">${lbl}</button>`).join("");
    codexTabs.querySelectorAll(".codex-tab").forEach((b) => {
      b.addEventListener("click", () => { codexTab = b.dataset.tab; renderCodex(); });
    });

    const cards = [];
    if (codexTab === "all" || codexTab === "bosses") {
      BOSS_CODEX.forEach((b) => {
        cards.push(`
          <div class="codex-card codex-boss">
            <div class="codex-preview">${b.svg}</div>
            <div class="codex-card-head"><strong>${b.name}</strong><span class="codex-hp">HP ${b.hp}</span></div>
            <p class="codex-lore">${b.lore}</p>
            <div class="codex-meta">
              <span><strong>Abilities:</strong> ${b.abil}</span>
              <span><strong>Counter:</strong> ${b.counter}</span>
            </div>
            <div class="codex-kills">
              <span>Defeated: ${killCounts[b.id] || 0}×</span>
              ${b.id !== "greg" ? `<button class="codex-spawn-btn" data-boss="${b.id}">Fight!</button>` : `<span>DNP Unlock</span>`}
            </div>
          </div>
        `);
      });
    }
    if (codexTab === "all" || codexTab === "minions") {
      const defs = GREG_AI && GREG_AI.getMinionDefs ? GREG_AI.getMinionDefs() : {};
      const svgs = GREG_AI && GREG_AI.getMinionSvgs ? GREG_AI.getMinionSvgs() : {};
      Object.entries(defs).forEach(([kind, d]) => {
        const meta = MINION_CODEX_META[kind] || { lore: "Chaos unit.", abil: "Various pranks", counter: "Click to bonk" };
        cards.push(`
          <div class="codex-card">
            <div class="codex-preview">${svgs[kind] || d.ico}</div>
            <div class="codex-card-head"><strong>${d.ico} ${d.name}</strong><span class="codex-hp">HP ${d.hp}</span></div>
            <p class="codex-lore">${meta.lore}</p>
            <div class="codex-meta">
              <span><strong>Abilities:</strong> ${meta.abil}</span>
              <span><strong>Counter:</strong> ${meta.counter}</span>
            </div>
            <div class="codex-kills">
              <span>Slain: ${killCounts[kind] || 0}×</span>
              <button class="codex-spawn-btn" data-minion="${kind}">Test</button>
            </div>
          </div>
        `);
      });
    }
    codexGrid.innerHTML = cards.join("");
    codexGrid.querySelectorAll("[data-boss]").forEach((btn) => {
      btn.addEventListener("click", () => {
        codexModal.hidden = true;
        spawnAltBoss(btn.dataset.boss);
      });
    });
    codexGrid.querySelectorAll("[data-minion]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!API.isGameActive()) {
          API.showToast("Start a Greg battle first to test-spawn minions!");
          return;
        }
        GREG_AI?.spawnMinion(btn.dataset.minion);
        API.showToast(`Spawned ${btn.dataset.minion} minion!`);
      });
    });
  }

  function openCodex() {
    if (!codexModal) return;
    renderCodex();
    codexModal.hidden = false;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "codex_opened" } }));
  }

  openCodexBtn?.addEventListener("click", openCodex);
  closeCodexBtn?.addEventListener("click", () => { codexModal.hidden = true; });
  codexModal?.addEventListener("click", (e) => { if (e.target === codexModal) codexModal.hidden = true; });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && codexModal && !codexModal.hidden) codexModal.hidden = true;
  });

  // Register CLI commands in GoonTerm.exe
  if (window.GoonOS && window.GoonOS.registerTerminalCommand) {
    window.GoonOS.registerTerminalCommand("boss", ({ args, print, closeOS }) => {
      const sub = (args[0] || "list").toLowerCase();
      if (sub === "list") {
        print("BOSSES:\n  greg   - Chaos Gremlin (Wave 1-10+)\n  brad   - Brad Chadley Hydra (480 HP)\n  div    - Sentient <div> Titan (540 HP)\nUsage: boss brad | boss div", "term-line-sys");
      } else if (sub === "brad" || sub === "div") {
        closeOS();
        spawnAltBoss(sub);
      } else {
        print("Usage: boss list | boss brad | boss div", "term-line-err");
      }
    });
    window.GoonOS.registerTerminalCommand("codex", ({ closeOS, print }) => {
      closeOS();
      openCodex();
      print("📖 Opened Boss & Minion Bestiary Codex.", "term-line-ok");
    });
  }

  window.GoonBosses = {
    spawnAltBoss,
    closeAltBoss,
    openCodex,
    getActiveAltBoss: () => activeAltBoss ? { id: activeAltBoss.id, name: activeAltBoss.name, hp: activeAltBoss.hp, maxHp: activeAltBoss.maxHp } : null,
    getKillCounts: () => ({ ...killCounts })
  };
})();

// ==========================================
// Boss Gauntlet Mode & Codex Battle Telemetry
// ==========================================
(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const BOSSES = window.GoonBosses;
  const modalBox = document.querySelector("#codexModal .codex-modal-box");
  if (!API || !BOSSES || !modalBox) return;

  const GAUNTLET_KEY = "goonos_gauntlet_best";
  let bestRun = Number(localStorage.getItem(GAUNTLET_KEY) || "0") || 0;
  let totalBossKills = 0;
  let gauntletActive = false;
  let stage = 0;

  const panel = document.createElement("div");
  panel.className = "gauntlet-panel";
  modalBox.appendChild(panel);

  const telemetry = document.createElement("div");
  telemetry.className = "gauntlet-log";
  modalBox.appendChild(telemetry);

  function syncPanel() {
    const kc = BOSSES.getKillCounts ? BOSSES.getKillCounts() : {};
    totalBossKills = (kc.greg || 0) + (kc.brad || 0) + (kc.div || 0);
    const totalMinionKills = Object.entries(kc)
      .filter(([k]) => !["greg", "brad", "div"].includes(k))
      .reduce((acc, [, v]) => acc + v, 0);

    panel.innerHTML = `
      <div>
        <strong>🔥 Boss Gauntlet Challenge</strong>
        <small>Face Brad Chadley Hydra → Sentient &lt;div&gt; Titan back-to-back for +250 🪙 &amp; +50 💎!</small>
      </div>
      <button class="gauntlet-btn">${gauntletActive ? `Stage ${stage}/2 Active` : "▶ Start Gauntlet"}</button>
    `;
    telemetry.innerHTML = `
      <span>Bosses Defeated: <strong>${totalBossKills}</strong></span>
      <span>Minions Slain: <strong>${totalMinionKills}</strong></span>
      <span>Gauntlet Best Time: <strong>${bestRun ? `${bestRun}s` : "—"}</strong></span>
      <span>Greg Unlock: <strong>${API.isGregUnlocked?.() ? "OPEN" : "Locked (DNP)"}</strong></span>
    `;
    panel.querySelector(".gauntlet-btn").addEventListener("click", () => {
      if (gauntletActive) return;
      gauntletActive = true;
      stage = 1;
      const startTs = Date.now();
      document.getElementById("codexModal").hidden = true;
      BOSSES.spawnAltBoss("brad");
      API.showToast("🔥 GAUNTLET 1/2: Defeat Brad Chadley Hydra!");

      const onEvt = (e) => {
        const t = e.detail?.type;
        if (!gauntletActive) return;
        if (t === "brad_defeated" && stage === 1) {
          stage = 2;
          setTimeout(() => {
            if (!gauntletActive) return;
            BOSSES.spawnAltBoss("div");
            API.showToast("🔥 GAUNTLET 2/2: Debug Sentient <div> Titan!");
          }, 1200);
        } else if (t === "div_defeated" && stage === 2) {
          gauntletActive = false;
          const elapsed = Math.max(1, Math.round((Date.now() - startTs) / 1000));
          if (!bestRun || elapsed < bestRun) {
            bestRun = elapsed;
            try { localStorage.setItem(GAUNTLET_KEY, String(bestRun)); } catch { /* ignore */ }
          }
          if (WALLET) { WALLET.add("coins", 250); WALLET.add("equity", 50); WALLET.add("shards", 8); }
          API.updateValuation(180);
          API.launchConfetti(160);
          API.playSound("win");
          API.showToast(`🏆 GAUNTLET CLEARED in ${elapsed}s! +250 🪙, +50 💎, +8 🔥, +$180B!`);
          window.removeEventListener("goon:event", onEvt);
          syncPanel();
        }
      };
      window.addEventListener("goon:event", onEvt);
      syncPanel();
    });
  }

  window.addEventListener("goon:event", (e) => {
    const t = e.detail?.type;
    if (t === "codex_opened" || t === "brad_defeated" || t === "div_defeated" || t === "greg_defeated" || t === "minion_defeated") {
      syncPanel();
    }
  });
  syncPanel();
})();
