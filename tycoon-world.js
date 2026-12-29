// ==========================================
// GoonOS™ tycoon-world.js — Pillar 5
// WorldHQ.exe: Interactive SVG HQ Map,
// C-Suite Executives & Hostile Takeovers
// ==========================================

(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  const SAVE_KEY = "goonos_worldhq";

  const HQS = [
    { id: "palo", icon: "🏠", name: "Palo Alto Garage", x: 118, y: 122, coins: 8, brisket: 0, equity: 0, baseCost: 80, desc: "Where every billion-dollar hoodie begins." },
    { id: "hawaii", icon: "🌋", name: "Hawaii Brisket Bunker", x: 64, y: 148, coins: 12, brisket: 4, equity: 0, baseCost: 140, desc: "Mark Pork's smoke-shielded volcano fortress." },
    { id: "yacht", icon: "🛥️", name: "Offshore Tax Yacht", x: 242, y: 138, coins: 22, brisket: 0, equity: 3, baseCost: 220, desc: "Technically floating in international vibes." },
    { id: "moon", icon: "🌕", name: "Moon Data Center", x: 356, y: 58, coins: 35, brisket: 0, equity: 6, baseCost: 340, desc: "Zero cooling bills. 1.3s latency to Slack." },
    { id: "mars", icon: "🔴", name: "Mars Brisket Colony", x: 432, y: 92, coins: 50, brisket: 8, equity: 9, baseCost: 480, desc: "Low-gravity Texas BBQ at 225°F." },
    { id: "cloud", icon: "☁️", name: "The Cloud™ (Literal)", x: 215, y: 46, coins: 75, brisket: 10, equity: 12, baseCost: 650, desc: "Literally just someone else's laptop strapped to a balloon." }
  ];

  const C_SUITE = [
    { id: "cvo", icon: "🧘", name: "Chief Vibe Officer", cost: { coins: 130, equity: 10 }, buff: "+25% WorldHQ Coin income", coinMult: 0.25 },
    { id: "vpe", icon: "🤷", name: "VP of Excuses", cost: { coins: 150, brisket: 15 }, buff: "Auto-heals +2 Site HP every 8s", healTick: 2 },
    { id: "hvb", icon: "👁️", name: "Head of Vertical Blinking", cost: { coins: 180, shards: 3 }, buff: "+3 🥩 Brisket every 8s", brisketTick: 3 },
    { id: "cta", icon: "🌮", name: "Chief Taco Architect", cost: { coins: 190, brisket: 25 }, buff: "+20% Valuation trickle (+$2B/8s)", valTick: 2 },
    { id: "cmo", icon: "📢", name: "Chief Meme Officer", cost: { equity: 25, coins: 140 }, buff: "+$GOON stock nudge (+$6/8s)", stockTick: 6 },
    { id: "cbo", icon: "🔥", name: "Chief Brisket Officer", cost: { brisket: 40, coins: 210 }, buff: "+2 💎 Equity every 8s", eqTick: 2 }
  ];

  const RIVALS = [
    { id: "oatlyai", icon: "🥛", name: "OatMilk.ai", hp: 120, val: "$12B", reward: { coins: 110, equity: 15 }, desc: "Turns tap water into SaaS oat subscriptions." },
    { id: "napchain", icon: "😴", name: "NapChain Labs", hp: 155, val: "$28B", reward: { coins: 150, equity: 22 }, desc: "Mints NFTs while engineers sleep on beanbags." },
    { id: "vestcorp", icon: "🦺", name: "PatagoniaOS", hp: 190, val: "$45B", reward: { coins: 190, equity: 30, shards: 4 }, desc: "Compiles fleece vests into Kubernetes pods." },
    { id: "divzero", icon: "📐", name: "Flexbox Bros", hp: 230, val: "$72B", reward: { coins: 240, brisket: 35, equity: 35 }, desc: "Claims they invented margin: 0 auto." },
    { id: "synergex", icon: "🔄", name: "SynergyX Global", hp: 270, val: "$110B", reward: { coins: 300, equity: 45, shards: 6 }, desc: "Zero products, 400 VPs of Alignment." },
    { id: "porkfake", icon: "🐖", name: "Mark Beef Corp", hp: 320, val: "$190B", reward: { coins: 400, brisket: 60, equity: 60, shards: 8 }, desc: "Shameless rival smoking meats at 224°F!" }
  ];

  let state = { hqs: { palo: 1 }, csuite: [], acquired: [] };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    if (s && typeof s === "object") {
      state.hqs = s.hqs && typeof s.hqs === "object" ? s.hqs : { palo: 1 };
      state.csuite = Array.isArray(s.csuite) ? s.csuite : [];
      state.acquired = Array.isArray(s.acquired) ? s.acquired : [];
    }
  } catch { /* ignore */ }

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }

  function hqCost(hq) {
    const lvl = state.hqs[hq.id] || 0;
    return Math.round(hq.baseCost * Math.pow(1.55, lvl));
  }

  function getTotals() {
    let coins = 0; let brisket = 0; let equity = 0;
    HQS.forEach((h) => {
      const lvl = state.hqs[h.id] || 0;
      if (lvl > 0) {
        coins += h.coins * lvl;
        brisket += h.brisket * lvl;
        equity += h.equity * lvl;
      }
    });
    const mult = 1 + (state.csuite.includes("cvo") ? 0.25 : 0) + state.acquired.length * 0.1;
    coins = Math.round(coins * mult);
    if (state.csuite.includes("hvb")) brisket += 3;
    if (state.csuite.includes("cbo")) equity += 2;
    return { coins, brisket, equity };
  }

  // Passive income loop every 8s
  setInterval(() => {
    const t = getTotals();
    if (!WALLET) return;
    if (t.coins > 0) WALLET.add("coins", t.coins);
    if (t.brisket > 0) WALLET.add("brisket", t.brisket);
    if (t.equity > 0) WALLET.add("equity", t.equity);
    if (state.csuite.includes("vpe") && API.isGameActive && API.isGameActive() && API.healSite) API.healSite(2);
    if (state.csuite.includes("cta") && API.updateValuation) API.updateValuation(2);
    if (state.csuite.includes("cmo") && API.pushStock) API.pushStock(6);
  }, 8000);

  function fmtCost(cost) {
    const p = [];
    if (cost.coins) p.push(`${cost.coins} 🪙`);
    if (cost.brisket) p.push(`${cost.brisket} 🥩`);
    if (cost.equity) p.push(`${cost.equity} 💎`);
    if (cost.shards) p.push(`${cost.shards} 🔥`);
    return p.join(" + ");
  }

  function mountWorldHQ(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "worldhq" } }));
    let tab = "map";
    let battle = null;

    function render() {
      const tot = getTotals();
      const ownedCount = HQS.filter((h) => (state.hqs[h.id] || 0) > 0).length;

      let content = "";
      if (tab === "map") {
        const nodes = HQS.map((h) => {
          const lvl = state.hqs[h.id] || 0;
          const fill = lvl > 0 ? "#a8ff35" : "#475569";
          const ring = lvl > 0 ? "#38bdf8" : "#94a3b8";
          return `
            <g class="whq-node" data-hq="${h.id}">
              <circle cx="${h.x}" cy="${h.y}" r="${lvl > 0 ? 15 : 11}" fill="${fill}" stroke="${ring}" stroke-width="2.5" />
              <text x="${h.x}" y="${h.y + 5}" text-anchor="middle" font-size="13">${h.icon}</text>
              <text x="${h.x}" y="${h.y + 28}" text-anchor="middle" fill="#e2e8f0" font-size="9" font-weight="800">${h.name.split(" ")[0]}${lvl ? ` L${lvl}` : ""}</text>
            </g>
          `;
        }).join("");

        content = `
          <div class="whq-map-wrap">
            <svg class="whq-map-svg" viewBox="0 0 500 190" aria-label="World & Space Domination Map">
              <!-- Stylized Earth & Space Orbit -->
              <ellipse cx="180" cy="128" rx="150" ry="50" fill="rgba(14,165,233,0.14)" stroke="rgba(56,189,248,0.28)" stroke-width="1.5" />
              <path d="M80 120 Q120 96 165 112 Q200 100 260 125 Q220 156 140 152 Z" fill="rgba(34,197,94,0.2)" />
              <path d="M295 142 Q350 118 425 135 Q455 152 380 172 Z" fill="rgba(34,197,94,0.14)" />
              <path d="M270 115 Q340 42 440 82" fill="none" stroke="rgba(168,255,53,0.35)" stroke-dasharray="6 4" stroke-width="1.5" />
              <path d="M118 122 L215 46 L356 58 L432 92" fill="none" stroke="rgba(56,189,248,0.3)" stroke-dasharray="4 4" stroke-width="1.5" />
              ${nodes}
            </svg>
          </div>
          <div class="whq-hq-grid">
            ${HQS.map((h) => {
              const lvl = state.hqs[h.id] || 0;
              const cost = hqCost(h);
              return `
                <div class="whq-card ${lvl > 0 ? "owned" : ""}">
                  <div class="whq-card-head">
                    <strong>${h.icon} ${h.name}</strong>
                    <span class="whq-lvl">Lv.${lvl}</span>
                  </div>
                  <p class="whq-desc">${h.desc}</p>
                  <div class="whq-buff">+${h.coins}🪙 ${h.brisket ? `+${h.brisket}🥩 ` : ""}${h.equity ? `+${h.equity}💎` : ""}/8s per lvl</div>
                  <button class="whq-btn" data-buy-hq="${h.id}">${lvl ? "Upgrade" : "Buy HQ"} (${cost} 🪙)</button>
                </div>
              `;
            }).join("")}
          </div>
        `;
      } else if (tab === "csuite") {
        content = `
          <div class="whq-exec-grid">
            ${C_SUITE.map((ex) => {
              const hired = state.csuite.includes(ex.id);
              return `
                <div class="whq-card ${hired ? "owned" : ""}">
                  <div class="whq-card-head">
                    <strong>${ex.icon} ${ex.name}</strong>
                    <span class="whq-lvl">${hired ? "ACTIVE" : "OPEN"}</span>
                  </div>
                  <div class="whq-buff">${ex.buff}</div>
                  <button class="whq-btn" data-hire="${ex.id}" ${hired ? "disabled" : ""}>
                    ${hired ? "✓ On Payroll" : `Hire (${fmtCost(ex.cost)})`}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        `;
      } else {
        const battleHtml = battle ? `
          <div class="whq-battle">
            <div class="whq-card-head">
              <strong>⚔️ Hostile Takeover: ${battle.r.icon} ${battle.r.name}</strong>
              <span class="whq-lvl">${battle.hp}/${battle.r.hp} Def</span>
            </div>
            <div class="whq-battle-bar"><div class="whq-battle-fill" style="width:${(battle.hp / battle.r.hp) * 100}%"></div></div>
            <div class="whq-battle-actions">
              <button data-bact="lawyers">⚖️ Send Lawyers (-35)</button>
              <button data-bact="buyout">💸 Flex Cash (-55, 15🪙)</button>
              <button data-bact="meme">🐸 Meme Campaign (-45)</button>
              <button data-bact="cancel">✕ Retreat</button>
            </div>
          </div>
        ` : "";

        content = `
          ${battleHtml}
          <div class="whq-rival-grid">
            ${RIVALS.map((r) => {
              const done = state.acquired.includes(r.id);
              return `
                <div class="whq-card ${done ? "owned" : ""}">
                  <div class="whq-card-head">
                    <strong>${r.icon} ${r.name}</strong>
                    <span class="whq-lvl">${done ? "OWNED" : r.val}</span>
                  </div>
                  <p class="whq-desc">${r.desc}</p>
                  <div class="whq-buff">Loot: ${fmtCost(r.reward)} (+10% HQ income)</div>
                  <button class="whq-btn whq-btn-attack" data-rival="${r.id}" ${done ? "disabled" : ""}>
                    ${done ? "✓ Acquired!" : "⚔️ Hostile Takeover"}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        `;
      }

      body.innerHTML = `
        <div class="whq-shell">
          <div class="whq-top">
            <div class="whq-tabs">
              <button class="whq-tab ${tab === "map" ? "active" : ""}" data-tab="map">🌍 HQ Map (${ownedCount}/${HQS.length})</button>
              <button class="whq-tab ${tab === "csuite" ? "active" : ""}" data-tab="csuite">👔 C-Suite (${state.csuite.length}/${C_SUITE.length})</button>
              <button class="whq-tab ${tab === "rivals" ? "active" : ""}" data-tab="rivals">⚔️ Rivals (${state.acquired.length}/${RIVALS.length})</button>
            </div>
            <span class="whq-rate-pill">+${tot.coins}🪙 ${tot.brisket ? `+${tot.brisket}🥩 ` : ""}${tot.equity ? `+${tot.equity}💎` : ""}/8s</span>
          </div>
          ${content}
        </div>
      `;

      body.querySelectorAll(".whq-tab").forEach((b) => {
        b.addEventListener("click", () => { tab = b.dataset.tab; render(); });
      });

      const buyHq = (id) => {
        const hq = HQS.find((h) => h.id === id);
        if (!hq) return;
        const cost = hqCost(hq);
        if (!WALLET || !WALLET.spend("coins", cost)) {
          API.playSound("tuba");
          API.showToast(`Need ${cost} 🪙 to upgrade ${hq.name}!`);
          return;
        }
        state.hqs[id] = (state.hqs[id] || 0) + 1;
        save();
        API.playSound("chaching");
        API.showToast(`${hq.icon} ${hq.name} upgraded to Lv.${state.hqs[id]}!`);
        const nowOwned = HQS.filter((h) => (state.hqs[h.id] || 0) > 0).length;
        if (nowOwned >= 3) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "world_hq_3", count: nowOwned } }));
        render();
      };

      body.querySelectorAll("[data-buy-hq]").forEach((b) => b.addEventListener("click", () => buyHq(b.dataset.buyHq)));
      body.querySelectorAll(".whq-node").forEach((g) => g.addEventListener("click", () => buyHq(g.dataset.hq)));

      body.querySelectorAll("[data-hire]").forEach((b) => {
        b.addEventListener("click", () => {
          const ex = C_SUITE.find((x) => x.id === b.dataset.hire);
          if (!ex || state.csuite.includes(ex.id)) return;
          if (!WALLET || !WALLET.canAfford(ex.cost)) {
            API.playSound("tuba");
            API.showToast(`Need ${fmtCost(ex.cost)} to hire ${ex.name}!`);
            return;
          }
          WALLET.spendAll(ex.cost);
          state.csuite.push(ex.id);
          save();
          API.playSound("win");
          API.showToast(`👔 Hired ${ex.name}! (${ex.buff})`);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "csuite_hired", id: ex.id } }));
          render();
        });
      });

      body.querySelectorAll("[data-rival]").forEach((b) => {
        b.addEventListener("click", () => {
          const r = RIVALS.find((x) => x.id === b.dataset.rival);
          if (!r || state.acquired.includes(r.id)) return;
          battle = { r, hp: r.hp };
          API.playSound("siren");
          render();
        });
      });

      body.querySelectorAll("[data-bact]").forEach((b) => {
        b.addEventListener("click", () => {
          if (!battle) return;
          const act = b.dataset.bact;
          if (act === "cancel") { battle = null; render(); return; }
          if (act === "buyout") {
            if (!WALLET || !WALLET.spend("coins", 15)) { API.showToast("Need 15 🪙 to Flex Cash!"); return; }
            battle.hp -= 55;
            API.playSound("chaching");
          } else if (act === "lawyers") {
            battle.hp -= 35;
            API.playSound("laser");
          } else if (act === "meme") {
            battle.hp -= 45;
            API.playSound("duck");
          }
          if (battle.hp <= 0) {
            const won = battle.r;
            battle = null;
            state.acquired.push(won.id);
            save();
            if (WALLET) {
              if (won.reward.coins) WALLET.add("coins", won.reward.coins);
              if (won.reward.brisket) WALLET.add("brisket", won.reward.brisket);
              if (won.reward.equity) WALLET.add("equity", won.reward.equity);
              if (won.reward.shards) WALLET.add("shards", won.reward.shards);
            }
            API.updateValuation(40);
            API.launchConfetti(80);
            API.playSound("win");
            API.showToast(`⚔️ ACQUIRED ${won.name}! +${fmtCost(won.reward)} & +10% HQ income!`);
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "rival_acquired", id: won.id } }));
          }
          render();
        });
      });
    }

    render();
  }

  OS.registerApp("worldhq", { title: "🌍 WorldHQ.exe", w: 600 }, mountWorldHQ);
  OS.addRunAlias("worldhq", "worldhq");
  OS.addRunAlias("worldhq.exe", "worldhq");
  OS.addRunAlias("hq", "worldhq");

  window.GoonWorldHQ = { getTotals, getState: () => ({ ...state }) };
})();

