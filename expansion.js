// ==========================================
// GoonOS™ expansion.js — 4-Currency Wallet,
// Upgrade Shop, Mark Pork Secret Bunker,
// Forbidden Server Basement & Scroll-Depth Abyss
// ==========================================

(function () {
  const API = window.GoonAPI;
  const ARCADE = window.GoonArcade;
  if (!API) return;

  const unlock = (id) => {
    if (ARCADE && ARCADE.unlockTrophy) ARCADE.unlockTrophy(id);
  };

  // ==========================================
  // 1. MULTI-CURRENCY WALLET (localStorage)
  // ==========================================
  const WALLET_KEY = "goonos_wallet";
  const SHOP_KEY = "goonos_shop_owned";

  let wallet = { coins: 100, brisket: 10, equity: 15, shards: 2 };
  try {
    const saved = JSON.parse(localStorage.getItem(WALLET_KEY) || "null");
    if (saved && typeof saved === "object") {
      wallet = {
        coins: Number(saved.coins) || 100,
        brisket: Number(saved.brisket) || 10,
        equity: Number(saved.equity) || 15,
        shards: Number(saved.shards) || 2
      };
    }
  } catch { /* ignore */ }

  let owned = new Set();
  try {
    const savedOwned = JSON.parse(localStorage.getItem(SHOP_KEY) || "[]");
    if (Array.isArray(savedOwned)) owned = new Set(savedOwned);
  } catch { /* ignore */ }

  const curCoinsEl = document.getElementById("curCoins");
  const curBrisketEl = document.getElementById("curBrisket");
  const curEquityEl = document.getElementById("curEquity");
  const curShardsEl = document.getElementById("curShards");

  function saveWallet() {
    try { localStorage.setItem(WALLET_KEY, JSON.stringify(wallet)); } catch { /* ignore */ }
  }

  function renderWallet() {
    if (curCoinsEl) curCoinsEl.textContent = Math.floor(wallet.coins).toLocaleString();
    if (curBrisketEl) curBrisketEl.textContent = Math.floor(wallet.brisket).toLocaleString();
    if (curEquityEl) curEquityEl.textContent = Math.floor(wallet.equity).toLocaleString();
    if (curShardsEl) curShardsEl.textContent = Math.floor(wallet.shards).toLocaleString();

    if (wallet.coins >= 500) unlock("coin_baron");
    if (wallet.equity >= 200) unlock("equity_whale");
    if (wallet.shards >= 10) unlock("shard_hoarder");
  }

  let coinMultiplier = 1;
  function addCurrency(type, amount) {
    if (!(type in wallet)) return;
    const bonus = type === "coins" && amount > 0 ? amount * coinMultiplier : amount;
    wallet[type] = Math.max(0, wallet[type] + bonus);
    saveWallet();
    renderWallet();
  }

  function canAfford(costs) {
    return Object.entries(costs).every(([k, v]) => (wallet[k] || 0) >= v);
  }

  function spend(type, amount) {
    if ((wallet[type] || 0) < amount) return false;
    wallet[type] -= amount;
    saveWallet();
    renderWallet();
    return true;
  }

  window.GoonWallet = {
    add: addCurrency,
    spend,
    canAfford,
    setCoinMultiplier: (m) => { coinMultiplier = m; },
    get: () => ({ ...wallet })
  };
  renderWallet();

  // Wire currency earnings to gameplay events!
  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};
    if (d.type === "greg_bonk") addCurrency("coins", 15);
    else if (d.type === "greg_defeated") { addCurrency("coins", 150); addCurrency("equity", 40); }
    else if (d.type === "fire_extinguished") addCurrency("coins", 20);
    else if (d.type === "ice_broken") addCurrency("shards", 1);
    else if (d.type === "element_rebuilt") addCurrency("coins", 25);
    else if (d.type === "wheel_spun") addCurrency("coins", 25);
    else if (d.type === "pivot") addCurrency("equity", 15);
    else if (d.type === "chaos") addCurrency("shards", shardBonus);
    else if (d.type === "brisket_pass") addCurrency("brisket", 15);
    else if (d.type === "pork_whisperer") addCurrency("brisket", 5);
  });

  // Also earn Equity from Raise $500M & Coins from Whack-a-VC clicks
  const raiseBtn = document.getElementById("raiseBtn");
  if (raiseBtn) raiseBtn.addEventListener("click", () => addCurrency("equity", 15));
  document.querySelectorAll(".whack-hole").forEach((hole) => {
    hole.addEventListener("click", () => {
      if (hole.classList.contains("whack-hit")) addCurrency("coins", 10);
    });
  });

  // ==========================================
  // 2. BLACK MARKET BILLIONAIRE UPGRADE SHOP
  // ==========================================
  let clickMintOn = false;
  let lastClickMint = 0;
  let hyperZapIv = null;
  let dividendIv = null;
  let droneIv = null;
  let jammerIv = null;
  let shardIv = null;
  let shardBonus = 2;

  const UPGRADES = {
    titanium: {
      cost: { coins: 150 },
      reusable: false,
      apply: () => API.setBonkDamage(35),
      msg: "🔨 Titanium Bonk equipped! Greg bonks now deal 35 DMG!"
    },
    sprinkler: {
      cost: { coins: 120, shards: 3 },
      reusable: false,
      apply: () => API.enableSprinkler(),
      msg: "💧 Auto-Sprinkler System online!"
    },
    architect: {
      cost: { coins: 80 },
      reusable: true,
      apply: () => {
        API.repairAllDamage();
        const n = API.rebuildAllShattered();
        API.showToast(n > 0 ? `🏗️ Rebuilt ${n} shattered card(s)!` : "🏗️ All cards polished to perfection!");
      },
      msg: "🏗️ Instant Architect deployed!"
    },
    brisketshield: {
      cost: { brisket: 30 },
      reusable: false,
      apply: () => API.healSiteMax(150),
      msg: "🥩 Blessed Brisket Shield active! Max Site HP is now 150!"
    },
    takeover: {
      cost: { equity: 100 },
      reusable: false,
      apply: () => {
        API.setValuationMultiplier(2);
        unlock("monopoly");
      },
      msg: "💎 Hostile Takeover complete! 2x multiplier on all future valuation gains!"
    },
    crowncursor: {
      cost: { coins: 50, shards: 5 },
      reusable: false,
      apply: () => API.setGoldenCursor(true),
      msg: "👑 Golden Cursor Crown unlocked! Click anywhere for royalty!"
    },
    ad_blocker: {
      cost: { coins: 140, shards: 4 },
      reusable: false,
      apply: () => { if (API.enableAdBlocker) API.enableAdBlocker(); },
      msg: "🛡️ GoonBlock Pro active! Ads cut by 55% & blocked ads pay +8 🪙!"
    },
    click_mint: {
      cost: { coins: 90 },
      reusable: false,
      apply: () => {
        if (clickMintOn) return;
        clickMintOn = true;
        document.addEventListener("click", () => {
          const now = Date.now();
          if (now - lastClickMint < 1200) return;
          lastClickMint = now;
          addCurrency("coins", 2);
        });
      },
      msg: "💰 Click Mint active! Earn +2 🪙 on every click (throttled 1.2s)!"
    },
    hyper_zap: {
      cost: { coins: 160, equity: 35 },
      reusable: false,
      apply: () => {
        if (hyperZapIv) return;
        hyperZapIv = setInterval(() => {
          if (!API.isGameActive()) return;
          const gr = API.getGregRect();
          API.drawLightning(window.innerWidth * 0.5, 50, gr.left + gr.width / 2, gr.top + gr.height / 2, "#38bdf8");
          API.hitGreg(15, "⚡ COIL ZAP!", "#38bdf8");
        }, 7000);
      },
      msg: "⚡ Tesla Defense Coil online! Auto-zaps Greg for 15 DMG every 7s!"
    },
    vc_dividend: {
      cost: { equity: 80 },
      reusable: false,
      apply: () => {
        if (dividendIv) return;
        dividendIv = setInterval(() => {
          addCurrency("coins", 18);
          addCurrency("equity", 3);
        }, 9000);
      },
      msg: "💸 VC Dividend Desk live! Pays +18 🪙 & +3 💎 every 9 seconds!"
    },
    brisket_drone: {
      cost: { brisket: 50 },
      reusable: false,
      apply: () => {
        if (droneIv) return;
        droneIv = setInterval(() => {
          addCurrency("brisket", 6);
          if (API.isGameActive() && API.healSite) API.healSite(10);
        }, 10000);
      },
      msg: "🚁 Brisket Delivery Drone launched! +6 🥩 & +10 Site HP every 10s!"
    },
    trap_scanner: {
      cost: { coins: 130, shards: 3 },
      reusable: false,
      apply: () => {
        if (jammerIv) return;
        jammerIv = setInterval(() => {
          if (API.isGameActive() && window.GoonGregAI && window.GoonGregAI.disarmOneTrap) {
            window.GoonGregAI.disarmOneTrap();
          }
        }, 4500);
      },
      msg: "✂️ Trap Jammer online! Auto-disarms Greg's fake buttons every 4.5s!"
    },
    shard_forge: {
      cost: { coins: 110, brisket: 20 },
      reusable: false,
      apply: () => {
        shardBonus = 4;
        if (shardIv) return;
        shardIv = setInterval(() => addCurrency("shards", 1), 12000);
      },
      msg: "🔥 Shard Forge ignited! +1 🔥 every 12s & 2× Chaos shards!"
    },
    confetti_nuke: {
      cost: { coins: 60 },
      reusable: true,
      apply: () => {
        API.launchConfetti(180);
        API.clearPopups();
        if (window.GoonGregAI && window.GoonGregAI.clearAllIllusions) window.GoonGregAI.clearAllIllusions();
        API.pushStock(90, "🎉 Confetti Nuke boosted investor morale!");
        API.updateValuation(40);
        if (API.isGameActive()) API.hitGreg(55, "🎉 CONFETTI NUKE!", "#facc15");
      },
      msg: "🎉 CONFETTI NUKE! Cleared ads & illusions, +$90 $GOON, +$40B & 55 DMG vs Greg!"
    }
  };

  function markUpgradeOwned(key) {
    const card = document.querySelector(`.shop-card[data-upgrade="${key}"]`);
    const btn = document.querySelector(`.shop-buy-btn[data-upgrade="${key}"]`);
    if (card) card.classList.add("owned");
    if (btn) { btn.disabled = true; btn.textContent = "✅ Owned"; }
  }

  // Re-apply saved upgrades on page load
  owned.forEach((key) => {
    const u = UPGRADES[key];
    if (u && !u.reusable) {
      u.apply();
      markUpgradeOwned(key);
    }
  });

  document.querySelectorAll(".shop-buy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.upgrade;
      const u = UPGRADES[key];
      if (!u) return;
      if (!u.reusable && owned.has(key)) return;
      if (!canAfford(u.cost)) {
        API.playSound("tuba");
        API.showToast("Not enough currency yet! Fight Greg, smoke brisket, or play Whack-a-VC.");
        return;
      }
      Object.entries(u.cost).forEach(([k, v]) => spend(k, v));
      u.apply();
      if (!u.reusable) {
        owned.add(key);
        try { localStorage.setItem(SHOP_KEY, JSON.stringify([...owned])); } catch { /* ignore */ }
        markUpgradeOwned(key);
      }
      API.playSound("win");
      API.launchConfetti(65);
      API.showToast(u.msg);
      unlock("shopaholic");
      if (owned.size >= 5) {
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "shop_count_5" } }));
      }
      if (owned.size >= 10) {
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "shop_count_10" } }));
      }
      if (key === "algo_bot" || key === "auto_smoker") {
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "passive_upgrade" } }));
      }
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "shop_bought", upgrade: key } }));
    });
  });

  window.GoonShop = {
    registerUpgrades: (extraMap) => {
      Object.entries(extraMap || {}).forEach(([k, def]) => {
        UPGRADES[k] = def;
        if (owned.has(k) && !def.reusable) {
          def.apply();
          markUpgradeOwned(k);
        }
      });
    },
    has: (k) => owned.has(k),
    getOwnedCount: () => owned.size
  };

  // ==========================================
  // 3. MARK PORK'S SECRET BUNKER & BBQ PIT
  // ==========================================
  // Card A: Brisket Smoker Mini-Game
  const smokerTempEl = document.getElementById("smokerTemp");
  const smokerBarFill = document.getElementById("smokerBarFill");
  const smokeProgFill = document.getElementById("smokeProgFill");
  let smokerTemp = 225;
  let smokeProg = 0;

  function renderSmoker() {
    if (smokerTempEl) smokerTempEl.textContent = String(Math.round(smokerTemp));
    const pct = Math.max(0, Math.min(100, ((smokerTemp - 140) / 170) * 100));
    if (smokerBarFill) smokerBarFill.style.left = `${pct}%`;
    if (smokeProgFill) smokeProgFill.style.width = `${Math.min(100, smokeProg)}%`;
  }

  let autoThermostat = false;
  window.GoonBunker = {
    addTemp: (delta) => {
      smokerTemp = Math.max(140, Math.min(320, smokerTemp + delta));
      renderSmoker();
    },
    setTemp: (t) => {
      smokerTemp = Math.max(140, Math.min(320, t));
      renderSmoker();
    },
    getTemp: () => smokerTemp,
    enableAutoThermostat: () => { autoThermostat = true; },
    reduceSuspicion: (amt) => {
      suspicion = Math.max(0, suspicion - amt);
      suspicionPct.textContent = `${suspicion}%`;
      suspicionFill.style.width = `${suspicion}%`;
    },
    getSuspicion: () => suspicion,
    getSpf: () => Number(sunscreenSlider ? sunscreenSlider.value : 30),
    getActiveRackCount: () => document.querySelectorAll(".rack-switch.on").length
  };

  document.getElementById("stokeFireBtn").addEventListener("click", () => {
    smokerTemp = Math.min(310, smokerTemp + 18);
    API.playSound("laser");
    renderSmoker();
  });
  document.getElementById("ventSmokeBtn").addEventListener("click", () => {
    smokerTemp = Math.max(140, smokerTemp - 16);
    API.playSound("duck");
    renderSmoker();
  });

  setInterval(() => {
    if (autoThermostat) {
      smokerTemp += (229 - smokerTemp) * 0.35;
    } else {
      smokerTemp = Math.max(140, smokerTemp - (1 + Math.random() * 2.5));
    }
    if (smokerTemp >= 220 && smokerTemp <= 240) {
      smokeProg += 8;
      if (smokeProg >= 100) {
        smokeProg = 0;
        addCurrency("brisket", 15);
        API.playSound("chaching");
        API.launchConfetti(45);
        API.showToast("🥩 PERFECT BRISKET! Earned +15 Brisket!");
        unlock("pitmaster");
      }
    }
    renderSmoker();
  }, 900);

  // Card B: Blink-O-Meter (cursor-tracking SVG pupils!)
  const porkEyesSvg = document.getElementById("porkEyesSvg");
  const pupilL = document.getElementById("pupilL");
  const pupilR = document.getElementById("pupilR");
  const lidL = document.getElementById("lidL");
  const lidR = document.getElementById("lidR");
  const suspicionPct = document.getElementById("suspicionPct");
  const suspicionFill = document.getElementById("suspicionFill");
  let suspicion = 0;
  let blinkCount = 0;

  document.addEventListener("mousemove", (e) => {
    if (!porkEyesSvg || !pupilL || !pupilR) return;
    const r = porkEyesSvg.getBoundingClientRect();
    const dx = Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width / 2)) / 24));
    const dy = Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) / 24));
    pupilL.setAttribute("cx", String(62 + dx));
    pupilL.setAttribute("cy", String(45 + dy));
    pupilR.setAttribute("cx", String(158 + dx));
    pupilR.setAttribute("cy", String(45 + dy));
  });

  setInterval(() => {
    suspicion = Math.min(100, suspicion + 2);
    if (suspicion >= 100) {
      suspicion = 0;
      API.triggerScreamer();
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "blink_fail" } }));
    }
    suspicionPct.textContent = `${suspicion}%`;
    suspicionFill.style.width = `${suspicion}%`;
  }, 900);

  document.getElementById("forceBlinkBtn").addEventListener("click", () => {
    lidL.setAttribute("height", "72");
    lidR.setAttribute("height", "72");
    setTimeout(() => {
      lidL.setAttribute("height", "0");
      lidR.setAttribute("height", "0");
    }, 190);
    suspicion = 0;
    suspicionPct.textContent = "0%";
    suspicionFill.style.width = "0%";
    blinkCount += 1;
    addCurrency("brisket", 5);
    API.playSound("boing");
    if (blinkCount >= 5) unlock("blink_champ");
    API.showToast("👁️ Smooth normal mammal blink! (+5 Brisket)");
  });

  // Card C: Hawaii Sunscreen Slapper
  const sunscreenSlider = document.getElementById("sunscreenSlider");
  const sunMask = document.getElementById("sunMask");
  const sunscreenCaption = document.getElementById("sunscreenCaption");

  sunscreenSlider.addEventListener("input", () => {
    const spf = Number(sunscreenSlider.value);
    const ratio = (spf - 30) / (9999 - 30);
    sunMask.setAttribute("opacity", String(0.18 + ratio * 0.8));
    sunMask.setAttribute("rx", String(34 + ratio * 22));
    sunMask.setAttribute("ry", String(22 + ratio * 22));
    if (spf < 500) sunscreenCaption.textContent = `SPF ${spf} — Mildly sunlit human.`;
    else if (spf < 4000) sunscreenCaption.textContent = `SPF ${spf} — Noticeably glossy CEO.`;
    else if (spf < 9500) sunscreenCaption.textContent = `SPF ${spf} — Approaching full mime status.`;
    else {
      sunscreenCaption.textContent = `SPF ${spf} — LEGENDARY HAWAII HYDROFOIL MIME!`;
      unlock("spf_god");
    }
  });

  let surfCooldown = false;
  document.getElementById("surfClaimBtn").addEventListener("click", () => {
    if (surfCooldown) return;
    surfCooldown = true;
    addCurrency("brisket", 8);
    API.playSound("chaching");
    API.launchConfetti(28);
    API.showToast("🏄 Caught a gnarly Series Z wave! (+8 Brisket)");
    setTimeout(() => { surfCooldown = false; }, 1800);
  });

  // ==========================================
  // 4. FORBIDDEN SERVER BASEMENT & ABYSS ZONE
  // ==========================================
  const rackLog = document.getElementById("rackLog");
  const RACK_LOGS = {
    1: "> Rack 01 toggled: Oat-milk coolant chilled to 34°F. (+1 Shard)",
    2: "> Rack 02 toggled: DNS regained self-esteem. (+15 GoonCoins)",
    3: "> Rack 03 toggled: Greg containment field hums ominously. (+1 Shard)",
    4: "> Rack 04 toggled: Brisket telemetry synced to Mars. (+10 Brisket)",
    5: "> Rack 05 toggled: Intern Kevin's test folder quarantined. (+20 GoonCoins)",
    6: "> Rack 06 toggled: Doomsday confetti cannon primed! (+2 Shards)"
  };
  const flippedRacks = new Set();

  document.querySelectorAll(".rack-switch").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.rack;
      btn.classList.toggle("on");
      rackLog.textContent = RACK_LOGS[id] || "> Switch flipped!";
      API.playSound("robot");
      flippedRacks.add(id);
      if (id === "1" || id === "3") addCurrency("shards", 1);
      else if (id === "6") { addCurrency("shards", 2); API.launchConfetti(50); }
      else if (id === "4") addCurrency("brisket", 10);
      else addCurrency("coins", 15);
      if (flippedRacks.size >= 3) unlock("rack_gremlin");
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "rack_flipped", rack: id } }));
    });
  });

  let abyssClaimed = false;
  document.getElementById("abyssCertBtn").addEventListener("click", () => {
    if (abyssClaimed) {
      API.showToast("Already claimed! You're still a Deep-Dive Legend.");
      return;
    }
    abyssClaimed = true;
    addCurrency("coins", 100);
    addCurrency("equity", 20);
    API.playSound("win");
    API.launchConfetti(100);
    API.showToast("🌊 Deep-Dive Bonus claimed! (+100 GoonCoins, +20 Equity)");
    unlock("deep_diver");
  });

  document.getElementById("rocketTopBtn").addEventListener("click", () => {
    API.playSound("laser");
    API.launchConfetti(70);
    window.scrollTo({ top: 0, behavior: "smooth" });
    unlock("rocket_man");
    API.showToast("🚀 WHOOSH! Ejected back to Palo Alto Surface!");
  });

  // ==========================================
  // 5. SCROLL-DEPTH METER PILL
  // ==========================================
  const depthPill = document.getElementById("depthPill");
  const ZONES = [
    { min: 0, name: "Palo Alto Surface" },
    { min: 650, name: "VC Swamp" },
    { min: 1350, name: "Greg's Bunker" },
    { min: 2050, name: "Server Basement" },
    { min: 2700, name: "Bottom of the Internet" }
  ];

  function updateDepth() {
    if (!depthPill) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const meters = Math.round(ratio * 3000);
    let zone = ZONES[0].name;
    for (const z of ZONES) {
      if (meters >= z.min) zone = z.name;
    }
    depthPill.textContent = `${meters.toLocaleString()}m • ${zone}`;
    if (ratio > 0.94) unlock("deep_diver");
  }

  window.addEventListener("scroll", updateDepth, { passive: true });
  updateDepth();
})();
