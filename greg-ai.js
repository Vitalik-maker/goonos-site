// ==========================================
// GoonOS™ greg-ai.js — Tactical Strategy AI,
// Wave 6+ Minion Army, Active Illusions,
// Deceptive Trap Buttons & Site Interactions
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!API) return;

  const minionLayer = document.getElementById("minionLayer");
  const cloneLayer = document.getElementById("cloneLayer");
  const trapLayer = document.getElementById("trapLayer");
  const planBadge = document.getElementById("gregPlanBadge");
  const threatCount = document.getElementById("gregThreatCount");

  const activeMinions = [];
  const activeIllusions = [];
  const activeTraps = [];
  const sabotagedRacks = new Set();

  let currentPlan = "Assessing Target…";
  let planQueue = [];
  let plansUsed = 0;
  let lastPlanName = "";

  function postSlack(name, av, bg, text) {
    if (API.addSlackMessage) API.addSlackMessage(name, av, bg, text);
  }

  function updateThreatHud() {
    if (planBadge) planBadge.textContent = `🧠 Plan: ${currentPlan}`;
    if (threatCount) {
      threatCount.textContent = `Minions: ${activeMinions.length} • Illusions: ${activeIllusions.length} • Traps: ${activeTraps.length}`;
    }
  }

  function removeItem(arr, item) {
    const idx = arr.indexOf(item);
    if (idx !== -1) arr.splice(idx, 1);
  }

  // ==========================================
  // 1. WAVE 6+ MINION ARMY
  // ==========================================
  const MINION_DEFS = {
    pyro: { ico: "🔥", name: "Pyro Imp", hp: 40, cls: "mini-pyro", interval: 3600 },
    sab: { ico: "🛠️", name: "Saboteur Bot", hp: 45, cls: "mini-sab", interval: 4200 },
    heal: { ico: "💉", name: "Heal Gremlin", hp: 40, cls: "mini-heal", interval: 3800 }
  };

  function destroyMinion(m, defeated = true) {
    if (m.dead) return;
    m.dead = true;
    if (m.timer) clearInterval(m.timer);
    if (m.moveTimer) clearInterval(m.moveTimer);
    const r = m.el.getBoundingClientRect();
    m.el.remove();
    removeItem(activeMinions, m);
    updateThreatHud();
    if (defeated && r.width > 0) {
      API.spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 22, ["#facc15", "#a8ff35", "#38bdf8", "#ffffff"]);
      API.spawnFloatPop(r.left + r.width / 2, Math.max(80, r.top), "💥 +20 🪙!", "#a8ff35");
      API.playSound("boom");
      if (WALLET) WALLET.add("coins", 20);
      if (API.addGameScore) API.addGameScore(60);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "minion_defeated", kind: m.kind } }));
    }
  }

  function damageMinionObj(m, dmg, label = "BONK!", color = "#a8ff35") {
    if (!m || m.dead) return false;
    m.hp = Math.max(0, m.hp - dmg);
    const fill = m.el.querySelector(".minion-hp-fill");
    if (fill) fill.style.width = `${(m.hp / m.maxHp) * 100}%`;
    m.el.classList.add("minion-hit");
    setTimeout(() => m.el.classList.remove("minion-hit"), 160);
    const r = m.el.getBoundingClientRect();
    if (r.width > 0) API.spawnFloatPop(r.left + r.width / 2, Math.max(70, r.top), `-${dmg} ${label}`, color);
    if (m.hp <= 0) destroyMinion(m, true);
    return true;
  }

  function spawnMinion(kind = "pyro") {
    if (!minionLayer || !API.isGameActive() || activeMinions.length >= 3) return null;
    const def = MINION_DEFS[kind] || MINION_DEFS.pyro;
    const el = document.createElement("button");
    el.className = `greg-minion ${def.cls}`;
    const startX = 60 + Math.random() * Math.max(120, window.innerWidth - 220);
    const startY = 120 + Math.random() * Math.max(120, window.innerHeight - 280);
    el.style.left = `${startX}px`;
    el.style.top = `${startY}px`;
    el.innerHTML = `
      <span class="minion-ico">${def.ico}</span>
      <span class="minion-name">${def.name}</span>
      <div class="minion-hp"><div class="minion-hp-fill" style="width:100%"></div></div>
    `;

    const m = { kind, hp: def.hp, maxHp: def.hp, el, dead: false, timer: null, moveTimer: null };
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!API.isGameActive()) return;
      API.playSound("duck");
      damageMinionObj(m, API.getBonkDamage ? API.getBonkDamage() : 20, "BONK!", "#a8ff35");
    });

    minionLayer.appendChild(el);
    activeMinions.push(m);
    updateThreatHud();
    API.playSound("robot");

    m.moveTimer = setInterval(() => {
      if (m.dead || !API.isGameActive()) return;
      const nx = 40 + Math.random() * Math.max(120, window.innerWidth - 190);
      const ny = 100 + Math.random() * Math.max(120, window.innerHeight - 250);
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
    }, 2900);

    m.timer = setInterval(() => {
      if (m.dead || !API.isGameActive()) return;
      const mr = el.getBoundingClientRect();
      const mx = mr.left + mr.width / 2;
      const my = mr.top + mr.height / 2;

      if (kind === "pyro") {
        const targets = API.getVisibleTargetCards();
        const victim = targets[Math.floor(Math.random() * targets.length)];
        if (victim) {
          const vr = victim.getBoundingClientRect();
          const vx = vr.left + vr.width / 2;
          const vy = Math.max(95, Math.min(window.innerHeight - 85, vr.top + 30));
          API.drawLightning(mx, my, vx, vy, "#f97316");
          if (API.isFireproof && !API.isFireproof()) {
            victim.classList.add("on-fire");
            API.burningEls.add(victim);
          }
          if (API.damageSite) API.damageSite(3);
          API.spawnFloatPop(vx, vy - 12, "🔥 IMP SPARK!", "#fb923c");
        }
      } else if (kind === "sab") {
        if (WALLET && WALLET.spend("coins", 5)) {
          API.spawnFloatPop(mx, Math.max(75, my - 10), "-5 🪙 STOLEN!", "#38bdf8");
        } else if (API.damageSite) {
          API.damageSite(2);
        }
        if (Math.random() < 0.35 && activeTraps.length < 3) {
          spawnGregTrapElement();
        }
      } else if (kind === "heal") {
        const gr = API.getGregRect();
        API.drawLightning(mx, my, gr.left + gr.width / 2, gr.top + gr.height / 2, "#4ade80");
        if (API.healGreg) API.healGreg(12, "MINION HEAL!");
      }
    }, def.interval);

    return m;
  }

  function clearAllMinions() {
    while (activeMinions.length) destroyMinion(activeMinions[0], false);
  }

  // ==========================================
  // 2. ACTIVE ILLUSIONARY COPIES (0 REAL DMG!)
  // ==========================================
  function removeIllusion(ill, busted = false) {
    if (ill.dead) return;
    ill.dead = true;
    if (ill.moveTimer) clearInterval(ill.moveTimer);
    if (ill.expireTimer) clearTimeout(ill.expireTimer);
    const r = ill.el.getBoundingClientRect();
    ill.el.remove();
    removeItem(activeIllusions, ill);
    updateThreatHud();
    if (busted && r.width > 0) {
      API.spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 18, ["#c084fc", "#f3e8ff", "#7e22ce"]);
      API.spawnFloatPop(r.left + r.width / 2, Math.max(80, r.top), "💨 JUST AN ILLUSION!", "#c084fc");
      API.playSound("duck");
      if (API.addGameScore) API.addGameScore(15);
      if (API.setGregBubble) API.setGregBubble("HEHE WRONG ONE!");
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "illusion_busted" } }));
    }
  }

  function spawnIllusions(count = 2) {
    if (!cloneLayer || !API.isGameActive()) return;
    const toMake = Math.min(count, 3 - activeIllusions.length);
    if (toMake <= 0) return;

    const fakeLines = ["FIREBALL!!", "HAMMER TIME!", "CATCH ME!", "I'M REAL!", "BOO!!"];
    for (let i = 0; i < toMake; i++) {
      const el = document.createElement("button");
      el.className = "greg-illusion";
      el.style.left = `${60 + Math.random() * Math.max(140, window.innerWidth - 220)}px`;
      el.style.top = `${110 + Math.random() * Math.max(140, window.innerHeight - 280)}px`;
      el.innerHTML = `
        <span class="illu-bubble">${fakeLines[Math.floor(Math.random() * fakeLines.length)]}</span>
        <span class="illu-sprite">${API.getGameWave() >= 4 ? "👹" : "😈"}</span>
        <span class="illu-tag">BONK ME?</span>
      `;
      const ill = { el, dead: false, moveTimer: null, expireTimer: null };
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        removeIllusion(ill, true);
      });
      cloneLayer.appendChild(el);
      activeIllusions.push(ill);
      updateThreatHud();

      // Harmless fake attack every 1.9s!
      ill.moveTimer = setInterval(() => {
        if (ill.dead || !API.isGameActive()) return;
        el.style.left = `${50 + Math.random() * Math.max(140, window.innerWidth - 200)}px`;
        el.style.top = `${100 + Math.random() * Math.max(140, window.innerHeight - 260)}px`;
        const targets = API.getVisibleTargetCards();
        const victim = targets[Math.floor(Math.random() * targets.length)];
        if (!victim) return;
        const ir = el.getBoundingClientRect();
        const vr = victim.getBoundingClientRect();
        const sx = ir.left + ir.width / 2;
        const sy = ir.top + ir.height / 2;
        const dx = vr.left + vr.width / 2;
        const dy = Math.max(95, Math.min(window.innerHeight - 85, vr.top + 30));
        const bub = el.querySelector(".illu-bubble");
        if (bub) bub.textContent = fakeLines[Math.floor(Math.random() * fakeLines.length)];

        if (Math.random() < 0.5) {
          const orb = document.createElement("div");
          orb.className = "phantom-orb";
          orb.style.left = `${sx}px`;
          orb.style.top = `${sy}px`;
          orb.style.setProperty("--px", `${dx - sx}px`);
          orb.style.setProperty("--py", `${dy - sy}px`);
          document.body.appendChild(orb);
          setTimeout(() => {
            orb.remove();
            if (!API.isGameActive()) return;
            victim.classList.add("phantom-jiggle");
            setTimeout(() => victim.classList.remove("phantom-jiggle"), 420);
            API.spawnFloatPop(dx, dy - 14, "💨 FAKE FIREBALL (0 DMG)!", "#d8b4fe");
          }, 500);
        } else {
          API.drawLightning(sx, sy, dx, dy, "#a855f7");
          API.spawnFloatPop(dx, dy - 14, "👻 ILLUSION ZAP (0 DMG)!", "#d8b4fe");
        }
      }, 1900);

      ill.expireTimer = setTimeout(() => removeIllusion(ill, false), 8500);
    }
  }

  function clearAllIllusions() {
    let n = 0;
    while (activeIllusions.length) {
      removeIllusion(activeIllusions[0], false);
      n += 1;
    }
    return n;
  }

  // ==========================================
  // 3. DECEPTIVE TRAP BUTTONS ("DESTROY GREG")
  // ==========================================
  const TRAP_TEMPLATES = [
    {
      label: "💥 INSTANTLY DESTROY GREG (-999 HP)",
      fine: "*Definitely not written by Greg in giant purple crayon.",
      spring: () => {
        if (API.healGreg) API.healGreg(35, "BAITED!");
        if (API.buffGregNextAttack) API.buffGregNextAttack(1.8);
        API.launchConfetti(35);
        postSlack("Greg (Boss)", "GR", "#9333ea", "LMAO they actually clicked 'DESTROY GREG'! Thanks for the +35 HP!");
        API.showToast("🤡 BAITED! That healed Greg +35 HP & buffed his next attack!");
      }
    },
    {
      label: "🆓 CLAIM FREE +500 GOONCOINS",
      fine: "*Terms: we quietly take 15 coins and supercharge Greg instead.",
      spring: () => {
        if (WALLET) WALLET.spend("coins", 15);
        if (API.buffGregNextAttack) API.buffGregNextAttack(1.9);
        API.showToast("🤡 YOINK! Greg stole 15 🪙 & powered up 1.9×!");
      }
    },
    {
      label: "🛡️ ACTIVATE MEGA-SHIELD NOW",
      fine: "*Side effect: summons 2 suspiciously purple clones.",
      spring: () => {
        spawnIllusions(2);
        if (API.healGreg) API.healGreg(15, "FAKE SHIELD!");
        API.showToast("🤡 Oh no — that spawned 2 Illusionary Gregs!");
      }
    },
    {
      label: "🔨 1-CLICK WIN THIS WAVE",
      fine: "*Valid only in Greg's imagination. May cause earthquakes.",
      spring: () => {
        if (API.healGreg) API.healGreg(25, "LOL NOPE!");
        API.triggerQuake();
        API.showToast("🤡 Nice try! Greg healed +25 HP & shook the page!");
      }
    },
    {
      label: "🦸 SUPERCHARGE PORK BOY",
      fine: "*Actually tosses Pork Boy a squeaky distraction toy.",
      spring: () => {
        if (window.GoonPorkBoy && window.GoonPorkBoy.stun) window.GoonPorkBoy.stun(3200);
        if (API.buffGregNextAttack) API.buffGregNextAttack(1.7);
        API.showToast("🤡 Distracted Pork Boy for 3.2s & buffed Greg 1.7×!");
      }
    }
  ];

  function removeTrap(t) {
    if (t.done) return;
    t.done = true;
    if (t.expireTimer) clearTimeout(t.expireTimer);
    t.el.remove();
    removeItem(activeTraps, t);
    updateThreatHud();
  }

  function disarmTrapObj(t, source = "manual") {
    if (!t || t.done) return false;
    const r = t.el.getBoundingClientRect();
    removeTrap(t);
    if (WALLET) WALLET.add("coins", 25);
    API.playSound("levelup");
    if (r.width > 0) API.spawnFloatPop(r.left + r.width / 2, Math.max(80, r.top), "✂️ TRAP DISARMED +25 🪙!", "#38bdf8");
    API.hitGreg(15, "BACKFIRE!", "#38bdf8");
    if (source === "manual") API.showToast("✂️ Smart move! Disarmed Greg's trap (+25 🪙 & -15 HP to Greg).");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_trap_disarmed", source } }));
    return true;
  }

  function spawnGregTrapElement() {
    if (!trapLayer || !API.isGameActive() || activeTraps.length >= 3) return null;
    const tpl = TRAP_TEMPLATES[Math.floor(Math.random() * TRAP_TEMPLATES.length)];
    const el = document.createElement("div");
    el.className = "greg-trap-el";
    el.style.left = `${Math.max(24, Math.min(window.innerWidth - 285, 60 + Math.random() * Math.max(80, window.innerWidth - 360)))}px`;
    el.style.top = `${Math.max(100, Math.min(window.innerHeight - 170, 120 + Math.random() * Math.max(80, window.innerHeight - 320)))}px`;
    el.innerHTML = `
      <div class="trap-head">
        <span>⚠️ SPECIAL BUTTON</span>
        <button class="trap-disarm-btn" title="Safely disarm for +25 GoonCoins">🗑️ Disarm</button>
      </div>
      <button class="trap-main-btn">${tpl.label}</button>
      <small class="trap-fine">${tpl.fine}</small>
    `;

    const t = { el, done: false, expireTimer: null };
    el.querySelector(".trap-main-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      removeTrap(t);
      API.playSound("trombone");
      tpl.spring();
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_trap_triggered" } }));
    });
    el.querySelector(".trap-disarm-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      disarmTrapObj(t, "manual");
    });

    trapLayer.appendChild(el);
    activeTraps.push(t);
    updateThreatHud();
    t.expireTimer = setTimeout(() => removeTrap(t), 12000);
    return t;
  }

  function clearAllTraps() {
    while (activeTraps.length) removeTrap(activeTraps[0]);
  }

  // ==========================================
  // 4. SITE HIJACK ACTIONS (Cross-Website!)
  // ==========================================
  function hijackSite() {
    const roll = Math.random();
    if (roll < 0.25) {
      API.pushStock(-110, "📉 Greg hacked the ticker & shorted $GOON!");
      API.setGregBubble("📉 SHORTING $GOON!");
      postSlack("Greg (Boss)", "GR", "#9333ea", "Just shorted $GOON into the basement. Very bullish for chaos.");
      API.showToast("📉 Greg hijacked $GOON stock (-$110)!");
    } else if (roll < 0.5 && window.GoonBunker && window.GoonBunker.addTemp) {
      window.GoonBunker.addTemp(42);
      API.setGregBubble("🔥 BURNING MARK'S BRISKET!");
      postSlack("Mark Pork", "MP", "#a8ff35", "WHO CRANKED MY SMOKER UP +42°F?! GREG!!");
      API.showToast("🔥 Greg sabotaged Mark Pork's smoker (+42°F)!");
    } else if (roll < 0.75) {
      const onRacks = [...document.querySelectorAll(".rack-switch.on")];
      if (onRacks.length > 0) {
        const pick = onRacks[Math.floor(Math.random() * onRacks.length)];
        pick.classList.remove("on");
        const rid = pick.dataset.rack;
        sabotagedRacks.add(rid);
        const rackLog = document.getElementById("rackLog");
        if (rackLog) rackLog.textContent = `> [GREG] Unplugged RACK 0${rid}! Flip it back ON to shock him!`;
        API.setGregBubble(`🔌 UNPLUGGED RACK 0${rid}!`);
        API.showToast(`🔌 Greg unplugged Server Rack 0${rid}! Flip it back ON to counter!`);
      } else {
        API.pushStock(-80, "📉 Greg poked the unplugged server racks!");
        API.setGregBubble("🔌 WHERE'S THE POWER?!");
      }
    } else {
      const cls = Math.random() < 0.5 ? "tilt-mode" : "drunk-mode";
      document.body.classList.add(cls);
      API.setGregBubble("🌀 WHOA, WOBBLY CSS!");
      postSlack("Greg (Boss)", "GR", "#9333ea", "I gently tilted the entire website. You're welcome.");
      setTimeout(() => document.body.classList.remove(cls), 4000);
    }
    API.playSound("siren");
  }

  // ==========================================
  // 5. TACTICAL STRATEGY BRAIN
  // ==========================================
  function pickNextPlan(ctx) {
    let name = "";
    let queue = [];

    if (ctx.wave >= 6 && activeMinions.length < 2) {
      name = "👑 Minion Overlord";
      queue = ["spawn_minion", "trap", "teleport_strike"];
    } else if (ctx.shieldActive) {
      name = "🎭 Bait & Switch";
      queue = ["illusions", "trap"];
    } else if (ctx.porkBoyActive && Math.random() < 0.48) {
      name = "🛡️ Anti-Pork Boy Protocol";
      queue = ["throw", "trap", "freeze"];
    } else if (ctx.fireproofMode && Math.random() < 0.45) {
      name = "💥 Anti-Fireproof Pivot";
      API.setGregBubble("FIREPROOF?! SWITCHING TO SHATTER!");
      queue = ["shatter", "stealslam", "trap"];
    } else {
      const choices = [
        { name: "🎭 Bait & Switch", queue: ["illusions", "trap", "teleport_strike"] },
        { name: "💻 Full-Site Hijack", queue: ["hijack_site", "trap", "lightning"] },
        { name: "🔥 Scorched Earth", queue: ["fireball", "shatter", "vortex"] }
      ].filter((c) => c.name !== lastPlanName);
      const pick = choices[Math.floor(Math.random() * choices.length)];
      name = pick.name;
      queue = pick.queue;
    }

    currentPlan = name;
    lastPlanName = name;
    planQueue = queue;
    plansUsed += 1;
    updateThreatHud();
  }

  function chooseStrategicAction(ctx) {
    if (planQueue.length === 0) pickNextPlan(ctx);
    const step = planQueue.shift();
    updateThreatHud();

    if (step === "spawn_minion") {
      const kind = ctx.gregHp < ctx.gregMaxHp * 0.65 ? "heal" : (Math.random() < 0.5 ? "pyro" : "sab");
      spawnMinion(kind);
      API.setGregBubble(`ARISE, ${MINION_DEFS[kind].name.toUpperCase()}!`);
      return { handled: true, siteDmg: 0 };
    }
    if (step === "illusions") {
      spawnIllusions(2);
      API.setGregBubble("👻 TRY FINDING THE REAL ME!");
      API.playSound("siren");
      return { handled: true, siteDmg: 0 };
    }
    if (step === "trap") {
      spawnGregTrapElement();
      API.setGregBubble("🎁 CLICK MY 'HELPFUL' BUTTON!");
      API.playSound("duck");
      return { handled: true, siteDmg: 0 };
    }
    if (step === "hijack_site") {
      hijackSite();
      return { handled: true, siteDmg: 3 };
    }
    if (step === "teleport_strike") {
      const nx = 40 + Math.random() * Math.max(120, window.innerWidth - 200);
      const ny = 100 + Math.random() * Math.max(120, window.innerHeight - 260);
      API.setGregPos(nx, ny);
      return { handled: false, attackType: ctx.fireproofMode ? "shatter" : "fireball" };
    }
    return { handled: false, attackType: step };
  }

  // ==========================================
  // 6. CROSS-WEBSITE COUNTER-ATTACKS VS GREG!
  // ==========================================
  document.getElementById("pivotBtn")?.addEventListener("click", () => {
    if (!API.isGameActive()) return;
    const gr = API.getGregRect();
    API.drawLightning(window.innerWidth - 110, 42, gr.left + gr.width / 2, gr.top + gr.height / 2, "#a8ff35");
    API.hitGreg(20, "🚀 PIVOT STRIKE!", "#a8ff35");
  });

  document.getElementById("forceBlinkBtn")?.addEventListener("click", () => {
    if (!API.isGameActive()) return;
    const eye = document.getElementById("porkEyesSvg");
    const er = eye ? eye.getBoundingClientRect() : { left: window.innerWidth / 2, top: 200, width: 100, height: 60 };
    const gr = API.getGregRect();
    API.drawLightning(er.left + er.width / 2, Math.max(80, er.top + er.height / 2), gr.left + gr.width / 2, gr.top + gr.height / 2, "#38bdf8");
    API.hitGreg(15, "👁️ BLINK BEAM!", "#38bdf8");
  });

  document.getElementById("resetChaosBtn")?.addEventListener("click", () => {
    document.body.classList.remove("tilt-mode", "drunk-mode");
    if (!API.isGameActive()) return;
    API.hitGreg(10, "🌙 DARK PURGE!", "#c084fc");
  });

  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};
    if (d.type === "rack_flipped" && sabotagedRacks.has(d.rack)) {
      sabotagedRacks.delete(d.rack);
      if (API.isGameActive()) {
        API.hitGreg(20, "⚡ RACK REBOOT!", "#facc15");
        API.showToast(`⚡ Countered Greg's sabotage on Rack 0${d.rack}! (-20 HP)`);
      }
    }
  });

  // ==========================================
  // 7. WAVE LIFECYCLE & PUBLIC BRIDGE
  // ==========================================
  function onWaveStart(wave) {
    clearAllMinions();
    clearAllIllusions();
    clearAllTraps();
    sabotagedRacks.clear();
    planQueue = [];
    plansUsed = 0;
    currentPlan = wave >= 6 ? "👑 Minion Overlord" : "Assessing Target…";
    updateThreatHud();

    if (wave >= 6) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "wave6_reached", wave } }));
      postSlack("Greg (Boss)", "GR", "#9333ea", `WAVE ${wave} STARTED. Summoning my Minion Army!!`);
      API.showToast(`👑 WAVE ${wave}: Greg summoned his Minion Army!`);
      spawnMinion("heal");
      spawnMinion("pyro");
      if (wave >= 7) spawnMinion("sab");
    }
  }

  function onBattleEnd(won) {
    const used = plansUsed;
    clearAllMinions();
    clearAllIllusions();
    clearAllTraps();
    sabotagedRacks.clear();
    document.body.classList.remove("tilt-mode", "drunk-mode");
    planQueue = [];
    currentPlan = "Standing By";
    updateThreatHud();
    if (won && used >= 2) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "outsmarted_greg" } }));
    }
  }

  window.GoonGregAI = {
    chooseStrategicAction,
    onWaveStart,
    onBattleEnd,
    damageFirstMinion: (dmg, label = "VISOR!", color = "#38bdf8") => {
      if (activeMinions.length === 0) return null;
      const target = activeMinions[0];
      const r = target.el.getBoundingClientRect();
      damageMinionObj(target, dmg, label, color);
      return r;
    },
    clearOneIllusion: () => {
      if (activeIllusions.length === 0) return null;
      const ill = activeIllusions[0];
      const r = ill.el.getBoundingClientRect();
      removeIllusion(ill, true);
      return r;
    },
    clearAllIllusions,
    disarmOneTrap: () => {
      if (activeTraps.length === 0) return null;
      const t = activeTraps[0];
      const r = t.el.getBoundingClientRect();
      disarmTrapObj(t, "porkboy");
      return r;
    },
    getThreatSummary: () => ({
      plan: currentPlan,
      minions: activeMinions.length,
      illusions: activeIllusions.length,
      traps: activeTraps.length
    }),
    spawnMinion,
    spawnIllusions,
    spawnGregTrapElement
  };
})();