// ==========================================
// WorldHQ Global Events & C-Suite Synergies
// ==========================================
(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const HQ = window.GoonWorldHQ;
  if (!API || !HQ) return;

  const GLOBAL_EVENTS = [
    { name: "🌞 Solar Flare Over Palo Alto", desc: "Free energy boosts Moon Data Center!", effect: () => { if (WALLET) WALLET.add("coins", 30); } },
    { name: "🥩 Texas Brisket Shortage", desc: "Your Hawaii Bunker inventory jumps in value!", effect: () => { if (WALLET) WALLET.add("brisket", 15); } },
    { name: "👽 Alien Angel Investor", desc: "Dropped +12 💎 Equity near the Offshore Yacht!", effect: () => { if (WALLET) WALLET.add("equity", 12); } },
    { name: "🚀 Space Launch Bonus", desc: "Low-gravity BBQ trend boosts valuation +$20B!", effect: () => { if (API.updateValuation) API.updateValuation(20); } },
    { name: "🔥 Datacenter Overclock", desc: "Harvested +2 🔥 Chaos Shards from The Cloud™!", effect: () => { if (WALLET) WALLET.add("shards", 2); } }
  ];

  // Trigger a gentle helpful WorldHQ event every 55s if player owns 2+ HQs
  setInterval(() => {
    const st = HQ.getState ? HQ.getState() : { hqs: {} };
    const owned = Object.values(st.hqs || {}).filter((v) => v > 0).length;
    if (owned < 2) return;
    if (API.isGameActive && API.isGameActive()) return;
    const ev = GLOBAL_EVENTS[Math.floor(Math.random() * GLOBAL_EVENTS.length)];
    ev.effect();
    API.showToast(`🌍 WorldHQ: ${ev.name} — ${ev.desc}`);
  }, 55000);
})();

