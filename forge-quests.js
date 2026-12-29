// ==========================================
// GoonOS™ forge-quests.js — Pillar 7
// Crafting Forge, Rotating Founder Quests,
// Remaining Shop Upgrades & GoonTerm Commands
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!API) return;

  // ==========================================
  // 1. SHOP UPGRADES (FORGE, QUESTS, PASSIVE)
  // ==========================================
  let forgeDiscount = 1;
  let questBoost = 1;
  let vaultTimer = null;
  let eqTimer = null;

  if (window.GoonShop && window.GoonShop.registerUpgrades) {
    window.GoonShop.registerUpgrades({
      forge_discount: {
        cost: { coins: 160, equity: 15 },
        reusable: false,
        apply: () => { forgeDiscount = 0.75; renderForge(); },
        msg: "⚗️ Wholesale Crucible active! All Crafting Forge costs cut by 25%!"
      },
      quest_boost: {
        cost: { coins: 140, brisket: 20 },
        reusable: false,
        apply: () => { questBoost = 1.5; renderQuests(); },
        msg: "📋 Bounty Multiplier active! All Quest payouts +50% forever!"
      },
      mega_vault: {
        cost: { coins: 240, equity: 30 },
        reusable: false,
        apply: () => {
          if (vaultTimer) return;
          vaultTimer = setInterval(() => {
            if (WALLET) { WALLET.add("coins", 25); WALLET.add("brisket", 4); }
          }, 10000);
        },
        msg: "🏦 Offshore Brisket Vault open! +25 🪙 & +4 🥩 every 10 seconds!"
      },
      equity_printer: {
        cost: { coins: 220, shards: 5 },
        reusable: false,
        apply: () => {
          if (eqTimer) return;
          eqTimer = setInterval(() => {
            if (WALLET) WALLET.add("equity", 3);
          }, 12000);
        },
        msg: "💎 Series-∞ Term Printer online! +3 💎 Equity every 12 seconds!"
      },
      supreme_crown: {
        cost: { coins: 300, equity: 40 },
        reusable: true,
        apply: () => {
          API.updateValuation(250);
          if (WALLET) { WALLET.add("coins", 100); WALLET.add("equity", 25); WALLET.add("shards", 5); }
          API.launchConfetti(140);
          API.playSound("win");
        },
        msg: "👑 TRILLIONAIRE CROWN! +$250B, +100 🪙, +25 💎, +5 🔥!"
      }
    });
  }

  // Track 20+ owned shop upgrades for trophy
  function checkShop20() {
    const owned = document.querySelectorAll(".shop-card.owned, .shop-buy-btn:disabled").length;
    if (owned >= 20) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "shop_count_20", count: owned } }));
  }
  window.addEventListener("goon:event", (e) => {
    const t = e.detail?.type || "";
    if (t.startsWith("shop_count_") || t === "passive_upgrade") setTimeout(checkShop20, 120);
  });

  // ==========================================
  // 2. SILICON VALLEY CRAFTING FORGE
  // ==========================================
  const POT_KEY = "goonos_potions";
  const REL_KEY = "goonos_relics";

  const POTIONS = [
    { id: "brisket_rage", icon: "🔥", name: "Brisket Rage Brew", cost: { brisket: 15, coins: 30 }, desc: "Hit Greg for 65 DMG & boost valuation +$20B.", use: () => { if (API.isGameActive()) API.hitGreg(65, "🔥 RAGE BREW!", "#f97316"); API.updateValuation(20); API.playSound("boom"); } },
    { id: "firewall_elixir", icon: "🛡️", name: "Firewall Elixir", cost: { coins: 35, shards: 1 }, desc: "Activates 6s Shield, extinguishes all fires & heals +30 Site HP.", use: () => { if (API.activateShield) API.activateShield(6000); if (API.healSite) API.healSite(30); if (API.extinguishOneFire) { while (API.extinguishOneFire()) {} } API.playSound("levelup"); } },
    { id: "omega_espresso", icon: "☕", name: "Omega Espresso", cost: { coins: 40, brisket: 10 }, desc: "Heals Pork Boy +60 HP, gives 2 Shield Blocks & +$20 $GOON.", use: () => { if (window.GoonPorkBoy?.healPorkBoy) window.GoonPorkBoy.healPorkBoy(60); if (window.GoonPorkBoy?.addShieldCharges) window.GoonPorkBoy.addShieldCharges(2); API.pushStock(20); API.playSound("chaching"); } },
    { id: "trap_sweep", icon: "✂️", name: "Auto-Sapper Spray", cost: { coins: 28, shards: 1 }, desc: "Clears all illusions, disarms all traps & clears popups.", use: () => { if (window.GoonGregAI) { window.GoonGregAI.clearAllIllusions(); while (window.GoonGregAI.disarmOneTrap()) {} } API.clearPopups(); API.playSound("duck"); } },
    { id: "confetti_flask", icon: "🎉", name: "VC Hype Flask", cost: { equity: 8, coins: 25 }, desc: "Instant +$60B valuation, +45 🪙 Coins & confetti storm!", use: () => { API.updateValuation(60); if (WALLET) WALLET.add("coins", 45); API.launchConfetti(80); API.playSound("win"); } },
    { id: "brisket_bomb", icon: "💣", name: "Wagyu Smoke Bomb", cost: { brisket: 22, shards: 1 }, desc: "Distracts Greg 6s & blasts all minions for 40 DMG!", use: () => { if (API.distractGreg) API.distractGreg(6000); if (window.GoonGregAI?.damageAllMinions) window.GoonGregAI.damageAllMinions(40, "💣 SMOKE!", "#facc15"); API.playSound("boom"); } }
  ];

  const RELICS = [
    { id: "golden_tongs", icon: "🥢", name: "Golden BBQ Tongs", cost: { brisket: 55, coins: 120 }, desc: "Permanent +10 🥩 Brisket every 18 seconds." },
    { id: "diamond_hoodie", icon: "💎", name: "Diamond Hoodie", cost: { equity: 30, coins: 180 }, desc: "Permanent +$5B valuation every 18 seconds." },
    { id: "shard_prism", icon: "🔮", name: "Chaos Shard Prism", cost: { shards: 6, coins: 160 }, desc: "Permanent +1 🔥 Shard every 25 seconds." },
    { id: "patagonia_plate", icon: "🦺", name: "Armored Fleece Vest", cost: { coins: 190, brisket: 35 }, desc: "Auto-heals +4 Site HP every 6s during Greg battles." },
    { id: "coin_magnet_core", icon: "🧲", name: "VC Gravity Core", cost: { coins: 210, equity: 25 }, desc: "Permanent +22 🪙 GoonCoins every 15 seconds." },
    { id: "eternal_spatula", icon: "👑", name: "Relic of Eternal Pork", cost: { coins: 280, brisket: 50, equity: 30 }, desc: "Instant +$150B & permanent +4 💎 Equity every 20s!" }
  ];

  let potions = {};
  let relics = new Set();
  try { potions = JSON.parse(localStorage.getItem(POT_KEY) || "{}") || {}; } catch { /* ignore */ }
  try {
    const r = JSON.parse(localStorage.getItem(REL_KEY) || "[]");
    if (Array.isArray(r)) relics = new Set(r);
  } catch { /* ignore */ }

  function saveForge() {
    try {
      localStorage.setItem(POT_KEY, JSON.stringify(potions));
      localStorage.setItem(REL_KEY, JSON.stringify([...relics]));
    } catch { /* ignore */ }
  }

  function scaledCost(cost) {
    const out = {};
    Object.entries(cost).forEach(([k, v]) => { out[k] = Math.max(1, Math.round(v * forgeDiscount)); });
    return out;
  }

  function fmtCost(cost) {
    return Object.entries(cost).map(([k, v]) => `${v} ${k === "coins" ? "🪙" : k === "brisket" ? "🥩" : k === "equity" ? "💎" : "🔥"}`).join(" + ");
  }

  // Relic Passive Loops
  setInterval(() => { if (relics.has("patagonia_plate") && API.isGameActive() && API.healSite) API.healSite(4); }, 6000);
  setInterval(() => { if (relics.has("coin_magnet_core") && WALLET) WALLET.add("coins", 22); }, 15000);
  setInterval(() => {
    if (relics.has("golden_tongs") && WALLET) WALLET.add("brisket", 10);
    if (relics.has("diamond_hoodie") && API.updateValuation) API.updateValuation(5);
  }, 18000);
  setInterval(() => { if (relics.has("eternal_spatula") && WALLET) WALLET.add("equity", 4); }, 20000);
  setInterval(() => { if (relics.has("shard_prism") && WALLET) WALLET.add("shards", 1); }, 25000);

  const invBar = document.getElementById("forgeInventoryBar");
  const potGrid = document.getElementById("forgePotionsGrid");
  const relGrid = document.getElementById("forgeRelicsGrid");

  function renderForge() {
    if (invBar) {
      const ownedPots = POTIONS.filter((p) => (potions[p.id] || 0) > 0);
      invBar.innerHTML = ownedPots.length
        ? `<strong style="font-size:0.78rem;color:#a8ff35;">Satchel (click to use):</strong>` + ownedPots.map((p) => `<button class="forge-inv-chip" data-use="${p.id}">${p.icon} ${p.name} ×${potions[p.id]}</button>`).join("")
        : `<span class="forge-inv-empty">Satchel empty — craft a consumable Battle Buff below!</span>`;
      invBar.querySelectorAll("[data-use]").forEach((b) => {
        b.addEventListener("click", () => {
          const p = POTIONS.find((x) => x.id === b.dataset.use);
          if (!p || !potions[p.id]) return;
          potions[p.id] -= 1;
          saveForge();
          p.use();
          API.showToast(`Used ${p.icon} ${p.name}!`);
          renderForge();
        });
      });
    }

    if (potGrid) {
      potGrid.innerHTML = POTIONS.map((p) => {
        const sc = scaledCost(p.cost);
        return `
          <div class="forge-item">
            <div class="forge-item-head"><strong>${p.icon} ${p.name}</strong><span class="forge-cost">${fmtCost(sc)}</span></div>
            <p class="forge-desc">${p.desc}</p>
            <button class="forge-btn" data-craft-pot="${p.id}">Craft Buff (${potions[p.id] || 0} owned)</button>
          </div>
        `;
      }).join("");
      potGrid.querySelectorAll("[data-craft-pot]").forEach((b) => {
        b.addEventListener("click", () => {
          const p = POTIONS.find((x) => x.id === b.dataset.craftPot);
          const sc = scaledCost(p.cost);
          if (!WALLET || !WALLET.canAfford(sc)) { API.playSound("tuba"); API.showToast(`Need ${fmtCost(sc)}!`); return; }
          WALLET.spendAll(sc);
          potions[p.id] = (potions[p.id] || 0) + 1;
          saveForge();
          API.playSound("chaching");
          API.showToast(`⚗️ Crafted ${p.name}!`);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "forge_crafted", id: p.id } }));
          renderForge();
        });
      });
    }

    if (relGrid) {
      relGrid.innerHTML = RELICS.map((r) => {
        const has = relics.has(r.id);
        const sc = scaledCost(r.cost);
        return `
          <div class="forge-item ${has ? "owned-relic" : ""}">
            <div class="forge-item-head"><strong>${r.icon} ${r.name}</strong><span class="forge-cost">${has ? "FORGED" : fmtCost(sc)}</span></div>
            <p class="forge-desc">${r.desc}</p>
            <button class="forge-btn" data-craft-rel="${r.id}" ${has ? "disabled" : ""}>${has ? "✓ Active Forever" : "Forge Relic"}</button>
          </div>
        `;
      }).join("");
      relGrid.querySelectorAll("[data-craft-rel]").forEach((b) => {
        b.addEventListener("click", () => {
          const r = RELICS.find((x) => x.id === b.dataset.craftRel);
          if (!r || relics.has(r.id)) return;
          const sc = scaledCost(r.cost);
          if (!WALLET || !WALLET.canAfford(sc)) { API.playSound("tuba"); API.showToast(`Need ${fmtCost(sc)}!`); return; }
          WALLET.spendAll(sc);
          relics.add(r.id);
          if (r.id === "eternal_spatula") API.updateValuation(150);
          saveForge();
          API.playSound("win");
          API.launchConfetti(70);
          API.showToast(`🏆 Forged Mythic Relic: ${r.name}!`);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "relic_forged", id: r.id } }));
          renderForge();
        });
      });
    }
  }
  renderForge();

  // ==========================================
  // 3. ROTATING FOUNDER QUESTS & BOUNTIES
  // ==========================================
  const Q_POOL = [
    { id: "q_pivot", title: "Pivot Frenzy", desc: "Click 'Pivot to AI' 2 times.", evt: "pivot", goal: 2, reward: { coins: 50, equity: 8 } },
    { id: "q_popup", title: "Popup Wrangler", desc: "Close 3 escaping prank popups.", evt: "popup_wrangled", goal: 3, reward: { coins: 65, shards: 1 } },
    { id: "q_minion", title: "Minion Sweeper", desc: "Defeat 2 Greg Minions.", evt: "minion_defeated", goal: 2, reward: { coins: 80, brisket: 15 } },
    { id: "q_trap", title: "Bomb Squad", desc: "Disarm 1 deceptive trap button.", evt: "greg_trap_disarmed", goal: 1, reward: { coins: 70, shards: 2 } },
    { id: "q_cmd", title: "Terminal Guru", desc: "Run 3 commands in GoonTerm.exe.", evt: "term_cmd", goal: 3, reward: { coins: 55, equity: 10 } },
    { id: "q_chat", title: "Office Reply Guy", desc: "Send 2 messages in GoonChat.exe.", evt: "chat_sent", goal: 2, reward: { coins: 45, brisket: 10 } },
    { id: "q_crypto", title: "Day Trader", desc: "Close 1 profitable CryptoCasino trade.", evt: "crypto_profit", goal: 1, reward: { coins: 90, equity: 12 } },
    { id: "q_skill", title: "Hero Combo", desc: "Use 2 Pork Boy Active Skills.", evt: "pb_skill_used", goal: 2, reward: { coins: 75, brisket: 18 } },
    { id: "q_forge", title: "Alchemist", desc: "Craft 1 Buff at the Forge.", evt: "forge_crafted", goal: 1, reward: { coins: 60, shards: 2 } },
    { id: "q_codex", title: "Study The Lore", desc: "Open the Bestiary Codex.", evt: "codex_opened", goal: 1, reward: { coins: 40, equity: 6 } },
    { id: "q_palette", title: "Shortcut Pro", desc: "Open the Command Palette (Ctrl+K).", evt: "cmd_palette_opened", goal: 1, reward: { coins: 45, equity: 5 } },
    { id: "q_pork", title: "Chat With Mark", desc: "Ask Mark Pork AI 1 question.", evt: "pork_prompt", goal: 1, reward: { coins: 40, brisket: 12 } },
    { id: "q_chaos", title: "Press Forbidden", desc: "Hit 2 Forbidden Chaos Buttons.", evt: "chaos", goal: 2, reward: { coins: 55, shards: 2 } },
    { id: "q_os", title: "OS Explorer", desc: "Launch 2 GoonOS apps.", evt: "exe_launched", goal: 2, reward: { coins: 50, equity: 8 } },
    { id: "q_sub", title: "Impulse Shopper", desc: "Buy 1 absurd subscription.", evt: "sub_bought", goal: 1, reward: { coins: 45, equity: 7 } },
    { id: "q_keynote", title: "Stage Legend", desc: "Reach 100% Keynote Hype.", evt: "keynote_100", goal: 1, reward: { coins: 95, equity: 15 } },
    { id: "q_story", title: "Night Deploy", desc: "Find 1 Friday Deploy ending.", evt: "story_end", goal: 1, reward: { coins: 70, shards: 2 } },
    { id: "q_bonk", title: "Greg Bonker", desc: "Bonk Greg 5 times in combat.", evt: "greg_bonk", goal: 5, reward: { coins: 60, brisket: 10 } }
  ];

  const Q_KEY = "goonos_quests_v1";
  let qState = { active: [], doneCount: 0 };
  try {
    const s = JSON.parse(localStorage.getItem(Q_KEY) || "{}");
    if (s && Array.isArray(s.active) && s.active.length) qState = { active: s.active, doneCount: Number(s.doneCount) || 0 };
  } catch { /* ignore */ }

  function pickFreshQuests(exclude = []) {
    const avail = Q_POOL.filter((q) => !exclude.includes(q.id));
    const pool = avail.length >= 3 ? [...avail] : [...Q_POOL];
    const picked = [];
    while (picked.length < 3 && pool.length) {
      const i = Math.floor(Math.random() * pool.length);
      picked.push({ id: pool.splice(i, 1)[0].id, prog: 0 });
    }
    return picked;
  }
  if (!qState.active.length) qState.active = pickFreshQuests();

  function saveQuests() {
    try { localStorage.setItem(Q_KEY, JSON.stringify(qState)); } catch { /* ignore */ }
  }

  const questsList = document.getElementById("questsList");
  const questsDoneEl = document.getElementById("questsDoneCount");
  const rerollBtn = document.getElementById("refreshQuestsBtn");

  function renderQuests() {
    if (questsDoneEl) questsDoneEl.textContent = String(qState.doneCount);
    if (!questsList) return;
    questsList.innerHTML = qState.active.map((a, idx) => {
      const def = Q_POOL.find((q) => q.id === a.id) || Q_POOL[0];
      const ready = a.prog >= def.goal;
      const pct = Math.min(100, (a.prog / def.goal) * 100);
      const rScaled = {};
      Object.entries(def.reward).forEach(([k, v]) => { rScaled[k] = Math.round(v * questBoost); });
      return `
        <div class="quest-item ${ready ? "ready" : ""}">
          <div class="quest-head">
            <strong>${def.title}</strong>
            <span class="quest-reward">${fmtCost(rScaled)}</span>
          </div>
          <p class="quest-desc">${def.desc}</p>
          <div class="quest-bar"><div class="quest-fill" style="width:${pct}%"></div></div>
          <div class="quest-foot">
            <span>Progress: ${Math.min(a.prog, def.goal)}/${def.goal}</span>
            ${ready ? `<button class="quest-claim-btn" data-claim="${idx}">Claim!</button>` : `<span>Active</span>`}
          </div>
        </div>
      `;
    }).join("");

    questsList.querySelectorAll("[data-claim]").forEach((b) => {
      b.addEventListener("click", () => {
        const idx = Number(b.dataset.claim);
        const a = qState.active[idx];
        const def = Q_POOL.find((q) => q.id === a.id);
        if (!def || a.prog < def.goal) return;
        if (WALLET) {
          Object.entries(def.reward).forEach(([k, v]) => WALLET.add(k, Math.round(v * questBoost)));
        }
        qState.doneCount += 1;
        const usedIds = qState.active.map((x) => x.id);
        const replacement = pickFreshQuests(usedIds)[0];
        qState.active[idx] = replacement;
        saveQuests();
        API.playSound("win");
        API.launchConfetti(45);
        API.showToast(`📋 Quest Complete: ${def.title}! Rewards deposited!`);
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "quest_completed", count: qState.doneCount } }));
        renderQuests();
      });
    });
  }
  renderQuests();

  rerollBtn?.addEventListener("click", () => {
    if (!WALLET || !WALLET.spend("coins", 25)) {
      API.playSound("tuba");
      API.showToast("Need 25 🪙 to reroll Founder Quests!");
      return;
    }
    qState.active = pickFreshQuests(qState.active.map((x) => x.id));
    saveQuests();
    API.playSound("duck");
    renderQuests();
  });

  window.addEventListener("goon:event", (e) => {
    const type = e.detail?.type;
    if (!type) return;
    let changed = false;
    qState.active.forEach((a) => {
      const def = Q_POOL.find((q) => q.id === a.id);
      if (def && def.evt === type && a.prog < def.goal) {
        a.prog += 1;
        changed = true;
      }
    });
    if (changed) {
      saveQuests();
      renderQuests();
    }
  });

  // Register GoonTerm CLI commands
  if (window.GoonOS && window.GoonOS.registerTerminalCommand) {
    window.GoonOS.registerTerminalCommand("quests", ({ print, closeOS }) => {
      const lines = qState.active.map((a) => {
        const d = Q_POOL.find((q) => q.id === a.id) || Q_POOL[0];
        return `  - ${d.title}: ${Math.min(a.prog, d.goal)}/${d.goal}`;
      }).join("\n");
      print(`FOUNDER QUESTS (Done: ${qState.doneCount}):\n${lines}`, "term-line-ok");
      closeOS();
      document.getElementById("questsSection")?.scrollIntoView({ behavior: "smooth" });
    });
    window.GoonOS.registerTerminalCommand("forge", ({ print, closeOS }) => {
      print(`FORGE: ${relics.size}/${RELICS.length} Relics forged. Opening Crafting Lab...`, "term-line-ok");
      closeOS();
      document.getElementById("forgeSection")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  window.GoonForge = { renderForge, renderQuests, getRelicCount: () => relics.size };
})();

// ==========================================
// Extended Forge & Quests Module:
// Streak Multiplier Tracker, Bonus Quests
// & Live Synergy Bonus Overview Bar
// ==========================================
(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const forgeCard = document.querySelector("#forgeSection .forge-card");
  if (!API || !forgeCard) return;

  const STREAK_KEY = "goonos_quest_streak";
  let streak = Number(localStorage.getItem(STREAK_KEY) || "0") || 0;

  const bonusBar = document.createElement("div");
  bonusBar.className = "forge-inv-bar";
  bonusBar.style.borderColor = "rgba(250,204,21,0.35)";
  forgeCard.appendChild(bonusBar);

  function getStreakMult() {
    return Math.min(3, 1 + streak * 0.1);
  }

  function renderBonusBar() {
    const relicCnt = window.GoonForge?.getRelicCount ? window.GoonForge.getRelicCount() : 0;
    const hqTot = window.GoonWorldHQ?.getTotals ? window.GoonWorldHQ.getTotals() : { coins: 0, brisket: 0, equity: 0 };
    const shopOwned = document.querySelectorAll(".shop-card.owned, .shop-buy-btn:disabled").length;
    bonusBar.innerHTML = `
      <span style="font-size:0.78rem;font-weight:800;color:#fef08a;">📊 Cross-System Economy:</span>
      <span style="font-size:0.76rem;color:#cbd5e1;">Relics: <strong style="color:#a8ff35;">${relicCnt}/6</strong></span>
      <span style="font-size:0.76rem;color:#cbd5e1;">Shop Owned: <strong style="color:#38bdf8;">${shopOwned}/36</strong></span>
      <span style="font-size:0.76rem;color:#cbd5e1;">WorldHQ Rate: <strong style="color:#a8ff35;">+${hqTot.coins}🪙/8s</strong></span>
      <span style="font-size:0.76rem;color:#cbd5e1;">Quest Streak: <strong style="color:#facc15;">${streak} (${getStreakMult().toFixed(1)}×)</strong></span>
      <button class="forge-inv-chip fq-daily-btn">🎁 Daily Brisket Check-In (+25 🪙)</button>
    `;
    bonusBar.querySelector(".fq-daily-btn").addEventListener("click", () => {
      const last = localStorage.getItem("goonos_daily_claim") || "";
      const today = new Date().toISOString().slice(0, 10);
      if (last === today) {
        API.showToast("Already claimed today's Brisket Check-In! Come back tomorrow.");
        API.playSound("duck");
        return;
      }
      localStorage.setItem("goonos_daily_claim", today);
      streak += 1;
      localStorage.setItem(STREAK_KEY, String(streak));
      const reward = Math.round(25 * getStreakMult());
      if (WALLET) { WALLET.add("coins", reward); WALLET.add("brisket", 10); }
      API.playSound("win");
      API.launchConfetti(50);
      API.showToast(`🎁 Daily Check-In! Streak ${streak}! +${reward} 🪙 & +10 🥩!`);
      renderBonusBar();
    });
  }

  window.addEventListener("goon:event", (e) => {
    const t = e.detail?.type;
    if (t === "quest_completed") {
      streak += 1;
      try { localStorage.setItem(STREAK_KEY, String(streak)); } catch { /* ignore */ }
      renderBonusBar();
    } else if (t === "relic_forged" || t === "world_hq_3" || t === "shop_count_5" || t === "shop_count_10" || t === "shop_count_20") {
      renderBonusBar();
    }
  });
  setInterval(renderBonusBar, 4000);
  renderBonusBar();
})();
