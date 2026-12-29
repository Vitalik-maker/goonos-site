// ==========================================
// GoonOS™ os-tycoon.js — Startup Tycoon,
// 4 Animated SVG Desktop Helper Buddies,
// GoonNet.exe Browser & GoonTunes.exe Beatbox
// ==========================================

(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !API) return;

  // ==========================================
  // 1. PERSISTENT STARTUP TYCOON ENGINE
  // ==========================================
  const TYC_KEY = "goonos_tycoon";
  let tyc = {
    prestige: 1,
    totalClicks: 0,
    depts: { matcha: 0, buzzword: 0, brisket: 0, firewall: 0, ducks: 0, orbital: 0 }
  };
  try {
    const saved = JSON.parse(localStorage.getItem(TYC_KEY) || "null");
    if (saved && saved.depts) {
      tyc = {
        prestige: Math.max(1, Number(saved.prestige) || 1),
        totalClicks: Math.max(0, Number(saved.totalClicks) || 0),
        depts: {
          matcha: Number(saved.depts.matcha) || 0,
          buzzword: Number(saved.depts.buzzword) || 0,
          brisket: Number(saved.depts.brisket) || 0,
          firewall: Number(saved.depts.firewall) || 0,
          ducks: Number(saved.depts.ducks) || 0,
          orbital: Number(saved.depts.orbital) || 0
        }
      };
    }
  } catch { /* ignore */ }

  function saveTyc() {
    try { localStorage.setItem(TYC_KEY, JSON.stringify(tyc)); } catch { /* ignore */ }
  }

  const DEPT_DEFS = [
    { key: "matcha", name: "☕ Matcha Lab", base: 40, desc: "+4 🪙/5s & +2 click power" },
    { key: "buzzword", name: "🤖 Buzzword AI Factory", base: 75, desc: "+6 🪙/5s, +1 💎/10s & pumps $GOON" },
    { key: "brisket", name: "🥩 Auto-Brisket Farm", base: 90, desc: "+3 🥩/5s per level" },
    { key: "firewall", name: "🛡️ Vibe Firewall Dept", base: 120, desc: "+4 HP/10s & douses fires in battle" },
    { key: "ducks", name: "🦆 Rubber Duck QA", base: 160, desc: "+10 🪙/5s & +$5B valuation" },
    { key: "orbital", name: "🚀 Orbital Series-Z HQ", base: 300, desc: "+22 🪙/5s, +2 💎/10s, +1 🔥/20s" }
  ];

  function deptCost(def) {
    return Math.round(def.base * Math.pow(1.38, tyc.depts[def.key] || 0));
  }

  function totalDeptLevels() {
    return Object.values(tyc.depts).reduce((a, b) => a + b, 0);
  }

  // ==========================================
  // 2. 4 ANIMATED SVG DESKTOP HELPER BUDDIES
  // ==========================================
  const BUD_KEY = "goonos_buddies";
  let budState = { hired: ["clippy"], showOnSite: true };
  try {
    const sb = JSON.parse(localStorage.getItem(BUD_KEY) || "null");
    if (sb && Array.isArray(sb.hired)) {
      budState = {
        hired: [...new Set(["clippy", ...sb.hired])],
        showOnSite: sb.showOnSite !== false
      };
    }
  } catch { /* ignore */ }

  function saveBud() {
    try { localStorage.setItem(BUD_KEY, JSON.stringify(budState)); } catch { /* ignore */ }
  }

  const BUDDY_SVGS = {
    clippy: `<svg viewBox="0 0 80 86" width="66" height="72" aria-hidden="true">
      <path d="M26 52 C26 22,54 22,54 52 L54 64 C54 74,26 74,26 64 L26 30 C26 14,58 14,58 34 L58 60" fill="none" stroke="#cbd5e1" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M20 54 L60 54 L56 76 L24 76 Z" fill="#4c1d95" stroke="#a8ff35" stroke-width="2"/>
      <ellipse cx="33" cy="34" rx="7" ry="8" fill="#fff" stroke="#0f172a" stroke-width="2"/>
      <ellipse cx="47" cy="34" rx="7" ry="8" fill="#fff" stroke="#0f172a" stroke-width="2"/>
      <circle cx="34" cy="35" r="3" fill="#0f172a"/>
      <circle cx="48" cy="35" r="3" fill="#0f172a"/>
    </svg>`,
    duck: `<svg viewBox="0 0 80 86" width="66" height="72" aria-hidden="true">
      <line x1="40" y1="16" x2="40" y2="8" stroke="#facc15" stroke-width="3"/>
      <ellipse class="duck-prop" cx="40" cy="8" rx="14" ry="3.5" fill="#38bdf8"/>
      <ellipse cx="40" cy="58" rx="26" ry="18" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>
      <circle cx="40" cy="34" r="18" fill="#facc15" stroke="#854d0e" stroke-width="2.5"/>
      <rect x="24" y="26" width="32" height="10" rx="4" fill="#020617" stroke="#38bdf8" stroke-width="2"/>
      <ellipse cx="40" cy="43" rx="10" ry="5" fill="#f97316" stroke="#7c2d12" stroke-width="2"/>
      <circle cx="32" cy="58" r="7" fill="#eab308" stroke="#854d0e" stroke-width="1.5"/>
    </svg>`,
    kevin: `<svg viewBox="0 0 80 86" width="66" height="72" aria-hidden="true">
      <rect x="24" y="50" width="32" height="28" rx="10" fill="#1e293b" stroke="#c084fc" stroke-width="2.5"/>
      <circle cx="40" cy="32" r="18" fill="#fde68a" stroke="#78350f" stroke-width="2"/>
      <path d="M22 26 Q40 6 58 26 Z" fill="#475569"/>
      <circle cx="33" cy="32" r="4.5" fill="#fff"/><circle cx="34" cy="32" r="2" fill="#0f172a"/>
      <circle cx="47" cy="32" r="4.5" fill="#fff"/><circle cx="48" cy="32" r="2" fill="#0f172a"/>
      <ellipse cx="40" cy="42" rx="4" ry="3" fill="#7c2d12"/>
      <rect x="46" y="48" width="18" height="24" rx="4" fill="#a8ff35" stroke="#14532d" stroke-width="2"/>
      <rect x="48" y="44" width="14" height="5" rx="2" fill="#f8fafc"/>
    </svg>`,
    cat: `<svg viewBox="0 0 80 86" width="66" height="72" aria-hidden="true">
      <path d="M22 50 L58 50 L54 78 L26 78 Z" fill="#334155" stroke="#f8fafc" stroke-width="2"/>
      <text x="40" y="68" text-anchor="middle" fill="#a8ff35" font-size="10" font-weight="900" font-family="sans-serif">CFO</text>
      <polygon points="22,28 20,10 34,20" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <polygon points="58,28 60,10 46,20" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <ellipse cx="40" cy="36" rx="21" ry="18" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
      <ellipse cx="32" cy="35" rx="5" ry="4" fill="#a8ff35"/>
      <ellipse cx="48" cy="35" rx="5" ry="4" fill="#a8ff35"/>
      <polygon points="37,42 43,42 40,46" fill="#f472b6"/>
    </svg>`
  };

  const BUDDY_DEFS = [
    { id: "clippy", name: "Clippy-Pork", cost: 0, role: "FREE • +6 🪙 & closes 1 popup every 18s (click for +10 🪙)" },
    { id: "duck", name: "Sir Quacks-a-Lot", cost: 80, role: "Debugs glitches, douses fires & zaps Greg (14 DMG)" },
    { id: "kevin", name: "Intern Kevin", cost: 110, role: "+35% Tycoon income & +$20 $GOON every 18s" },
    { id: "cat", name: "Robo-Cat CFO", cost: 150, role: "+14 🪙 +2 💎, disarms traps & zaps Greg (18 DMG)" }
  ];

  function tycoonIncomePerTick() {
    const baseCoins =
      tyc.depts.matcha * 4 +
      tyc.depts.buzzword * 6 +
      tyc.depts.ducks * 10 +
      tyc.depts.orbital * 22;
    const mult = tyc.prestige * (budState.hired.includes("kevin") ? 1.35 : 1);
    return Math.round(baseCoins * mult);
  }

  function updateTycoonTray() {
    const pill = document.getElementById("osTycoonRate");
    if (pill) pill.textContent = `🏢 +${tycoonIncomePerTick()} 🪙/5s`;
  }

  // Idle Tycoon 5s heartbeat
  let tycTick = 0;
  setInterval(() => {
    tycTick += 1;
    const coins = tycoonIncomePerTick();
    if (coins > 0 && WALLET) WALLET.add("coins", coins);
    if (tyc.depts.brisket > 0 && WALLET) WALLET.add("brisket", Math.round(tyc.depts.brisket * 3 * tyc.prestige));
    if (tyc.depts.buzzword > 0) {
      if (tycTick % 2 === 0 && WALLET) WALLET.add("equity", tyc.depts.buzzword * tyc.prestige);
      API.pushStock(Math.min(40, tyc.depts.buzzword * 5));
    }
    if (tyc.depts.ducks > 0) API.updateValuation(tyc.depts.ducks * 5);
    if (tyc.depts.orbital > 0 && WALLET) {
      if (tycTick % 2 === 0) WALLET.add("equity", tyc.depts.orbital * 2);
      if (tycTick % 4 === 0) WALLET.add("shards", tyc.depts.orbital);
    }
    if (tyc.depts.firewall > 0 && tycTick % 2 === 0 && API.isGameActive()) {
      if (API.healSite) API.healSite(Math.min(20, tyc.depts.firewall * 4));
      if (API.extinguishOneFire) API.extinguishOneFire();
    }
    updateTycoonTray();
  }, 5000);

  // Floating buddies renderer (moves smoothly between OS & Main Site!)
  const osBuddyLayer = document.getElementById("osBuddyLayer");
  const siteBuddyLayer = document.getElementById("siteBuddyLayer");
  const buddyEls = new Map();
  let clippyClickCd = 0;

  function renderFloatingBuddies() {
    const osOpen = OS.isOpen();
    const targetLayer = osOpen ? osBuddyLayer : (budState.showOnSite ? siteBuddyLayer : null);
    if (!targetLayer) {
      buddyEls.forEach((el) => el.remove());
      buddyEls.clear();
      return;
    }

    // Move existing or create new
    budState.hired.forEach((id, idx) => {
      let el = buddyEls.get(id);
      if (!el) {
        const def = BUDDY_DEFS.find((b) => b.id === id);
        if (!def) return;
        el = document.createElement("button");
        el.className = "buddy-char";
        el.style.left = `${Math.max(40, window.innerWidth - 150 - idx * 96)}px`;
        el.style.top = `${Math.max(120, window.innerHeight - 190 - (idx % 2) * 84)}px`;
        el.innerHTML = `
          <span class="buddy-bubble">Ready to disrupt!</span>
          <span class="buddy-svg-wrap">${BUDDY_SVGS[id]}</span>
          <span class="buddy-name-pill">${def.name}</span>
        `;
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const now = Date.now();
          pulseBuddy(id, id === "clippy" ? "Need a pivot? +10 🪙!" : "Doing billionaire stuff!");
          if (id === "clippy" && now > clippyClickCd) {
            clippyClickCd = now + 6000;
            if (WALLET) WALLET.add("coins", 10);
            API.playSound("chaching");
          } else {
            API.playSound("duck");
          }
        });
        buddyEls.set(id, el);
      }
      if (el.parentNode !== targetLayer) targetLayer.appendChild(el);
    });
  }

  function pulseBuddy(id, msg) {
    const el = buddyEls.get(id);
    if (!el) return;
    const bub = el.querySelector(".buddy-bubble");
    if (bub && msg) bub.textContent = msg;
    el.classList.add("buddy-acting");
    setTimeout(() => el.classList.remove("buddy-acting"), 650);
  }

  // Buddy autonomous helper routines
  setInterval(() => {
    renderFloatingBuddies();
    buddyEls.forEach((el) => {
      if (Math.random() < 0.4) {
        const nx = 60 + Math.random() * Math.max(140, window.innerWidth - 200);
        const ny = 100 + Math.random() * Math.max(140, window.innerHeight - 260);
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;
      }
    });
  }, 5000);

  // Clippy-Pork (18s)
  setInterval(() => {
    if (!budState.hired.includes("clippy")) return;
    if (WALLET) WALLET.add("coins", 6);
    const popup = document.querySelector("#prankLayer .prank-popup");
    if (popup) {
      popup.remove();
      pulseBuddy("clippy", "Closed a spam popup +6 🪙!");
    } else {
      pulseBuddy("clippy", "Passive vibes: +6 🪙!");
    }
  }, 18000);

  // Sir Quacks-a-Lot (14s)
  setInterval(() => {
    if (!budState.hired.includes("duck")) return;
    if (WALLET) WALLET.add("coins", 8);
    if (API.debugOneGlitch && API.debugOneGlitch()) pulseBuddy("duck", "Debugged a glitch! QUACK!");
    else if (API.extinguishOneFire && API.extinguishOneFire()) pulseBuddy("duck", "Doused a fire! QUACK!");
    else if (API.isGameActive()) {
      API.hitGreg(14, "🦆 QUACK LASER!", "#facc15");
      pulseBuddy("duck", "QUACK LASER -> -14 HP!");
    } else {
      pulseBuddy("duck", "QA clear! +8 🪙");
    }
  }, 14000);

  // Intern Kevin (18s)
  setInterval(() => {
    if (!budState.hired.includes("kevin")) return;
    API.pushStock(20, "☕ Intern Kevin spilled matcha on a bullish chart!");
    pulseBuddy("kevin", "Shipped it! $GOON +$20");
    if (Math.random() < 0.25 && API.addSlackMessage) {
      API.addSlackMessage("Intern Kevin", "IK", "#c084fc", "Sorry if I bumped the prod server. Still +35% Tycoon income though!");
    }
  }, 18000);

  // Robo-Cat CFO (15s)
  setInterval(() => {
    if (!budState.hired.includes("cat")) return;
    if (WALLET) { WALLET.add("coins", 14); WALLET.add("equity", 2); }
    if (API.isGameActive()) {
      if (window.GoonGregAI && window.GoonGregAI.disarmOneTrap && window.GoonGregAI.disarmOneTrap()) {
        pulseBuddy("cat", "Disarmed trap! Meow.");
      } else {
        API.hitGreg(18, "🐱 CFO AUDIT!", "#a8ff35");
        pulseBuddy("cat", "Audited Greg -> -18 HP!");
      }
    } else {
      pulseBuddy("cat", "Dividend: +14 🪙 +2 💎");
    }
  }, 15000);

  // Keep buddy layer synced whenever user opens/closes OS
  setInterval(renderFloatingBuddies, 1200);

  // ==========================================
  // 3. STARTUPTYCOON.EXE APP
  // ==========================================
  const CEO_EVENTS = [
    { q: "Intern Kevin asks to rename the database to 'BrisketDB'.", a: "Approve (+25 🪙)", b: "Blame Him (+8 💎)", ra: () => WALLET?.add("coins", 25), rb: () => WALLET?.add("equity", 8) },
    { q: "A podcast bro wants a 3-hour episode on your 'vibe moat'.", a: "Accept (+20 🪙)", b: "Sell Hoodie (+10 🥩)", ra: () => WALLET?.add("coins", 20), rb: () => WALLET?.add("brisket", 10) },
    { q: "Rival CEO blinks sideways on live TV!", a: "Meme It (+30 🪙)", b: "Buy Dip (+12 💎)", ra: () => WALLET?.add("coins", 30), rb: () => WALLET?.add("equity", 12) }
  ];

  function mountTycoon(body) {
    let activeEv = null;

    function render() {
      const totalLv = totalDeptLevels();
      const rate = tycoonIncomePerTick();
      const clickVal = Math.round((3 + tyc.depts.matcha * 2) * tyc.prestige);
      body.innerHTML = `
        <div class="tyc-header">
          <strong style="color:#a8ff35;">GoonCorp™ Series-Z Tycoon</strong>
          <span style="font-size:0.72rem;color:#c084fc;font-weight:800;">IPO ×${tyc.prestige}</span>
        </div>
        <div class="tyc-stats">
          <div>Income<strong>+${rate} 🪙/5s</strong></div>
          <div>Total Lv<strong>${totalLv}</strong></div>
          <div>Click<strong>+${clickVal} 🪙</strong></div>
        </div>
        <button class="tyc-click-btn">🚀 Ship Fake Feature (+${clickVal} 🪙)</button>
        ${activeEv ? `
          <div class="tyc-event-box">
            <strong>⚡ CEO Crisis: ${activeEv.q}</strong>
            <div class="tyc-event-btns">
              <button class="btn-primary ev-a">${activeEv.a}</button>
              <button class="btn-secondary ev-b">${activeEv.b}</button>
            </div>
          </div>
        ` : ""}
        <div class="tyc-depts">
          ${DEPT_DEFS.map((d) => `
            <div class="tyc-dept">
              <strong>${d.name} (Lv.${tyc.depts[d.key]})</strong>
              <small>${d.desc}</small>
              <button class="btn-primary buy-dept" data-k="${d.key}">Upgrade (${deptCost(d)} 🪙)</button>
            </div>
          `).join("")}
        </div>
        <div class="tyc-prestige-bar">
          <span>🦄 IPO Prestige (${totalLv}/10 Lv)</span>
          <button class="btn-danger tyc-ipo" ${totalLv < 10 ? "disabled" : ""}>Ring IPO Bell (×${tyc.prestige + 1})</button>
        </div>
      `;

      body.querySelector(".tyc-click-btn").addEventListener("click", () => {
        tyc.totalClicks += 1;
        if (WALLET) WALLET.add("coins", clickVal);
        API.playSound("duck");
        saveTyc();
      });

      if (activeEv) {
        body.querySelector(".ev-a")?.addEventListener("click", () => {
          activeEv.ra();
          activeEv = null;
          API.playSound("chaching");
          render();
        });
        body.querySelector(".ev-b")?.addEventListener("click", () => {
          activeEv.rb();
          activeEv = null;
          API.playSound("levelup");
          render();
        });
      }

      body.querySelectorAll(".buy-dept").forEach((btn) => {
        btn.addEventListener("click", () => {
          const def = DEPT_DEFS.find((x) => x.key === btn.dataset.k);
          const cost = deptCost(def);
          if (!WALLET || !WALLET.spend("coins", cost)) {
            API.playSound("tuba");
            API.showToast(`Need ${cost} 🪙 to upgrade ${def.name}!`);
            return;
          }
          tyc.depts[def.key] += 1;
          saveTyc();
          updateTycoonTray();
          API.playSound("chaching");
          if (totalDeptLevels() >= 5) {
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "tycoon_5" } }));
          }
          render();
        });
      });

      body.querySelector(".tyc-ipo")?.addEventListener("click", () => {
        if (totalDeptLevels() < 10) return;
        tyc.prestige += 1;
        Object.keys(tyc.depts).forEach((k) => { tyc.depts[k] = 0; });
        saveTyc();
        updateTycoonTray();
        if (WALLET) { WALLET.add("coins", 100); WALLET.add("equity", 50); }
        API.launchConfetti(140);
        API.playSound("win");
        if (API.addSlackMessage) API.addSlackMessage("Mark Pork", "MP", "#a8ff35", `WHOA! GoonCorp rang the IPO Bell (Prestige ×${tyc.prestige})!`);
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "ipo_prestige", prestige: tyc.prestige } }));
        render();
      });
    }

    render();
    const evIv = setInterval(() => {
      if (!activeEv && Math.random() < 0.7) {
        activeEv = CEO_EVENTS[Math.floor(Math.random() * CEO_EVENTS.length)];
        render();
      }
    }, 18000);
    return () => clearInterval(evIv);
  }

  // ==========================================
  // 4. BUDDIES.EXE APP
  // ==========================================
  function mountBuddies(body) {
    function render() {
      body.innerHTML = `
        <div class="bud-grid">
          ${BUDDY_DEFS.map((b) => {
            const has = budState.hired.includes(b.id);
            return `
              <div class="bud-card ${has ? "hired" : ""}">
                <div class="bud-svg-preview">${BUDDY_SVGS[b.id]}</div>
                <strong>${b.name}</strong>
                <small>${b.role}</small>
                ${has
                  ? `<span style="color:#a8ff35;font-weight:800;font-size:0.72rem;">✅ Active Helper</span>`
                  : `<button class="btn-primary hire-bud" data-id="${b.id}">Hire (${b.cost} 🪙)</button>`}
              </div>
            `;
          }).join("")}
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.78rem;color:#cbd5e1;cursor:pointer;">
          <input type="checkbox" class="bud-site-toggle" ${budState.showOnSite ? "checked" : ""} />
          Show hired buddies on the main website too
        </label>
      `;

      body.querySelectorAll(".hire-bud").forEach((btn) => {
        btn.addEventListener("click", () => {
          const def = BUDDY_DEFS.find((b) => b.id === btn.dataset.id);
          if (!def || !WALLET || !WALLET.spend("coins", def.cost)) {
            API.playSound("tuba");
            API.showToast(`Need ${def.cost} 🪙 to hire ${def.name}!`);
            return;
          }
          budState.hired.push(def.id);
          saveBud();
          renderFloatingBuddies();
          updateTycoonTray();
          API.playSound("win");
          API.launchConfetti(50);
          API.showToast(`🤝 Hired ${def.name}! They're now helping you live!`);
          if (budState.hired.length >= 4) {
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "buddy_squad_full" } }));
          }
          render();
        });
      });

      body.querySelector(".bud-site-toggle").addEventListener("change", (e) => {
        budState.showOnSite = e.target.checked;
        saveBud();
        renderFloatingBuddies();
      });
    }
    render();
  }

  // ==========================================
  // 5. GOONNET.EXE PARODY BROWSER
  // ==========================================
  function mountBrowser(body) {
    const visited = new Set(["goonpedia"]);
    const sites = {
      goonpedia: {
        url: "https://goonpedia.org/wiki/GoonOS",
        html: `<div class="net-post"><strong>📖 Goonpedia — The Free Parody Encyclopedia</strong><p><em>GoonOS™</em>: A trillion-dollar imaginary OS built out of vibes, neon gradients, and Mark Pork's brisket telemetry.</p><button class="btn-secondary np-like">👍 Cite Source (+3 🪙)</button></div>`
      },
      porkbook: {
        url: "https://porkbook.com/feed",
        html: `<div class="net-post"><strong>🦎 Mark Pork</strong><p>Just blinked smoothly twice in a row. Feeling human today! Also smoking meats at 225°F.</p><button class="btn-primary np-like">👍 Like Post (+3 🪙)</button></div><div class="net-post"><strong>☕ Intern Kevin</strong><p>Wait why is the microwave glowing neon lime?</p><button class="btn-secondary np-like">😂 React (+3 🪙)</button></div>`
      },
      yc: {
        url: "https://ycombinator-ish.com/apply",
        html: `<div class="net-post"><strong>🚀 Apply to Y-Combinator-ish (W99)</strong><p>Just say the word "Agentic" 3 times and we wire imaginary seed money.</p><button class="btn-primary np-seed">💰 Submit Napkin Pitch (+$20B)</button></div>`
      },
      onlyvcs: {
        url: "https://onlyvcs.ai/match",
        html: `<div class="net-vc-card"><strong>💸 Brad Chadley • Managing Vibes Partner</strong><p>"Zero revenue? Stop, you're making me emotional."</p><div style="display:flex;gap:6px;margin-top:8px;"><button class="btn-primary np-right">💚 Swipe Right (+10 💎)</button><button class="btn-danger np-left">❌ Swipe Left (Chaos)</button></div></div>`
      },
      vibes: {
        url: "https://download-more-vibes.net",
        html: `<div class="net-post"><strong>💾 Official RAM &amp; Vibes Mirror</strong><p>Need faster browser vibes? Run our totally trustworthy installer.</p><button class="btn-primary np-ram">▶ Launch DownloadRAM.exe</button></div>`
      }
    };

    body.innerHTML = `
      <div class="net-bar">🔒 <span class="nb-url">${sites.goonpedia.url}</span></div>
      <div class="net-tabs">
        <button data-s="goonpedia" class="active">Goonpedia</button>
        <button data-s="porkbook">PorkBook</button>
        <button data-s="yc">YC-ish</button>
        <button data-s="onlyvcs">OnlyVCs</button>
        <button data-s="vibes">More Vibes</button>
      </div>
      <div class="net-page"></div>
    `;
    const urlEl = body.querySelector(".nb-url");
    const pageEl = body.querySelector(".net-page");

    function loadSite(key) {
      const s = sites[key];
      if (!s) return;
      visited.add(key);
      if (visited.size >= 3) {
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "net_surfer_3" } }));
      }
      urlEl.textContent = s.url;
      pageEl.innerHTML = s.html;
      body.querySelectorAll(".net-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.s === key));

      pageEl.querySelectorAll(".np-like").forEach((b) => {
        b.addEventListener("click", () => {
          if (WALLET) WALLET.add("coins", 3);
          API.playSound("duck");
          b.disabled = true;
          b.textContent = "✅ Liked (+3 🪙)";
        });
      });
      pageEl.querySelector(".np-seed")?.addEventListener("click", (e) => {
        API.updateValuation(20);
        API.launchConfetti(40);
        API.playSound("win");
        e.target.disabled = true;
        e.target.textContent = "✅ Funded +$20B!";
      });
      pageEl.querySelector(".np-right")?.addEventListener("click", () => {
        if (WALLET) WALLET.add("equity", 10);
        API.playSound("chaching");
        API.showToast("💚 Matched with Brad Chadley! (+10 💎 Equity)");
      });
      pageEl.querySelector(".np-left")?.addEventListener("click", () => {
        if (window.triggerRandomChaos) window.triggerRandomChaos("OnlyVCs Swipe Left");
      });
      pageEl.querySelector(".np-ram")?.addEventListener("click", () => OS.openApp("ramexe"));
    }

    body.querySelectorAll(".net-tabs button").forEach((b) => {
      b.addEventListener("click", () => loadSite(b.dataset.s));
    });
    loadSite("goonpedia");
  }

  // ==========================================
  // 6. GOONTUNES.EXE PROCEDURAL BEATBOX
  // ==========================================
  function mountTunes(body) {
    const TRACKS = [
      { name: "☕ 3:14 AM Lo-Fi Ship-It", notes: [261, 329, 392, 329, 293, 349, 440, 349], wave: "triangle" },
      { name: "😈 Greg Boss Synthwave", notes: [110, 110, 165, 147, 110, 196, 165, 130], wave: "sawtooth" },
      { name: "🥩 Mark Pork BBQ Bass", notes: [98, 123, 147, 123, 110, 131, 165, 147], wave: "square" }
    ];
    let trackIdx = 0;
    let bpm = 112;
    let step = 0;
    let timer = null;
    let audio = null;

    body.innerHTML = `
      <div class="tunes-eq">${Array(8).fill('<div class="eq-bar"></div>').join("")}</div>
      <div class="tunes-tracks">
        ${TRACKS.map((t, i) => `<button data-ti="${i}" class="${i === 0 ? "active" : ""}">${t.name}</button>`).join("")}
      </div>
      <div class="tunes-controls">
        <button class="btn-primary t-play">▶ Play</button>
        <span style="color:#94a3b8;">BPM: <strong class="t-bpm-lbl">${bpm}</strong></span>
        <input class="t-bpm" type="range" min="80" max="160" value="${bpm}" style="flex:1;" />
      </div>
    `;
    const bars = [...body.querySelectorAll(".eq-bar")];
    const playBtn = body.querySelector(".t-play");
    const bpmLbl = body.querySelector(".t-bpm-lbl");

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      playBtn.textContent = "▶ Play";
      bars.forEach((b) => { b.style.height = "12px"; });
    }

    function playNote() {
      const tr = TRACKS[trackIdx];
      const freq = tr.notes[step % tr.notes.length];
      step += 1;
      try {
        if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = tr.wave;
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.06, audio.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
        osc.connect(g); g.connect(audio.destination);
        osc.start(); osc.stop(audio.currentTime + 0.2);
      } catch { /* ignore */ }
      bars.forEach((b) => { b.style.height = `${14 + Math.random() * 48}px`; });
    }

    function start() {
      stop();
      playBtn.textContent = "⏹ Stop";
      playNote();
      timer = setInterval(playNote, Math.round(60000 / bpm / 2));
    }

    playBtn.addEventListener("click", () => { if (timer) stop(); else start(); });
    body.querySelectorAll(".tunes-tracks button").forEach((b) => {
      b.addEventListener("click", () => {
        trackIdx = Number(b.dataset.ti);
        body.querySelectorAll(".tunes-tracks button").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        if (timer) start();
      });
    });
    body.querySelector(".t-bpm").addEventListener("input", (e) => {
      bpm = Number(e.target.value);
      bpmLbl.textContent = String(bpm);
      if (timer) start();
    });

    return stop;
  }

  // Register all 4 apps & terminal run aliases
  OS.registerApp("tycoon", { title: "🏢 StartupTycoon.exe", w: 470 }, mountTycoon);
  OS.registerApp("buddies", { title: "🤝 Buddies.exe (Desktop Helpers)", w: 450 }, mountBuddies);
  OS.registerApp("browser", { title: "🌐 GoonNet.exe", w: 460 }, mountBrowser);
  OS.registerApp("music", { title: "🎵 GoonTunes.exe", w: 350 }, mountTunes);

  ["tycoon", "tycoon.exe", "startuptycoon.exe"].forEach((a) => OS.addRunAlias(a, "tycoon"));
  ["buddies", "buddies.exe"].forEach((a) => OS.addRunAlias(a, "buddies"));
  ["browser", "goonnet", "goonnet.exe"].forEach((a) => OS.addRunAlias(a, "browser"));
  ["music", "goontunes", "goontunes.exe"].forEach((a) => OS.addRunAlias(a, "music"));

  updateTycoonTray();
  renderFloatingBuddies();
})();