// ==========================================
// WorldLedger.exe — Corporate Net Worth &
// Expansion Milestone Plaque App
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const HQ = window.GoonWorldHQ;
  if (!OS || !OS.registerApp || !API || !HQ) return;

  const TIERS = [
    { min: 0, title: "Garage Goblin", ico: "🏚️" },
    { min: 50, title: "Pre-Seed Dreamer", ico: "🌱" },
    { min: 200, title: "Matcha Unicorn", ico: "🦄" },
    { min: 1000, title: "Trillionaire Mammal", ico: "💎" },
    { min: 5000, title: "Galactic Meat Baron", ico: "🚀" }
  ];

  function mountLedger(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "worldledger" } }));
    const st = HQ.getState ? HQ.getState() : { hqs: {}, csuite: [], acquired: [] };
    const tot = HQ.getTotals ? HQ.getTotals() : { coins: 0, brisket: 0, equity: 0 };
    const val = API.getValuation ? API.getValuation() : 14;
    let tier = TIERS[0];
    TIERS.forEach((t) => { if (val >= t.min) tier = t; });
    const hqCount = Object.values(st.hqs || {}).filter((v) => v > 0).length;
    const totalLvls = Object.values(st.hqs || {}).reduce((a, b) => a + b, 0);

    const plaques = [
      { ok: hqCount >= 1, name: "Garage Founder", desc: "Own 1 HQ" },
      { ok: hqCount >= 3, name: "Multi-Planet Operator", desc: "Own 3+ HQs" },
      { ok: totalLvls >= 8, name: "Real Estate Whale", desc: "8+ total HQ levels" },
      { ok: (st.csuite || []).length >= 3, name: "C-Suite Collector", desc: "Hire 3+ Executives" },
      { ok: (st.acquired || []).length >= 2, name: "Corporate Shark", desc: "Acquire 2+ Rivals" },
      { ok: val >= 1000, name: "Tres Commas ($1T)", desc: "Hit $1T valuation" }
    ];

    body.innerHTML = `
      <div class="whq-shell">
        <div class="whq-top">
          <div><strong>${tier.ico} Rank: ${tier.title}</strong></div>
          <span class="whq-rate-pill">$${val >= 1000 ? `${(val / 1000).toFixed(2)}T` : `${val.toFixed(1)}B`}</span>
        </div>
        <div class="whq-hq-grid">
          <div class="whq-card owned"><strong>📊 Passive Revenue</strong><div class="whq-buff">+${tot.coins}🪙 +${tot.brisket}🥩 +${tot.equity}💎 / 8s</div></div>
          <div class="whq-card owned"><strong>🌍 Global Footprint</strong><div class="whq-buff">${hqCount}/6 HQs • ${totalLvls} Total Lvls</div></div>
          <div class="whq-card owned"><strong>👔 Executives</strong><div class="whq-buff">${(st.csuite || []).length}/6 On Payroll</div></div>
          <div class="whq-card owned"><strong>⚔️ Acquisitions</strong><div class="whq-buff">${(st.acquired || []).length}/6 Rivals Owned</div></div>
        </div>
        <div class="whq-hq-grid">
          ${plaques.map((p) => `
            <div class="whq-card ${p.ok ? "owned" : ""}">
              <div class="whq-card-head"><strong>${p.ok ? "🏆" : "🔒"} ${p.name}</strong></div>
              <p class="whq-desc">${p.desc}</p>
            </div>
          `).join("")}
        </div>
        <button class="whq-btn wl-open-hq">🌍 Open WorldHQ.exe Map</button>
      </div>
    `;
    body.querySelector(".wl-open-hq").addEventListener("click", () => OS.openApp("worldhq"));
  }

  OS.registerApp("worldledger", { title: "📒 WorldLedger.exe", w: 500 }, mountLedger);
  OS.addRunAlias("ledger", "worldledger");
  OS.addRunAlias("worldledger", "worldledger");
})();

