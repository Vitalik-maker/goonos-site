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
  // 1. WAVE 6+ MINION ARMY (Custom SVG Characters!)
  // ==========================================
  const MINION_SVGS = {
    pyro: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <g class="imp-wing-l"><path d="M28 54 Q6 36 4 58 Q16 62 10 74 Q22 70 28 74 Z" fill="#7c2d12" stroke="#f97316" stroke-width="2"/></g>
      <g class="imp-wing-r"><path d="M72 54 Q94 36 96 58 Q84 62 90 74 Q78 70 72 74 Z" fill="#7c2d12" stroke="#f97316" stroke-width="2"/></g>
      <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
      <path d="M32 52 C32 42,68 42,68 52 L72 82 C72 89,28 89,28 82 Z" fill="#9a3412" stroke="#431407" stroke-width="2.5"/>
      <text x="50" y="72" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900" font-family="sans-serif">IMP</text>
      <path d="M38 26 Q30 8 40 6 Q44 14 46 24 Z" fill="#facc15" stroke="#713f12" stroke-width="2"/>
      <path d="M62 26 Q70 8 60 6 Q56 14 54 24 Z" fill="#facc15" stroke="#713f12" stroke-width="2"/>
      <path d="M32 34 Q36 16 48 22 Q54 12 60 22 Q70 18 68 34 Z" fill="#f97316"/>
      <circle cx="50" cy="38" r="19" fill="#ea580c" stroke="#431407" stroke-width="2.5"/>
      <ellipse cx="42" cy="36" rx="5" ry="6" fill="#fef08a" stroke="#431407" stroke-width="1.5"/>
      <ellipse cx="58" cy="36" rx="5" ry="6" fill="#fef08a" stroke="#431407" stroke-width="1.5"/>
      <circle cx="43" cy="37" r="2.2" fill="#dc2626"/>
      <circle cx="57" cy="37" r="2.2" fill="#dc2626"/>
      <path d="M39 47 Q50 55 61 47 Q50 50 39 47 Z" fill="#431407"/>
      <path d="M44 48 L46 52 L48 48 M52 48 L54 52 L56 48" fill="#fff"/>
      <line x1="72" y1="68" x2="86" y2="30" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
      <circle class="mini-orb" cx="86" cy="24" r="9" fill="#f97316" stroke="#fef08a" stroke-width="2"/>
    </svg>`,
    sab: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <line x1="50" y1="18" x2="50" y2="8" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <circle class="bot-ant" cx="50" cy="7" r="5" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>
      <g class="bot-jet">
        <polygon points="34,82 40,98 46,82" fill="#38bdf8"/>
        <polygon points="54,82 60,98 66,82" fill="#38bdf8"/>
      </g>
      <g class="bot-arm-l">
        <path d="M26 54 Q12 58 10 42" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
        <path d="M4 38 L10 44 L16 38" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <g class="bot-arm-r">
        <path d="M74 54 Q88 58 90 42" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
        <path d="M84 38 L90 44 L96 38" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <rect x="24" y="24" width="52" height="58" rx="16" fill="#334155" stroke="#38bdf8" stroke-width="2.5"/>
      <rect x="30" y="34" width="40" height="20" rx="8" fill="#020617" stroke="#7dd3fc" stroke-width="1.8"/>
      <rect class="bot-eye" x="35" y="40" width="30" height="8" rx="4" fill="#38bdf8"/>
      <circle cx="40" cy="66" r="4" fill="#facc15"/>
      <circle cx="50" cy="66" r="4" fill="#a855f7"/>
      <circle cx="60" cy="66" r="4" fill="#22c55e"/>
    </svg>`,
    heal: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
      <path d="M30 48 C30 34,70 34,70 48 L76 84 C76 91,24 91,24 84 Z" fill="#15803d" stroke="#052e16" stroke-width="2.5"/>
      <rect x="46" y="60" width="8" height="20" rx="2" fill="#f8fafc"/>
      <rect x="40" y="66" width="20" height="8" rx="2" fill="#f8fafc"/>
      <path d="M28 40 Q50 8 72 40 Z" fill="#16a34a" stroke="#052e16" stroke-width="2.5"/>
      <circle cx="50" cy="39" r="16" fill="#dcfce7" stroke="#14532d" stroke-width="2"/>
      <ellipse cx="43" cy="39" rx="4" ry="5" fill="#22c55e"/>
      <ellipse cx="57" cy="39" rx="4" ry="5" fill="#22c55e"/>
      <circle cx="43" cy="38" r="1.6" fill="#fff"/>
      <circle cx="57" cy="38" r="1.6" fill="#fff"/>
      <path d="M44 48 Q50 52 56 48" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round"/>
      <g class="heal-staff">
        <line x1="78" y1="84" x2="84" y2="28" stroke="#713f12" stroke-width="4" stroke-linecap="round"/>
        <polygon points="84,12 93,24 84,36 75,24" fill="#4ade80" stroke="#dcfce7" stroke-width="1.8"/>
      </g>
    </svg>`,
    frost: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
      <path d="M30 50 C30 38,70 38,70 50 L74 84 C74 91,26 91,26 84 Z" fill="#0369a1" stroke="#e0f2fe" stroke-width="2.2"/>
      <path d="M34 52 Q50 62 66 52 L64 60 Q50 68 36 60 Z" fill="#7dd3fc"/>
      <polygon points="36,28 28,6 44,20" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <polygon points="64,28 72,6 56,20" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
      <circle cx="50" cy="39" r="18" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2.2"/>
      <ellipse cx="42" cy="37" rx="5" ry="6" fill="#e0f2fe"/>
      <ellipse cx="58" cy="37" rx="5" ry="6" fill="#e0f2fe"/>
      <circle cx="43" cy="38" r="2.2" fill="#0c4a6e"/>
      <circle cx="57" cy="38" r="2.2" fill="#0c4a6e"/>
      <g class="frost-staff">
        <line x1="78" y1="84" x2="84" y2="26" stroke="#bae6fd" stroke-width="4" stroke-linecap="round"/>
        <polygon points="84,8 92,24 84,34 76,24" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.8"/>
      </g>
    </svg>`,
    bomber: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
      <g class="bomb-pack">
        <rect x="20" y="42" width="12" height="32" rx="4" fill="#dc2626" stroke="#fef08a" stroke-width="1.8"/>
        <circle cx="26" cy="48" r="3" fill="#fef08a"/>
      </g>
      <path d="M32 50 C32 40,68 40,68 50 L72 82 C72 89,28 89,28 82 Z" fill="#b45309" stroke="#451a03" stroke-width="2.5"/>
      <text x="50" y="72" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="900" font-family="sans-serif">TNT</text>
      <circle cx="50" cy="38" r="18" fill="#f59e0b" stroke="#451a03" stroke-width="2.5"/>
      <rect x="31" y="28" width="38" height="14" rx="7" fill="#1e293b" stroke="#fef08a" stroke-width="2"/>
      <circle cx="42" cy="35" r="5" fill="#fef08a"/>
      <circle cx="58" cy="35" r="5" fill="#fef08a"/>
      <circle cx="42" cy="35" r="2" fill="#dc2626"/>
      <circle cx="58" cy="35" r="2" fill="#dc2626"/>
      <circle cx="80" cy="56" r="11" fill="#0f172a" stroke="#f97316" stroke-width="2"/>
      <path d="M84 46 Q92 38 88 30" fill="none" stroke="#fef08a" stroke-width="2.5"/>
      <circle cx="88" cy="28" r="4" fill="#ef4444"/>
    </svg>`,
    vamp: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <g class="vamp-wing-l"><path d="M28 52 Q4 28 2 56 Q16 62 8 78 Q22 72 28 76 Z" fill="#450a0a" stroke="#ef4444" stroke-width="2"/></g>
      <g class="vamp-wing-r"><path d="M72 52 Q96 28 98 56 Q84 62 92 78 Q78 72 72 76 Z" fill="#450a0a" stroke="#ef4444" stroke-width="2"/></g>
      <ellipse cx="50" cy="96" rx="22" ry="6" fill="rgba(0,0,0,0.4)"/>
      <path d="M28 46 L50 34 L72 46 L68 58 L32 58 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="2"/>
      <path d="M32 52 C32 42,68 42,68 52 L72 86 C72 92,28 92,28 86 Z" fill="#1e1b4b" stroke="#ef4444" stroke-width="2.2"/>
      <circle cx="50" cy="37" r="17" fill="#581c87" stroke="#ef4444" stroke-width="2"/>
      <ellipse cx="42" cy="35" rx="4.5" ry="5.5" fill="#fecaca"/>
      <ellipse cx="58" cy="35" rx="4.5" ry="5.5" fill="#fecaca"/>
      <circle cx="43" cy="36" r="2.2" fill="#dc2626"/>
      <circle cx="57" cy="36" r="2.2" fill="#dc2626"/>
      <path d="M40 46 Q50 52 60 46" fill="none" stroke="#1e1b4b" stroke-width="2"/>
      <polygon points="43,46 45,54 47,46" fill="#fff"/>
      <polygon points="53,46 55,54 57,46" fill="#fff"/>
    </svg>`,
    nullbot: `<svg viewBox="0 0 100 106" width="86" height="92" aria-hidden="true">
      <ellipse cx="50" cy="96" rx="24" ry="6" fill="rgba(0,0,0,0.45)"/>
      <ellipse class="null-ring" cx="50" cy="52" rx="40" ry="14" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="7 5"/>
      <rect x="26" y="34" width="48" height="50" rx="14" fill="#18181b" stroke="#a855f7" stroke-width="2.6"/>
      <path d="M26 36 L14 20 L34 26 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="1.8"/>
      <path d="M74 36 L86 20 L66 26 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="1.8"/>
      <circle cx="50" cy="52" r="14" fill="#09090b" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="40" y1="62" x2="60" y2="42" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="36" y="72" width="28" height="7" rx="3" fill="#c084fc"/>
    </svg>`
  };

  function getIllusionSvg() {
    const wave = API.getGameWave ? API.getGameWave() : 1;
    const accent = wave >= 4 ? "#f472b6" : "#c084fc";
    return `<svg viewBox="0 0 120 132" width="96" height="106" aria-hidden="true">
      <path d="M32 62 C32 48,88 48,88 62 L92 106 Q78 96 68 108 Q60 96 50 108 Q38 96 28 106 Z" fill="rgba(126,34,206,0.58)" stroke="${accent}" stroke-width="2.5" stroke-dasharray="5 3"/>
      <path d="M38 30 Q26 10 36 6 Q42 16 46 28 Z" fill="rgba(250,204,21,0.72)" stroke="${accent}" stroke-width="1.8"/>
      <path d="M82 30 Q94 10 84 6 Q78 16 74 28 Z" fill="rgba(250,204,21,0.72)" stroke="${accent}" stroke-width="1.8"/>
      <ellipse cx="60" cy="44" rx="26" ry="22" fill="rgba(147,51,234,0.62)" stroke="${accent}" stroke-width="2.5"/>
      <ellipse cx="50" cy="42" rx="6" ry="7" fill="rgba(243,232,255,0.88)"/>
      <ellipse cx="70" cy="42" rx="6" ry="7" fill="rgba(243,232,255,0.88)"/>
      <circle cx="51" cy="43" r="2.8" fill="#7e22ce"/>
      <circle cx="69" cy="43" r="2.8" fill="#7e22ce"/>
      <path d="M46 56 Q60 66 74 56" fill="none" stroke="#f3e8ff" stroke-width="2.5" stroke-linecap="round"/>
      <text x="60" y="84" text-anchor="middle" fill="#e9d5ff" font-size="13" font-weight="900" font-family="sans-serif">?</text>
      <rect x="92" y="18" width="6" height="48" rx="3" fill="rgba(192,132,252,0.7)"/>
      <rect x="78" y="10" width="34" height="16" rx="4" fill="rgba(126,34,206,0.75)" stroke="${accent}" stroke-width="2"/>
    </svg>`;
  }

  const MINION_DEFS = {
    pyro: { ico: "🔥", name: "Pyro Imp", hp: 40, cls: "mini-pyro", interval: 6200 },
    sab: { ico: "🛠️", name: "Saboteur Bot", hp: 45, cls: "mini-sab", interval: 7200 },
    heal: { ico: "💉", name: "Heal Gremlin", hp: 40, cls: "mini-heal", interval: 6500 },
    frost: { ico: "❄️", name: "Frost Gremlin", hp: 50, cls: "mini-frost", interval: 6600 },
    bomber: { ico: "💣", name: "Popup Bomber", hp: 45, cls: "mini-bomber", interval: 7000 },
    vamp: { ico: "🧛", name: "Equity Vampire", hp: 55, cls: "mini-vamp", interval: 6400 },
    nullbot: { ico: "🚫", name: "Pork Nullifier", hp: 65, cls: "mini-nullbot", interval: 6200 }
  };
  const CUSTOM_MINION_FNS = {};

  let gregBarrierCharges = 0;
  let gregMirrorUntil = 0;

  function getMaxMinions(wave) {
    if (wave >= 10) return 5;
    if (wave >= 8) return 4;
    if (wave >= 7) return 3;
    return 2;
  }

  function syncGregAuraClasses() {
    const gel = API.getGregEl ? API.getGregEl() : null;
    if (!gel) return;
    gel.classList.toggle("greg-barrier-on", gregBarrierCharges > 0);
    gel.classList.toggle("greg-mirror-on", Date.now() < gregMirrorUntil);
  }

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
      const reward = m.elite ? 35 : 20;
      API.spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 22, ["#facc15", "#a8ff35", "#38bdf8", "#ffffff"]);
      API.spawnFloatPop(r.left + r.width / 2, Math.max(80, r.top), `💥 +${reward} 🪙!`, m.elite ? "#facc15" : "#a8ff35");
      API.playSound("boom");
      if (WALLET) WALLET.add("coins", reward);
      if (API.addGameScore) API.addGameScore(m.elite ? 110 : 60);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "minion_defeated", kind: m.kind, elite: !!m.elite } }));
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

  function spawnMinion(kind = "pyro", elite = false) {
    const wave = API.getGameWave();
    const maxM = getMaxMinions(wave);
    if (!minionLayer || !API.isGameActive() || activeMinions.length >= maxM) return null;
    const def = MINION_DEFS[kind] || MINION_DEFS.pyro;
    const isElite = elite || (wave >= 8 && Math.random() < 0.45);
    const maxHp = Math.round(def.hp * (isElite ? 1.45 : 1));
    const el = document.createElement("button");
    el.className = `greg-minion ${def.cls}${isElite ? " minion-elite" : ""}`;
    const startX = 60 + Math.random() * Math.max(120, window.innerWidth - 220);
    const startY = 120 + Math.random() * Math.max(120, window.innerHeight - 280);
    el.style.left = `${startX}px`;
    el.style.top = `${startY}px`;
    el.innerHTML = `
      <span class="minion-svg-wrap">${MINION_SVGS[kind] || MINION_SVGS.pyro}</span>
      <span class="minion-name">${isElite ? "👑 " : ""}${def.name}</span>
      <div class="minion-hp"><div class="minion-hp-fill" style="width:100%"></div></div>
    `;

    const m = { kind, elite: isElite, hp: maxHp, maxHp, el, dead: false, alt: false, timer: null, moveTimer: null };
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
    }, 4800);

    m.timer = setInterval(() => {
      if (m.dead || !API.isGameActive()) return;
      el.classList.add("minion-acting");
      setTimeout(() => el.classList.remove("minion-acting"), 450);
      m.alt = !m.alt;
      const mr = el.getBoundingClientRect();
      const mx = mr.left + mr.width / 2;
      const my = mr.top + mr.height / 2;
      const pbActive = !!(window.GoonPorkBoy && window.GoonPorkBoy.isActive());

      if (kind === "pyro") {
        if (m.alt && pbActive && window.GoonPorkBoy.damagePorkBoy) {
          const pr = window.GoonPorkBoy.getRect();
          API.drawLightning(mx, my, pr.left + pr.width / 2, pr.top + pr.height / 2, "#f97316");
          window.GoonPorkBoy.damagePorkBoy(10, "IMP FIRE!");
        } else {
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
            if (API.damageSite) API.damageSite(m.alt ? 4 : 3);
            API.spawnFloatPop(vx, vy - 12, m.alt ? "🔥 CINDER VOLLEY!" : "🔥 IMP SPARK!", "#fb923c");
          }
        }
      } else if (kind === "sab") {
        if (m.alt) {
          const targets = API.getVisibleTargetCards();
          const victim = targets[Math.floor(Math.random() * targets.length)];
          if (victim) {
            victim.classList.add("glitch-card");
            const vr = victim.getBoundingClientRect();
            API.drawLightning(mx, my, vr.left + vr.width / 2, Math.max(95, vr.top + 30), "#38bdf8");
            API.spawnFloatPop(vr.left + vr.width / 2, Math.max(90, vr.top + 16), "💻 GLITCH BEAM!", "#38bdf8");
          }
          API.pushStock(-35, "🛠️ Saboteur Bot glitched $GOON!");
        } else {
          if (WALLET && WALLET.spend("coins", 5)) {
            API.spawnFloatPop(mx, Math.max(75, my - 10), "-5 🪙 STOLEN!", "#38bdf8");
          } else if (API.damageSite) {
            API.damageSite(2);
          }
          if (Math.random() < 0.35 && activeTraps.length < 2) {
            spawnGregTrapElement();
          }
        }
      } else if (kind === "heal") {
        if (m.alt) {
          const injured = activeMinions.find((o) => o !== m && !o.dead && o.hp < o.maxHp);
          if (injured) {
            injured.hp = Math.min(injured.maxHp, injured.hp + 15);
            const f = injured.el.querySelector(".minion-hp-fill");
            if (f) f.style.width = `${(injured.hp / injured.maxHp) * 100}%`;
            const ir = injured.el.getBoundingClientRect();
            API.drawLightning(mx, my, ir.left + ir.width / 2, ir.top + ir.height / 2, "#4ade80");
            API.spawnFloatPop(ir.left + ir.width / 2, Math.max(75, ir.top), "+15 💚 HEAL!", "#4ade80");
          } else {
            m.hp = Math.min(m.maxHp, m.hp + 10);
            const f = m.el.querySelector(".minion-hp-fill");
            if (f) f.style.width = `${(m.hp / m.maxHp) * 100}%`;
            if (API.healGreg) API.healGreg(8, "PULSE HEAL!");
          }
        } else {
          const gr = API.getGregRect();
          API.drawLightning(mx, my, gr.left + gr.width / 2, gr.top + gr.height / 2, "#4ade80");
          if (API.healGreg) API.healGreg(12, "MINION HEAL!");
        }
      } else if (kind === "frost") {
        if (m.alt && pbActive && window.GoonPorkBoy.damagePorkBoy) {
          const pr = window.GoonPorkBoy.getRect();
          API.drawLightning(mx, my, pr.left + pr.width / 2, pr.top + pr.height / 2, "#7dd3fc");
          window.GoonPorkBoy.damagePorkBoy(12, "CHILL BLAST!");
        } else {
          const targets = API.getVisibleTargetCards();
          const victim = targets[Math.floor(Math.random() * targets.length)];
          if (victim) {
            const vr = victim.getBoundingClientRect();
            const vx = vr.left + vr.width / 2;
            const vy = Math.max(95, Math.min(window.innerHeight - 85, vr.top + 30));
            API.drawLightning(mx, my, vx, vy, "#7dd3fc");
            victim.classList.remove("on-fire");
            API.burningEls.delete(victim);
            victim.classList.add("frozen-card");
            victim.setAttribute("data-ice", "2");
            API.spawnExplosion(vx, vy, 14, ["#e0f2fe", "#7dd3fc", "#38bdf8"]);
            API.spawnFloatPop(vx, vy - 12, "❄️ FROSTBOLT!", "#7dd3fc");
            if (API.damageSite) API.damageSite(m.alt ? 4 : 3);
          }
        }
      } else if (kind === "bomber") {
        if (m.alt) {
          API.spawnShockwave(mx, my, "#f97316");
          API.triggerQuake();
          API.playSound("boom");
          API.spawnFloatPop(mx, Math.max(75, my - 10), "💣 BOOM!", "#facc15");
          if (API.damageSite) API.damageSite(4);
        } else {
          if (activeTraps.length < 2) spawnGregTrapElement();
          else API.spawnPrankPopup();
          API.spawnFloatPop(mx, Math.max(75, my - 10), "💣 AD BOMB!", "#facc15");
        }
      } else if (kind === "vamp") {
        if (m.alt && pbActive && window.GoonPorkBoy.damagePorkBoy) {
          const pr = window.GoonPorkBoy.getRect();
          API.drawLightning(mx, my, pr.left + pr.width / 2, pr.top + pr.height / 2, "#ef4444");
          window.GoonPorkBoy.damagePorkBoy(14, "SIPHON!");
          m.hp = Math.min(m.maxHp, m.hp + 12);
          const f = m.el.querySelector(".minion-hp-fill");
          if (f) f.style.width = `${(m.hp / m.maxHp) * 100}%`;
        } else {
          const targets = API.getVisibleTargetCards();
          const victim = targets[Math.floor(Math.random() * targets.length)];
          if (victim) {
            const vr = victim.getBoundingClientRect();
            API.drawLightning(mx, my, vr.left + vr.width / 2, Math.max(95, vr.top + 30), "#dc2626");
            API.spawnFloatPop(vr.left + vr.width / 2, Math.max(85, vr.top + 16), "🧛 LIFE DRAIN!", "#f87171");
          }
          if (API.damageSite) API.damageSite(4);
          if (API.healGreg) API.healGreg(m.alt ? 10 : 14, "DRAINED!");
        }
      } else if (kind === "nullbot") {
        if (m.alt) {
          gregBarrierCharges = Math.min(3, Math.max(gregBarrierCharges, 2));
          syncGregAuraClasses();
          const gr = API.getGregRect();
          API.spawnShockwave(gr.left + gr.width / 2, gr.top + gr.height / 2, "#c084fc");
          API.spawnFloatPop(gr.left + gr.width / 2, Math.max(75, gr.top), "🛡️ CHAOS BARRIER!", "#c084fc");
          API.playSound("levelup");
        } else if (pbActive && window.GoonPorkBoy) {
          const pr = window.GoonPorkBoy.getRect();
          API.drawLightning(mx, my, pr.left + pr.width / 2, pr.top + pr.height / 2, "#ef4444");
          if (window.GoonPorkBoy.damagePorkBoy) window.GoonPorkBoy.damagePorkBoy(16, "🚫 JAMMED!");
          if (window.GoonPorkBoy.stun) window.GoonPorkBoy.stun(2600);
        } else if (API.damageSite) {
          API.damageSite(4);
        }
      } else if (CUSTOM_MINION_FNS[kind]) {
        CUSTOM_MINION_FNS[kind]({ m, mx, my, pbActive, API, WALLET, activeMinions, damageMinionObj, spawnGregTrapElement, syncGregAuraClasses });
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
    const toMake = Math.min(count, 2 - activeIllusions.length);
    if (toMake <= 0) return;

    const fakeLines = ["FIREBALL!!", "HAMMER TIME!", "CATCH ME!", "I'M REAL!", "BOO!!"];
    for (let i = 0; i < toMake; i++) {
      const el = document.createElement("button");
      el.className = "greg-illusion";
      el.style.left = `${60 + Math.random() * Math.max(140, window.innerWidth - 220)}px`;
      el.style.top = `${110 + Math.random() * Math.max(140, window.innerHeight - 280)}px`;
      el.innerHTML = `
        <span class="illu-bubble">${fakeLines[Math.floor(Math.random() * fakeLines.length)]}</span>
        <span class="illu-svg-wrap">${getIllusionSvg()}</span>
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

      // Harmless fake attack every 3.6s (calmer cadence!)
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
      }, 3600);

      ill.expireTimer = setTimeout(() => removeIllusion(ill, false), 10000);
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
    if (!trapLayer || !API.isGameActive() || activeTraps.length >= 2) return null;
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
  // 5. HIGH-WAVE BOSS ABILITIES & PORK COUNTERS
  // ==========================================
  function clearFakeLures() {
    document.querySelectorAll(".fake-brisket-lure").forEach((el) => el.remove());
  }

  function porkEmpSnare() {
    if (!window.GoonPorkBoy || !window.GoonPorkBoy.isActive()) return false;
    const gr = API.getGregRect();
    const pr = window.GoonPorkBoy.getRect();
    API.drawLightning(gr.left + gr.width / 2, gr.top + gr.height / 2, pr.left + pr.width / 2, pr.top + pr.height / 2, "#ef4444");
    API.drawLightning(gr.left + gr.width / 2 + 12, gr.top + gr.height / 2, pr.left + pr.width / 2 - 10, pr.top + pr.height / 2, "#c084fc");
    if (window.GoonPorkBoy.damagePorkBoy) window.GoonPorkBoy.damagePorkBoy(22, "⚡ EMP SNARE!");
    if (window.GoonPorkBoy.stun) window.GoonPorkBoy.stun(2800);
    API.setGregBubble("⚡ SIT DOWN, PORK BOY!");
    postSlack("Greg (Boss)", "GR", "#9333ea", "Just EMP-snared Pork Boy. Nice spatula though.");
    API.playSound("laser");
    return true;
  }

  function spawnFakeBrisketLure() {
    if (!trapLayer || !API.isGameActive()) return;
    if (document.querySelector(".fake-brisket-lure")) return;
    const lure = document.createElement("button");
    lure.className = "fake-brisket-lure";
    lure.textContent = "🥩 A5 WAGYU BRISKET? (CLICK TO SMASH!)";
    lure.style.left = `${Math.max(40, Math.min(window.innerWidth - 270, 90 + Math.random() * Math.max(80, window.innerWidth - 360)))}px`;
    lure.style.top = `${Math.max(120, Math.min(window.innerHeight - 150, 140 + Math.random() * Math.max(80, window.innerHeight - 300)))}px`;
    let defused = false;
    const timer = setTimeout(() => {
      if (defused || !document.body.contains(lure)) return;
      lure.remove();
      if (!API.isGameActive()) return;
      if (window.GoonPorkBoy && window.GoonPorkBoy.isActive()) {
        if (window.GoonPorkBoy.damagePorkBoy) window.GoonPorkBoy.damagePorkBoy(15, "🤡 FAKE BRISKET!");
        if (window.GoonPorkBoy.stun) window.GoonPorkBoy.stun(2200);
      }
      API.playSound("trombone");
    }, 2400);
    lure.addEventListener("click", (e) => {
      e.stopPropagation();
      defused = true;
      clearTimeout(timer);
      lure.remove();
      if (WALLET) WALLET.add("coins", 20);
      API.hitGreg(25, "💥 SMASHED DECOY!", "#38bdf8");
      API.playSound("chaching");
    });
    trapLayer.appendChild(lure);
    API.setGregBubble("🥩 HEY PORK BOY, FREE WAGYU!!");
  }

  function activateGregMirror() {
    gregMirrorUntil = Date.now() + 5000;
    syncGregAuraClasses();
    const gr = API.getGregRect();
    API.spawnShockwave(gr.left + gr.width / 2, gr.top + gr.height / 2, "#f472b6");
    API.setGregBubble("🪞 MIRROR AURA ON! BONK ME TO BREAK IT!");
    API.playSound("siren");
    setTimeout(syncGregAuraClasses, 5100);
  }

  function interceptGregHit(dmg, label = "") {
    if (Date.now() < gregMirrorUntil) {
      if (/BONK|TITANIUM/i.test(label)) {
        gregMirrorUntil = 0;
        syncGregAuraClasses();
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "mirror_broken" } }));
        return { dmg: dmg + 30, label: "🪞 MIRROR SHATTERED!", color: "#38bdf8" };
      }
      if (/PORK|SPATULA|ULTIMATE|NOVA|STORM|ARC|SLAM|PARRIED|AEGIS/i.test(label)) {
        if (window.GoonPorkBoy && window.GoonPorkBoy.damagePorkBoy) {
          window.GoonPorkBoy.damagePorkBoy(14, "🪞 MIRRORED!");
        }
        return { dmg: Math.max(5, Math.round(dmg * 0.5)), label: "🪞 REFLECTED!", color: "#f472b6" };
      }
    }
    if (gregBarrierCharges > 0) {
      gregBarrierCharges -= 1;
      syncGregAuraClasses();
      return { dmg: Math.max(5, Math.round(dmg * 0.5)), label: "🛡️ BARRIER!", color: "#c084fc" };
    }
    return null;
  }

  function meteorMinionPod(wave) {
    const pool = ["pyro", "sab", "frost", "bomber", "vamp", "nullbot"];
    const k1 = pool[Math.floor(Math.random() * pool.length)];
    const k2 = pool[Math.floor(Math.random() * pool.length)];
    API.spawnShockwave(window.innerWidth * 0.5, window.innerHeight * 0.45, "#f97316");
    API.triggerQuake();
    API.playSound("boom");
    spawnMinion(k1, wave >= 8);
    spawnMinion(k2, false);
    API.setGregBubble("☄️ MINION DROP POD INBOUND!!");
  }

  function overlordRally() {
    activeMinions.forEach((m) => {
      if (m.dead) return;
      m.hp = Math.min(m.maxHp, m.hp + 20);
      const f = m.el.querySelector(".minion-hp-fill");
      if (f) f.style.width = `${(m.hp / m.maxHp) * 100}%`;
      const r = m.el.getBoundingClientRect();
      API.spawnFloatPop(r.left + r.width / 2, Math.max(75, r.top), "+20 👑 RALLY!", "#facc15");
    });
    const gr = API.getGregRect();
    API.spawnShockwave(gr.left + gr.width / 2, gr.top + gr.height / 2, "#facc15");
    API.setGregBubble("👑 RALLY THE TROOPS!!");
    API.playSound("levelup");
  }

  function voidSurge() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    [0, 140, 280].forEach((d) => setTimeout(() => API.spawnShockwave(cx, cy, "#a855f7"), d));
    const cards = API.getVisibleTargetCards().slice(0, 2);
    cards.forEach((c) => c.classList.add("glitch-card"));
    spawnIllusions(1);
    if (API.healGreg) API.healGreg(20, "🌌 VOID!");
    API.setGregBubble("🌌 VOID SURGE!!");
    API.playSound("siren");
    API.triggerQuake();
  }

  // ==========================================
  // 5b. TACTICAL STRATEGY BRAIN
  // ==========================================
  function pickNextPlan(ctx) {
    let name = "";
    let queue = [];
    const hasNull = activeMinions.some((m) => m.kind === "nullbot" && !m.dead);
    const hasInjured = activeMinions.some((m) => !m.dead && m.hp < m.maxHp * 0.75);

    if (ctx.wave >= 7 && ctx.porkBoyActive && Math.random() < 0.65) {
      name = "🚫 Counter Pork Boy";
      queue = hasNull
        ? ["pork_mirror", "pork_lure", "pork_snare"]
        : ["spawn_nullifier", "pork_mirror", "pork_snare"];
    } else if (ctx.wave >= 6 && activeMinions.length < getMaxMinions(ctx.wave)) {
      name = "👑 Minion Overlord";
      if (ctx.wave >= 8 && Math.random() < 0.45) {
        queue = ["minion_pod", "void_surge", "trap"];
      } else {
        queue = [
          hasInjured ? "overlord_rally" : "spawn_minion",
          ctx.wave >= 7 ? "greg_barrier" : "trap",
          "teleport_strike"
        ];
      }
    } else if (ctx.wave >= 8 && Math.random() < 0.4) {
      name = "🌌 Void Emperor";
      queue = ["void_surge", "pork_snare", "shatter"];
    } else if (ctx.shieldActive) {
      name = "🎭 Bait & Switch";
      queue = ["illusions", "trap"];
    } else if (ctx.porkBoyActive && Math.random() < 0.5) {
      name = "🛡️ Anti-Pork Boy Protocol";
      queue = [ctx.wave >= 5 ? "pork_lure" : "throw", ctx.wave >= 4 ? "pork_snare" : "trap", "freeze"];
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
      const customKinds = Object.keys(CUSTOM_MINION_FNS);
      const pool = (ctx.wave >= 7 ? ["pyro", "sab", "frost", "bomber", "vamp", "nullbot"] : ["pyro", "sab", "frost", "bomber", "vamp"]).concat(customKinds);
      const kind = ctx.gregHp < ctx.gregMaxHp * 0.65 ? "heal" : pool[Math.floor(Math.random() * pool.length)];
      spawnMinion(kind);
      API.setGregBubble(`ARISE, ${(MINION_DEFS[kind]?.name || kind).toUpperCase()}!`);
      return { handled: true, siteDmg: 0 };
    }
    if (step === "spawn_nullifier") {
      spawnMinion("nullbot", ctx.wave >= 8);
      API.setGregBubble("🚫 DEPLOYING PORK NULLIFIER!");
      return { handled: true, siteDmg: 0 };
    }
    if (step === "minion_pod") { meteorMinionPod(ctx.wave); return { handled: true, siteDmg: 2 }; }
    if (step === "overlord_rally") { overlordRally(); return { handled: true, siteDmg: 0 }; }
    if (step === "greg_barrier") {
      gregBarrierCharges = 2;
      syncGregAuraClasses();
      API.setGregBubble("🛡️ CHAOS BARRIER ENGAGED!");
      return { handled: true, siteDmg: 0 };
    }
    if (step === "pork_mirror") { activateGregMirror(); return { handled: true, siteDmg: 0 }; }
    if (step === "pork_lure") { spawnFakeBrisketLure(); return { handled: true, siteDmg: 0 }; }
    if (step === "pork_snare") {
      if (porkEmpSnare()) return { handled: true, siteDmg: 2 };
      return { handled: false, attackType: "lightning" };
    }
    if (step === "void_surge") { voidSurge(); return { handled: true, siteDmg: 6 }; }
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
    clearFakeLures();
    sabotagedRacks.clear();
    gregBarrierCharges = 0;
    gregMirrorUntil = 0;
    syncGregAuraClasses();
    planQueue = [];
    plansUsed = 0;
    currentPlan = wave >= 8 ? "🌌 Void Emperor" : wave >= 7 ? "🚫 Counter Pork Boy" : wave >= 6 ? "👑 Minion Overlord" : "Assessing Target…";
    updateThreatHud();

    if (wave >= 6) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "wave6_reached", wave } }));
      if (wave >= 8) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "wave8_reached", wave } }));
      postSlack("Greg (Boss)", "GR", "#9333ea", `WAVE ${wave} STARTED. Deploying ${wave >= 8 ? "ELITE " : ""}Minion Army!!`);
      API.showToast(`👑 WAVE ${wave}: Greg summoned his ${wave >= 8 ? "Elite " : ""}Minion Army!`);
      const starters = ["pyro", "frost", "bomber", "vamp"];
      const pick1 = starters[Math.floor(Math.random() * starters.length)];
      if (wave >= 10) {
        spawnMinion(pick1, true);
        spawnMinion("vamp", true);
        spawnMinion("nullbot", false);
        spawnMinion("heal", false);
      } else if (wave >= 8) {
        spawnMinion(pick1, true);
        spawnMinion("nullbot", false);
        spawnMinion("heal", false);
      } else if (wave >= 7) {
        spawnMinion("nullbot", false);
        spawnMinion("heal", false);
        spawnMinion(pick1, false);
      } else {
        spawnMinion("heal", false);
        spawnMinion(pick1, false);
      }
    }
  }

  function onBattleEnd(won) {
    const used = plansUsed;
    clearAllMinions();
    clearAllIllusions();
    clearAllTraps();
    clearFakeLures();
    sabotagedRacks.clear();
    gregBarrierCharges = 0;
    gregMirrorUntil = 0;
    syncGregAuraClasses();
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
    interceptGregHit,
    onWaveStart,
    onBattleEnd,
    damageFirstMinion: (dmg, label = "VISOR!", color = "#38bdf8") => {
      if (activeMinions.length === 0) return null;
      const target = activeMinions[0];
      const r = target.el.getBoundingClientRect();
      damageMinionObj(target, dmg, label, color);
      return r;
    },
    damageAllMinions: (dmg, label = "SLAM!", color = "#facc15") => {
      const rects = [];
      [...activeMinions].forEach((target) => {
        if (target.dead) return;
        rects.push(target.el.getBoundingClientRect());
        damageMinionObj(target, dmg, label, color);
      });
      return rects;
    },
    hasMinions: () => activeMinions.length > 0,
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
    spawnGregTrapElement,
    registerMinionType: (kind, def, svg, abilityFn) => {
      if (!kind || !def) return;
      MINION_DEFS[kind] = def;
      if (svg) MINION_SVGS[kind] = svg;
      if (typeof abilityFn === "function") CUSTOM_MINION_FNS[kind] = abilityFn;
    },
    getMinionDefs: () => ({ ...MINION_DEFS }),
    getMinionSvgs: () => ({ ...MINION_SVGS }),
    getAllMinionKinds: () => Object.keys(MINION_DEFS)
  };
})();
