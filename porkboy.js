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

  const PB_UPGRADE_DEFS = [
    { id: "flame_spatula", icon: "🔥", name: "Flame Spatula", how: "Bunker: Forge (25 🥩)" },
    { id: "parry_aegis", icon: "🛡️", name: "Parry Aegis", how: "Shop: 120 🪙 + 4 🔥" },
    { id: "cyber_visor", icon: "⚡", name: "Minion Visor", how: "Basement: 3+ Racks ON" },
    { id: "arcade_boots", icon: "🦖", name: "Arcade Boots", how: "OS: Dino 150 / Snake 5" },
    { id: "omega_nova", icon: "💎", name: "Omega Nova", how: "Pork AI: Upgrade Omega" }
  ];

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

  function renderPorkBoyUpgrades() {
    if (porkBoyUpgradesEl) {
      porkBoyUpgradesEl.innerHTML = PB_UPGRADE_DEFS.map((u) => {
        const has = pbUpgrades.has(u.id);
        return `<div class="pb-upg-chip ${has ? "unlocked" : ""}"><strong>${has ? "✅" : "🔒"} ${u.icon} ${u.name}</strong><span>${has ? "Active!" : u.how}</span></div>`;
      }).join("");
    }
    if (porkBoyChar) {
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
  }

  function unlockPbUpgrade(id, toastMsg) {
    if (pbUpgrades.has(id)) return false;
    pbUpgrades.add(id);
    try { localStorage.setItem(PB_UPG_KEY, JSON.stringify([...pbUpgrades])); } catch { /* ignore */ }
    if (id === "arcade_boots" && porkBoyActive && porkBoyInterval) {
      clearInterval(porkBoyInterval);
      porkBoyInterval = setInterval(porkBoyStrike, 1050);
    }
    renderPorkBoyUpgrades();
    API.playSound("win");
    API.launchConfetti(60);
    if (toastMsg) API.showToast(toastMsg);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_upgrade_unlocked", id } }));
    if (pbUpgrades.size >= 5) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pb_maxed" } }));
      API.showToast("🌟 OMEGA PORK BOY MAXED (5/5)! Greg is trembling!");
    }
    return true;
  }

  function syncPorkBoyUI() {
    if (porkBoyUnlocked) {
      if (porkBoyStatus) {
        porkBoyStatus.classList.add("unlocked");
        porkBoyStatus.innerHTML = `✅ <strong>PORK BOY UNLOCKED (Lv.${1 + pbUpgrades.size})!</strong> Auto-rescues below 45% HP &amp; callable in the Greg HUD!`;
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
    const hasSpatula = pbUpgrades.has("flame_spatula");
    const hasBoots = pbUpgrades.has("arcade_boots");
    const hasOmega = pbUpgrades.has("omega_nova");
    const strikeDmg = hasSpatula ? 42 : 25;
    const ultDmg = hasSpatula ? 75 : 45;
    const healAmt = hasBoots ? 14 : 6;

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

    // Priority 0b: Cyber Visor hunts Greg's Minions & Illusionary Copies!
    if (pbUpgrades.has("cyber_visor") && window.GoonGregAI) {
      const pr = porkBoyChar.getBoundingClientRect();
      if (window.GoonGregAI.damageFirstMinion) {
        const mr = window.GoonGregAI.damageFirstMinion(45, "VISOR!", "#38bdf8");
        if (mr) {
          API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, mr.left + mr.width / 2, mr.top + mr.height / 2, "#38bdf8");
          porkBoyBubble.textContent = "⚡ TARGET LOCKED!";
          API.playSound("laser");
          return;
        }
      }
      if (window.GoonGregAI.clearOneIllusion) {
        const ir = window.GoonGregAI.clearOneIllusion();
        if (ir) {
          API.drawLightning(pr.left + pr.width / 2, pr.top + pr.height / 2, ir.left + ir.width / 2, ir.top + ir.height / 2, "#c084fc");
          porkBoyBubble.textContent = "⚡ ILLUSION POOFED!";
          API.playSound("laser");
          return;
        }
      }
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

    // Every 4th action: Omega Nova or Ultimate Spatula Slash!
    if (strikeCounter % 4 === 0) {
      porkBoyBubble.textContent = hasOmega ? "💎 SERIES-Ω BRISKET NOVA!!" : "ULTIMATE BRISKET JUSTICE!!";
      setTimeout(() => {
        if (!API.isGameActive()) return;
        const pr = porkBoyChar.getBoundingClientRect();
        const cx = pr.left + pr.width / 2;
        const cy = pr.top + pr.height / 2;
        const gx = gr.left + gr.width / 2;
        const gy = gr.top + gr.height / 2;
        API.drawLightning(cx, cy, gx, gy, hasOmega ? "#a8ff35" : "#facc15");
        API.drawLightning(cx - 18, cy + 12, gx + 14, gy - 10, "#fde047");
        API.drawLightning(cx + 18, cy - 12, gx - 14, gy + 10, hasOmega ? "#38bdf8" : "#fb923c");
        if (hasOmega) {
          API.hitGreg(90, "💎 OMEGA NOVA!", "#a8ff35");
          if (window.GoonGregAI) {
            if (window.GoonGregAI.clearAllIllusions) window.GoonGregAI.clearAllIllusions();
            if (window.GoonGregAI.damageFirstMinion) window.GoonGregAI.damageFirstMinion(50, "NOVA!", "#a8ff35");
          }
          if (API.healSite) API.healSite(20);
          spawnBrisketDrop(true);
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
      setTimeout(() => porkBoyChar.classList.remove("striking"), 220);
    }, 240);
  }

  window.GoonPorkBoy = {
    isActive: () => porkBoyActive,
    getLevel: () => 1 + pbUpgrades.size,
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
    porkBoyChar.hidden = false;
    porkBoyBubble.textContent = "HOLD ON! PORK BOY IS HERE!";
    API.playSound("levelup");
    porkBoyStrike();

    if (porkBoyInterval) clearInterval(porkBoyInterval);
    porkBoyInterval = setInterval(porkBoyStrike, pbUpgrades.has("arcade_boots") ? 1050 : 1650);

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
      }
    });
  }
})();