// ==========================================
// BrisketPit.exe — Interactive 225F Smoker
// Temperature Control Mini-Game!
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mountBrisketPit(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "brisketpit" } }));
    let temp = 225;
    let prog = 0;
    let msg = "Keep smoker between 215°F and 240°F to smoke legendary Texas brisket!";
    let iv = null;

    function render() {
      const sweet = temp >= 215 && temp <= 240;
      body.innerHTML = `
        <div class="whq-shell">
          <div class="whq-top">
            <strong>🔥 Smoker Temp: <span style="color:${sweet ? "#a8ff35" : "#fb7185"};">${Math.round(temp)}°F</span></strong>
            <span class="whq-rate-pill">Progress: ${Math.round(prog)}%</span>
          </div>
          <div class="whq-battle-bar">
            <div class="whq-battle-fill" style="width:${Math.min(100, prog)}%;background:${sweet ? "linear-gradient(90deg,#f59e0b,#a8ff35)" : "#ef4444"};"></div>
          </div>
          <div class="whq-battle-actions">
            <button class="bp-stoke">🪵 Add Oak (+18°F)</button>
            <button class="bp-vent">💨 Open Vent (-18°F)</button>
            <button class="bp-pull">🥩 Pull Brisket</button>
          </div>
          <div class="whq-card"><p class="whq-desc">${msg}</p></div>
        </div>
      `;
      body.querySelector(".bp-stoke").addEventListener("click", () => { temp += 18; API.playSound("boing"); render(); });
      body.querySelector(".bp-vent").addEventListener("click", () => { temp = Math.max(150, temp - 18); API.playSound("duck"); render(); });
      body.querySelector(".bp-pull").addEventListener("click", () => {
        if (prog >= 100) {
          prog = 0;
          if (WALLET) { WALLET.add("brisket", 30); WALLET.add("coins", 35); }
          API.playSound("win");
          msg = "🏆 MASTERPIECE BARK! Claimed +30 🥩 Brisket & +35 🪙!";
        } else {
          msg = `Not tender yet (${Math.round(prog)}%)! Stay in 215–240°F until 100%!`;
          API.playSound("trombone");
        }
        render();
      });
    }

    iv = setInterval(() => {
      if (!body.isConnected) { clearInterval(iv); return; }
      temp += (Math.random() - 0.56) * 8;
      if (temp >= 215 && temp <= 240) {
        prog = Math.min(100, prog + 6);
        if (prog === 100) msg = "✅ Brisket hit 203°F internal! Click 'Pull Brisket'!";
      } else {
        prog = Math.max(0, prog - 1.5);
      }
      render();
    }, 900);

    render();
    return () => { if (iv) clearInterval(iv); };
  }

  OS.registerApp("brisketpit", { title: "🔥 BrisketPit.exe", w: 460 }, mountBrisketPit);
  OS.addRunAlias("brisket", "brisketpit");
  OS.addRunAlias("bbq", "brisketpit");
})();
