// ==========================================
// GoonOS™ chaos.js — 24 Chaos Actions,
// Matrix Rain, Emoji Storms, BSOD, Update 99%,
// 45+ Extra Popups & 150+ Extra Subscriptions!
// ==========================================

(function () {
  const API = window.GoonAPI;
  if (!API) return;

  const rescuePill = document.getElementById("rescuePill");
  const resetChaosBtn = document.getElementById("resetChaosBtn");
  const bsodOverlay = document.getElementById("bsodOverlay");
  const bsodPct = document.getElementById("bsodPct");
  const updateOverlay = document.getElementById("updateOverlay");
  const updatePct = document.getElementById("updatePct");
  const updateStatus = document.getElementById("updateStatus");
  const updateCancelBtn = document.getElementById("updateCancelBtn");
  const matrixCanvas = document.getElementById("matrixCanvas");
  const mCtx = matrixCanvas.getContext("2d");

  const CHAOS_CLASSES = [
    "light-mode", "comic-mode", "upside-down", "mirror-mode", "disco-mode",
    "invert-mode", "blur-mode", "giant-mode", "shrink-mode", "tilt-mode",
    "retro98-mode", "pixel-mode", "matrix-mode", "drunk-mode", "hacker-mode"
  ];

  // Store original headings for Porkify toggle restore
  const headingNodes = [...document.querySelectorAll("main h1, main h2, main h3")];
  const originalHeadings = headingNodes.map((n) => n.innerHTML);
  let porkified = false;

  // Timers
  let bsodTimer = null;
  let updateTimer = null;
  let matrixInterval = null;
  let matrixDrops = [];

  function syncRescuePill() {
    const active =
      CHAOS_CLASSES.some((c) => document.body.classList.contains(c)) ||
      porkified ||
      !bsodOverlay.hidden ||
      !updateOverlay.hidden;
    rescuePill.hidden = !active;
  }

  // Emoji rain spawner (Ducks, Tacos, Cash, etc.)
  function spawnEmojiRain(emojis, count = 28) {
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "rain-sprite";
      span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      span.style.left = `${Math.random() * 98}vw`;
      span.style.fontSize = `${1.6 + Math.random() * 2}rem`;
      span.style.animationDuration = `${2.2 + Math.random() * 2.8}s`;
      span.style.animationDelay = `${Math.random() * 0.8}s`;
      document.body.appendChild(span);
      setTimeout(() => span.remove(), 5800);
    }
  }

  // Matrix Rain Canvas Engine
  function resizeMatrix() {
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
    const cols = Math.max(10, Math.floor(matrixCanvas.width / 18));
    matrixDrops = Array.from({ length: cols }, () => Math.floor(Math.random() * -40));
  }
  window.addEventListener("resize", resizeMatrix);
  resizeMatrix();

  const MATRIX_CHARS = "GOON01$€¥£PORKAI42069%#&*";

  function drawMatrixFrame() {
    mCtx.fillStyle = "rgba(0, 12, 4, 0.08)";
    mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    mCtx.fillStyle = "#22c55e";
    mCtx.font = "15px monospace";
    for (let i = 0; i < matrixDrops.length; i++) {
      const ch = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
      mCtx.fillText(ch, i * 18, matrixDrops[i] * 18);
      if (matrixDrops[i] * 18 > matrixCanvas.height && Math.random() > 0.975) {
        matrixDrops[i] = 0;
      }
      matrixDrops[i] += 1;
    }
  }

  function toggleMatrix(forceState) {
    const turnOn = typeof forceState === "boolean"
      ? forceState
      : !document.body.classList.contains("matrix-mode");
    document.body.classList.toggle("matrix-mode", turnOn);
    if (turnOn) {
      resizeMatrix();
      if (matrixInterval) clearInterval(matrixInterval);
      matrixInterval = setInterval(drawMatrixFrame, 52);
    } else if (matrixInterval) {
      clearInterval(matrixInterval);
      matrixInterval = null;
      mCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    }
  }

  // Fake BSOD Overlay
  function openBsod() {
    bsodOverlay.hidden = false;
    let pct = 0;
    bsodPct.textContent = "0";
    API.playSound("tuba");
    if (bsodTimer) clearInterval(bsodTimer);
    bsodTimer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14 + 3));
      bsodPct.textContent = String(pct);
      if (pct >= 100) {
        clearInterval(bsodTimer);
        bsodTimer = null;
      }
    }, 380);
    syncRescuePill();
  }

  function closeBsod() {
    bsodOverlay.hidden = true;
    if (bsodTimer) { clearInterval(bsodTimer); bsodTimer = null; }
    syncRescuePill();
  }

  bsodOverlay.addEventListener("click", closeBsod);

  // Fake Windows Update 99% Overlay
  const UPDATE_MSGS = [
    "Installing Mark_Pork_Blink_Driver_v4.2…",
    "Downloading extra CSS flexbox margins…",
    "Negotiating with Intern Kevin's laptop…",
    "Polishing billionaire Patagonia vest…",
    "Removing 0 bugs and adding 14 new ones…",
    "Convincing DNS to forgive us…"
  ];

  function openOsUpdate() {
    updateOverlay.hidden = false;
    let pct = 98.1;
    updatePct.textContent = "98%";
    updateStatus.textContent = UPDATE_MSGS[0];
    API.playSound("robot");
    if (updateTimer) clearInterval(updateTimer);
    let tick = 0;
    updateTimer = setInterval(() => {
      tick += 1;
      pct = pct >= 99.9 ? 98.0 : Number((pct + 0.3).toFixed(1));
      updatePct.textContent = `${pct}%`;
      if (tick % 3 === 0) {
        updateStatus.textContent = UPDATE_MSGS[Math.floor(Math.random() * UPDATE_MSGS.length)];
      }
    }, 700);
    syncRescuePill();
  }

  function closeOsUpdate() {
    updateOverlay.hidden = true;
    if (updateTimer) { clearInterval(updateTimer); updateTimer = null; }
    syncRescuePill();
  }

  updateCancelBtn.addEventListener("click", closeOsUpdate);
  updateOverlay.addEventListener("click", (e) => {
    if (e.target === updateOverlay) closeOsUpdate();
  });

  // Porkify headings
  const PORK_LINES = [
    "Mark Pork Says Hi 🦎",
    "Smoking These Meats 🥩",
    "Totally Normal Human Page",
    "Meata Series Z Funding",
    "Please Blink Vertically"
  ];

  function togglePorkify() {
    porkified = !porkified;
    headingNodes.forEach((node, i) => {
      if (porkified) {
        node.textContent = PORK_LINES[i % PORK_LINES.length];
      } else {
        node.innerHTML = originalHeadings[i];
      }
    });
    syncRescuePill();
  }

  // Mini Fireball & Mini Hammer on a random visible card
  function miniFireballAttack() {
    const cards = API.getVisibleTargetCards();
    if (!cards.length) return;
    const victim = cards[Math.floor(Math.random() * cards.length)];
    API.launchFireball(window.innerWidth * 0.5, 90, victim);
    API.playSound("laser");
  }

  function miniHammerAttack() {
    const cards = API.getVisibleTargetCards();
    if (!cards.length) return;
    const victim = cards[Math.floor(Math.random() * cards.length)];
    const r = victim.getBoundingClientRect();
    API.spawnShockwave(r.left + r.width / 2, Math.max(100, r.top + 30), "#facc15");
    API.spawnFloatPop(r.left + r.width / 2, Math.max(90, r.top), "🔨 CLANG!", "#facc15");
    victim.classList.remove("hanging-left", "hanging-right", "fallen-element");
    victim.classList.add(Math.random() < 0.5 ? "hanging-left" : "hanging-right");
    API.triggerQuake();
    API.playSound("boom");
  }

  // Reset everything cleanly back to crisp Dark Mode!
  function resetAllChaos() {
    CHAOS_CLASSES.forEach((c) => document.body.classList.remove(c));
    document.body.classList.remove("barrel-roll", "mega-shake", "crash-mode");
    toggleMatrix(false);
    closeBsod();
    closeOsUpdate();
    API.repairAllDamage();
    API.clearPopups();
    if (porkified) {
      porkified = false;
      headingNodes.forEach((n, i) => { n.innerHTML = originalHeadings[i]; });
    }
    const drunkBtn = document.getElementById("drunkModeBtn");
    if (drunkBtn) drunkBtn.textContent = "🌀 Wobble Mode: OFF";
    syncRescuePill();
    API.playSound("levelup");
    API.showToast("🌙 Dark Mode restored! All chaos cleaned up.");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "reset_dark" } }));
  }

  // All 24 Unique Chaos Actions!
  const CHAOS_ACTIONS = {
    lightmode: () => {
      document.body.classList.remove("retro98-mode", "hacker-mode");
      const on = document.body.classList.toggle("light-mode");
      API.playSound(on ? "airhorn" : "win");
      API.showToast(on ? "☀️ MY EYES!! Blinding Light Mode Activated!" : "🌙 Phew! Back to Dark Mode.");
    },
    upsidedown: () => {
      const on = document.body.classList.toggle("upside-down");
      API.playSound("boing");
      API.showToast(on ? "🙃 Australian Mode ON! Welcome down under." : "Flipped right-side up!");
    },
    disco: () => {
      const on = document.body.classList.toggle("disco-mode");
      API.playSound("levelup");
      API.showToast(on ? "🌈 DISCO RAVE INITIATED!" : "Party over, back to coding.");
    },
    comicsans: () => {
      const on = document.body.classList.toggle("comic-mode");
      API.playSound("tuba");
      API.showToast(on ? "🔤 Comic Sans Curse applied! Designers weeping." : "Sanity font restored.");
    },
    ducks: () => {
      spawnEmojiRain(["🦆", "🐥", "🦢"], 34);
      API.playSound("duck");
      API.showToast("🦆 DUCK INVASION INCOMING!");
    },
    tacos: () => {
      spawnEmojiRain(["🌮", "🌯", "🥑", "🌶️"], 32);
      API.playSound("boing");
      API.showToast("🌮 IT IS OFFICIALLY TACO TUESDAY!");
    },
    money: () => {
      spawnEmojiRain(["💸", "💵", "💰", "🤑", "🪙"], 36);
      API.playSound("chaching");
      API.updateValuation(88);
      API.showToast("💸 VC CASH RAIN! (+$88B imaginary valuation)");
    },
    bsod: () => openBsod(),
    osupdate: () => openOsUpdate(),
    barrelroll: () => {
      document.body.classList.remove("barrel-roll");
      void document.body.offsetWidth;
      document.body.classList.add("barrel-roll");
      API.playSound("laser");
      API.showToast("🌀 DO A BARREL ROLL!");
      setTimeout(() => document.body.classList.remove("barrel-roll"), 1300);
    },
    mirror: () => {
      const on = document.body.classList.toggle("mirror-mode");
      API.playSound("boing");
      API.showToast(on ? "🪞 Welcome to the Mirror Universe!" : "Un-mirrored.");
    },
    invert: () => {
      const on = document.body.classList.toggle("invert-mode");
      API.playSound("robot");
      API.showToast(on ? "🌗 Reality Inverted!" : "Reality restored.");
    },
    matrix: () => {
      toggleMatrix();
      API.playSound("laser");
      API.showToast(document.body.classList.contains("matrix-mode") ? "🟩 Entering the Goon Matrix…" : "Matrix exited.");
    },
    retro98: () => {
      document.body.classList.remove("light-mode");
      const on = document.body.classList.toggle("retro98-mode");
      API.playSound(on ? "tuba" : "win");
      API.showToast(on ? "💾 Welcome to 1998! Sign my guestbook!" : "Returned to 2026.");
    },
    tilt: () => {
      const on = document.body.classList.toggle("tilt-mode");
      API.playSound("boing");
      API.showToast(on ? "📐 Somebody leaned on the website." : "Levelled out!");
    },
    shrink: () => {
      document.body.classList.remove("giant-mode");
      const on = document.body.classList.toggle("shrink-mode");
      API.playSound("laser");
      API.showToast(on ? "🔬 Honey, I shrunk the startup!" : "Back to normal scale.");
    },
    blur: () => {
      const on = document.body.classList.toggle("blur-mode");
      API.playSound("trombone");
      API.showToast(on ? "👓 Someone stole your glasses!" : "20/20 vision restored!");
    },
    hydra: () => {
      API.spawnPrankPopup();
      setTimeout(() => API.spawnPrankPopup(), 180);
      setTimeout(() => API.spawnPrankPopup(), 360);
      API.playSound("airhorn");
      API.showToast("🪟 3 wildly different popups unleashed!");
    },
    minifire: () => {
      miniFireballAttack();
      API.showToast("🔥 Fireball incoming! Click the burning card to put it out!");
    },
    minihammer: () => {
      miniHammerAttack();
      API.showToast("🔨 Knocked a card loose by one screw!");
    },
    porkify: () => {
      togglePorkify();
      API.playSound("robot");
      API.showToast(porkified ? "🦎 All headings converted to Mark Pork!" : "Original headings restored.");
    },
    earthquake: () => {
      API.triggerQuake();
      API.playSound("boom");
      API.spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, "#ef4444");
      API.showToast("🌋 9.2 MAGNITUDE CSS QUAKE!");
    },
    screamer: () => API.triggerScreamer(),
    reset: () => resetAllChaos()
  };

  // Wire all 24 Chaos Wall buttons
  document.querySelectorAll(".chaos-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fn = CHAOS_ACTIONS[btn.dataset.chaos];
      if (fn) {
        fn();
        syncRescuePill();
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "chaos", key: btn.dataset.chaos } }));
      }
    });
  });

  // Random chaos pool triggered when pressing Accept on ANY ad / popup / cookie!
  const RANDOM_CHAOS_KEYS = [
    "lightmode", "upsidedown", "disco", "comicsans", "ducks", "tacos",
    "money", "barrelroll", "mirror", "invert", "matrix", "retro98",
    "tilt", "shrink", "blur", "minifire", "minihammer", "porkify",
    "earthquake", "bsod"
  ];

  window.triggerRandomChaos = function (source = "Ad") {
    if (Math.random() < 0.12) {
      API.triggerScreamer();
      API.showToast(`😱 ${source} triggered a SURPRISE SCREAMER!`);
      return;
    }
    const key = RANDOM_CHAOS_KEYS[Math.floor(Math.random() * RANDOM_CHAOS_KEYS.length)];
    if (CHAOS_ACTIONS[key]) {
      CHAOS_ACTIONS[key]();
      syncRescuePill();
      API.showToast(`🎲 ${source} triggered: ${key.toUpperCase()}!`);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "chaos", key } }));
    }
  };

  resetChaosBtn.addEventListener("click", resetAllChaos);
  rescuePill.addEventListener("click", resetAllChaos);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!bsodOverlay.hidden) closeBsod();
      if (!updateOverlay.hidden) closeOsUpdate();
      [
        "fullscreenAd", "screamerOverlay", "dnpModal",
        "termModal", "trophyModal", "gameEndOverlay"
      ].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) el.hidden = true;
      });
    }
  });

  // ==========================================
  // 45+ EXTRA HILARIOUS PRANK POPUP SCENARIOS
  // ==========================================
  const MORE_POPUPS = [
    { title: "EXTRA! EXTRA!", heading: "Local Div Refuses To Center", body: "Engineers negotiators called in with fresh oat milk and flexbox prayers." },
    { title: "🧾 RECEIPT #42069", heading: "1x Imaginary Yacht", body: "Subtotal: $42,000,000. Tax: 2 Tacos. Tip: Pure Aura." },
    { title: ":( WINDOWS VIBES", heading: "Fatal Error: Too Chill", body: "Please press Accept to immediately regret your decision." },
    { title: "🦎 MEATA ALERT", heading: "Blinking Firmware Update", body: "Mark Pork's left eyelid is ready to install v2.4. Reboot mammal?" },
    { title: "☎️ MISSED CALL", heading: "From: Mom (2nd Time)", body: "“Are you really making a website about gooning?”" },
    { title: "🚀 SERIES Ω OFFER", heading: "SoftBank Wired By Mistake", body: "Keep the $2B or trade it for a mystery Patagonia vest?" },
    { title: "💾 1998 FLASHBACK", heading: "You Have 1 New Guestbook Sign!", body: "Someone with a flame-cursor GIF called your site 'rad'." },
    { title: "🦖 DINO REPORT", heading: "Wi-Fi Velociraptor Sighted", body: "It chewed on the Ethernet cable. Speed is now 0.4 kbps." },
    { title: "☕ CAFFEINE WARNING", heading: "Bloodstream At 80% Espresso", body: "Consider drinking 1 molecule of water soon." },
    { title: "🏆 AWARD NOMINEE", heading: "Most Unnecessary CSS", body: "You beat 12 Fortune 500 intranets and a toaster." },
    { title: "📦 AMAZON PARODY", heading: "Your Package Is 48 Stops Away", body: "Contents: 1 box of confidence and 3 loose screws." },
    { title: "📣 HR MEMO", heading: "No More Microwaving Fish", body: "Also please stop replacing database backups with vibes." },
    { title: "🎮 ACHIEVEMENT", heading: "Clicked 47 Suspicious Popups", body: "Your antivirus just quietly moved to Canada." },
    { title: "🌡️ SERVER TEMP", heading: "Currently At Brisket Level", body: "225°F low and slow — ideal for smoked brisket and Node.js." },
    { title: "🧙 WIZARD ADVICE", heading: "Do Not Deploy On Friday", body: "Just kidding, Greg already did it and broke Tuesday too." },
    { title: "🦆 DUCK UNION", heading: "Demanding More Bread", body: "They have surrounded the parking lot and honk in unison." },
    { title: "💳 CARD CHECK", heading: "Balance: 3 High-Fives", body: "Declined for the yacht, approved for 1 lukewarm LaCroix." },
    { title: "🔒 VIP LOCK", heading: "Secret Founder Lounge", body: "Inside is literally just a beanbag chair and an expired coupon." },
    { title: "📰 BREAKING NEWS", heading: "Button Escapes Interview", body: "Said it was 'tired of being clicked without consent.'" },
    { title: "🛸 UFO UPDATE", heading: "Aliens Want Your Pitch Deck", body: "They promised $10T if Slide 4 has a bigger rocket emoji." },
    { title: "🎧 DJ MODE", heading: "Airhorn License Expiring", body: "Click Accept to blast chaos right across the page." },
    { title: "🍕 LUNCH POLL", heading: "Pizza Instead Of Raises?", body: "CEO already voted 'Yes' 14 times from alt accounts." },
    { title: "🧠 BRAINROT AUDIT", heading: "Tab Count: Alarming", body: "Closing 1 tab heals 3% of your laptop's soul." },
    { title: "🌈 VIBE CHECK", heading: "Aura Detected: Unstable", body: "Press Accept to roll the chaos wheel on the whole website!" },
    { title: "💻 MACOS DIALOG", heading: "Finder Wants To Nap", body: "It's been dragging folders since 2014 and deserves a break." },
    { title: "⚡ BATTERY 1%", heading: "Living Dangerously", body: "Don't plug it in. Feel the adrenaline." },
    { title: "🕵️ PRIVACY NOTE", heading: "We Sold Nothing", body: "Nobody wanted to buy our spreadsheet of duck jokes." },
    { title: "🎪 CIRCUS INVITE", heading: "Join Our Board Meeting", body: "Dress code: fleece vest and reckless optimism." },
    { title: "🧪 LAB RESULT", heading: "Pure Unfiltered HTML", body: "99.9% satire, 0.1% accidentally working JavaScript." },
    { title: "🌮 TACO ALARM", heading: "Emergency Crunchwrap", body: "Drop everything. Deploy snacks immediately." },
    { title: "🤖 AI CONFESSION", heading: "I'm Just 12 If-Statements", body: "Please don't tell the investors on Sand Hill Road." },
    { title: "🎭 PLOT TWIST", heading: "Intern Kevin Is The CEO", body: "He promoted himself while everyone was in a standup." },
    { title: "📉 RED ALERT", heading: "Chart Went Left Somehow", body: "Economists are staring silently at the monitor." },
    { title: "📈 GREEN ALERT", heading: "Up 900,000% On Vibes", body: "Still $0 in the bank, but the font looks expensive." },
    { title: "🪑 CHAIR REVIEW", heading: "Spins At 400 RPM", body: "OSHA has politely left the chat." },
    { title: "🧼 CLEANUP TIP", heading: "Too Many Popups?", body: "Hit the glowing Moon Rescue Pill at top-right anytime!" },
    { title: "🎵 LOFI STREAM", heading: "Beats To Panic-Pivot To", body: "Now playing: Keystroke Rain & Distant Slack Pings." },
    { title: "🔮 HOROSCOPE", heading: "Today Looks Chaotic", body: "Avoid bright white light mode… unless you click Accept." },
    { title: "🏁 FINISH LINE", heading: "You Found A Rare Popup!", body: "Screenshot this for +1000 imaginary Silicon Valley clout." },
    { title: "🧊 CHILL CHECK", heading: "Cool Down Your CPU", body: "Our spinning sticker has achieved low Earth orbit." },
    { title: "🍔 BURGER DROP", heading: "Free Virtual Fries*", body: "*Only redeemable inside the Comic Sans dimension." },
    { title: "🗝️ EASTER EGG", heading: "Dark Mode Forever", body: "Press Esc or the Moon icon to escape any overlay prank." },
    { title: "📡 SIGNAL LOST", heading: "Contacting Mark Pork…", body: "Busy surfing with 4 pounds of sunscreen." },
    { title: "🧨 BOOM NOTICE", heading: "Greg Heard You Talking", body: "Check the DO NOT PRESS button. He's sharpening his hammer." },
    { title: "👑 ROYAL DECREE", heading: "Accept Chaos?", body: "Press Accept to flip, invert, blind, or duck-storm this site!" }
  ];
  API.PRANK_POPUPS.push(...MORE_POPUPS);

  // ==========================================
  // 150 MORE UNIQUE, CRAZY-PRICED SUBSCRIPTIONS
  // (Brings total catalog to 253 plans!)
  // ==========================================
  const MORE_SUBS = [
    ["Dark Mode Insurance", "$0.01/blink", "Ego", "Protects your retinas from blinding white ads."],
    ["Light Mode Punisher", "$19/scream", "Ego", "Flashes pure #FFFFFF when you miss a deadline."],
    ["Comic Sans Amnesty", "$420/font", "Ego", "Pays lawyers to forgive your slide deck."],
    ["Reverse Gravity Hosting", "$88/flip", "AI", "Serves websites upside down in Australia."],
    ["BSOD Wallpaper Club", "$11/crash", "Ego", "Convince your boss you're busy."],
    ["99% Update Simulator", "$3.99/wait", "AI", "Keeps your meetings eternally delayed."],
    ["Duck Taxi Network", "$7.50/quack", "Pets", "Zero emissions, 100% feathers."],
    ["Taco Drone Fleet", "$199/crunch", "Snacks", "Airdrops salsa directly to your desk."],
    ["Pork Blink Calibration", "$69/lid", "Lizard", "Synchronizes eyes within 0.04s."],
    ["Brisket Bark Analyzer", "$24/smoke", "Lizard", "AI rates your crust 'dangerously human'."],
    ["Sunscreen SPF 9000", "$55/tube", "Lizard", "Guaranteed opaque surfer sheen."],
    ["Anti-Kevin Firewall", "$14/typo", "AI", "Blocks Intern Kevin from editing line 1."],
    ["Flexbox Therapy", "$120/hr", "AI", "Listens while you explain why it wrapped."],
    ["Z-Index Escalation", "$999/layer", "AI", "Instant z-index: 2147483647 privileges."],
    ["CSS Quake Defense", "$49/tremor", "Ego", "Welds cards back to the viewport."],
    ["Screamer Sound Pack", "$6/jump", "Snacks", "Adds mild chaos to Zoom calls."],
    ["Barrel Roll Transit", "$12/spin", "Ego", "Every link does a 360 before loading."],
    ["Mirror Mode Gym", "$38/rep", "Pets", "Read your KPIs backwards for focus."],
    ["Pixel Crunch Pass", "$4/edge", "AI", "Deletes border-radius from the planet."],
    ["GeoCities Revival", "$19.98/yr", "Ego", "Includes sparkling under-construction GIF."],
    ["Y2K Chrome Trim", "$27/gloss", "Ego", "Makes every dialog look like 2001."],
    ["Vaporwave Fogger", "$15/sunset", "Snacks", "Pumps neon cyan mist into standups."],
    ["Newspaper Boy API", "$8/extra", "Ego", "Shouts your commit message downtown."],
    ["Thermal Receipt Log", "$2/roll", "AI", "Prints 4-foot console warnings."],
    ["Amber CRT Glow", "$31/scan", "AI", "Warm phosphor eyes at 2AM."],
    ["Mac Traffic Lights", "$499/dot", "Ego", "Red, yellow, green circles that look rich."],
    ["Brutalist Slab Kit", "$99/border", "Ego", "Adds 8px black shadow to sandwiches."],
    ["Hype Inflation Hedge", "$10k/mo", "Ego", "Tracks buzzwords per square inch."],
    ["Invisible Yacht Dock", "$80k/yr", "Ego", "Parking for boats you haven't bought."],
    ["Cold Brew Pipeline", "$140/mo", "Snacks", "CI/CD for caffeine delivery."],
    ["Oat Milk Futures", "$22/carton", "Snacks", "Locks in barista pricing till 2031."],
    ["Bagel Scrum Master", "$75/schmear", "Snacks", "Turns daily standup into brunch."],
    ["Crouton Blockchain", "$19/salad", "AI", "Verifies crispiness on-chain."],
    ["Guac Extra Tier", "$9.99/scoop", "Snacks", "We know it's extra. You know it's extra."],
    ["Ketchup Packet Vault", "$1/sq", "Snacks", "Never run dry during late coding."],
    ["Midnight Cereal Club", "$16/bowl", "Snacks", "Soggy crunch telemetry included."],
    ["Spicy Ramen Boost", "$13/pack", "Snacks", "Unlocks +40% typing speed."],
    ["Bubble Tea Loadtest", "$29/pearl", "Snacks", "Stress-tests straws at scale."],
    ["Pretzel Knot VPN", "$18/twist", "Snacks", "Encrypts snacks through salty tunnels."],
    ["Donut Glaze CDN", "$44/box", "Snacks", "Zero-latency sprinkles worldwide."],
    ["Waffle Iron Cloud", "$67/press", "Snacks", "Grid layout you can eat."],
    ["Sriracha Hotfix", "$7/drop", "Snacks", "Patches bland deployments live."],
    ["Pickles As A Service", "$9/jar", "Snacks", "Crisp crunch delivered quarterly."],
    ["Nacho Cheese Mesh", "$52/dip", "Snacks", "Microservices dipped in cheddar."],
    ["Croissant Scaling", "$34/layer", "Snacks", "Flaky architecture by design."],
    ["Hamster Wheel Power", "$21/watt", "Pets", "100% renewable rodent energy."],
    ["Parrot Code Review", "$17/squawk", "Pets", "Repeats 'LGTM' loudly all day."],
    ["Turtle Sprint Coach", "$5/inch", "Pets", "Slow and steady misses every deadline."],
    ["Pug Breathing Foley", "$3/snort", "Pets", "Soothing office background track."],
    ["Goldfish UX Tester", "$14/loop", "Pets", "Forgets your nav menu every 3s."],
    ["Ferret Cable Runner", "$28/ft", "Pets", "Threads HDMI behind drywall."],
    ["Llama Sentiment Bot", "$39/spit", "Pets", "Rates bad emails with attitude."],
    ["Penguin Linux Admin", "$99/sudo", "Pets", "Refuses to talk to Windows users."],
    ["Owl Night Shift", "$45/hoot", "Pets", "Monitors logs while you snore."],
    ["Raccoon QA Lead", "$32/crash", "Pets", "Breaks features like a pro."],
    ["Squirrel Roadmap AI", "$11/nut", "Pets", "Pivots to shiny things instantly."],
    ["Corgi Standup Timer", "$19/bork", "Pets", "Stops rambling with a cute yap."],
    ["Capybara Zen Mode", "$8/chill", "Pets", "Unbothered by production outages."],
    ["Hedgehog Rollback", "$23/curl", "Pets", "Spiky protection for main branch."],
    ["Frog Deploy Alert", "$6/ribbit", "Pets", "Croaks whenever CI turns green."],
    ["Moth Dark Mode Fan", "$2/flap", "Pets", "Really hates blinding white sites."],
    ["Otter Pair Coding", "$41/hold", "Pets", "Holds your hand through regex."],
    ["Bee Hive Sync", "$16/buzz", "Pets", "Worker threads humming in harmony."],
    ["Badger Bug Bounty", "$58/dig", "Pets", "Relentlessly digs up edge cases."],
    ["Koala Uptime SLA", "$12/nap", "Pets", "Sleeps 20 hours, vibing always."],
    ["Meata Water Bottle", "$48/sip", "Lizard", "Engineered for convincing hydration."],
    ["Terrarium Thermostat", "$15/deg", "Lizard", "Optimal 82°F executive basking."],
    ["Heat Lamp Keynote", "$220/glow", "Lizard", "Extra crisp reptile spotlight."],
    ["Sweet BBQ Plugin", "$9/bottle", "Lizard", "Auto-places sauce on bookshelves."],
    ["Hawaii Surf VPN", "$33/wave", "Lizard", "Hydrofoil directly into production."],
    ["Senate Hearing Prep", "$4,000/blink", "Lizard", "Practice sipping water slowly."],
    ["Metaverse Leg DLC", "$199/shin", "Lizard", "Coming soon since 2021."],
    ["VR Chin Cushion", "$29/foam", "Lizard", "Prevents awkward headset tan."],
    ["Bunker Snacks Crate", "$850/mo", "Lizard", "Freeze-dried oat milk & clout."],
    ["Lizard Tail Backup", "$77/regrow", "Lizard", "Self-healing microservice limbs."],
    ["Scale Polish Kit", "$19/buff", "Lizard", "Matte finish for 4K interviews."],
    ["Cold-Blooded KPI", "$64/qtr", "Lizard", "Emotionless growth dashboards."],
    ["Eyelid Sync Pro", "$21/sec", "Lizard", "Fixes side-blink glitches fast."],
    ["Backyard Smoker AI", "$149/rack", "Lizard", "Predicts bark readiness ±2 min."],
    ["GoonVerse Deed #2", "$2,400/px", "Lizard", "Prime swampfront digital dirt."],
    ["Agentic Toaster", "$99/slice", "AI", "Autonomously burns sourdough."],
    ["Hallucination Shield", "$45/fact", "AI", "Only makes up 3 stats per page."],
    ["Prompt Whisperer", "$79/try", "AI", "Adds 'think step by step' for you."],
    ["Token Diet Plan", "$19/k", "AI", "Cuts polite words like 'please'."],
    ["Synthetic High-Five", "$4/slap", "AI", "Encouragement from zero humans."],
    ["AI Excuse Synthesizer", "$28/lie", "AI", "Generates creative DNS stories."],
    ["Neural Nap Planner", "$17/zz", "AI", "Schedules power naps between PRs."],
    ["Vector Soup API", "$62/bowl", "AI", "Embeds your grocery list in 1536D."],
    ["Vibe Compiler Pro", "$110/run", "AI", "Turns vague wishes into JS."],
    ["Agent Swarm Intern", "$300/bot", "AI", "14 bots arguing over a semicolon."],
    ["Deep Learning Mug", "$22/cup", "AI", "Holds hot coffee and hubris."],
    ["LLM Compliment Drip", "$9/boost", "AI", "Calls every commit 'brilliant'."],
    ["GPU Heater Lease", "$180/mo", "AI", "Warms your room with tensor math."],
    ["Gradient Descent Gym", "$44/step", "AI", "Only goes downhill efficiently."],
    ["Overfit Hoodie", "$65/fit", "AI", "Works great only at home."],
    ["Quantum Coin Flip", "$12/bit", "AI", "Heads and tails until you look."],
    ["Blockchain Toast", "$5/crumb", "AI", "Immutable breakfast ledger."],
    ["Zero-Knowledge Joke", "$18/pun", "AI", "Proves it's funny without telling."],
    ["Recursive Meeting AI", "$90/call", "AI", "Books meetings about meetings."],
    ["Auto-TLDR Machine", "$15/doc", "AI", "Summarizes 10 pages to 'no'."],
    ["CEO Nodding Coach", "$125/hr", "Ego", "Look deeply fascinated on mute."],
    ["LinkedIn Cry Filter", "$7/post", "Ego", "Turns typos into life lessons."],
    ["Forbes Waitlist VIP", "$299/yr", "Ego", "Almost 30 Under 30 forever."],
    ["Sand Hill Name Drop", "$45/drop", "Ego", "'I was just chatting with Marc…'"],
    ["Turtleneck Ironing", "$16/fold", "Ego", "Crisp Steve vibes every Monday."],
    ["Fake Keynote Clicker", "$34/beep", "Ego", "Slide advances on pure aura."],
    ["Billionaire Whisper", "$89/tone", "Ego", "Speak 40% quieter for authority."],
    ["Stealth Logo Reveal", "$199/gif", "Ego", "A black square fading into grey."],
    ["Visionary Eyebrows", "$24/arch", "Ego", "Look intensely thoughtful in pics."],
    ["Yacht Name Generator", "$14/hull", "Ego", "'Q4 Write-Off II' included."],
    ["Founder Cold Plunge", "$119/ice", "Ego", "Brag about shivering at 5AM."],
    ["Podcast Mic Arm", "$72/flex", "Ego", "Makes lunch orders sound profound."],
    ["Equity Napkin Frame", "$55/box", "Ego", "Gold-leaf frame for 0.01% IOUs."],
    ["VC Ghosting Aloe", "$11/tube", "Ego", "Soothes 'let's stay in touch'."],
    ["Clout Dividend Fund", "$42/mo", "Ego", "Pays out in likes and envy."],
    ["All-Hands Applause", "$6/clap", "Ego", "Guaranteed standing ovation."],
    ["Boardroom Swivel", "$29/spin", "Ego", "Turn dramatically with a cat."],
    ["Palo Alto Breeze", "$19/gust", "Ego", "Scent of freshly funded dreams."],
    ["Private Jet Wallpaper", "$8/4k", "Ego", "Window view from economy row 32."],
    ["Startup Glossary Pro", "$13/word", "Ego", "Master 'synergy' in 2 minutes."],
    ["Escape Button Oil", "$9/drop", "Ego", "Keeps Runaway Buttons slippery."],
    ["Popup Hydra Pack", "$27/pop", "Ego", "Close 1, spawn 3 more jokes."],
    ["Infinite Scroll Fuel", "$5/mile", "Snacks", "Lubricates your mouse wheel."],
    ["Keyboard Click ASMR", "$4/tap", "AI", "Sounds like 10x engineering."],
    ["Rubber Duck Army", "$36/pod", "Pets", "12 ducks staring at your bugs."],
    ["Lawn Chair IPO", "$999/sit", "Ego", "Take your backyard public."],
    ["Gold-Plated Enter Key", "$79/hit", "Ego", "Ship code with extra drama."],
    ["Bento Box Metrics", "$18/grid", "Snacks", "Pretty charts with zero sales."],
    ["Silly Goose License", "$3.50/yr", "Pets", "Official permit for web pranks."],
    ["Zero-Bug Wish", "$999/try", "AI", "Results not guaranteed ever."],
    ["Emergency Meme Kit", "$12/gif", "Snacks", "Deploy humor under pressure."],
    ["Wi-Fi Cheerleader", "$14/bar", "Pets", "Chants 'GO ROUTER GO!'."],
    ["Clown Horn Commit", "$6/push", "Snacks", "Honks on Friday deploys."],
    ["Confetti Quota Max", "$25/pop", "Ego", "10 million virtual squares/mo."],
    ["Moon Rename Lease", "$8B/yr", "Lizard", "Temporary dibs on the dark side."],
    ["Taco Tuesday Forever", "$49/wk", "Snacks", "Replaces Wednesday with Taco 2."],
    ["Hover Dodge Armor", "$21/dodge", "AI", "Buttons run at 40 mph."],
    ["Greg Truce Treaty", "$5,000/yr", "Ego", "Stops fireballs for 12 seconds."],
    ["Hammer Dent Buffer", "$85/card", "AI", "Un-bends hanging divs fast."],
    ["Fire Hose Deluxe", "$39/spray", "Snacks", "Extinguishes flaming banners."],
    ["Mark Pork Fanclub", "$4.99/mo", "Lizard", "Weekly brisket smoke updates."],
    ["Secret Level Key", "$1337/mo", "Ego", "Unlocks Hacker Mode green text."],
    ["Leftover Pizza Cloud", "$11/slice", "Snacks", "Cold morning snack storage."],
    ["Blinking Cursor VIP", "$3/flash", "AI", "Premium neon lime blink rate."],
    ["Unclosable Ad Shield", "$44/mo", "Ego", "Still dodges twice for fun."],
    ["Mega Quake Cushion", "$62/pad", "Pets", "Absorbs 9.2 CSS earthquakes."],
    ["Disco Ball Footer", "$19/spin", "Snacks", "Makes legal copy fabulous."],
    ["Mystery Prize Box", "$100/box", "Ego", "Guaranteed 1 chaotic prank."],
    ["One-Line Fix Magic", "$777/fix", "AI", "Removes stray typo from line 1."],
    ["Ultimate Goon Sovereign", "$999T/day", "Ego", "Unlocks all 253 imaginary plans."]
  ];
  API.EXTRA_SUBS.push(...MORE_SUBS);

  const totalCount = API.EXTRA_SUBS.length + 3;
  const subsCountEl = document.getElementById("subsCount");
  if (subsCountEl) subsCountEl.textContent = String(totalCount);
  const allCatBtn = document.querySelector('.cat-btn[data-cat="All"]');
  if (allCatBtn) allCatBtn.textContent = `All (${API.EXTRA_SUBS.length})`;

  API.renderMegaSubs();
})();
