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
  let porkBoyUnlocked = localStorage.getItem(PORKBOY_KEY) === "1";
  let permanentPorkBoy = false;
  let porkBoyActive = false;
  let porkBoyInterval = null;
  let porkBoyCooldown = false;
  let autoRescueCooldown = false;
  let fundingCooldown = 0;
  let strikeCounter = 0;

  const porkBoyStatus = document.getElementById("porkBoyStatus");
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

  function syncPorkBoyUI() {
    if (porkBoyUnlocked) {
      if (porkBoyStatus) {
        porkBoyStatus.classList.add("unlocked");
        porkBoyStatus.innerHTML = "✅ <strong>PORK BOY UNLOCKED!</strong> Auto-rescues you below 45% HP &amp; callable in the Greg HUD!";
      }
      if (callPorkBoyBtn) callPorkBoyBtn.hidden = false;
    }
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

  function spawnBrisketDrop() {
    if (!porkBoyChar || porkBoyChar.hidden) return;
    const pr = porkBoyChar.getBoundingClientRect();
    const drop = document.createElement("button");
    drop.className = "pb-drop";
    drop.textContent = "🥩";
    drop.title = "Pork Boy Supply Drop: +12 Brisket & +25 GoonCoins!";
    drop.style.left = `${Math.max(30, Math.min(window.innerWidth - 70, pr.left + 40))}px`;
    drop.style.top = `${Math.max(90, Math.min(window.innerHeight - 90, pr.top + 60))}px`;
    drop.addEventListener("click", (e) => {
      e.stopPropagation();
      if (WALLET) {
        WALLET.add("brisket", 12);
        WALLET.add("coins", 25);
      }
      API.playSound("chaching");
      API.spawnFloatPop(e.clientX, e.clientY - 12, "+12 🥩 +25 🪙!", "#facc15");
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
    strikeCounter += 1;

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

    // Every 4th action: Ultimate Spatula Slash!
    if (strikeCounter % 4 === 0) {
      porkBoyBubble.textContent = "ULTIMATE BRISKET JUSTICE!!";
      setTimeout(() => {
        if (!API.isGameActive()) return;
        const pr = porkBoyChar.getBoundingClientRect();
        const cx = pr.left + pr.width / 2;
        const cy = pr.top + pr.height / 2;
        const gx = gr.left + gr.width / 2;
        const gy = gr.top + gr.height / 2;
        API.drawLightning(cx, cy, gx, gy, "#facc15");
        API.drawLightning(cx - 18, cy + 12, gx + 14, gy - 10, "#fde047");
        API.drawLightning(cx + 18, cy - 12, gx - 14, gy + 10, "#fb923c");
        API.hitGreg(45, "⚔️ ULTIMATE!", "#facc15");
        if (API.healSite) API.healSite(12);
        setTimeout(() => porkBoyChar.classList.remove("striking"), 260);
      }, 240);
      return;
    }

    // Every 5th action: Brisket Supply Drop!
    if (strikeCounter % 5 === 0) {
      porkBoyBubble.textContent = "🥩 SUPPLY DROP INCOMING!";
      setTimeout(() => {
        spawnBrisketDrop();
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
        "#facc15"
      );
      API.hitGreg(25, "PORK BOY!", "#facc15");
      if (API.healSite) API.healSite(6);
      setTimeout(() => porkBoyChar.classList.remove("striking"), 220);
    }, 240);
  }

  window.GoonPorkBoy = {
    isActive: () => porkBoyActive,
    getRect: () => (porkBoyChar ? porkBoyChar.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }),
    tryParry: (x, y) => {
      if (!porkBoyActive || !API.isGameActive()) return false;
      if (Math.random() >= 0.65) return false;
      const gr = API.getGregRect();
      API.drawLightning(x, y, gr.left + gr.width / 2, gr.top + gr.height / 2, "#facc15");
      API.spawnShockwave(x, y, "#facc15");
      API.spawnFloatPop(x, y - 20, "🛡️ PARRIED!", "#facc15");
      porkBoyBubble.textContent = "🛡️ PARRIED BACK!";
      API.playSound("levelup");
      API.hitGreg(30, "PARRIED!", "#facc15");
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
    porkBoyInterval = setInterval(porkBoyStrike, 1650);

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
        let left = 14;
        callPorkBoyBtn.textContent = `🦸 ${left}s`;
        const iv = setInterval(() => {
          left -= 1;
          if (left <= 0) {
            clearInterval(iv);
            porkBoyCooldown = false;
            callPorkBoyBtn.disabled = false;
            callPorkBoyBtn.textContent = "🦸 Pork Boy!";
          } else {
            callPorkBoyBtn.textContent = `🦸 ${left}s`;
          }
        }, 1000);
      }
    });
  }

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
      }
    });
  }
})();
