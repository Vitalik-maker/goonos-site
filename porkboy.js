// ==========================================
// GoonOS™ porkboy.js — Smart Stateful Mark
// Pork AI, Unlockable Superhero "Pork Boy"
// & 6 Extra Functional Shop Upgrades
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const ARCADE = window.GoonArcade;
  const SHOP = window.GoonShop;
  if (!API) return;

  const unlock = (id) => {
    if (ARCADE && ARCADE.unlockTrophy) ARCADE.unlockTrophy(id);
  };

  const PORKBOY_KEY = "goonos_porkboy_unlocked";
  const PB_UPG_KEY = "goonos_porkboy_upgrades";
  let porkBoyUnlocked = localStorage.getItem(PORKBOY_KEY) === "1";
  let pbUpgrades = new Set();
  try {
    const savedUpg = JSON.parse(localStorage.getItem(PB_UPG_KEY) || "[]");
    if (Array.isArray(savedUpg)) pbUpgrades = new Set(savedUpg);
  } catch { /* ignore */ }

  let permanentPorkBoy = false;
  let porkBoyActive = false;
  let porkBoyInterval = null;
  let porkBoyCooldown = false;
  let autoRescueCooldown = false;
  let fundingCooldown = 0;
  let strikeCounter = 0;
  let stunnedUntil = 0;
  let pbMaxHp = 100;
  let pbHp = 100;
  let pbShieldCharges = 0;
  let pbSkinBonus = { dmg: 0, maxHp: 0, cdMult: 1, coinMult: 1 };

  const PB_UPGRADE_DEFS = [
    { id: "flame_spatula", icon: "🔥", name: "Flame Spatula", how: "Bunker: Forge (25 🥩)" },
    { id: "parry_aegis", icon: "🛡️", name: "Parry Aegis", how: "Shop: 120 🪙 + 4 🔥" },
    { id: "cyber_visor", icon: "⚡", name: "Minion Visor", how: "Basement: 3+ Racks ON" },
    { id: "arcade_boots", icon: "🦖", name: "Arcade Boots", how: "OS: Dino 150 / Snake 5" },
    { id: "omega_nova", icon: "💎", name: "Omega Nova", how: "Pork AI: Upgrade Omega" },
    { id: "brisket_armor", icon: "🥩", name: "Brisket Armor", how: "Shop: 130 🪙 + 30 🥩" },
    { id: "thunder_cape", icon: "🌩️", name: "Storm Cape", how: "Shop: 150 🪙 + 3 🔥" },
    { id: "twin_clones", icon: "🛡️", name: "Shield Dome", how: "Shop: 180 🪙 + 20 💎" },
    { id: "gravity_hammer", icon: "🔨", name: "Cosmic Spatula", how: "Bunker: 160 🪙 + 40 🥩" }
  ];

  function computePbStats() {
    const maxHp = 100 + (pbUpgrades.has("brisket_armor") ? 80 : 0) + (pbUpgrades.has("omega_nova") ? 40 : 0) + (pbSkinBonus.maxHp || 0);
    const strikeDmg = 25
      + (pbUpgrades.has("flame_spatula") ? 17 : 0)
      + (pbUpgrades.has("thunder_cape") ? 16 : 0)
      + (pbUpgrades.has("gravity_hammer") ? 15 : 0)
      + (pbSkinBonus.dmg || 0);
    const ultDmg = Math.round(strikeDmg * 1.8);
    return { maxHp, strikeDmg, ultDmg };
  }

  function syncPorkBoyStatsUI() {
    const st = computePbStats();
    pbMaxHp = st.maxHp;
    pbHp = Math.min(pbHp, pbMaxHp);
    const pct = Math.max(0, Math.min(100, (pbHp / Math.max(1, pbMaxHp)) * 100));

    const cFill = document.getElementById("pbCharHpFill");
    const cTxt = document.getElementById("pbCharStatText");
    if (cFill) cFill.style.width = `${pct}%`;
    if (cTxt) cTxt.textContent = `HP ${Math.round(pbHp)}/${pbMaxHp} • ⚔️ ${st.strikeDmg} DMG`;

    const hudRow = document.getElementById("pbHudRow");
    const hFill = document.getElementById("pbHpFill");
    const hTxt = document.getElementById("pbHpText");
    const dmgBadge = document.getElementById("pbDmgBadge");
    if (hudRow) hudRow.hidden = !porkBoyUnlocked;
    if (hFill) hFill.style.width = `${pct}%`;
    if (hTxt) hTxt.textContent = `${Math.round(pbHp)}/${pbMaxHp}`;
    if (dmgBadge) dmgBadge.textContent = `⚔️ ${st.strikeDmg} DMG`;
  }

  function healPorkBoy(amt) {
    if (amt <= 0) return;
    pbHp = Math.min(pbMaxHp, pbHp + amt);
    syncPorkBoyStatsUI();
  }

  function damagePorkBoy(amt, label = "HIT!") {
    if (!porkBoyActive || !API.isGameActive()) return;
    const pr = porkBoyChar ? porkBoyChar.getBoundingClientRect() : { left: 100, top: 200, width: 80, height: 80 };
    const px = pr.left + pr.width / 2;
    const py = Math.max(85, pr.top + 10);
    if (pbShieldCharges > 0) {
      pbShieldCharges -= 1;
      API.spawnShockwave(px, py + 30, "#38bdf8");
      API.spawnFloatPop(px, py, "🛡️ DOME BLOCKED!", "#38bdf8");
      API.playSound("levelup");
      return;
    }
    const finalDmg = pbUpgrades.has("brisket_armor") ? Math.max(1, Math.round(amt * 0.65)) : amt;
    pbHp = Math.max(0, pbHp - finalDmg);
    API.spawnFloatPop(px, py, `-${finalDmg} ${label}`, "#f87171");
    API.playSound("boom");
    syncPorkBoyStatsUI();
    if (pbHp <= 0) {
      porkBoyBubble.textContent = "😵 NEED BRISKET NAP!";
      API.showToast("🦸 Pork Boy took heavy hits & retreated to heal!");
      stopPorkBoy();
    }
  }

  const porkBoyStatus = document.getElementById("porkBoyStatus");
  const porkBoyUpgradesEl = document.getElementById("porkBoyUpgrades");
  const callPorkBoyBtn = document.getElementById("callPorkBoyBtn");
  const porkBoyChar = document.getElementById("porkBoyChar");
  const porkBoyBubble = document.getElementById("porkBoyBubble");

  const PB_QUOTES = [
    "PORK BOY TO THE RESCUE!",
    "TASTE MY SPATULA!",
    "NOT ON MY WATCH, GREG!",
    "PROTECT THE FLEXBOX!",
    "203°F JUSTICE!!",
    "BEGONE, CHAOS GREMLIN!"
  ];

  function getPorkBoyTitle() {
    const n = pbUpgrades.size;
    if (n >= 9) return "MYTHIC SERIES-Ω PORK BOY";
    if (n >= 7) return "Storm Champion";
    if (n >= 5) return "Cyber Paladin";
    if (n >= 3) return "Armored Hero";
    if (n >= 1) return "Spatula Knight";
    return "Rookie Piglet";
  }

  function renderPorkBoyUpgrades() {
    if (porkBoyUpgradesEl) {
      porkBoyUpgradesEl.innerHTML = PB_UPGRADE_DEFS.map((u) => {
        const has = pbUpgrades.has(u.id);
        return `<div class="pb-upg-chip ${has ? "unlocked" : ""}"><strong>${has ? "✅" : "🔒"} ${u.icon} ${u.name}</strong><span>${has ? "Active!" : u.how}</span></div>`;
      }).join("");
    }
    if (porkBoyChar) {
      PB_UPGRADE_DEFS.forEach((u) => {
        porkBoyChar.classList.toggle(`pb-u-${u.id}`, pbUpgrades.has(u.id));
      });
      porkBoyChar.classList.toggle("pb-upgraded", pbUpgrades.size >= 2);
      porkBoyChar.classList.toggle("pb-omega", pbUpgrades.has("omega_nova") || pbUpgrades.size >= 5);
    }
    if (callPorkBoyBtn && !porkBoyCooldown) {
      callPorkBoyBtn.textContent = `🦸 Pork Boy Lv.${1 + pbUpgrades.size}!`;
    }
    const spBtn = document.getElementById("forgeSpatulaBtn");
    if (spBtn && pbUpgrades.has("flame_spatula")) {
      spBtn.disabled = true;
      spBtn.textContent = "✅ Flame Spatula Forged";
    }
    const visBtn = document.getElementById("uploadMinionAiBtn");
    if (visBtn && pbUpgrades.has("cyber_visor")) {
      visBtn.disabled = true;
      visBtn.textContent = "✅ Minion AI Uploaded";
    }
    const cosBtn = document.getElementById("forgeCosmicBtn");
    if (cosBtn && pbUpgrades.has("gravity_hammer")) {
      cosBtn.disabled = true;
      cosBtn.textContent = "✅ Cosmic Spatula Forged";
    }
    syncPorkBoyStatsUI();
  }

  function unlockPbUpgrade(id, toastMsg) {
    if (pbUpgrades.has(id)) return false;
    pbUpgrades.add(id);
    try { localStorage.setItem(PB_UPG_KEY, JSON.stringify([...pbUpgrades])); } catch { /* ignore */ }
    if (id === "arcade_boots" && porkBoyActive && porkBoyInterval) {
      clearInterval(porkBoyInterval);
      porkBoyInterval = setInterval(porkBoyStrike, 1550);
    }
    if (id === "brisket_armor" || id === "omega_nova") {
      pbMaxHp = computePbStats().maxHp;
      pbHp = pbMaxHp;
    }
    renderPorkBoyUpgrades();
    API.playSound("win");
    API.launchConfetti(60);
    if (toastMsg) API.showToast(toastMsg);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_upgrade_unlocked", id } }));
    if (pbUpgrades.size >= 7) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_legend" } }));
    }
    if (pbUpgrades.size >= 5) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_maxed" } }));
      API.showToast("🌟 OMEGA PORK BOY TIER (5+)! Greg is trembling!");
    }
    return true;
  }

  function syncPorkBoyUI() {
    if (porkBoyUnlocked) {
      if (porkBoyStatus) {
        porkBoyStatus.classList.add("unlocked");
        porkBoyStatus.innerHTML = `✅ <strong>${getPorkBoyTitle()} (Lv.${1 + pbUpgrades.size})!</strong> Auto-rescues below 45% HP &amp; callable in the Greg HUD!`;
      }
      if (callPorkBoyBtn) callPorkBoyBtn.hidden = false;
    }
    renderPorkBoyUpgrades();
  }

  function unlockPorkBoy() {
    if (!porkBoyUnlocked) {
      porkBoyUnlocked = true;
      try { localStorage.setItem(PORKBOY_KEY, "1"); } catch { /* ignore */ }
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "porkboy_unlocked" } }));
      API.launchConfetti(100);
      API.playSound("win");
      API.showToast("🦸 PORK BOY UNLOCKED! He will save you from Greg!");
    }
    syncPorkBoyUI();
    if (API.isGameActive()) deployPorkBoy(permanentPorkBoy);
  }

  function spawnBrisketDrop(mega = false) {
    if (!porkBoyChar || porkBoyChar.hidden) return;
    const pr = porkBoyChar.getBoundingClientRect();
    const drop = document.createElement("button");
    drop.className = "pb-drop";
    drop.textContent = mega ? "👑" : "🥩";
    const brGain = mega ? 25 : 12;
    const coinGain = mega ? 50 : 25;
    drop.title = `Pork Boy Supply Drop: +${brGain} Brisket & +${coinGain} GoonCoins!`;
    drop.style.left = `${Math.max(30, Math.min(window.innerWidth - 70, pr.left + 40))}px`;
    drop.style.top = `${Math.max(90, Math.min(window.innerHeight - 90, pr.top + 60))}px`;
    drop.addEventListener("click", (e) => {
      e.stopPropagation();
      if (WALLET) {
        WALLET.add("brisket", brGain);
        WALLET.add("coins", coinGain);
      }
      API.playSound("chaching");
      API.spawnFloatPop(e.clientX, e.clientY - 12, `+${brGain} 🥩 +${coinGain} 🪙!`, "#facc15");
      drop.remove();
    });
    document.body.appendChild(drop);
    setTimeout(() => drop.remove(), 5500);
  }

  function porkBoyStrike() {
    if (!API.isGameActive()) {
      stopPorkBoy();
      return;
    }
    if (Date.now() < stunnedUntil) {
      porkBoyBubble.textContent = "🧸 OOH SQUEAKY TOY?!";
      return;
    }
    strikeCounter += 1;
    const stats = computePbStats();
    const hasSpatula = pbUpgrades.has("flame_spatula");
    const hasBoots = pbUpgrades.has("arcade_boots");
    const hasOmega = pbUpgrades.has("omega_nova");
    const hasStorm = pbUpgrades.has("thunder_cape");
    const hasDome = pbUpgrades.has("twin_clones");
    const hasCosmic = pbUpgrades.has("gravity_hammer");
    const strikeDmg = stats.strikeDmg;
    const ultDmg = stats.ultDmg;
    const healAmt = hasBoots ? 14 : 6;

    if (pbUpgrades.has("brisket_armor")) healPorkBoy(10);

    // Priority 0a: Parry Aegis auto-disarms Greg's Trap Buttons!
    if (pbUpgrades.has("parry_aegis") && window.GoonGregAI && window.GoonGregAI.disarmOneTrap) {
      const tr = window.GoonGregAI.disarmOneTrap();
      if (tr) {
        porkBoyChar.style.left = `${Math.max(24, Math.min(window.innerWidth - 150, tr.left + 20))}px`;
        porkBoyChar.style.top = `${Math.max(90, Math.min(window.innerHeight - 190, Math.max(95, tr.top - 30)))}px`;
        porkBoyBubble.textContent = "✂️ TRAP DISARMED!";
        porkBoyChar.classList.add("striking");
        setTimeout(() => porkBoyChar.classList.remove("striking"), 240);
        return;
      }
    }

    // Priority 0b: Base + Upgraded Minion Combat!
    if (window.GoonGregAI && window.GoonGregAI.hasMinions && window.GoonGregAI.hasMinions()) {
      const pr = porkBoyChar.getBoundingClientRect();
      if (hasCosmic && strikeCounter % 3 === 0 && window.GoonGregAI.damageAllMinions) {
        const rects = window.GoonGregAI.damageAllMinions(45, "🔨 SLAM!", "#facc15");
        rects.forEach((r) => API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, r.left + r.width / 2, r.top + r.height / 2, "#facc15"));
        API.hitGreg(60, "🔨 COSMIC SLAM!", "#facc15");
        API.spawnShockwave(pr.left + pr.width / 2, pr.top + pr.height / 2, "#facc15");
        porkBoyBubble.textContent = "🔨 COSMIC SPATULA SLAM!";
        API.playSound("boom");
        return;
      }
      if (pbUpgrades.has("cyber_visor")) {
        if (window.GoonGregAI.damageFirstMinion) {
          const mr = window.GoonGregAI.damageFirstMinion(strikeDmg + 25, "VISOR!", "#38bdf8");
          if (mr) {
            API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, mr.left + mr.width / 2, mr.top + mr.height / 2, "#38bdf8");
            if (window.GoonGregAI.clearOneIllusion) window.GoonGregAI.clearOneIllusion();
            porkBoyBubble.textContent = "⚡ TWIN VISOR LASERS!";
            API.playSound("laser");
            return;
          }
        }
      } else if (strikeCounter % 2 === 0 && window.GoonGregAI.damageFirstMinion) {
        const mr = window.GoonGregAI.damageFirstMinion(strikeDmg, "🪃 BOOMERANG!", "#facc15");
        if (mr) {
          const gr0 = API.getGregRect();
          API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, mr.left + mr.width / 2, mr.top + mr.height / 2, "#facc15");
          API.drawLightning(mr.left + mr.width / 2, mr.top + mr.height / 2, gr0.left + gr0.width / 2, gr0.top + gr0.height / 2, "#f97316");
          API.hitGreg(Math.round(strikeDmg * 0.6), "🪃 ARC!", "#fb923c");
          porkBoyBubble.textContent = "🪃 BOOMERANG SPATULA!";
          API.playSound("laser");
          return;
        }
      }
    }

    // Priority 0c: Brisket Shield Dome
    if ((hasDome && strikeCounter % 3 === 0) || (!hasDome && strikeCounter % 6 === 0)) {
      pbShieldCharges = 1;
      if (API.healSite) API.healSite(15);
      healPorkBoy(20);
      const pr = porkBoyChar.getBoundingClientRect();
      API.spawnShockwave(pr.left + pr.width / 2, pr.top + pr.height / 2, "#38bdf8");
      porkBoyBubble.textContent = "🛡️ BRISKET SHIELD DOME!";
      API.playSound("levelup");
      return;
    }

    // Priority 1: Rebuild a shattered card!
    const slot = document.querySelector(".rebuild-slot");
    if (slot && API.rebuildFirstShattered) {
      const sr = slot.getBoundingClientRect();
      porkBoyChar.style.left = `${Math.max(24, Math.min(window.innerWidth - 150, sr.left + 20))}px`;
      porkBoyChar.style.top = `${Math.max(90, Math.min(window.innerHeight - 190, sr.top - 40))}px`;
      porkBoyBubble.textContent = "🏗️ REBUILT THAT FOR YOU!";
      porkBoyChar.classList.add("striking");
      setTimeout(() => {
        if (API.rebuildFirstShattered()) {
          API.spawnFloatPop(sr.left + 80, Math.max(100, sr.top), "🏗️ REBUILT!", "#facc15");
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "porkboy_parry" } }));
        }
        porkBoyChar.classList.remove("striking");
      }, 240);
      return;
    }

    // Priority 2: Extinguish fire, thaw ice, or debug glitch!
    const damagedEl = document.querySelector(".on-fire, .frozen-card, .glitch-card");
    if (damagedEl) {
      const dr = damagedEl.getBoundingClientRect();
      porkBoyChar.style.left = `${Math.max(24, Math.min(window.innerWidth - 150, dr.left + 20))}px`;
      porkBoyChar.style.top = `${Math.max(90, Math.min(window.innerHeight - 190, Math.max(95, dr.top - 30)))}px`;
      porkBoyBubble.textContent = "💧 SAVING THE DOM!";
      porkBoyChar.classList.add("striking");
      setTimeout(() => {
        if (!API.isGameActive()) return;
        if (damagedEl.classList.contains("on-fire") && API.extinguishOneFire) API.extinguishOneFire();
        else if (damagedEl.classList.contains("frozen-card") && API.thawAllFrozen) API.thawAllFrozen();
        else if (damagedEl.classList.contains("glitch-card") && API.debugOneGlitch) API.debugOneGlitch();
        if (API.healSite) API.healSite(10);
        API.playSound("duck");
        porkBoyChar.classList.remove("striking");
      }, 240);
      return;
    }

    const gr = API.getGregRect();
    const px = Math.max(24, Math.min(window.innerWidth - 150, gr.left < window.innerWidth / 2 ? gr.left + 150 : gr.left - 130));
    const py = Math.max(90, Math.min(window.innerHeight - 190, gr.top));
    porkBoyChar.style.left = `${px}px`;
    porkBoyChar.style.top = `${py}px`;
    porkBoyChar.classList.add("striking");

    // Every 4th action: Omega Nova, Storm Chain Lightning, or Ultimate Spatula Slash!
    if (strikeCounter % 4 === 0) {
      porkBoyBubble.textContent = hasOmega ? "💎 SERIES-Ω BRISKET NOVA!!" : (hasStorm ? "🌩️ STORM CHAIN LIGHTNING!!" : "ULTIMATE BRISKET JUSTICE!!");
      setTimeout(() => {
        if (!API.isGameActive()) return;
        const pr = porkBoyChar.getBoundingClientRect();
        const cx = pr.left + pr.width / 2;
        const cy = pr.top + pr.height / 2;
        const gx = gr.left + gr.width / 2;
        const gy = gr.top + gr.height / 2;
        API.drawLightning(cx, cy, gx, gy, hasOmega ? "#a8ff35" : (hasStorm ? "#38bdf8" : "#facc15"));
        API.drawLightning(cx - 18, cy + 12, gx + 14, gy - 10, "#fde047");
        API.drawLightning(cx + 18, cy - 12, gx - 14, gy + 10, hasOmega || hasStorm ? "#38bdf8" : "#fb923c");
        if (hasOmega) {
          API.hitGreg(Math.max(90, ultDmg), "💎 OMEGA NOVA!", "#a8ff35");
          if (window.GoonGregAI) {
            if (window.GoonGregAI.clearAllIllusions) window.GoonGregAI.clearAllIllusions();
            if (window.GoonGregAI.damageAllMinions) window.GoonGregAI.damageAllMinions(50, "NOVA!", "#a8ff35");
          }
          if (API.healSite) API.healSite(20);
          healPorkBoy(25);
          spawnBrisketDrop(true);
        } else if (hasStorm) {
          API.hitGreg(ultDmg, "🌩️ STORM!", "#38bdf8");
          if (window.GoonGregAI && window.GoonGregAI.damageAllMinions) {
            window.GoonGregAI.damageAllMinions(35, "🌩️ CHAIN!", "#38bdf8");
          }
          if (API.healSite) API.healSite(12);
        } else {
          API.hitGreg(ultDmg, "⚔️ ULTIMATE!", "#facc15");
          if (API.healSite) API.healSite(12);
        }
        setTimeout(() => porkBoyChar.classList.remove("striking"), 260);
      }, 240);
      return;
    }

    // Every 5th action: Brisket Supply Drop!
    if (strikeCounter % 5 === 0) {
      porkBoyBubble.textContent = hasOmega ? "👑 MEGA DROP INCOMING!" : "🥩 SUPPLY DROP INCOMING!";
      setTimeout(() => {
        spawnBrisketDrop(hasOmega);
        porkBoyChar.classList.remove("striking");
      }, 240);
      return;
    }

    // Default: standard spatula strike
    porkBoyBubble.textContent = PB_QUOTES[Math.floor(Math.random() * PB_QUOTES.length)];
    setTimeout(() => {
      if (!API.isGameActive()) return;
      const pr = porkBoyChar.getBoundingClientRect();
      API.drawLightning(
        pr.left + pr.width / 2,
        pr.top + pr.height / 2,
        gr.left + gr.width / 2,
        gr.top + gr.height / 2,
        hasSpatula ? "#f97316" : "#facc15"
      );
      API.hitGreg(strikeDmg, hasSpatula ? "FLAME SPATULA!" : "PORK BOY!", hasSpatula ? "#fb923c" : "#facc15");
      if (API.healSite) API.healSite(healAmt);
      healPorkBoy(6);
      setTimeout(() => porkBoyChar.classList.remove("striking"), 220);
    }, 240);
  }

  window.GoonPorkBoy = {
    isActive: () => porkBoyActive,
    isUnlocked: () => porkBoyUnlocked,
    getLevel: () => 1 + pbUpgrades.size,
    getPorkBoyEl: () => porkBoyChar,
    setSkinBonus: (b) => {
      pbSkinBonus = { dmg: 0, maxHp: 0, cdMult: 1, coinMult: 1, ...(b || {}) };
      pbMaxHp = computePbStats().maxHp;
      pbHp = Math.min(pbMaxHp, pbHp + (pbSkinBonus.maxHp || 0));
      syncPorkBoyStatsUI();
    },
    getSkinBonus: () => ({ ...pbSkinBonus }),
    addShieldCharges: (n = 1) => {
      pbShieldCharges = Math.min(5, pbShieldCharges + n);
      syncPorkBoyStatsUI();
    },
    spawnBrisketDrop,
    syncPorkBoyStatsUI,
    damagePorkBoy,
    healPorkBoy,
    getStats: () => ({ hp: pbHp, maxHp: pbMaxHp, dmg: computePbStats().strikeDmg, level: 1 + pbUpgrades.size }),
    stun: (ms = 3200) => {
      stunnedUntil = Math.max(stunnedUntil, Date.now() + ms);
      if (porkBoyBubble) porkBoyBubble.textContent = "🧸 OOH SQUEAKY TOY?!";
    },
    getRect: () => (porkBoyChar ? porkBoyChar.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }),
    tryParry: (x, y) => {
      if (!porkBoyActive || !API.isGameActive()) return false;
      const aegis = pbUpgrades.has("parry_aegis");
      if (Math.random() >= (aegis ? 0.95 : 0.65)) return false;
      const gr = API.getGregRect();
      API.drawLightning(x, y, gr.left + gr.width / 2, gr.top + gr.height / 2, aegis ? "#38bdf8" : "#facc15");
      API.spawnShockwave(x, y, aegis ? "#38bdf8" : "#facc15");
      API.spawnFloatPop(x, y - 20, aegis ? "🛡️ AEGIS PARRY!" : "🛡️ PARRIED!", aegis ? "#38bdf8" : "#facc15");
      porkBoyBubble.textContent = aegis ? "🛡️ AEGIS PARRY!!" : "🛡️ PARRIED BACK!";
      API.playSound("levelup");
      API.hitGreg(aegis ? 55 : 30, aegis ? "AEGIS!" : "PARRIED!", aegis ? "#38bdf8" : "#facc15");
      return true;
    }
  };

  function stopPorkBoy() {
    porkBoyActive = false;
    if (porkBoyInterval) { clearInterval(porkBoyInterval); porkBoyInterval = null; }
    if (porkBoyChar) porkBoyChar.hidden = true;
  }

  function deployPorkBoy(stayForever = false) {
    if (!porkBoyUnlocked || !API.isGameActive()) return;
    if (porkBoyActive) return;
    porkBoyActive = true;
    pbMaxHp = computePbStats().maxHp;
    pbHp = pbMaxHp;
    pbShieldCharges = 0;
    syncPorkBoyStatsUI();
    porkBoyChar.hidden = false;
    porkBoyBubble.textContent = "HOLD ON! PORK BOY IS HERE!";
    API.playSound("levelup");
    porkBoyStrike();

    if (porkBoyInterval) clearInterval(porkBoyInterval);
    porkBoyInterval = setInterval(porkBoyStrike, pbUpgrades.has("arcade_boots") ? 1550 : 2300);

    if (!stayForever) {
      setTimeout(() => {
        if (!permanentPorkBoy) stopPorkBoy();
      }, 9000);
    }
  }

  if (callPorkBoyBtn) {
    callPorkBoyBtn.addEventListener("click", () => {
      if (!porkBoyUnlocked || !API.isGameActive()) return;
      if (porkBoyCooldown && !permanentPorkBoy) return;
      deployPorkBoy(permanentPorkBoy);
      if (!permanentPorkBoy) {
        porkBoyCooldown = true;
        callPorkBoyBtn.disabled = true;
        let left = pbUpgrades.has("arcade_boots") ? 8 : 14;
        callPorkBoyBtn.textContent = `🦸 ${left}s`;
        const iv = setInterval(() => {
          left -= 1;
          if (left <= 0) {
            clearInterval(iv);
            porkBoyCooldown = false;
            callPorkBoyBtn.disabled = false;
            callPorkBoyBtn.textContent = `🦸 Pork Boy Lv.${1 + pbUpgrades.size}!`;
          } else {
            callPorkBoyBtn.textContent = `🦸 ${left}s`;
          }
        }, 1000);
      }
    });
  }

  // Cross-site Pork Boy Upgrade Triggers
  document.getElementById("forgeSpatulaBtn")?.addEventListener("click", () => {
    if (pbUpgrades.has("flame_spatula")) return;
    if (!WALLET || !WALLET.spend("brisket", 25)) {
      API.playSound("tuba");
      API.showToast("Need 25 🥩 Brisket to forge the Flame Spatula!");
      return;
    }
    unlockPbUpgrade("flame_spatula", "🔥 Forged Flame Spatula! Pork Boy strikes now hit 42 DMG (75 DMG Ultimate)!");
  });

  document.getElementById("uploadMinionAiBtn")?.addEventListener("click", () => {
    if (pbUpgrades.has("cyber_visor")) return;
    const racksOn = document.querySelectorAll(".rack-switch.on").length;
    if (racksOn < 3) {
      API.playSound("tuba");
      API.showToast(`Need at least 3 Server Racks ON (currently ${racksOn}/6) to upload Minion AI!`);
      return;
    }
    unlockPbUpgrade("cyber_visor", "⚡ Minion Visor online! Pork Boy now hunts Greg's minions & illusions!");
  });

  document.getElementById("forgeCosmicBtn")?.addEventListener("click", () => {
    if (pbUpgrades.has("gravity_hammer")) return;
    const spf = window.GoonBunker && window.GoonBunker.getSpf ? window.GoonBunker.getSpf() : 30;
    const freeCoins = spf >= 9500;
    if (!WALLET || !WALLET.canAfford(freeCoins ? { brisket: 40 } : { coins: 160, brisket: 40 })) {
      API.playSound("tuba");
      API.showToast(freeCoins ? "SPF 9999 Discount! Need 40 🥩 Brisket!" : "Need 160 🪙 + 40 🥩 (or SPF 9999 for Brisket-only!)");
      return;
    }
    if (!freeCoins) WALLET.spend("coins", 160);
    WALLET.spend("brisket", 40);
    unlockPbUpgrade("gravity_hammer", "🔨 Cosmic Spatula forged! +15 DMG & AoE Cosmic Slam hitting ALL minions!");
  });

  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};
    if ((d.type === "dino_150" || d.type === "snake_5") && !pbUpgrades.has("arcade_boots")) {
      unlockPbUpgrade("arcade_boots", "🦖 Arcade Boots unlocked! Pork Boy attacks faster & heals +14 HP!");
    }
  });

  // Auto-Rescue passive when Site HP drops below 45% (or permanent summon!)
  setInterval(() => {
    if (!porkBoyUnlocked || !API.isGameActive() || !API.getSiteHp) return;
    if (permanentPorkBoy && !porkBoyActive) {
      deployPorkBoy(true);
      return;
    }
    const { hp, max } = API.getSiteHp();
    if (!porkBoyActive && !autoRescueCooldown && hp / Math.max(1, max) < 0.45) {
      autoRescueCooldown = true;
      API.showToast("🦸 AUTO-RESCUE: Pork Boy swooped in to save the website!");
      deployPorkBoy(false);
      setTimeout(() => { autoRescueCooldown = false; }, 18000);
    }
  }, 800);

  syncPorkBoyUI();

  // ==========================================
  // SMART STATEFUL MARK PORK AI HANDLER
  // (Answers dynamically based on live site data!)
  // ==========================================
  window.handlePorkAIAction = function (prompt) {
    const p = (prompt || "").toLowerCase();

    if (p.includes("omega") || p.includes("upgrade pork boy")) {
      if (pbUpgrades.has("omega_nova")) {
        return "Pork Boy already wields the 💎 Series-Ω Brisket Nova! Check the upgrade badges right below.";
      }
      if (!porkBoyUnlocked) unlockPorkBoy();
      const paid = WALLET && (WALLET.spend("equity", 30) || WALLET.spend("coins", 200));
      if (!paid) {
        return "Omega Nova requires 30 💎 Equity OR 200 🪙 GoonCoins. Ask me to 'Send VC Funding', spin the Wheel, or play GoonOS Chrome Dino!";
      }
      unlockPbUpgrade("omega_nova", "💎 OMEGA NOVA UNLOCKED! Every 4th strike vaporizes illusions & slams Greg for 90 DMG!");
      return "APPROVED! 💎 Pork Boy upgraded to SERIES-Ω BRISKET NOVA (90 DMG, wipes ALL illusions, hits minions, drops Mega Crates)!";
    }

    if (p.includes("tactical") || p.includes("greg report") || p.includes("plan")) {
      const sum = window.GoonGregAI && window.GoonGregAI.getThreatSummary
        ? window.GoonGregAI.getThreatSummary()
        : { plan: "Dormant", minions: 0, illusions: 0, traps: 0 };
      const lv = 1 + pbUpgrades.size;
      return `TACTICAL INTEL → Greg Plan: [${sum.plan}] | Threats: ${sum.minions} Minion(s), ${sum.illusions} Illusion(s), ${sum.traps} Trap Button(s) | Pork Boy: Lv.${lv} (${pbUpgrades.size}/5 upgrades). Remember: use 🗑️ Disarm on fake 'Destroy Greg' buttons!`;
    }

    if (p.includes("pork boy") || p.includes("save me") || p.includes("summon") || p.includes("hero")) {
      const wasUnlocked = porkBoyUnlocked;
      unlockPorkBoy();
      if (API.isGameActive()) {
        return "DEPLOYING PORK BOY RIGHT NOW! He has a golden spatula, a brisket shield, and zero mercy for Greg.";
      }
      return wasUnlocked
        ? "Pork Boy is already unlocked & standing by! Press DO NOT PRESS to wake Greg and Pork Boy will auto-rescue you below 45% HP (or click 🦸 Pork Boy! in the HUD)."
        : "Hero clearance APPROVED! 🦸 Pork Boy is now UNLOCKED permanently! Press DO NOT PRESS to test him against Greg — he'll heal you, put out fires & whack Greg with his spatula!";
    }

    if (p.includes("funding") || p.includes("send me vc") || p.includes("wire") || p.includes("grant")) {
      const now = Date.now();
      if (now < fundingCooldown) {
        const wait = Math.ceil((fundingCooldown - now) / 1000);
        return `My accountants are still signing the last check! Try asking again in ${wait}s (or claim a green Reward Popup).`;
      }
      fundingCooldown = now + 15000;
      if (WALLET) { WALLET.add("coins", 40); WALLET.add("equity", 10); }
      API.updateValuation(35);
      API.launchConfetti(50);
      API.playSound("chaching");
      return "Wire CONFIRMED! Sent +40 🪙 GoonCoins, +10 💎 Equity & +$35B imaginary valuation straight to your wallet. Don't spend it all on oat milk.";
    }

    if (p.includes("audit") || p.includes("stats") || p.includes("my startup")) {
      const w = WALLET ? WALLET.get() : { coins: 0, brisket: 0, equity: 0, shards: 0 };
      const val = API.getValuation ? API.getValuation() : 0;
      const stk = API.getStockPrice ? Math.round(API.getStockPrice()) : 0;
      const tr = document.getElementById("trophyCount")?.textContent || "0/44";
      const grade = val >= 1000 ? "S+ TRILLIONAIRE" : val >= 200 ? "A+ UNICORN" : "B+ PRE-REVENUE PRODIGY";
      return `LIVE AUDIT → Grade: ${grade} | Valuation: $${val >= 1000 ? (val / 1000).toFixed(2) + "T" : val.toFixed(1) + "B"} | $GOON: $${stk} | Wallet: ${Math.floor(w.coins)}🪙 ${Math.floor(w.brisket)}🥩 ${Math.floor(w.equity)}💎 ${Math.floor(w.shards)}🔥 | Trophies: ${tr}.`;
    }

    if (p.includes("smoker") || p.includes("check my brisket")) {
      const temp = window.GoonBunker ? Math.round(window.GoonBunker.getTemp()) : 225;
      if (WALLET) WALLET.add("brisket", 10);
      API.playSound("boing");
      const verdict = temp < 220
        ? "Too cold! Stoke the fire up into 220–240°F."
        : temp > 240
          ? "Whoa, running HOT! Vent smoke or hit Rack 01 cooling."
          : "ABSOLUTE PERFECTION! Chef's kiss mammal.";
      return `Smoker telemetry: ${temp}°F — ${verdict} Here's +10 🥩 bonus Brisket on the house!`;
    }

    if (p.includes("beat greg") || p.includes("help me beat")) {
      const wave = API.getGameWave ? API.getGameWave() : 1;
      return `Tactical brief for Wave ${wave}: 1) Say "Summon Pork Boy" to unlock your hero ally. 2) Buy Titanium Bonk & Anti-Shatter Frames in the Shop. 3) Throw 🥩 Brisket Bait to pause Greg for 4s, then hit ⚡ Zap + 🛡️ Shield!`;
    }

    if (p.includes("secret") || p.includes("code")) {
      return "Psst… type 'pork' or 'goon' directly on your keyboard (outside text boxes) for a secret +$100B burst! Also press Shift+D anytime to snap back to Dark Mode.";
    }

    return null;
  };

  // ==========================================
  // REGISTER 6 NEW FUNCTIONAL SHOP UPGRADES
  // ==========================================
  if (SHOP && SHOP.registerUpgrades) {
    let algoInterval = null;
    SHOP.registerUpgrades({
      perm_porkboy: {
        cost: { brisket: 60, coins: 150 },
        reusable: false,
        apply: () => {
          permanentPorkBoy = true;
          if (!porkBoyUnlocked) unlockPorkBoy();
          else if (API.isGameActive()) deployPorkBoy(true);
        },
        msg: "🦸 Permanent Pork Boy activated! He stays for the entire battle!"
      },
      loot_magnet: {
        cost: { coins: 180 },
        reusable: false,
        apply: () => {
          if (ARCADE && ARCADE.setAutoMagnet) ARCADE.setAutoMagnet(true);
        },
        msg: "🧲 Auto-Loot Magnet online! Falling VC crates collect themselves!"
      },
      titanium_frames: {
        cost: { coins: 200, shards: 5 },
        reusable: false,
        apply: () => {
          if (API.setShatterDefense) API.setShatterDefense();
        },
        msg: "🛡️ Anti-Shatter Frames installed! Rebuilds take 2 clicks & Greg is 25% slower!"
      },
      algo_bot: {
        cost: { equity: 120 },
        reusable: false,
        apply: () => {
          if (algoInterval) return;
          algoInterval = setInterval(() => {
            API.pushStock(25, "🤖 Algo Trading Bot nudged $GOON up +$25.");
          }, 5000);
        },
        msg: "📈 Algo Trading Bot live! Auto-pumping $GOON +$25 every 5s!"
      },
      auto_smoker: {
        cost: { brisket: 45 },
        reusable: false,
        apply: () => {
          if (window.GoonBunker && window.GoonBunker.enableAutoThermostat) {
            window.GoonBunker.enableAutoThermostat();
          }
        },
        msg: "🔥 Auto-Smoker Thermostat locked into the 225–235°F sweet spot!"
      },
      loaded_dice: {
        cost: { coins: 100, equity: 40 },
        reusable: false,
        apply: () => {
          if (window.GoonSlots && window.GoonSlots.enableLoadedDice) {
            window.GoonSlots.enableLoadedDice();
          }
          if (ARCADE && ARCADE.setWhackBoost) {
            ARCADE.setWhackBoost(1.5);
          }
        },
        msg: "🎰 Loaded Silicon Dice equipped! 2× Slot Jackpots & +50% Whack-a-VC!"
      },
      pb_aegis: {
        cost: { coins: 120, shards: 4 },
        reusable: false,
        apply: () => {
          unlockPbUpgrade("parry_aegis", "🛡️ Parry Aegis equipped! 95% Parry (55 DMG) & auto-disarms Greg's traps!");
        },
        msg: "🛡️ Pork Boy Parry Aegis equipped!"
      },
      pb_armor: {
        cost: { coins: 130, brisket: 30 },
        reusable: false,
        apply: () => {
          unlockPbUpgrade("brisket_armor", "🥩 Brisket Armor equipped! +80 Max HP, -35% dmg taken & regen!");
        },
        msg: "🥩 Brisket Armor equipped!"
      },
      pb_storm: {
        cost: { coins: 150, shards: 3 },
        reusable: false,
        apply: () => {
          unlockPbUpgrade("thunder_cape", "🌩️ Storm Cape equipped! +16 DMG & Chain Lightning vs Minions!");
        },
        msg: "🌩️ Storm Cape equipped!"
      },
      pb_holo: {
        cost: { coins: 180, equity: 20 },
        reusable: false,
        apply: () => {
          unlockPbUpgrade("twin_clones", "🛡️ Shield Dome equipped! Blocks hits & heals every 3rd turn!");
        },
        msg: "🛡️ Shield Dome equipped!"
      }
    });
  }

  // ==========================================
  // FOLLOWING LIVE FOUNDER STATUS DOCK
  // ==========================================
  const statusDock = document.getElementById("founderStatusDock");
  const statusDockToggle = document.getElementById("statusDockToggle");
  if (statusDockToggle && statusDock) {
    statusDockToggle.addEventListener("click", () => {
      statusDock.classList.toggle("collapsed");
      statusDockToggle.textContent = statusDock.classList.contains("collapsed") ? "+" : "−";
    });
  }
  document.getElementById("sdOsBtn")?.addEventListener("click", () => {
    if (window.GoonOS && window.GoonOS.openOS) window.GoonOS.openOS();
  });
  document.getElementById("sdShopBtn")?.addEventListener("click", () => {
    document.getElementById("shopSection")?.scrollIntoView({ behavior: "smooth" });
  });

  function updateFounderStatusDock() {
    if (WALLET && WALLET.get) {
      const w = WALLET.get();
      const c = document.getElementById("sdCoins");
      const b = document.getElementById("sdBrisket");
      const e = document.getElementById("sdEquity");
      const s = document.getElementById("sdShards");
      if (c) c.textContent = Math.floor(w.coins).toLocaleString();
      if (b) b.textContent = Math.floor(w.brisket).toLocaleString();
      if (e) e.textContent = Math.floor(w.equity).toLocaleString();
      if (s) s.textContent = Math.floor(w.shards).toLocaleString();
    }
    const valEl = document.getElementById("sdVal");
    if (valEl && API.getValuation) {
      const v = API.getValuation();
      valEl.textContent = v >= 1000 ? `$${(v / 1000).toFixed(2)}T` : `$${v.toFixed(2)}B`;
    }
    const stkEl = document.getElementById("sdStock");
    if (stkEl && API.getStockPrice) stkEl.textContent = `$${Math.round(API.getStockPrice())}`;
    const tycEl = document.getElementById("sdTycoon");
    const tycPill = document.getElementById("osTycoonRate");
    if (tycEl && tycPill) tycEl.textContent = tycPill.textContent.replace(/^🏢\s*/, "");
    const porkEl = document.getElementById("sdPork");
    if (porkEl) {
      if (porkBoyUnlocked) {
        const st = computePbStats();
        porkEl.textContent = `Lv.${1 + pbUpgrades.size} • ${Math.round(pbHp)}/${st.maxHp} • ${st.strikeDmg}⚔️`;
      } else {
        porkEl.textContent = "🔒 Locked";
      }
    }
    const trEl = document.getElementById("sdTrophies");
    const trCount = document.getElementById("trophyCount");
    if (trEl && trCount) trEl.textContent = trCount.textContent;
  }

  updateFounderStatusDock();
  setInterval(updateFounderStatusDock, 800);
  window.addEventListener("goon:event", updateFounderStatusDock);
})();
