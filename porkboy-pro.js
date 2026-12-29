// ==========================================
// GoonOS™ porkboy-pro.js — Pillar 3
// Active Hero Skill Buttons, 4 Unlockable
// Skins Wardrobe & Buddy Team-Up Ultimates
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const PB = window.GoonPorkBoy;
  const GREG_AI = window.GoonGregAI;
  if (!API || !PB) return;

  const SKINS_KEY = "goonos_pb_skins";
  const EQUIP_KEY = "goonos_pb_equipped_skin";

  const SKINS = [
    {
      id: "classic",
      icon: "🦸",
      name: "Classic Pork",
      perk: "Balanced cape & spatula",
      cost: null,
      bonus: { dmg: 0, maxHp: 0, cdMult: 1, coinMult: 1 }
    },
    {
      id: "tuxedo",
      icon: "🤵",
      name: "Tuxedo CEO Pork",
      perk: "+10 DMG • +35% Skill Coins",
      cost: { coins: 120, equity: 10 },
      bonus: { dmg: 10, maxHp: 20, cdMult: 1, coinMult: 1.35 }
    },
    {
      id: "samurai",
      icon: "🥷",
      name: "Samurai Brisket",
      perk: "+22 DMG • +30 Max HP",
      cost: { brisket: 45, coins: 140 },
      bonus: { dmg: 22, maxHp: 30, cdMult: 0.92, coinMult: 1 }
    },
    {
      id: "mecha",
      icon: "🤖",
      name: "Cyber-Mecha Pork",
      perk: "+18 DMG • -25% Cooldowns",
      cost: { coins: 190, shards: 5 },
      bonus: { dmg: 18, maxHp: 45, cdMult: 0.75, coinMult: 1.1 }
    },
    {
      id: "astro",
      icon: "🧑‍🚀",
      name: "Space-Suit Pork",
      perk: "+75 Max HP • +15 DMG",
      cost: { equity: 30, coins: 210 },
      bonus: { dmg: 15, maxHp: 75, cdMult: 0.85, coinMult: 1.2 }
    }
  ];

  let ownedSkins = new Set(["classic"]);
  try {
    const s = JSON.parse(localStorage.getItem(SKINS_KEY) || '["classic"]');
    if (Array.isArray(s)) ownedSkins = new Set(["classic", ...s]);
  } catch { /* ignore */ }

  let equippedSkin = localStorage.getItem(EQUIP_KEY) || "classic";
  if (!ownedSkins.has(equippedSkin)) equippedSkin = "classic";

  function applySkinToDom() {
    const el = PB.getPorkBoyEl ? PB.getPorkBoyEl() : document.getElementById("porkBoyChar");
    if (!el) return;
    SKINS.forEach((s) => el.classList.remove(`pb-skin-active-${s.id}`));
    if (equippedSkin !== "classic") el.classList.add(`pb-skin-active-${equippedSkin}`);
    const def = SKINS.find((s) => s.id === equippedSkin) || SKINS[0];
    if (PB.setSkinBonus) PB.setSkinBonus(def.bonus);
  }
  applySkinToDom();

  // ==========================================
  // 1. HERO WARDROBE PANEL
  // ==========================================
  const wardrobeEl = document.getElementById("porkWardrobe");

  function fmtCost(cost) {
    if (!cost) return "Free Default";
    const parts = [];
    if (cost.coins) parts.push(`${cost.coins} 🪙`);
    if (cost.brisket) parts.push(`${cost.brisket} 🥩`);
    if (cost.equity) parts.push(`${cost.equity} 💎`);
    if (cost.shards) parts.push(`${cost.shards} 🔥`);
    return parts.join(" + ");
  }

  function renderWardrobe() {
    if (!wardrobeEl) return;
    const unlockedCount = ownedSkins.size - 1;
    wardrobeEl.innerHTML = `
      <div class="pb-wardrobe-head">
        <strong>🧥 Pork Boy Hero Wardrobe</strong>
        <small>Skins unlocked: ${unlockedCount}/4 • Stat bonuses stack with upgrades!</small>
      </div>
      <div class="pb-skin-grid">
        ${SKINS.map((s) => {
          const owned = ownedSkins.has(s.id);
          const eq = equippedSkin === s.id;
          return `
            <div class="pb-skin-card ${eq ? "equipped" : ""}">
              <span class="pb-skin-ico">${s.icon}</span>
              <strong>${s.name}</strong>
              <span class="pb-skin-perk">${s.perk}</span>
              <button class="pb-skin-btn ${eq ? "active" : ""}" data-skin="${s.id}" ${eq ? "disabled" : ""}>
                ${eq ? "✓ Equipped" : owned ? "Equip" : fmtCost(s.cost)}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `;
    wardrobeEl.querySelectorAll(".pb-skin-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.skin;
        const def = SKINS.find((s) => s.id === id);
        if (!def) return;
        if (!ownedSkins.has(id)) {
          if (!WALLET || !WALLET.canAfford(def.cost)) {
            API.playSound("tuba");
            API.showToast(`Need ${fmtCost(def.cost)} to unlock ${def.name}!`);
            return;
          }
          WALLET.spendAll(def.cost);
          ownedSkins.add(id);
          try { localStorage.setItem(SKINS_KEY, JSON.stringify([...ownedSkins])); } catch { /* ignore */ }
          API.playSound("win");
          API.launchConfetti(55);
          API.showToast(`🧥 Unlocked ${def.name}! (${def.perk})`);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_skin_unlocked", id } }));
        } else {
          API.playSound("levelup");
          API.showToast(`Equipped ${def.name}!`);
        }
        equippedSkin = id;
        try { localStorage.setItem(EQUIP_KEY, equippedSkin); } catch { /* ignore */ }
        applySkinToDom();
        renderWardrobe();
      });
    });
  }
  renderWardrobe();

  // ==========================================
  // 2. ACTIVE HERO SKILL BUTTONS (IN #gameHud)
  // ==========================================
  const skillsBar = document.getElementById("pbSkillsBar");
  const slamBtn = document.getElementById("pbSkillSlam");
  const domeBtn = document.getElementById("pbSkillDome");
  const novaBtn = document.getElementById("pbSkillNova");
  const teamBtn = document.getElementById("pbTeamUpBtn");

  const cooldowns = { slam: 0, dome: 0, nova: 0, team: 0 };

  function getActiveSkin() {
    return SKINS.find((s) => s.id === equippedSkin) || SKINS[0];
  }

  function startSkillCooldown(key, btn, baseSec) {
    const mult = getActiveSkin().bonus.cdMult || 1;
    const total = Math.max(3, Math.round(baseSec * mult));
    cooldowns[key] = Date.now() + total * 1000;
    if (!btn) return;
    btn.disabled = true;
    let cdEl = btn.querySelector(".pb-skill-cd");
    if (!cdEl) {
      cdEl = document.createElement("span");
      cdEl.className = "pb-skill-cd";
      btn.appendChild(cdEl);
    }
    const tick = () => {
      const rem = Math.ceil((cooldowns[key] - Date.now()) / 1000);
      if (rem <= 0) {
        cdEl.remove();
        btn.disabled = false;
        clearInterval(iv);
      } else {
        cdEl.textContent = `${rem}s`;
      }
    };
    tick();
    const iv = setInterval(tick, 500);
  }

  function showTeamUpBanner(title, sub) {
    const b = document.createElement("div");
    b.className = "teamup-banner";
    b.innerHTML = `<strong>${title}</strong><small>${sub}</small>`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 2200);
  }

  function grantSkillCoins(amt) {
    const bonus = Math.round(amt * (getActiveSkin().bonus.coinMult || 1));
    if (WALLET && bonus > 0) WALLET.add("coins", bonus);
    return bonus;
  }

  function useSlam() {
    if (!API.isGameActive() || !PB.isActive() || Date.now() < cooldowns.slam) return;
    const gr = API.getGregRect();
    const pr = PB.getRect();
    const dmg = Math.round((PB.getStats ? PB.getStats().dmg : 30) * 1.45);
    API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, gr.left + gr.width / 2, gr.top + gr.height / 2, "#facc15");
    API.spawnShockwave(gr.left + gr.width / 2, gr.top + gr.height / 2, "#facc15");
    API.triggerQuake();
    API.playSound("boom");
    API.hitGreg(dmg, "🔨 SPATULA SLAM!", "#facc15");
    if (GREG_AI && GREG_AI.damageAllMinions) {
      GREG_AI.damageAllMinions(Math.round(dmg * 0.85), "🔨 SLAM!", "#facc15");
    }
    const c = grantSkillCoins(10);
    API.showToast(`🔨 Cosmic Spatula Slam! Hit Greg & ALL Minions (+${c} 🪙)!`);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_skill_used", skill: "slam" } }));
    startSkillCooldown("slam", slamBtn, 9);
  }

  function useDome() {
    if (!API.isGameActive() || !PB.isActive() || Date.now() < cooldowns.dome) return;
    const pr = PB.getRect();
    API.spawnShockwave(pr.left + pr.width / 2, pr.top + pr.height / 2, "#38bdf8");
    API.playSound("levelup");
    if (PB.addShieldCharges) PB.addShieldCharges(3);
    if (PB.healPorkBoy) PB.healPorkBoy(35);
    if (API.healSite) API.healSite(20);
    if (API.activateShield) API.activateShield(3500);
    API.showToast("🛡️ Brisket Shield Dome! +20 Site HP, +35 Pork HP & 3 Hit Blocks!");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_skill_used", skill: "dome" } }));
    startSkillCooldown("dome", domeBtn, 12);
  }

  function useNova() {
    if (!API.isGameActive() || !PB.isActive() || Date.now() < cooldowns.nova) return;
    const gr = API.getGregRect();
    API.spawnShockwave(gr.left + gr.width / 2, gr.top + gr.height / 2, "#c084fc");
    API.spawnExplosion(gr.left + gr.width / 2, gr.top + gr.height / 2, 32, ["#fef08a", "#38bdf8", "#c084fc", "#a8ff35"]);
    API.playSound("win");
    API.hitGreg(75, "💎 SERIES-Ω NOVA!", "#c084fc");
    if (GREG_AI) {
      if (GREG_AI.clearAllIllusions) GREG_AI.clearAllIllusions();
      if (GREG_AI.disarmOneTrap) { while (GREG_AI.disarmOneTrap()) {} }
      if (GREG_AI.damageAllMinions) GREG_AI.damageAllMinions(38, "💎 NOVA!", "#c084fc");
    }
    if (PB.spawnBrisketDrop) PB.spawnBrisketDrop(true);
    const c = grantSkillCoins(15);
    API.showToast(`💎 Series-Ω Nova! Wiped illusions/traps & blasted Greg (+${c} 🪙)!`);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_skill_used", skill: "nova" } }));
    startSkillCooldown("nova", novaBtn, 18);
  }

  const TEAM_UPS = [
    { buddy: "duck", title: "🦆 GOLDEN QUACK NOVA!", sub: "Sir Quacks-a-Lot + Pork Boy flood the screen with ducks!" },
    { buddy: "cat", title: "🐱 HOSTILE AUDIT BEAM!", sub: "Robo-Cat CFO + Pork Boy invoice Greg for 95 DMG!" },
    { buddy: "kevin", title: "☕ ESPRESSO OVERDRIVE!", sub: "Intern Kevin spilled hot oat milk on Greg's servers!" },
    { buddy: "clippy", title: "📎 'IT LOOKS LIKE YOU'RE LOSING!'", sub: "Clippy-Pork auto-fixes fires, traps & boosts Pork Boy!" }
  ];

  function useTeamUp() {
    if (!API.isGameActive() || !PB.isActive() || Date.now() < cooldowns.team) return;
    let hired = [];
    try {
      const st = JSON.parse(localStorage.getItem("goonos_tycoon_v1") || "{}");
      if (Array.isArray(st.buddies)) hired = st.buddies;
    } catch { /* ignore */ }
    const matching = TEAM_UPS.filter((t) => hired.includes(t.buddy));
    const pick = matching.length > 0
      ? matching[Math.floor(Math.random() * matching.length)]
      : TEAM_UPS[Math.floor(Math.random() * TEAM_UPS.length)];

    showTeamUpBanner(pick.title, pick.sub);
    API.launchConfetti(80);
    API.triggerQuake();
    API.playSound("win");
    const dmg = matching.length > 0 ? 95 : 65;
    API.hitGreg(dmg, pick.title.split(" ")[0] + " TEAM-UP!", "#facc15");
    if (GREG_AI && GREG_AI.damageAllMinions) GREG_AI.damageAllMinions(45, "TEAM-UP!", "#facc15");
    if (API.extinguishOneFire) { while (API.extinguishOneFire()) {} }
    if (API.healSite) API.healSite(25);
    if (PB.healPorkBoy) PB.healPorkBoy(40);
    grantSkillCoins(matching.length > 0 ? 25 : 15);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "team_up_fired", buddy: pick.buddy } }));
    startSkillCooldown("team", teamBtn, 22);
  }

  slamBtn?.addEventListener("click", useSlam);
  domeBtn?.addEventListener("click", useDome);
  novaBtn?.addEventListener("click", useNova);
  teamBtn?.addEventListener("click", useTeamUp);

  // Sync skill bar visibility live
  setInterval(() => {
    if (!skillsBar) return;
    const show = Boolean(API.isGameActive() && PB.isActive());
    skillsBar.hidden = !show;
  }, 300);

  window.GoonPorkPro = {
    getEquippedSkin: () => equippedSkin,
    getOwnedSkins: () => [...ownedSkins],
    triggerSkill: (name) => {
      if (name === "slam") useSlam();
      else if (name === "dome") useDome();
      else if (name === "nova") useNova();
      else if (name === "team") useTeamUp();
    }
  };
})();

// ==========================================
// Pork Boy Team-Up Matrix & Skin Quotes Bar
// ==========================================
(function () {
  const wardrobe = document.getElementById("porkWardrobe");
  const PRO = window.GoonPorkPro;
  if (!wardrobe || !PRO) return;

  const SKIN_LINES = {
    classic: "“Standard issue cape. Extra-crispy justice!”",
    tuxedo: "“Sir, I've scheduled Greg's defeat for Q3.”",
    samurai: "“The blade is seasoned at 225 degrees.”",
    mecha: "“TARGET ACQUIRED: UNCENTERED CHAOS.”",
    astro: "“One small bonk for pork, one giant leap for dark mode.”"
  };

  const matrix = document.createElement("div");
  matrix.style.cssText = "margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(2,6,23,0.68);border:1px solid rgba(250,204,21,0.28);font-size:0.74rem;color:#cbd5e1;";
  wardrobe.parentElement.insertBefore(matrix, wardrobe.nextSibling);

  function renderMatrix() {
    let hired = [];
    try {
      const st = JSON.parse(localStorage.getItem("goonos_tycoon_v1") || "{}");
      if (Array.isArray(st.buddies)) hired = st.buddies;
    } catch { /* ignore */ }
    const skin = PRO.getEquippedSkin ? PRO.getEquippedSkin() : "classic";
    const pairs = [
      ["duck", "🦆 Sir Quacks-a-Lot", "Golden Quack Nova"],
      ["cat", "🐱 Robo-Cat CFO", "Hostile Audit Beam"],
      ["kevin", "☕ Intern Kevin", "Espresso Overdrive"],
      ["clippy", "📎 Clippy-Pork", "Auto-Fix Burst"]
    ];
    matrix.innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
        <strong style="color:#facc15;">🤝 Team-Up Ultimate Synergies</strong>
        <span style="color:#7dd3fc;font-style:italic;">${SKIN_LINES[skin] || SKIN_LINES.classic}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;">
        ${pairs.map(([id, name, ult]) => {
          const ok = hired.includes(id);
          return `<div style="padding:5px 8px;border-radius:8px;border:1px solid ${ok ? "rgba(168,255,53,0.45)" : "rgba(255,255,255,0.1)"};background:${ok ? "rgba(168,255,53,0.1)" : "rgba(15,23,42,0.5)"};">
            <strong style="color:${ok ? "#a8ff35" : "#94a3b8"};display:block;">${ok ? "✓" : "🔒"} ${name}</strong>
            <small style="color:#cbd5e1;">${ult}</small>
          </div>`;
        }).join("")}
      </div>
    `;
  }

  wardrobe.addEventListener("click", () => setTimeout(renderMatrix, 80));
  window.addEventListener("goon:event", () => setTimeout(renderMatrix, 200));
  renderMatrix();
})();
