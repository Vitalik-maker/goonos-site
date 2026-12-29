// ==========================================
// GoonOS™ arcade.js — Starfield, Holographic
// Spotlights, Boss Weapons, Loot Crates,
// Whack-a-VC, Mark Pork AI & 16 Achievements
// ==========================================

(function () {
  const API = window.GoonAPI;
  if (!API) return;

  // ==========================================
  // 1. INTERACTIVE CONSTELLATION STARFIELD
  // ==========================================
  const bgCanvas = document.getElementById("bgCanvas");
  const bCtx = bgCanvas.getContext("2d");
  const stars = [];
  const mouse = { x: -999, y: -999 };

  function resizeBg() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeBg);
  resizeBg();

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    mouse.x = -999;
    mouse.y = -999;
  });

  const STAR_COLORS = ["#a8ff35", "#38bdf8", "#c084fc", "#f8fafc"];
  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.1 + Math.random() * 1.9,
      c: STAR_COLORS[i % STAR_COLORS.length]
    });
  }

  (function animateStars() {
    bCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      // Gentle magnetic drift toward mouse
      const mdx = mouse.x - s.x;
      const mdy = mouse.y - s.y;
      const mDist = Math.hypot(mdx, mdy);
      if (mDist < 170 && mDist > 1) {
        s.vx += (mdx / mDist) * 0.015;
        s.vy += (mdy / mDist) * 0.015;
      }

      s.vx *= 0.99;
      s.vy *= 0.99;
      if (Math.abs(s.vx) < 0.12) s.vx += (Math.random() - 0.5) * 0.08;
      if (Math.abs(s.vy) < 0.12) s.vy += (Math.random() - 0.5) * 0.08;

      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = bgCanvas.width;
      if (s.x > bgCanvas.width) s.x = 0;
      if (s.y < 0) s.y = bgCanvas.height;
      if (s.y > bgCanvas.height) s.y = 0;

      // Draw faint connection lines
      for (let j = i + 1; j < stars.length; j++) {
        const o = stars[j];
        const dist = Math.hypot(s.x - o.x, s.y - o.y);
        if (dist < 115) {
          bCtx.strokeStyle = `rgba(168, 255, 53, ${(1 - dist / 115) * 0.16})`;
          bCtx.lineWidth = 0.8;
          bCtx.beginPath();
          bCtx.moveTo(s.x, s.y);
          bCtx.lineTo(o.x, o.y);
          bCtx.stroke();
        }
      }

      // Connect to cursor
      if (mDist < 160) {
        bCtx.strokeStyle = `rgba(56, 189, 248, ${(1 - mDist / 160) * 0.35})`;
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(s.x, s.y);
        bCtx.lineTo(mouse.x, mouse.y);
        bCtx.stroke();
      }

      bCtx.fillStyle = s.c;
      bCtx.globalAlpha = 0.65;
      bCtx.beginPath();
      bCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.globalAlpha = 1;
    }

    requestAnimationFrame(animateStars);
  })();

  // ==========================================
  // 2. HOLOGRAPHIC SPOTLIGHT ON .glass-card
  // ==========================================
  document.addEventListener("mousemove", (e) => {
    const card = e.target.closest(".glass-card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  });

  // ==========================================
  // 3. 16-TROPHY ACHIEVEMENT SYSTEM
  // ==========================================
  const TROPHIES = [
    { id: "first_pivot", icon: "🚀", name: "First Pivot", desc: "Pivoted to AI for the first time." },
    { id: "firefighter", icon: "💧", name: "Firefighter", desc: "Extinguished a burning card." },
    { id: "shopper", icon: "💳", name: "Impulse Buyer", desc: "Bought an absurd subscription." },
    { id: "chaos_agent", icon: "🎛️", name: "Chaos Agent", desc: "Pressed a Forbidden Chaos Button." },
    { id: "light_blind", icon: "☀️", name: "My Eyes!", desc: "Survived Blinding Light Mode." },
    { id: "dark_hero", icon: "🌙", name: "Dark Mode Hero", desc: "Restored crisp Dark Mode." },
    { id: "button_catcher", icon: "🎯", name: "Speed Demon", desc: "Caught an escaping button." },
    { id: "brisket_master", icon: "🥩", name: "Certified Mammal", desc: "Passed the Mark Pork brisket check." },
    { id: "dnp_rebel", icon: "🚨", name: "Zero Impulse Control", desc: "Finished the DO NOT PRESS gauntlet." },
    { id: "greg_slayer", icon: "⚔️", name: "Greg Slayer", desc: "Defeated Greg in battle." },
    { id: "wheel_gambler", icon: "🎰", name: "High Roller", desc: "Spun the Billionaire Wheel." },
    { id: "slack_menace", icon: "🔔", name: "3AM Menace", desc: "Pinged @channel on Founder Slack." },
    { id: "arcade_pro", icon: "🕹️", name: "VC Whacker", desc: "Scored 1,000+ in Whack-a-VC." },
    { id: "pork_whisperer", icon: "🦎", name: "Pork Whisperer", desc: "Chatted with Mark Pork AI." },
    { id: "trillionaire", icon: "💎", name: "Trillionaire", desc: "Reached $1.00T imaginary valuation." },
    { id: "secret_code", icon: "🗝️", name: "Easter Egg Hunter", desc: "Typed a secret code on keyboard." },
    { id: "architect", icon: "🏗️", name: "Master Architect", desc: "Rebuilt a card shattered by Greg." },
    { id: "ice_breaker", icon: "❄️", name: "Ice Breaker", desc: "Thawed a card frozen by Greg." },
    { id: "vortex_rider", icon: "🌪️", name: "Gravity Defier", desc: "Survived Greg's Gravity Vortex." },
    { id: "pitmaster", icon: "🔥", name: "Brisket Pitmaster", desc: "Smoked a brisket in Mark Pork's pit." },
    { id: "blink_champ", icon: "👁️", name: "Convincing Mammal", desc: "Forced 5 normal Mark Pork blinks." },
    { id: "spf_god", icon: "🧴", name: "SPF 9999 Mime", desc: "Maxed out Mark Pork's sunscreen." },
    { id: "shopaholic", icon: "🏪", name: "Black Market Buyer", desc: "Bought an upgrade from the Shop." },
    { id: "coin_baron", icon: "🪙", name: "GoonCoin Baron", desc: "Held 500+ GoonCoins." },
    { id: "equity_whale", icon: "🐋", name: "Equity Whale", desc: "Held 200+ VC Equity." },
    { id: "shard_hoarder", icon: "🧨", name: "Chaos Hoarder", desc: "Collected 10+ Chaos Shards." },
    { id: "rack_gremlin", icon: "🖥️", name: "Server Gremlin", desc: "Flipped 3 Basement Server Switches." },
    { id: "deep_diver", icon: "🌊", name: "Deep Sea Scroller", desc: "Reached the Bottom of the Internet." },
    { id: "rocket_man", icon: "🛸", name: "Surface Ejector", desc: "Blasted back to top via Rocket." },
    { id: "monopoly", icon: "👑", name: "Hostile Takeover", desc: "Bought the Hostile Takeover upgrade." },
    { id: "slot_jackpot", icon: "🎰", name: "Jackpot Billionaire", desc: "Hit a matching win on the Slot Machine." },
    { id: "virus_hunter", icon: "🛡️", name: "Meme Quarantine", desc: "Completed a Fake Antivirus scan." },
    { id: "movie_hacker", icon: "💻", name: "I'm In!", desc: "Reached ACCESS GRANTED in Hacker Typer." },
    { id: "screamer_vet", icon: "😱", name: "Nerves of Steel", desc: "Survived a Parody Screamer." },
    { id: "popup_tamer", icon: "🪟", name: "Popup Wrangler", desc: "Closed 3 escaping prank popups." },
    { id: "bait_victim", icon: "🔴", name: "Hook, Line & Sinker", desc: "Clicked a DO NOT PRESS bait ad." },
    { id: "eldritch_survivor", icon: "👹", name: "Nightmare Survivor", desc: "Faced Wave 4+ Nightmare Greg." },
    { id: "brisket_bait", icon: "🍖", name: "Brisket Tactician", desc: "Distracted Greg with Smoked Brisket." },
    { id: "clone_buster", icon: "👥", name: "Clone Buster", desc: "Popped one of Greg's Shadow Clones." },
    { id: "synergy_god", icon: "🔗", name: "Full-Stack Synergy", desc: "Triggered 3 cross-system synergies." },
    { id: "pork_boy_hero", icon: "🦸", name: "Pork Boy's Best Friend", desc: "Unlocked Pork Boy via Mark Pork AI." },
    { id: "legit_popup", icon: "🎁", name: "Not A Scam!", desc: "Claimed a real Reward Popup." },
    { id: "full_cart", icon: "🛒", name: "Venture Shopaholic", desc: "Bought 5 upgrades from the Shop." },
    { id: "passive_income", icon: "🤖", name: "Passive Income Bro", desc: "Bought Auto-Smoker or Algo Bot." },
    { id: "nexus_master", icon: "🌐", name: "Nexus Architect", desc: "Triggered 10 cross-system chains." },
    { id: "datacenter_god", icon: "⚡", name: "Overclocked Datacenter", desc: "Turned all 6 Server Racks ON." },
    { id: "passive_tycoon", icon: "🔄", name: "Subscription Tycoon", desc: "Owned 5+ passive-income subs." },
    { id: "lore_scholar", icon: "📚", name: "Etymology Scholar", desc: "Explored all 4 Eras & 5 Milestones." },
    { id: "os_boot", icon: "🖥️", name: "OS Power User", desc: "Booted into the GoonOS™ Desktop." },
    { id: "dino_runner", icon: "🦖", name: "No-Wi-Fi Champion", desc: "Scored 300+ in Chrome Dino." },
    { id: "snake_chef", icon: "🐍", name: "Brisket Serpent", desc: "Ate 8+ briskets in Pork Snake." },
    { id: "parry_god", icon: "🛡️", name: "Spatula Parry!", desc: "Pork Boy deflected Greg's throw or rebuilt a card." },
    { id: "minion_slayer", icon: "👾", name: "Minion Exterminator", desc: "Defeated one of Greg's Wave 6+ minions." },
    { id: "wave6_survivor", icon: "👑", name: "Overlord Challenger", desc: "Faced Wave 6+ Greg and his Minion Army." },
    { id: "illusion_seer", icon: "🔮", name: "True Sight", desc: "Poofed 3 Illusionary Greg Copies." },
    { id: "trap_victim", icon: "🤡", name: "Read The Fine Print", desc: "Fell for one of Greg's fake Destroy Greg buttons." },
    { id: "trap_sapper", icon: "✂️", name: "Bomb Squad", desc: "Disarmed one of Greg's deceptive trap buttons." },
    { id: "pb_upgraded", icon: "⚡", name: "Hero Engineer", desc: "Unlocked your first cross-site Pork Boy upgrade." },
    { id: "pb_maxed", icon: "🌟", name: "Omega Pork Boy", desc: "Unlocked all 5 Pork Boy upgrades across the website." },
    { id: "outsmarted_greg", icon: "🧠", name: "4D Chess Founder", desc: "Defeated Greg after countering his tactical plans." },
    { id: "term_hacker", icon: "💻", name: "Root Access", desc: "Executed 3 commands in GoonTerm.exe." },
    { id: "exe_runner", icon: "💾", name: "Double-Click Pro", desc: "Ran a working .exe app inside GoonOS." },
    { id: "shop_tycoon", icon: "🛍️", name: "Mall Billionaire", desc: "Owned 10 upgrades from the Billionaire Shop." },
    { id: "ad_survivor", icon: "📺", name: "Ad-Apocalypse Vet", desc: "Interacted with 5 overtime ads." },
    { id: "tycoon_founder", icon: "🏢", name: "Idle Unicorn", desc: "Upgraded 5 total Startup Tycoon departments." },
    { id: "ipo_prestige", icon: "🦄", name: "Serial IPO Founder", desc: "Completed an IPO Prestige in StartupTycoon.exe." },
    { id: "buddy_squad", icon: "🤝", name: "Dream Team", desc: "Hired all 4 Animated Desktop Helper Buddies." },
    { id: "net_surfer", icon: "🌐", name: "Chronically Online", desc: "Visited 3 parody websites inside GoonNet.exe." },
    { id: "minion_collector", icon: "🧬", name: "Bestiary Slayer", desc: "Defeated 3 different Greg minion types." },
    { id: "pork_legend", icon: "👑", name: "Mythic Pork Boy", desc: "Unlocked 7+ Pork Boy upgrades." },
    { id: "mirror_breaker", icon: "🪞", name: "Mirror Shatterer", desc: "Shattered Greg's Anti-Pork Mirror Aura with a bonk." },
    { id: "wave8_emperor", icon: "🌌", name: "Void Survivor", desc: "Reached Wave 8+ against Void Emperor Greg." },
    { id: "cmd_palette", icon: "⌘", name: "Keyboard Wizard", desc: "Opened the Quick-Jump Command Palette.", cat: "os" },
    { id: "clean_hud", icon: "🧼", name: "Minimalist CEO", desc: "Toggled Clean View HUD mode.", cat: "os" },
    { id: "brad_slayer", icon: "🐍", name: "Hydra Term-inated", desc: "Defeated Brad Chadley — 10x Mega-VC Hydra!", cat: "combat" },
    { id: "div_debugger", icon: "🧩", name: "Flexbox Savior", desc: "Debugged The Sentient <div class='uncentered'>!", cat: "combat" },
    { id: "codex_reader", icon: "📖", name: "Greg Biologist", desc: "Opened the Boss & Minion Bestiary Codex.", cat: "combat" },
    { id: "pb_fashion", icon: "🧥", name: "Drip Specialist", desc: "Unlocked a custom Pork Boy skin.", cat: "combat" },
    { id: "pb_skill_pro", icon: "💥", name: "Active Hero", desc: "Used one of Pork Boy's Active Skill buttons.", cat: "combat" },
    { id: "team_up_ult", icon: "🤝", name: "Power of Friendship", desc: "Fired a Buddy + Pork Boy Team-Up Ultimate!", cat: "combat" },
    { id: "flappy_ace", icon: "🐦", name: "Frequent Flyer", desc: "Scored 15+ in FlappyPork.exe.", cat: "os" },
    { id: "brick_smasher", icon: "🧱", name: "Buzzword Breaker", desc: "Reached Level 2 in BrickBreaker.exe.", cat: "os" },
    { id: "space_defender", icon: "👾", name: "SEC Evader", desc: "Scored 500+ in SpaceVCs.exe.", cat: "os" },
    { id: "crypto_wolf", icon: "📈", name: "Wolf of Oat Milk", desc: "Closed a profitable trade in CryptoCasino.exe.", cat: "tycoon" },
    { id: "inbox_zero", icon: "📧", name: "Inbox Survivor", desc: "Handled 5 emails in GoonMail.exe.", cat: "os" },
    { id: "chat_poster", icon: "💬", name: "Reply Guy", desc: "Posted a message inside GoonChat.exe.", cat: "comedy" },
    { id: "pitch_unicorn", icon: "🎬", name: "Seed-Round Legend", desc: "Scored 80+ on a PitchDeck.exe pitch!", cat: "tycoon" },
    { id: "os_shopper", icon: "🛍️", name: "Theme Collector", desc: "Bought an upgrade in OSStore.exe.", cat: "os" },
    { id: "world_mogul", icon: "🌍", name: "Multi-Planet HQ", desc: "Owned 3+ HQs on the WorldHQ Map.", cat: "tycoon" },
    { id: "csuite_boss", icon: "👔", name: "Executive Suite", desc: "Hired a C-Suite Executive in WorldHQ.exe.", cat: "tycoon" },
    { id: "hostile_acquirer", icon: "⚔️", name: "Corporate Shark", desc: "Acquired a rival startup in WorldHQ.exe.", cat: "tycoon" },
    { id: "senate_survivor", icon: "🏛️", name: "Under Oath", desc: "Survived Mark Pork's Congress Hearing!", cat: "comedy" },
    { id: "keynote_god", icon: "🎤", name: "One More Thing…", desc: "Reached 100% crowd hype in the Tech Keynote!", cat: "comedy" },
    { id: "deploy_survivor", icon: "🕒", name: "3:14 AM Survivor", desc: "Reached an ending in Friday Deploy CYOA.", cat: "comedy" },
    { id: "ending_hunter", icon: "📚", name: "Multiverse Intern", desc: "Discovered 5 endings in Friday Deploy CYOA.", cat: "secret" },
    { id: "forge_apprentice", icon: "⚗️", name: "Brisket Alchemist", desc: "Crafted a consumable buff at the Forge.", cat: "tycoon" },
    { id: "relic_smith", icon: "🏆", name: "Mythic Forger", desc: "Forged a permanent Relic at the Forge.", cat: "secret" },
    { id: "quest_grinder", icon: "📋", name: "Bounty Hunter", desc: "Completed 3 Founder Quests.", cat: "tycoon" },
    { id: "shop_whale_20", icon: "🛒", name: "Series-Ω Shopper", desc: "Owned 20+ Billionaire Shop upgrades.", cat: "secret" },
    { id: "centurion_100", icon: "💯", name: "Half-Centurion", desc: "Unlocked 50+ GoonOS™ Achievements!", cat: "secret" }
  ];

  function getTrophyCat(t) {
    if (t.cat) return t.cat;
    const id = t.id;
    if (/greg|wave|minion|illusion|trap|parry|pb_|pork_boy|pork_legend|mirror|brisket_bait|clone|outsmarted|eldritch|ice_|vortex|firefighter/.test(id)) return "combat";
    if (/os_|dino|snake|term_|exe_|net_|popup|virus|movie_hacker/.test(id)) return "os";
    if (/tycoon|ipo|shop|coin|equity|shard|monopoly|passive|buddy|slot|wheel|trillion|rack|datacenter|dividend/.test(id)) return "tycoon";
    if (/secret|code|deep_diver|rocket|lore|screamer|bait_victim|light_blind|dark_hero/.test(id)) return "secret";
    return "comedy";
  }
  let trophyFilter = "all";

  const STORAGE_KEY = "goonos_trophies";
  let unlocked = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) unlocked = new Set(saved);
  } catch { /* ignore */ }

  const trophyBtn = document.getElementById("trophyBtn");
  const trophyCount = document.getElementById("trophyCount");
  const trophyModal = document.getElementById("trophyModal");
  const closeTrophyBtn = document.getElementById("closeTrophyBtn");
  const trophyList = document.getElementById("trophyList");
  const achToast = document.getElementById("achToast");
  const achToastIcon = document.getElementById("achToastIcon");
  const achToastTitle = document.getElementById("achToastTitle");
  const achToastDesc = document.getElementById("achToastDesc");
  let achTimer = null;

  function renderTrophies() {
    trophyCount.textContent = `${unlocked.size}/${TROPHIES.length}`;
    const tabsEl = document.getElementById("trophyFilterTabs");
    if (tabsEl && !tabsEl.dataset.bound) {
      tabsEl.dataset.bound = "1";
      const cats = [
        ["all", "All"],
        ["combat", "⚔️ Combat"],
        ["os", "🖥️ OS"],
        ["tycoon", "🏢 Tycoon"],
        ["comedy", "😂 Comedy"],
        ["secret", "🔮 Secret"]
      ];
      tabsEl.innerHTML = cats.map(([k, lbl]) => `<button class="tf-btn ${trophyFilter === k ? "active" : ""}" data-cat="${k}">${lbl}</button>`).join("");
      tabsEl.querySelectorAll(".tf-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          trophyFilter = btn.dataset.cat;
          tabsEl.querySelectorAll(".tf-btn").forEach((b) => b.classList.toggle("active", b === btn));
          renderTrophies();
        });
      });
    }
    const shown = trophyFilter === "all" ? TROPHIES : TROPHIES.filter((t) => getTrophyCat(t) === trophyFilter);
    trophyList.innerHTML = shown.map((t) => {
      const has = unlocked.has(t.id);
      return `
        <div class="trophy-item ${has ? "unlocked" : "locked"}">
          <span class="t-ico">${has ? t.icon : "🔒"}</span>
          <strong>${t.name}</strong>
          <small>${has ? t.desc : "Keep exploring to unlock"}</small>
        </div>
      `;
    }).join("");
  }

  function unlockTrophy(id) {
    if (unlocked.has(id)) return;
    const t = TROPHIES.find((x) => x.id === id);
    if (!t) return;
    unlocked.add(id);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlocked])); } catch { /* ignore */ }
    renderTrophies();
    achToastIcon.textContent = t.icon;
    achToastTitle.textContent = t.name;
    achToastDesc.textContent = t.desc;
    achToast.hidden = false;
    API.playSound("levelup");
    if (achTimer) clearTimeout(achTimer);
    achTimer = setTimeout(() => { achToast.hidden = true; }, 3400);
    if (id !== "centurion_100" && unlocked.size >= 50) unlockTrophy("centurion_100");
  }

  trophyBtn.addEventListener("click", () => {
    renderTrophies();
    trophyModal.hidden = false;
  });
  closeTrophyBtn.addEventListener("click", () => { trophyModal.hidden = true; });
  trophyModal.addEventListener("click", (e) => { if (e.target === trophyModal) trophyModal.hidden = true; });
  renderTrophies();

  // ==========================================
  // 4. BOSS SPECIAL WEAPONS, COMBO & LOOT CRATES
  // ==========================================
  const zapGregBtn = document.getElementById("zapGregBtn");
  const shieldBtn = document.getElementById("shieldBtn");
  const gameComboEl = document.getElementById("gameCombo");

  let zapCooldown = false;
  let shieldCooldown = false;
  let comboHits = 0;
  let comboTimer = null;

  function updateCombo() {
    comboHits += 1;
    const mult = comboHits >= 8 ? "x5" : comboHits >= 5 ? "x3" : comboHits >= 3 ? "x2" : "x1";
    gameComboEl.textContent = mult;
    if (comboTimer) clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
      comboHits = 0;
      gameComboEl.textContent = "x1";
    }, 2400);
  }

  zapGregBtn.addEventListener("click", () => {
    if (zapCooldown || !API.isGameActive()) return;
    zapCooldown = true;
    zapGregBtn.disabled = true;
    const btnR = zapGregBtn.getBoundingClientRect();
    const gregR = API.getGregRect();
    API.drawLightning(
      btnR.left + btnR.width / 2,
      btnR.top + btnR.height / 2,
      gregR.left + gregR.width / 2,
      gregR.top + gregR.height / 2,
      "#38bdf8"
    );
    API.playSound("laser");
    API.hitGreg(40, "ZAPPED!", "#38bdf8");

    let left = 4;
    zapGregBtn.textContent = `⚡ ${left}s`;
    const iv = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(iv);
        zapCooldown = false;
        zapGregBtn.disabled = false;
        zapGregBtn.textContent = "⚡ Zap";
      } else {
        zapGregBtn.textContent = `⚡ ${left}s`;
      }
    }, 1000);
  });

  shieldBtn.addEventListener("click", () => {
    if (shieldCooldown || !API.isGameActive()) return;
    shieldCooldown = true;
    shieldBtn.disabled = true;
    API.activateShield(6000);
    API.playSound("levelup");
    API.showToast("🛡️ Forcefield Shield ACTIVE for 6s! Reflects Greg's attacks!");

    let left = 8;
    shieldBtn.textContent = `🛡️ ${left}s`;
    const iv = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(iv);
        shieldCooldown = false;
        shieldBtn.disabled = false;
        shieldBtn.textContent = "🛡️ Shield";
      } else {
        shieldBtn.textContent = `🛡️ ${left}s`;
      }
    }, 1000);
  });

  let autoMagnet = false;
  let whackBoost = 1;

  function spawnLootCrates(count = 5) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const crate = document.createElement("button");
        crate.className = "loot-crate";
        crate.textContent = "💰";
        crate.title = "Click for +$50B VC Crate!";
        crate.style.left = `${8 + Math.random() * 82}vw`;
        const collect = (cx, cy) => {
          if (!document.body.contains(crate)) return;
          API.playSound("chaching");
          API.launchConfetti(35);
          API.updateValuation(50);
          if (window.GoonWallet) window.GoonWallet.add("coins", 30);
          API.spawnFloatPop(cx, cy, "+$50B & +30 🪙!", "#facc15");
          crate.remove();
        };
        crate.addEventListener("click", (e) => {
          e.stopPropagation();
          collect(e.clientX, e.clientY);
        });
        document.body.appendChild(crate);
        if (autoMagnet) {
          setTimeout(() => {
            const r = crate.getBoundingClientRect();
            collect(r.left + 30, Math.max(80, r.top + 30));
          }, 900);
        }
        setTimeout(() => crate.remove(), 5400);
      }, i * 320);
    }
  }

  // Listen to custom game events for Achievements & Loot Crates
  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};
    if (d.type === "pivot") unlockTrophy("first_pivot");
    else if (d.type === "fire_extinguished") unlockTrophy("firefighter");
    else if (d.type === "sub_bought") unlockTrophy("shopper");
    else if (d.type === "chaos") {
      unlockTrophy("chaos_agent");
      if (d.key === "lightmode") unlockTrophy("light_blind");
    }
    else if (d.type === "reset_dark") unlockTrophy("dark_hero");
    else if (d.type === "esc_caught") unlockTrophy("button_catcher");
    else if (d.type === "brisket_pass") unlockTrophy("brisket_master");
    else if (d.type === "dnp_unleashed") unlockTrophy("dnp_rebel");
    else if (d.type === "greg_bonk") updateCombo();
    else if (d.type === "greg_defeated") {
      unlockTrophy("greg_slayer");
      spawnLootCrates(5);
      API.showToast("🎁 Greg dropped 5 golden VC Funding Crates! Click them!");
    }
    else if (d.type === "wheel_spun") unlockTrophy("wheel_gambler");
    else if (d.type === "slack_ping") unlockTrophy("slack_menace");
    else if (d.type === "valuation") unlockTrophy("trillionaire");
    else if (d.type === "element_rebuilt") unlockTrophy("architect");
    else if (d.type === "ice_broken") unlockTrophy("ice_breaker");
    else if (d.type === "vortex_survived") unlockTrophy("vortex_rider");
    else if (d.type === "screamer_survived") unlockTrophy("screamer_vet");
    else if (d.type === "popup_wrangled") {
      popupWrangledCount += 1;
      if (popupWrangledCount >= 3) unlockTrophy("popup_tamer");
    }
    else if (d.type === "eldritch_wave") unlockTrophy("eldritch_survivor");
    else if (d.type === "brisket_distract") unlockTrophy("brisket_bait");
    else if (d.type === "clone_busted") unlockTrophy("clone_buster");
    else if (d.type === "synergy_hit") {
      synergyHits += 1;
      if (synergyHits >= 3) unlockTrophy("synergy_god");
    }
    else if (d.type === "reward_popup_claimed") unlockTrophy("legit_popup");
    else if (d.type === "porkboy_unlocked") unlockTrophy("pork_boy_hero");
    else if (d.type === "shop_count_5") unlockTrophy("full_cart");
    else if (d.type === "passive_upgrade") unlockTrophy("passive_income");
    else if (d.type === "porkboy_parry") unlockTrophy("parry_god");
    else if (d.type === "os_booted") unlockTrophy("os_boot");
    else if (d.type === "dino_300") unlockTrophy("dino_runner");
    else if (d.type === "snake_8") unlockTrophy("snake_chef");
    else if (d.type === "minion_defeated") {
      unlockTrophy("minion_slayer");
      if (d.kind) {
        defeatedMinionKinds.add(d.kind);
        if (defeatedMinionKinds.size >= 3) unlockTrophy("minion_collector");
      }
    }
    else if (d.type === "wave6_reached") unlockTrophy("wave6_survivor");
    else if (d.type === "illusion_busted") {
      illusionBustedCount += 1;
      if (illusionBustedCount >= 3) unlockTrophy("illusion_seer");
    }
    else if (d.type === "greg_trap_triggered") unlockTrophy("trap_victim");
    else if (d.type === "greg_trap_disarmed") unlockTrophy("trap_sapper");
    else if (d.type === "pb_upgrade_unlocked") unlockTrophy("pb_upgraded");
    else if (d.type === "pb_maxed") unlockTrophy("pb_maxed");
    else if (d.type === "outsmarted_greg") unlockTrophy("outsmarted_greg");
    else if (d.type === "term_cmd") {
      termCmdCount += 1;
      if (termCmdCount >= 3) unlockTrophy("term_hacker");
    }
    else if (d.type === "exe_launched") unlockTrophy("exe_runner");
    else if (d.type === "shop_count_10") unlockTrophy("shop_tycoon");
    else if (d.type === "ad_interacted" && d.count >= 5) unlockTrophy("ad_survivor");
    else if (d.type === "tycoon_5") unlockTrophy("tycoon_founder");
    else if (d.type === "ipo_prestige") unlockTrophy("ipo_prestige");
    else if (d.type === "buddy_squad_full") unlockTrophy("buddy_squad");
    else if (d.type === "net_surfer_3") unlockTrophy("net_surfer");
    else if (d.type === "pb_legend") unlockTrophy("pork_legend");
    else if (d.type === "mirror_broken") unlockTrophy("mirror_breaker");
    else if (d.type === "wave8_reached") unlockTrophy("wave8_emperor");
    else if (d.type === "cmd_palette_opened") unlockTrophy("cmd_palette");
    else if (d.type === "clean_hud_toggled") unlockTrophy("clean_hud");
    else if (d.type === "brad_defeated") unlockTrophy("brad_slayer");
    else if (d.type === "div_defeated") unlockTrophy("div_debugger");
    else if (d.type === "codex_opened") unlockTrophy("codex_reader");
    else if (d.type === "pb_skin_unlocked") unlockTrophy("pb_fashion");
    else if (d.type === "pb_skill_used") unlockTrophy("pb_skill_pro");
    else if (d.type === "team_up_fired") unlockTrophy("team_up_ult");
    else if (d.type === "flappy_15") unlockTrophy("flappy_ace");
    else if (d.type === "bricks_lvl2") unlockTrophy("brick_smasher");
    else if (d.type === "invaders_500") unlockTrophy("space_defender");
    else if (d.type === "crypto_profit") unlockTrophy("crypto_wolf");
    else if (d.type === "mail_handled_5") unlockTrophy("inbox_zero");
    else if (d.type === "chat_sent") unlockTrophy("chat_poster");
    else if (d.type === "pitch_80") unlockTrophy("pitch_unicorn");
    else if (d.type === "osstore_bought") unlockTrophy("os_shopper");
    else if (d.type === "world_hq_3") unlockTrophy("world_mogul");
    else if (d.type === "csuite_hired") unlockTrophy("csuite_boss");
    else if (d.type === "rival_acquired") unlockTrophy("hostile_acquirer");
    else if (d.type === "congress_done") unlockTrophy("senate_survivor");
    else if (d.type === "keynote_100") unlockTrophy("keynote_god");
    else if (d.type === "story_end") {
      unlockTrophy("deploy_survivor");
      if ((d.count || 0) >= 5) unlockTrophy("ending_hunter");
    }
    else if (d.type === "forge_crafted") unlockTrophy("forge_apprentice");
    else if (d.type === "relic_forged") unlockTrophy("relic_smith");
    else if (d.type === "quest_completed" && (d.count || 0) >= 3) unlockTrophy("quest_grinder");
    else if (d.type === "shop_count_20") unlockTrophy("shop_whale_20");
  });
  let popupWrangledCount = 0;
  let synergyHits = 0;
  let illusionBustedCount = 0;
  let termCmdCount = 0;
  const defeatedMinionKinds = new Set();

  window.GoonArcade = {
    unlockTrophy,
    renderTrophies,
    getTrophies: () => TROPHIES.map((t) => ({ ...t, cat: getTrophyCat(t) })),
    getUnlockedSet: () => new Set(unlocked),
    setWhackBoost: (mult) => { whackBoost = mult; },
    setAutoMagnet: (on) => { autoMagnet = !!on; }
  };

  // ==========================================
  // 5. WHACK-A-VC 3x3 ARCADE MINI-GAME
  // ==========================================
  const whackScoreEl = document.getElementById("whackScore");
  const whackTimeEl = document.getElementById("whackTime");
  const whackBestEl = document.getElementById("whackBest");
  const whackStartBtn = document.getElementById("whackStartBtn");
  const holes = [...document.querySelectorAll(".whack-hole")];

  const BEST_KEY = "goonos_whack_best";
  let whackBest = Number(localStorage.getItem(BEST_KEY) || "0") || 0;
  whackBestEl.textContent = String(whackBest);

  const ENTITIES = [
    { icon: "🦄", pts: 100, good: true, sound: "chaching", label: "+100" },
    { icon: "🥩", pts: 250, good: true, sound: "boing", label: "+250" },
    { icon: "😈", pts: 300, good: true, sound: "laser", label: "+300" },
    { icon: "🚨", pts: -150, good: false, sound: "tuba", label: "-150 SEC!" }
  ];

  let whackRunning = false;
  let whackScore = 0;
  let whackLeft = 25;
  let whackTick = null;
  let whackPop = null;
  let activeHoleIdx = -1;
  let activeEntity = null;

  function clearHoles() {
    holes.forEach((h) => h.classList.remove("active", "whack-hit", "whack-bad"));
    activeHoleIdx = -1;
    activeEntity = null;
  }

  function popRandomHole() {
    if (!whackRunning) return;
    clearHoles();
    const idx = Math.floor(Math.random() * holes.length);
    const roll = Math.random();
    const ent = roll < 0.42 ? ENTITIES[0] : roll < 0.65 ? ENTITIES[1] : roll < 0.8 ? ENTITIES[2] : ENTITIES[3];
    activeHoleIdx = idx;
    activeEntity = ent;
    const hole = holes[idx];
    hole.querySelector(".whack-entity").textContent = ent.icon;
    hole.classList.add("active");
  }

  function stopWhack() {
    whackRunning = false;
    clearHoles();
    if (whackTick) { clearInterval(whackTick); whackTick = null; }
    if (whackPop) { clearInterval(whackPop); whackPop = null; }
    whackStartBtn.textContent = "▶ Play Again";
    if (whackScore > whackBest) {
      whackBest = whackScore;
      whackBestEl.textContent = String(whackBest);
      try { localStorage.setItem(BEST_KEY, String(whackBest)); } catch { /* ignore */ }
      API.launchConfetti(80);
      API.showToast(`🏆 New Whack-a-VC High Score: ${whackBest}!`);
    } else {
      API.showToast(`🕹️ Round over! Score: ${whackScore}`);
    }
    if (whackScore >= 1000) unlockTrophy("arcade_pro");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "whack_round_end", score: whackScore } }));
  }

  holes.forEach((hole, idx) => {
    hole.addEventListener("click", (e) => {
      if (!whackRunning || idx !== activeHoleIdx || !activeEntity) return;
      const ent = activeEntity;
      const gain = ent.good ? Math.round(ent.pts * whackBoost) : ent.pts;
      whackScore = Math.max(0, whackScore + gain);
      whackScoreEl.textContent = String(whackScore);
      API.playSound(ent.sound);
      hole.classList.remove("active");
      hole.classList.add(ent.good ? "whack-hit" : "whack-bad");
      API.spawnFloatPop(e.clientX, e.clientY - 10, ent.good ? `+${gain}` : ent.label, ent.good ? "#a8ff35" : "#f87171");
      if (ent.good) API.updateValuation(0.5);
      activeHoleIdx = -1;
      activeEntity = null;
      setTimeout(() => hole.classList.remove("whack-hit", "whack-bad"), 180);
      if (whackScore >= 1000) unlockTrophy("arcade_pro");
    });
  });

  whackStartBtn.addEventListener("click", () => {
    if (whackRunning) stopWhack();
    whackRunning = true;
    whackScore = 0;
    whackLeft = 25;
    whackScoreEl.textContent = "0";
    whackTimeEl.textContent = "25s";
    whackStartBtn.textContent = "Restart";
    API.playSound("levelup");
    popRandomHole();
    whackPop = setInterval(popRandomHole, 860);
    whackTick = setInterval(() => {
      whackLeft -= 1;
      whackTimeEl.textContent = `${whackLeft}s`;
      if (whackLeft === 12 && whackPop) {
        clearInterval(whackPop);
        whackPop = setInterval(popRandomHole, 640);
      }
      if (whackLeft <= 0) stopWhack();
    }, 1000);
  });

  // ==========================================
  // 6. ASK MARK PORK AI STREAMING TERMINAL
  // ==========================================
  const porkLog = document.getElementById("porkLog");
  const porkInput = document.getElementById("porkInput");
  const porkSendBtn = document.getElementById("porkSendBtn");
  let porkStreaming = false;

  const PORK_FALLBACKS = [
    "Fascinating mammal query. I am calculating the synergy while gently basting a brisket at 225°F.",
    "Have you tried wrapping it in a gradient, renaming it .ai, and raising $800M before lunch?",
    "I just blinked vertically for emphasis. The answer is clearly: ship it on Friday and blame Intern Kevin.",
    "Analyzing 4 trillion tokens of oat-milk vibes… recommendation: buy 1 Patagonia vest immediately."
  ];

  function getPorkReply(prompt) {
    if (window.handlePorkAIAction) {
      const smart = window.handlePorkAIAction(prompt);
      if (smart) return smart;
    }
    const p = prompt.toLowerCase();
    if (p.includes("billion") || p.includes("rich") || p.includes("money"))
      return "Step 1: Put 'Agentic' in your bio. Step 2: Drink water convincingly in front of Congress. Step 3: Raise Series Z before making $1.";
    if (p.includes("lizard") || p.includes("reptile") || p.includes("blink"))
      return "Ha. Ha. What an amusing joke! I am 100% a warm-blooded mammal who enjoys normal tasks like standing near heat lamps and consuming meats.";
    if (p.includes("startup") || p.includes("rate") || p.includes("idea"))
      return "Rating: 11/10 Unicorn. Zero revenue detected — investors will adore the mystery. I am wiring $42M in imaginary vibes right now.";
    if (p.includes("sudo"))
      return "PERMISSION GRANTED. Root access to the Meatverse unlocked. Valuation inflated by +$120B (please do not tell the SEC).";
    if (p.includes("brisket") || p.includes("bbq") || p.includes("meat") || p.includes("temp"))
      return "Smoke low and slow at 225°F until internal temp reaches 203°F. Rest 2 hours while staring calmly at a live stock chart.";
    if (p.includes("greg") || p.includes("hammer") || p.includes("fire"))
      return "Ah yes, Greg. He escaped my Hawaii bunker again. Hit the cyan Shield button and zap him with lightning.";
    if (p.includes("css") || p.includes("div") || p.includes("center"))
      return "Just use `display: grid; place-items: center;` and stop crying in #ship-it-or-cry at 3:14 AM.";
    if (p.includes("hello") || p.includes("hi") || p.includes("hey"))
      return `Greeting protocol engaged, ${window.GoonFounderName || "fellow human"}! How may I optimize your attention span today?`;
    if (p.includes("dark"))
      return "Dark mode is mandatory for 10x engineers and sensitive reptile eyes. Press Shift+D if a sneaky ad blinds you.";
    if (p.includes("goon"))
      return "A timeless 1921 slang word turned trillion-dollar SaaS satire. Truly peak civilization.";
    if (p.includes("cookie"))
      return "We require all 4,200 cookies strictly to monitor brisket telemetry and iced coffee demand.";
    if (p.includes("kevin"))
      return "Intern Kevin is currently in timeout for putting CSS inside the office microwave.";
    return PORK_FALLBACKS[Math.floor(Math.random() * PORK_FALLBACKS.length)];
  }

  function askPork(question) {
    const q = (question || "").trim();
    if (!q || porkStreaming) return;
    porkStreaming = true;
    unlockTrophy("pork_whisperer");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pork_prompt", text: q } }));

    const userEl = document.createElement("div");
    userEl.className = "pork-msg pork-user";
    userEl.textContent = `You: ${q}`;
    porkLog.appendChild(userEl);

    const botEl = document.createElement("div");
    botEl.className = "pork-msg pork-bot pork-caret";
    const strong = document.createElement("strong");
    strong.textContent = "Mark Pork AI: ";
    const textSpan = document.createElement("span");

    botEl.appendChild(strong);
    botEl.appendChild(textSpan);
    porkLog.appendChild(botEl);
    porkLog.scrollTop = porkLog.scrollHeight;

    const reply = getPorkReply(q);
    API.playSound("robot");
    let i = 0;
    const iv = setInterval(() => {
      i += 2;
      textSpan.textContent = reply.slice(0, i);
      porkLog.scrollTop = porkLog.scrollHeight;
      if (i >= reply.length) {
        clearInterval(iv);
        botEl.classList.remove("pork-caret");
        const meta = document.createElement("span");
        meta.className = "pork-meta";
        meta.textContent = `tokens/s: ${(84000 + Math.floor(Math.random() * 25000)).toLocaleString()} • GPUs: 0 • Brisket: 203°F`;
        botEl.appendChild(meta);
        porkStreaming = false;
      }
    }, 18);
  }

  porkSendBtn.addEventListener("click", () => {
    askPork(porkInput.value);
    porkInput.value = "";
  });
  porkInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      askPork(porkInput.value);
      porkInput.value = "";
    }
  });
  document.querySelectorAll(".pork-chip").forEach((chip) => {
    chip.addEventListener("click", () => askPork(chip.dataset.prompt));
  });

  // ==========================================
  // 7. SECRET KEYBOARD EASTER EGGS
  // ==========================================
  let keyBuf = "";
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (e.shiftKey && (e.key === "D" || e.key === "d")) {
      const btn = document.getElementById("resetChaosBtn");
      if (btn) btn.click();
      return;
    }
    if (e.key.length === 1) {
      keyBuf = (keyBuf + e.key.toLowerCase()).slice(-8);
      if (keyBuf.endsWith("pork") || keyBuf.endsWith("goon")) {
        const word = keyBuf.endsWith("pork") ? "PORK" : "GOON";
        keyBuf = "";
        API.playSound("win");
        API.launchConfetti(110);
        API.updateValuation(100);
        API.showToast(`🗝️ SECRET CODE "${word}"! +$100B bonus valuation!`);
        unlockTrophy("secret_code");
      }
    }
  });
})();
