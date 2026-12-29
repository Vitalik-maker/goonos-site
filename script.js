// ==========================================
// GoonOS™ v99 — Comedy Engine
// ==========================================

let soundEnabled = true;
let audioCtx = null;

function playTone(freq = 520, duration = 0.08, type = "sine") {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch { /* ignore autoplay restrictions */ }
}

function playChaChing() {
  playTone(784, 0.09, "triangle");
  setTimeout(() => playTone(1046, 0.16, "triangle"), 70);
}

function playBuzzer() {
  playTone(130, 0.28, "sawtooth");
}

// Header toggles
document.getElementById("soundToggle").addEventListener("click", (e) => {
  soundEnabled = !soundEnabled;
  e.target.textContent = soundEnabled ? "🔊" : "🔇";
  showToast(soundEnabled ? "Sound effects ON. Prepare your ears." : "Sound muted. Coward mode enabled.");
});

document.getElementById("hackerBtn").addEventListener("click", () => {
  document.body.classList.toggle("hacker-mode");
  const isHacker = document.body.classList.contains("hacker-mode");
  playTone(isHacker ? 660 : 330, 0.12, "square");
  showToast(isHacker ? "🕶️ Hacker Mode ON. You are now 'in the mainframe.'" : "Back to billionaire neon mode.");
});

// State
let valuation = 14.2;
let pivots = 0;
let lawsuits = 3;
let currentMode = "henchman";

const valuationEl = document.getElementById("valuationValue");
const hypeLevelEl = document.getElementById("hypeLevel");
const pivotsCountEl = document.getElementById("pivotsCount");
const lawsuitCountEl = document.getElementById("lawsuitCount");
const statusNote = document.getElementById("statusNote");
const toastStack = document.getElementById("toastStack");

const HYPE_LEVELS = ["UNHINGED", "DELUSIONAL", "PRE-REVENUE GOD", "MARK PORK TIER", "SEC IS WATCHING"];

function showToast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  toastStack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(20px)";
    el.style.transition = "all 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

let valuationNotified = false;
let valuationMultiplier = 1;
function updateValuation(addBillions) {
  const delta = addBillions > 0 ? addBillions * valuationMultiplier : addBillions;
  valuation = Math.max(0.01, valuation + delta);
  valuationEl.textContent = valuation >= 1000 ? `$${(valuation / 1000).toFixed(2)}T` : `$${valuation.toFixed(2)}B`;
  hypeLevelEl.textContent = HYPE_LEVELS[Math.min(HYPE_LEVELS.length - 1, Math.floor(pivots / 2))];
  if (valuation >= 1000 && !valuationNotified) {
    valuationNotified = true;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "valuation", value: valuation } }));
  }
}

let quakeTimer = null;
function triggerQuake() {
  document.body.classList.remove("mega-shake");
  void document.body.offsetWidth;
  document.body.classList.add("mega-shake");
  if (quakeTimer) clearTimeout(quakeTimer);
  quakeTimer = setTimeout(() => {
    document.body.classList.remove("mega-shake");
    quakeTimer = null;
  }, 480);
}

setInterval(() => updateValuation(0.01 + Math.random() * 0.04), 2500);

// Confetti Canvas
const canvas = document.getElementById("confettiCanvas");
const ctx = canvas.getContext("2d");
let particles = [];
function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti(count = 70) {
  const colors = ["#a8ff35", "#38bdf8", "#c084fc", "#ffffff", "#facc15"];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: window.innerWidth * (0.2 + Math.random() * 0.6),
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 13,
      vy: -(Math.random() * 11 + 4),
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 95 + Math.random() * 45,
      rot: Math.random() * 360
    });
  }
}

(function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.life -= 1; p.rot += 7;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.globalAlpha = Math.max(0, p.life / 120);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    ctx.restore();
  }
  requestAnimationFrame(animateConfetti);
})();

// Hero Buttons
const PIVOT_MESSAGES = [
  "Added 'Agentic AI' to the footer. +$2.1B valuation!",
  "Replaced our backend with a napkin drawing. VCs weeping.",
  "Wore a black turtleneck for 4 seconds. Stock up 300%.",
  "Renamed the README to 'Whitepaper'. Crypto bros arriving.",
  "Fired the toaster. Hired a Chief Breakfast Officer."
];

document.getElementById("pivotBtn").addEventListener("click", () => {
  pivots += 1;
  pivotsCountEl.textContent = String(pivots);
  updateValuation(2 + Math.random() * 4);
  launchConfetti(60);
  playChaChing();
  showToast(`🚀 ${PIVOT_MESSAGES[Math.floor(Math.random() * PIVOT_MESSAGES.length)]}`);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pivot", count: pivots } }));
});

document.getElementById("raiseBtn").addEventListener("click", () => {
  pivots += 1;
  pivotsCountEl.textContent = String(pivots);
  updateValuation(0.5);
  launchConfetti(85);
  playChaChing();
  showToast("💰 Wired $500M from Sand Hill Vibes! Treat yourself to 1 avocado.");
});

document.getElementById("pronounceBtn").addEventListener("click", () => {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance("gooning");
    utter.rate = 0.88;
    window.speechSynthesis.speak(utter);
    showToast("🔊 Pronounced: /ˈɡuː.nɪŋ/");
  }
});

// ==========================================
// 5-STEP "DO NOT PRESS" WARNING GAUNTLET
// Stops you with hilarious delays before spawning Greg!
// ==========================================
const dnpModal = document.getElementById("dnpModal");
const dnpStepTag = document.getElementById("dnpStepTag");
const dnpTitle = document.getElementById("dnpTitle");
const dnpBody = document.getElementById("dnpBody");
const dnpProgressFill = document.getElementById("dnpProgressFill");
const dnpNextBtn = document.getElementById("dnpNextBtn");
const dnpCancelBtn = document.getElementById("dnpCancelBtn");

const DNP_STEPS = [
  {
    tag: "WARNING 1 OF 5",
    title: "WHOA, STOP RIGHT THERE!",
    body: "You actually clicked 'DO NOT PRESS'? That button wakes up Greg. He slings fireballs and smashes HTML with a giant hammer.",
    btn: "I don't care →",
    wait: 0
  },
  {
    tag: "WARNING 2 OF 5",
    title: "LEGAL DEPARTMENT IS CRYING",
    body: "Three lawyers just dropped their oat-milk lattes. Are you 100% sure you want to unleash chaos on this innocent website?",
    btn: "Yes, unleash him →",
    wait: 0
  },
  {
    tag: "WARNING 3 OF 5 — COOLING OFF",
    title: "HOLD ON, THINK ABOUT YOUR CHOICES",
    body: "Mandatory 3-second 'please don't do this' pause installed by Mark Pork himself.",
    btn: "Unlocks in 3s…",
    wait: 3
  },
  {
    tag: "WARNING 4 OF 5",
    title: "WHO TAKES THE BLAME?",
    body: "When every card is hanging by one loose screw and smoking like a BBQ brisket, who do we blame in the Slack post-mortem?",
    btn: "Blame Intern Kevin →",
    wait: 0
  },
  {
    tag: "FINAL WARNING 5 OF 5",
    title: "THE RED BUTTON IS SWEATING…",
    body: "Last chance to turn back! Clicking below immediately spawns Greg, shakes the entire screen, and starts the boss fight.",
    btn: "🔥 RELEASE GREG NOW!",
    wait: 2
  }
];

let dnpStepIdx = 0;
let dnpWaitTimer = null;

function renderDnpStep() {
  const step = DNP_STEPS[dnpStepIdx];
  dnpStepTag.textContent = step.tag;
  dnpTitle.textContent = step.title;
  dnpBody.textContent = step.body;
  dnpProgressFill.style.width = `${((dnpStepIdx + 1) / DNP_STEPS.length) * 100}%`;

  if (dnpWaitTimer) { clearInterval(dnpWaitTimer); dnpWaitTimer = null; }

  if (step.wait > 0) {
    let left = step.wait;
    dnpNextBtn.disabled = true;
    dnpNextBtn.textContent = `Wait ${left}s…`;
    dnpWaitTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        clearInterval(dnpWaitTimer);
        dnpWaitTimer = null;
        dnpNextBtn.disabled = false;
        dnpNextBtn.textContent = dnpStepIdx === DNP_STEPS.length - 1 ? "🔥 RELEASE GREG NOW!" : "Okay, continue →";
      } else {
        dnpNextBtn.textContent = `Wait ${left}s…`;
      }
    }, 1000);
  } else {
    dnpNextBtn.disabled = false;
    dnpNextBtn.textContent = step.btn;
  }
}

document.getElementById("crashBtn").addEventListener("click", () => {
  dnpStepIdx = 0;
  dnpModal.hidden = false;
  playBuzzer();
  lawsuits += 1;
  lawsuitCountEl.textContent = String(lawsuits);
  renderDnpStep();
});

const GREG_UNLOCK_KEY = "goonos_greg_unlocked";

function syncRespawnButtons() {
  const unlocked = localStorage.getItem(GREG_UNLOCK_KEY) === "1";
  const rBtn = document.getElementById("respawnGregBtn");
  const wBtn = document.getElementById("respawnWave6Btn");
  if (rBtn) rBtn.hidden = !unlocked;
  if (wBtn) wBtn.hidden = !unlocked;
}
syncRespawnButtons();

dnpNextBtn.addEventListener("click", () => {
  if (dnpNextBtn.disabled) return;
  if (dnpStepIdx < DNP_STEPS.length - 1) {
    dnpStepIdx += 1;
    playTone(220 + dnpStepIdx * 90, 0.12, "sawtooth");
    renderDnpStep();
  } else {
    // FINALLY unleash Greg + crash shake!
    dnpModal.hidden = true;
    document.body.classList.add("mega-shake");
    setTimeout(() => document.body.classList.remove("mega-shake"), 500);
    playSound("airhorn");
    try { localStorage.setItem(GREG_UNLOCK_KEY, "1"); } catch { /* ignore */ }
    syncRespawnButtons();
    showToast("🔓 Instant RESPAWN GREG button unlocked at the top!");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "dnp_unleashed" } }));
    const w6 = document.getElementById("dnpWave6Check");
    startGregGame(false, w6 && w6.checked ? 6 : null);
  }
});

document.getElementById("respawnGregBtn")?.addEventListener("click", () => {
  rebuildAllShattered();
  startGregGame(false);
});
document.getElementById("respawnWave6Btn")?.addEventListener("click", () => {
  rebuildAllShattered();
  startGregGame(false, 6);
});

function closeDnpModal() {
  dnpModal.hidden = true;
  if (dnpWaitTimer) { clearInterval(dnpWaitTimer); dnpWaitTimer = null; }
  showToast("😮‍💨 Wise choice. Greg stays locked up... for now.");
}

dnpCancelBtn.addEventListener("click", closeDnpModal);
dnpModal.addEventListener("click", (e) => {
  if (e.target === dnpModal) closeDnpModal();
});

// Subtle temptation toasts whispering to press DO NOT PRESS!
const DNP_WHISPERS = [
  "Psst… press 🚨 DO NOT PRESS at the top… nothing bad will happen (lies).",
  "🔴 Still haven't pressed DO NOT PRESS? Greg is getting bored in there.",
  "👀 9 out of 10 CEOs pressed the glowing red button and survived."
];
setInterval(() => {
  if (autoChaos && !gameActive && dnpModal.hidden) {
    showToast(DNP_WHISPERS[Math.floor(Math.random() * DNP_WHISPERS.length)]);
  }
}, 22000);

// Bait ads scroll smoothly right to the DO NOT PRESS button & pulse it!
document.querySelectorAll(".bait-jump-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = document.getElementById("crashBtn");
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    playSound("duck");
    showToast("👉 There it is. Totally don't press it.");
  });
});

// ==========================================
// Live $GOON Stock Chart (<canvas>)
// ==========================================
const stockCanvas = document.getElementById("stockCanvas");
const sCtx = stockCanvas.getContext("2d");
const liveStockPrice = document.getElementById("liveStockPrice");
const liveStockDelta = document.getElementById("liveStockDelta");
const stockCommentary = document.getElementById("stockCommentary");

let stockHistory = [280, 310, 295, 340, 360, 330, 390, 410, 402, 420.69];

function drawStockChart() {
  const w = stockCanvas.width;
  const h = stockCanvas.height;
  sCtx.clearRect(0, 0, w, h);

  const min = Math.min(...stockHistory) * 0.9;
  const max = Math.max(...stockHistory) * 1.1;
  const range = Math.max(10, max - min);

  // Subtle horizontal grid
  sCtx.strokeStyle = "rgba(255,255,255,0.06)";
  sCtx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.lineTo(w, y);
    sCtx.stroke();
  }

  const last = stockHistory[stockHistory.length - 1];
  const prev = stockHistory[stockHistory.length - 2] || last;
  const up = last >= prev;
  const lineColor = up ? "#a8ff35" : "#f87171";

  sCtx.beginPath();
  stockHistory.forEach((val, i) => {
    const x = (i / (stockHistory.length - 1)) * (w - 20) + 10;
    const y = h - 18 - ((val - min) / range) * (h - 36);
    if (i === 0) sCtx.moveTo(x, y);
    else sCtx.lineTo(x, y);
  });
  sCtx.strokeStyle = lineColor;
  sCtx.lineWidth = 3.5;
  sCtx.stroke();

  // Fill gradient
  sCtx.lineTo(w - 10, h);
  sCtx.lineTo(10, h);
  sCtx.closePath();
  const grad = sCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, up ? "rgba(168,255,53,0.28)" : "rgba(248,113,113,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  sCtx.fillStyle = grad;
  sCtx.fill();

  const pct = (((last - prev) / Math.max(1, prev)) * 100).toFixed(1);
  liveStockPrice.textContent = `$${last.toFixed(2)}`;
  liveStockDelta.textContent = `${up ? "+" : ""}${pct}%`;
  liveStockDelta.className = `stock-delta ${up ? "up" : "down"}`;
}

function pushStock(change, msg) {
  const next = Math.max(12, stockHistory[stockHistory.length - 1] + change);
  stockHistory.push(next);
  if (stockHistory.length > 26) stockHistory.shift();
  drawStockChart();
  if (msg) stockCommentary.textContent = msg;
}

drawStockChart();
setInterval(() => pushStock((Math.random() - 0.45) * 18), 2200);

document.getElementById("pumpBtn").addEventListener("click", () => {
  pushStock(95 + Math.random() * 80, "Tweeted just 'hm.' Analysts lost their minds.");
  playChaChing();
  launchConfetti(30);
});
document.getElementById("aiRenameBtn").addEventListener("click", () => {
  pushStock(140 + Math.random() * 90, "Renamed to GoonOS.ai — added +$4B instantly.");
  playChaChing();
  updateValuation(4);
});
document.getElementById("dumpBtn").addEventListener("click", () => {
  pushStock(-120 - Math.random() * 80, "Live demo showed a 404 page. Still blaming Wi-Fi.");
  playBuzzer();
});
document.getElementById("yachtBtn").addEventListener("click", () => {
  pushStock(-45, "Bought a yacht as a 'mobile offsite productivity hub.'");
  showToast("🛥️ Yacht added to company tax write-offs.");
});

// ==========================================
// 3AM Founder Slack Simulator
// ==========================================
const slackMessages = document.getElementById("slackMessages");
const slackInput = document.getElementById("slackInput");

const SLACK_CAST = [
  { name: "Mark Pork", av: "MP", bg: "#a8ff35" },
  { name: "Brad Chadley (VC)", av: "VC", bg: "#38bdf8" },
  { name: "Legal (Crying)", av: "LG", bg: "#f87171" },
  { name: "Intern Kevin", av: "IK", bg: "#c084fc" },
  { name: "Patagonia Vest", av: "PV", bg: "#facc15" }
];

const SLACK_REPLIES = [
  "Love the energy. Let's circle back in Q7 and pretend we didn't see this.",
  "Quick question: is this scalable to 8 billion raccoons?",
  "Please stop saying 'AI' in the contract, the judge is exhausted.",
  "I accidentally deployed the lunch menu to production.",
  "Smoking meats right now. Sounds bullish.",
  "Can we make the logo 2% more aggressive?"
];

function addSlackMessage(sender, av, bg, text) {
  const row = document.createElement("div");
  row.className = "slack-msg";
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  row.innerHTML = `
    <div class="slack-av" style="background:${bg}">${av}</div>
    <div>
      <div class="slack-meta"><strong>${sender}</strong> ${time}</div>
      <div class="slack-body"></div>
    </div>
  `;
  row.querySelector(".slack-body").textContent = text;
  slackMessages.appendChild(row);
  slackMessages.scrollTop = slackMessages.scrollHeight;
}

addSlackMessage("Mark Pork", "MP", "#a8ff35", "Team, quick 3AM check-in. Have we disrupted blinking yet?");
addSlackMessage("Intern Kevin", "IK", "#c084fc", "Sir, I am literally just trying to center a div.");
addSlackMessage("Brad Chadley (VC)", "VC", "#38bdf8", "Bullish on centered divs. Sending $10M.");

document.getElementById("slackSendBtn").addEventListener("click", () => {
  const text = slackInput.value.trim();
  if (!text) return;
  addSlackMessage(window.GoonFounderName || "You (Co-Founder)", "ME", "#ffffff", text);
  slackInput.value = "";
  playTone(620, 0.06);
  setTimeout(() => {
    const bot = SLACK_CAST[Math.floor(Math.random() * SLACK_CAST.length)];
    const reply = SLACK_REPLIES[Math.floor(Math.random() * SLACK_REPLIES.length)];
    addSlackMessage(bot.name, bot.av, bot.bg, reply);
  }, 600);
});

document.getElementById("slackChaosBtn").addEventListener("click", () => {
  playTone(880, 0.1, "square");
  addSlackMessage(window.GoonFounderName || "You (Co-Founder)", "ME", "#f87171", "@channel WAKE UP!! I had a dream about a new shade of green!!");
  setTimeout(() => addSlackMessage("Legal (Crying)", "LG", "#f87171", "Please let me sleep. I have a family."), 500);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "slack_ping" } }));
});

// ==========================================
// 4-Mode Translator
// ==========================================
const plainInput = document.getElementById("plainInput");
const goonOutput = document.getElementById("goonOutput");
const outputLabel = document.getElementById("outputLabel");

const SAMPLE_QUOTES = [
  "I will finish the project soon, thanks for waiting!",
  "Please let me know if you need help with dinner tonight.",
  "Hello friend, I am going outside to take a nice walk.",
  "Everything is under control and the plan is ready."
];

const STARTUP_PITCHES = [
  "Uber for emotional support raccoons — powered by zero-knowledge spreadsheets.",
  "Airbnb, except you rent out your neighbor's lawn chair during peak vibe hours.",
  "LinkedIn for golden retrievers who are aggressively open to treats.",
  "B2B SaaS that emails your boss saying you're 'synergizing' while you nap.",
  "Like Netflix, but every movie is Mark Pork staring silently at a BBQ smoker."
];

function translateText(text, mode) {
  const cleaned = text.trim() || "We are shipping the project soon, thanks!";
  if (mode === "henchman") {
    let out = cleaned
      .replace(/\bhello\b|\bhi\b/gi, "Ey")
      .replace(/\bfriend\b|\bbuddy\b/gi, "boss")
      .replace(/\bplease\b/gi, "if ya don't mind")
      .replace(/\bthanks\b|\bthank you\b/gi, "much obliged")
      .replace(/\bproject\b/gi, "big caper")
      .replace(/\bsoon\b/gi, "pronto");
    if (!/[!?]$/.test(out)) out = out.replace(/\.$/, "") + ", see?";
    return `Right away, boss! ${out} Consider it handled!`;
  }
  if (mode === "vc") {
    return `Let’s double-click on this: "${cleaned}" — massive TAM energy. We’ll circle back post-liquidity with a 10x paradigm shift.`;
  }
  if (mode === "pork") {
    return `[HUMAN AUDIO DETECTED]: "${cleaned}." Fascinating. I am also a normal mammal who enjoys smoking these meats and hydrating in the metaverse.`;
  }
  return `GM fren! Literally so bullish on "${cleaned}". WAGMI, diamond hands only, decentralized vibes to the moon. 💎🚀`;
}

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    const labels = { henchman: "1930s Henchman", vc: "Silicon Valley VC", crypto: "Web3 Crypto Bro", pork: "Mark Pork" };
    outputLabel.textContent = `${labels[currentMode]} Output`;
    goonOutput.textContent = translateText(plainInput.value, currentMode);
  });
});

document.getElementById("translateBtn").addEventListener("click", () => {
  goonOutput.textContent = translateText(plainInput.value, currentMode);
  playTone(540, 0.08);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "translated", mode: currentMode, output: goonOutput.textContent } }));
});
document.getElementById("sampleBtn").addEventListener("click", () => {
  const q = SAMPLE_QUOTES[Math.floor(Math.random() * SAMPLE_QUOTES.length)];
  plainInput.value = q;
  goonOutput.textContent = translateText(q, currentMode);
});
document.getElementById("pitchBtn").addEventListener("click", () => {
  const p = STARTUP_PITCHES[Math.floor(Math.random() * STARTUP_PITCHES.length)];
  plainInput.value = p;
  goonOutput.textContent = `🦄 SEED PITCH: ${p} (Instant $4.7B valuation.)`;
  updateValuation(2.3);
  launchConfetti(45);
  playChaChing();
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pitch_generated", text: p } }));
});
document.getElementById("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(goonOutput.textContent); showToast("📋 Copied!"); }
  catch { showToast("Copy unavailable in this browser."); }
});

// Era & Timeline
const ERAS = {
  henchman: { pos: "noun / verb", tag: "Golden Age Slang", text: "Acting as a hired, slightly clumsy minion for a dramatic villain — saying 'You got it, boss!' and slipping on a banana peel.", example: "“The mobster sent two goons to guard the vault, and they locked themselves inside.”" },
  hockey: { pos: "noun", tag: "Sports Slang", text: "An ice-hockey enforcer: the fearless teammate protecting star scorers and rallying the crowd.", example: "“Every championship locker room loves a veteran goon.”" },
  aussie: { pos: "noun", tag: "Australian Slang", text: "In Australia, 'goon' famously refers to inexpensive box wine — used in the backyard game Goon of Fortune.", example: "“Someone brought a fresh goon bag to the BBQ.”" },
  internet: { pos: "verb (gerund)", tag: "Modern Meme Slang", text: "Internet slang that escaped niche forums into ironic brainrot memes across social feeds (kept 100% PG here).", example: "“I scrolled past ten memes before finally going outside.”" }
};
const TIMELINE = {
  "1921": { title: "1921 — Seed Round (First Print Sighting)", body: "Originally American slang (linked to 'gony' or 'gooney') describing a foolish, clumsy, or bewildered person." },
  "1933": { title: "1933 — Alice the Goon (Popeye)", body: "Cartoonist E.C. Segar introduced Alice the Goon in the Popeye comic strip, locking 'goon' into pop culture." },
  "1951": { title: "1951 — The Goon Show", body: "Spike Milligan, Peter Sellers, and Harry Secombe launched the surreal BBC radio comedy The Goon Show." },
  "1975": { title: "1975 — Hockey Enforcers", body: "Sports writers popularized the label for tough hockey enforcers — turning it into a badge of gritty loyalty." },
  "2020s": { title: "2020s — Meme IPO", body: "The word resurfaced online and got remixed into an endless wave of ironic jokes and brainrot glossaries." }
};

document.querySelectorAll(".era-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".era-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const d = ERAS[btn.dataset.era];
    document.getElementById("defPos").textContent = d.pos;
    document.getElementById("defTag").textContent = d.tag;
    document.getElementById("defText").textContent = d.text;
    document.getElementById("defExample").textContent = d.example;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "era_viewed", era: btn.dataset.era } }));
  });
});

document.querySelectorAll(".tl-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".tl-item").forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    const info = TIMELINE[item.dataset.year];
    document.getElementById("tlDetail").innerHTML = `<h3>${info.title}</h3><p>${info.body}</p>`;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "timeline_viewed", year: item.dataset.year } }));
  });
});

// Hype Slider
const hypeSlider = document.getElementById("hypeSlider");
hypeSlider.addEventListener("input", () => {
  const v = Number(hypeSlider.value);
  document.getElementById("hypePercent").textContent = `${v}% Buzzwords`;
  document.getElementById("simStock").textContent = `$${(12 + v * v * 0.42).toFixed(2)}`;
  document.getElementById("simBugs").textContent = String(Math.round(v * 1.9 + 3));
  document.getElementById("simHoodie").textContent = `$${(40 + v * 65).toLocaleString()}`;
  const verdict = v < 20 ? "Too much working code. VCs bored." : v < 55 ? "Perfectly balanced chaos." : v < 85 ? "Forbes 30 Under 30 unlocked!" : "MARK PORK TIER. Zero code, infinite cash.";
  document.getElementById("simVerdict").textContent = verdict;
});

// Parody Human Check
const lizardResult = document.getElementById("lizardResult");
document.querySelectorAll(".lizard-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pick = btn.dataset.pick;
    if (pick === "brisket") {
      lizardResult.textContent = "✅ Passed! Classic smoked-meats enjoyer detected.";
      launchConfetti(35);
      playChaChing();
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "brisket_pass" } }));
    } else if (pick === "sunscreen") {
      lizardResult.textContent = "⚠️ SUSPICIOUS. Only billionaires surfing in Hawaii wear that much.";
      playBuzzer();
    } else if (pick === "blink") {
      lizardResult.textContent = "🚨 ALERT: Horizontal eyelid motion confirmed. Hi Mark!";
      playBuzzer();
    } else {
      lizardResult.textContent = "🤖 Nice try, Meata intern. Go reboot yourself.";
      playTone(220, 0.14, "sawtooth");
    }
  });
});

// CEO Excuse Generator
const EXCUSES = [
  "“Our database ran out of vibes and went on a silent retreat in Sedona.”",
  "“Intern Kevin poured oat-milk matcha directly into the CSS file.”",
  "“DNS forgot who it was. We hired a life coach to help it reconnect.”",
  "“The cloud was literally too cloudy today. Clear skies expected Q4.”",
  "“A raccoon chewed through our blockchain. Very bullish for raccoons.”"
];
document.getElementById("excuseBtn").addEventListener("click", () => {
  const text = EXCUSES[Math.floor(Math.random() * EXCUSES.length)];
  document.getElementById("excuseText").textContent = text;
  playTone(440, 0.08);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "excuse_made", text } }));
});
document.getElementById("blameInternBtn").addEventListener("click", () => {
  document.getElementById("excuseText").textContent = "“After a thorough 3-second investigation, we confirm it was 100% Intern Kevin.”";
  showToast("🫵 Intern Kevin has been sent to fetch 47 iced coffees.");
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "intern_blamed" } }));
});

// Billing & Pricing
const billingSwitch = document.getElementById("billingSwitch");
let isAnnual = false;
billingSwitch.addEventListener("click", () => {
  isAnnual = !isAnnual;
  billingSwitch.classList.toggle("on", isAnnual);
  document.getElementById("monthlyLabel").classList.toggle("active-bill", !isAnnual);
  document.getElementById("annualLabel").classList.toggle("active-bill", isAnnual);
  document.querySelectorAll("[data-month]").forEach((el) => { el.textContent = isAnnual ? el.dataset.year : el.dataset.month; });
});

document.querySelectorAll(".buy-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    launchConfetti(60);
    playChaChing();
    showToast(`🎉 Selected "${btn.dataset.plan}"! Imaginary invoice dispatched.`);
  });
});

// Term Sheet Modal
const termModal = document.getElementById("termModal");
document.getElementById("termSheetBtn").addEventListener("click", () => { termModal.hidden = false; document.getElementById("signResult").textContent = ""; });
document.getElementById("closeModalBtn").addEventListener("click", () => { termModal.hidden = true; });
termModal.addEventListener("click", (e) => { if (e.target === termModal) termModal.hidden = true; });
document.getElementById("signBtn").addEventListener("click", () => {
  const name = document.getElementById("signerName").value.trim() || "Mark Pork Jr.";
  window.GoonFounderName = name;
  launchConfetti(120);
  playChaChing();
  updateValuation(100);
  document.getElementById("signResult").textContent = `🎉 Congrats, ${name}! Your imaginary IPO is live. Collect your lanyard.`;
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "term_signed", name } }));
});

// Dodging Cookie Banner
const cookieBanner = document.getElementById("cookieBanner");
const rejectCookies = document.getElementById("rejectCookies");
document.getElementById("acceptCookies").addEventListener("click", () => {
  cookieBanner.style.display = "none";
  launchConfetti(30);
  if (window.triggerRandomChaos) {
    window.triggerRandomChaos("🍪 Cookie Accept");
  } else {
    showToast("🍪 4,200 vibe cookies accepted. Mark Pork salutes you.");
  }
});
let dodgeCount = 0;
rejectCookies.addEventListener("mouseenter", () => {
  dodgeCount += 1;
  rejectCookies.style.transform = `translate(${(Math.random() - 0.5) * 180}px, -${Math.random() * 75 + 16}px)`;
  if (dodgeCount === 3) showToast("🏃 The Reject button is faster than our shipping speed.");
  if (dodgeCount === 6) { rejectCookies.textContent = "Fine, Accept"; showToast("😂 Nice try. Privacy is a Series C feature."); }
});
rejectCookies.addEventListener("click", () => { cookieBanner.style.display = "none"; showToast("🎉 Okay fine, cookies rejected!"); });

// Bio-Break Timer
const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const startTimerBtn = document.getElementById("startTimerBtn");
let secondsLeft = 300, timerInterval = null;
const PEP_TALKS = ["Drink water. Even lizards hydrate.", "Close 14 tabs. Your RAM is begging.", "Touch outdoor grass — zero pop-ups.", "Fix your posture, billionaire."];
function renderTimer() { timerDisplay.textContent = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`; }
startTimerBtn.addEventListener("click", () => {
  if (timerInterval) {
    clearInterval(timerInterval); timerInterval = null; startTimerBtn.textContent = "Resume Break"; timerStatus.textContent = "Paused.";
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "timer_state", active: false } }));
    return;
  }
  if (secondsLeft <= 0) secondsLeft = 300;
  startTimerBtn.textContent = "Pause"; timerStatus.textContent = "Bio-break active — hydrate, CEO.";
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "timer_state", active: true } }));
  timerInterval = setInterval(() => {
    secondsLeft -= 1; renderTimer();
    if (secondsLeft <= 0) {
      clearInterval(timerInterval); timerInterval = null; startTimerBtn.textContent = "Start 5m Break"; timerStatus.textContent = "Break complete!"; launchConfetti(50);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "timer_state", active: false } }));
    }
  }, 1000);
});
document.getElementById("resetTimerBtn").addEventListener("click", () => {
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  secondsLeft = 300; renderTimer(); startTimerBtn.textContent = "Start 5m Break"; timerStatus.textContent = "Prefrontal cortex standing by.";
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "timer_state", active: false } }));
});
document.getElementById("grassQuoteBtn").addEventListener("click", () => {
  const q = PEP_TALKS[Math.floor(Math.random() * PEP_TALKS.length)];
  timerStatus.textContent = q;
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "peptalk_clicked", quote: q } }));
});

// Ensure every reveal section is immediately visible
document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));

// ==========================================
// FULL-SCREEN PARODY INTERSTITIAL ADS
// ==========================================
const FULLSCREEN_ADS = [
  {
    badge: "SPONSORED BY MEATA",
    title: "CONGRATULATIONS! YOU WON 1 FREE YACHT*",
    body: "*Must pay $49,000,000 shipping & handling in oat-milk matcha vouchers."
  },
  {
    badge: "BREAKING OFFER",
    title: "DOWNLOAD 256GB OF PURE CONFIDENCE",
    body: "100% compatible with Chrome, Safari, and pretending to understand spreadsheets."
  },
  {
    badge: "MARK PORK EXCLUSIVE",
    title: "UPGRADE TO BLINKING v2.0 PRO",
    body: "Includes smooth vertical eyelids and a Sunday brisket reminder at 5:00 AM."
  },
  {
    badge: "URGENT VC NOTICE",
    title: "HOT SINGLE INVESTORS WANT YOUR DECK",
    body: "Just add the word 'Agentic' 14 times and meet them on Sand Hill Road."
  }
];

const fullscreenAd = document.getElementById("fullscreenAd");
const fsAdBadge = document.getElementById("fsAdBadge");
const fsAdTitle = document.getElementById("fsAdTitle");
const fsAdBody = document.getElementById("fsAdBody");
const fsAdSkip = document.getElementById("fsAdSkip");
let fsSkipTimer = null;

function showFullscreenAd() {
  const ad = FULLSCREEN_ADS[Math.floor(Math.random() * FULLSCREEN_ADS.length)];
  fsAdBadge.textContent = ad.badge;
  fsAdTitle.textContent = ad.title;
  fsAdBody.textContent = ad.body;
  fullscreenAd.hidden = false;
  playSound("airhorn");

  let left = 3;
  fsAdSkip.textContent = `Skip ad (${left})`;
  if (fsSkipTimer) clearInterval(fsSkipTimer);
  fsSkipTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(fsSkipTimer);
      fsAdSkip.textContent = "Skip ad now →";
    } else {
      fsAdSkip.textContent = `Skip ad (${left})`;
    }
  }, 1000);
}

function hideFullscreenAd() {
  fullscreenAd.hidden = true;
  if (fsSkipTimer) clearInterval(fsSkipTimer);
}

document.getElementById("fsAdBtn").addEventListener("click", showFullscreenAd);
document.getElementById("fsAdClose").addEventListener("click", hideFullscreenAd);
document.getElementById("fsAdSkip").addEventListener("click", hideFullscreenAd);
fullscreenAd.addEventListener("click", (e) => {
  if (e.target === fullscreenAd) hideFullscreenAd();
});
document.getElementById("fsAdClaim").addEventListener("click", () => {
  hideFullscreenAd();
  launchConfetti(90);
  playSound("win");
  updateValuation(25);
  if (window.triggerRandomChaos) {
    window.triggerRandomChaos("📺 Full-Screen Ad Claim");
  } else {
    showToast("🎉 Prize claimed! (+$25B imaginary valuation)");
  }
});

// Trigger 1 friendly full-screen parody ad automatically after 14s if auto-chaos is ON
setTimeout(() => {
  if (autoChaos && fullscreenAd.hidden) showFullscreenAd();
}, 14000);

// Scroll Reveal (restored safely)
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); });
}, { threshold: 0.05 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ==========================================
// SCROLL-FLEE ELEMENTS (run away when scrolled into view!)
// ==========================================
const scrollFleeEls = document.querySelectorAll(".scroll-flee");
const fleeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      entry.target.style.transform = `translateX(${dir * (18 + Math.random() * 24)}px) rotate(${dir * 1.6}deg)`;
      setTimeout(() => { entry.target.style.transform = ""; }, 900);
    }
  });
}, { threshold: 0.6 });
scrollFleeEls.forEach((el) => fleeObserver.observe(el));

// ==========================================
// REAL-TIME FX CANVAS ENGINE
// (Fireball projectiles, trails, embers, smoke,
//  hammer shockwaves & flying debris!)
// ==========================================
const fxCanvas = document.getElementById("fxCanvas");
const fxCtx = fxCanvas.getContext("2d");
function resizeFx() {
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeFx);
resizeFx();

const fxParticles = [];
const fxFireballs = [];
const fxRings = [];
const fxBolts = [];
const burningEls = new Set();

function drawLightning(x1, y1, x2, y2, color = "#38bdf8") {
  const segs = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const jitter = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 44;
    segs.push({
      x: x1 + (x2 - x1) * t + jitter,
      y: y1 + (y2 - y1) * t + jitter * 0.65
    });
  }
  fxBolts.push({ segs, color, life: 1 });
}

function spawnFloatPop(x, y, text, color = "#fde047") {
  const el = document.createElement("div");
  el.className = "float-pop";
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 920);
}

function spawnExplosion(x, y, count = 28, palette = ["#fef08a", "#f97316", "#dc2626", "#475569"]) {
  fxRings.push({ x, y, r: 8, maxR: 110, life: 1, color: palette[1] || "#f97316" });
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 8.5;
    fxParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2,
      size: 3 + Math.random() * 7,
      color: palette[Math.floor(Math.random() * palette.length)],
      life: 1,
      decay: 0.018 + Math.random() * 0.025,
      gravity: 0.22,
      kind: "spark"
    });
  }
}

function spawnShockwave(x, y, color = "#facc15") {
  fxRings.push({ x, y, r: 10, maxR: 190, life: 1, color });
  // Flying concrete/UI debris chunks!
  for (let i = 0; i < 24; i++) {
    const angle = -Math.PI * Math.random();
    const speed = 3 + Math.random() * 9;
    fxParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      size: 5 + Math.random() * 8,
      color: ["#e2e8f0", "#facc15", "#a8ff35", "#64748b", "#ef4444"][i % 5],
      life: 1,
      decay: 0.016 + Math.random() * 0.02,
      gravity: 0.42,
      kind: "debris"
    });
  }
}

function launchFireball(fromX, fromY, targetEl) {
  const rect = targetEl.getBoundingClientRect();
  const toX = rect.left + rect.width * (0.25 + Math.random() * 0.5);
  const toY = rect.top + rect.height * (0.25 + Math.random() * 0.5);
  fxFireballs.push({
    x: fromX,
    y: fromY,
    startX: fromX,
    startY: fromY,
    toX,
    toY,
    t: 0,
    speed: 0.036,
    targetEl
  });
}

(function animateFx() {
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

  // Emit continuous rising flames & smoke from every burning element!
  burningEls.forEach((el) => {
    if (!document.body.contains(el) || !el.classList.contains("on-fire")) {
      burningEls.delete(el);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (Math.random() < 0.55) {
      const fx = r.left + Math.random() * r.width;
      const fy = r.top + Math.random() * Math.min(28, r.height * 0.35);
      const isSmoke = Math.random() < 0.25;
      fxParticles.push({
        x: fx,
        y: fy,
        vx: (Math.random() - 0.5) * 1.4,
        vy: isSmoke ? -(1.4 + Math.random() * 1.6) : -(2.2 + Math.random() * 2.8),
        size: isSmoke ? 9 + Math.random() * 10 : 5 + Math.random() * 7,
        color: isSmoke ? "rgba(55,65,81,0.55)" : (Math.random() < 0.45 ? "#fef08a" : (Math.random() < 0.7 ? "#f97316" : "#ef4444")),
        life: 1,
        decay: isSmoke ? 0.015 : 0.035,
        gravity: -0.02,
        kind: isSmoke ? "smoke" : "flame"
      });
    }
  });

  // Update flying fireballs
  for (let i = fxFireballs.length - 1; i >= 0; i--) {
    const f = fxFireballs[i];
    f.t += f.speed;
    const arc = Math.sin(f.t * Math.PI) * -95;
    f.x = f.startX + (f.toX - f.startX) * f.t;
    f.y = f.startY + (f.toY - f.startY) * f.t + arc;

    // Trail embers
    for (let k = 0; k < 2; k++) {
      fxParticles.push({
        x: f.x + (Math.random() - 0.5) * 10,
        y: f.y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 5 + Math.random() * 6,
        color: k === 0 ? "#fef08a" : "#f97316",
        life: 1,
        decay: 0.06,
        gravity: 0.04,
        kind: "flame"
      });
    }

    // Draw glowing fireball core
    const grad = fxCtx.createRadialGradient(f.x, f.y, 2, f.x, f.y, 26);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.3, "#fef08a");
    grad.addColorStop(0.65, "#f97316");
    grad.addColorStop(1, "rgba(220,38,38,0)");
    fxCtx.fillStyle = grad;
    fxCtx.beginPath();
    fxCtx.arc(f.x, f.y, 26, 0, Math.PI * 2);
    fxCtx.fill();

    if (f.t >= 1) {
      fxFireballs.splice(i, 1);
      spawnExplosion(f.toX, f.toY, 34);
      playSound("boom");
      if (f.targetEl) {
        f.targetEl.classList.add("on-fire");
        burningEls.add(f.targetEl);
        spawnFloatPop(f.toX, f.toY - 12, "🔥 BURNING!", "#fb923c");
      }
      // Subtle impact shake
      triggerQuake();
    }
  }

  // Draw expanding shockwave rings
  for (let i = fxRings.length - 1; i >= 0; i--) {
    const ring = fxRings[i];
    ring.r += (ring.maxR - ring.r) * 0.16;
    ring.life -= 0.045;
    if (ring.life <= 0) {
      fxRings.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.globalAlpha = ring.life;
    fxCtx.strokeStyle = ring.color;
    fxCtx.lineWidth = 6 * ring.life;
    fxCtx.beginPath();
    fxCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    fxCtx.stroke();
    fxCtx.restore();
  }

  // Draw crackling lightning bolts (Zap Ray!)
  for (let i = fxBolts.length - 1; i >= 0; i--) {
    const b = fxBolts[i];
    b.life -= 0.065;
    if (b.life <= 0) {
      fxBolts.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.globalAlpha = b.life;
    fxCtx.strokeStyle = b.color;
    fxCtx.lineWidth = 7 * b.life;
    fxCtx.shadowColor = b.color;
    fxCtx.shadowBlur = 18;
    fxCtx.beginPath();
    b.segs.forEach((pt, idx) => {
      if (idx === 0) fxCtx.moveTo(pt.x, pt.y);
      else fxCtx.lineTo(pt.x, pt.y);
    });
    fxCtx.stroke();
    fxCtx.strokeStyle = "#ffffff";
    fxCtx.lineWidth = 2.5 * b.life;
    fxCtx.stroke();
    fxCtx.restore();
  }

  // Update sparks, flames, smoke, debris
  for (let i = fxParticles.length - 1; i >= 0; i--) {
    const p = fxParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.life -= p.decay;
    if (p.life <= 0) {
      fxParticles.splice(i, 1);
      continue;
    }
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.fillStyle = p.color;
    if (p.kind === "debris") {
      fxCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size * 0.7);
    } else {
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size * (p.kind === "smoke" ? 1.4 : p.life), 0, Math.PI * 2);
      fxCtx.fill();
    }
    fxCtx.restore();
  }

  requestAnimationFrame(animateFx);
})();

// Click any burning card directly to extinguish it for bonus points!
document.addEventListener("click", (e) => {
  const burning = e.target.closest(".on-fire");
  if (burning && !e.target.closest("button")) {
    burning.classList.remove("on-fire");
    burningEls.delete(burning);
    const r = burning.getBoundingClientRect();
    spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 18, ["#e0f2fe", "#38bdf8", "#cbd5e1", "#ffffff"]);
    spawnFloatPop(e.clientX, e.clientY, "💧 EXTINGUISHED +25!", "#38bdf8");
    gameScore += 25;
    updateGameHud();
    playSound("duck");
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "fire_extinguished" } }));
  }
});

// ==========================================
// DEFEND GOONOS™ MINI-GAME: STOP GREG!
// (Articulated SVG + Fireball Cast + Hammer Smash!)
// ==========================================
const gameHud = document.getElementById("gameHud");
const gregChar = document.getElementById("gregChar");
const gregBubble = document.getElementById("gregBubble");
const siteHpFill = document.getElementById("siteHpFill");
const gregHpFill = document.getElementById("gregHpFill");
const siteHpText = document.getElementById("siteHpText");
const gregHpText = document.getElementById("gregHpText");
const gameScoreEl = document.getElementById("gameScore");
const gameWaveEl = document.getElementById("gameWave");
const gameEndOverlay = document.getElementById("gameEndOverlay");
const gameEndTitle = document.getElementById("gameEndTitle");
const gameEndBody = document.getElementById("gameEndBody");

const GREG_QUOTES = [
  "HI!! I'm Greg!",
  "FIREBALL TIME!!",
  "HAMMER SMASH!!",
  "Bye-bye flexbox!",
  "Mark Pork sent me!",
  "Catch me if you can!",
  "Your CSS is toast!",
  "BONK!! HANGING NOW!"
];

let gameActive = false;
let siteHp = 100;
let siteMaxHp = 100;
let gregHp = 100;
let gregMaxHp = 100;
let gameScore = 0;
let gameWave = 1;
let gregTimer = null;
let shieldActive = false;
let shieldTimer = null;
let gregEnraged = false;
let gregDamageBoost = 1;
let bonkDamage = 20;
let autoSprinkler = false;
let sprinklerTimer = null;
let goldenCursor = false;
let shatterClicksNeeded = 5;
let gregSlowFactor = 1;
let fireproofMode = false;

function getVisibleTargetCards() {
  const all = [...document.querySelectorAll(".glass-card, .parody-banner")].filter(
    (el) =>
      !el.classList.contains("shattered-gone") &&
      !el.classList.contains("shattering-fall") &&
      !el.classList.contains("modal-box") &&
      !el.classList.contains("cookie-banner") &&
      !el.closest("#gameHud, #gregChar, .modal-overlay, .game-end-overlay, #shopSection")
  );
  const visible = all.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 120 && r.height > 60 && r.bottom > 80 && r.top < window.innerHeight - 60;
  });
  return visible.length > 0 ? visible : all;
}

function rebuildElement(el, slot) {
  if (slot && slot.parentNode) slot.remove();
  el.classList.remove("shattering-fall", "shattered-gone", "hanging-left", "hanging-right", "fallen-element", "on-fire", "frozen-card", "vortex-spin");
  el.removeAttribute("data-ice");
  el.removeAttribute("data-shattered");
  burningEls.delete(el);
  const r = el.getBoundingClientRect();
  if (r.width > 0) spawnExplosion(r.left + r.width / 2, Math.max(100, r.top + 30), 20, ["#a8ff35", "#38bdf8", "#fef08a", "#ffffff"]);
  playSound("levelup");
  launchConfetti(28);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "element_rebuilt" } }));
  showToast("🏗️ Element rebuilt good as new!");
}

function rebuildFirstShattered() {
  const slot = document.querySelector(".rebuild-slot");
  if (!slot) return false;
  const next = slot.nextElementSibling;
  if (next && next.hasAttribute("data-shattered")) {
    rebuildElement(next, slot);
    return true;
  }
  slot.remove();
  return false;
}

function debugOneGlitch() {
  const g = document.querySelector(".glitch-card");
  if (!g) return false;
  g.classList.remove("glitch-card");
  const r = g.getBoundingClientRect();
  if (r.width > 0) spawnExplosion(r.left + r.width / 2, Math.max(90, r.top + 30), 14, ["#38bdf8", "#a8ff35", "#ffffff"]);
  return true;
}

function rebuildAllShattered() {
  let count = 0;
  document.querySelectorAll(".rebuild-slot").forEach((slot) => {
    const next = slot.nextElementSibling;
    if (next && next.hasAttribute("data-shattered")) {
      rebuildElement(next, slot);
      count += 1;
    } else {
      slot.remove();
    }
  });
  document.querySelectorAll(".shattered-gone, .shattering-fall").forEach((el) => {
    el.classList.remove("shattered-gone", "shattering-fall");
    el.removeAttribute("data-shattered");
    count += 1;
  });
  return count;
}

function shatterElement(victim) {
  if (!victim || victim.hasAttribute("data-shattered") || !victim.parentNode) return;
  const r = victim.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = Math.max(100, Math.min(window.innerHeight - 90, r.top + r.height / 2));

  const gr = gregChar.getBoundingClientRect();
  drawLightning(gr.left + gr.width / 2, gr.top + gr.height / 2, cx, cy, "#c084fc");
  spawnExplosion(cx, cy, 34, ["#e0f2fe", "#c084fc", "#f472b6", "#ffffff"]);
  spawnFloatPop(cx, cy - 20, "💥 SHATTERED!", "#f472b6");
  playSound("boom");
  triggerQuake();

  victim.setAttribute("data-shattered", "1");
  victim.classList.remove("on-fire", "frozen-card", "hanging-left", "hanging-right", "fallen-element");
  burningEls.delete(victim);
  victim.classList.add("shattering-fall");

  setTimeout(() => {
    if (!victim.parentNode || !victim.hasAttribute("data-shattered")) return;
    victim.classList.remove("shattering-fall");
    victim.classList.add("shattered-gone");

    const slot = document.createElement("div");
    slot.className = "rebuild-slot";
    let clicks = 0;
    const needed = shatterClicksNeeded;
    slot.innerHTML = `
      <div class="rb-title">💥 SHATTERED BY GREG — FALLEN OFF THE PAGE!</div>
      <div class="rb-bar"><div class="rb-fill" style="width:0%"></div></div>
      <div class="rb-actions">
        <button class="btn-primary rb-hammer">🔨 Hammer Rebuild (0/${needed})</button>
        <button class="btn-secondary rb-instant">🪙 Instant Rebuild (50 GoonCoins)</button>
      </div>
    `;

    const fill = slot.querySelector(".rb-fill");
    const hammerBtn = slot.querySelector(".rb-hammer");
    hammerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      clicks += 1;
      fill.style.width = `${Math.min(100, (clicks / needed) * 100)}%`;
      hammerBtn.textContent = `🔨 Hammer Rebuild (${clicks}/${needed})`;
      playSound("duck");
      spawnFloatPop(e.clientX, e.clientY - 12, "🔨 CLANG!", "#facc15");
      if (clicks >= needed) {
        rebuildElement(victim, slot);
      }
    });

    slot.querySelector(".rb-instant").addEventListener("click", (e) => {
      e.stopPropagation();
      if (window.GoonWallet && window.GoonWallet.spend("coins", 50)) {
        rebuildElement(victim, slot);
      } else {
        playSound("tuba");
        showToast("Need 50 GoonCoins! Or smash 🔨 Hammer Rebuild 5 times for free.");
      }
    });

    victim.parentNode.insertBefore(slot, victim);
  }, 520);
}

function freezeElement(victim) {
  if (!victim || victim.hasAttribute("data-shattered")) return;
  const r = victim.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = Math.max(100, Math.min(window.innerHeight - 90, r.top + r.height / 2));
  const gr = gregChar.getBoundingClientRect();
  drawLightning(gr.left + gr.width / 2, gr.top + gr.height / 2, cx, cy, "#7dd3fc");
  spawnExplosion(cx, cy, 22, ["#e0f2fe", "#7dd3fc", "#38bdf8", "#ffffff"]);
  spawnFloatPop(cx, cy - 20, "❄️ FROZEN! (Click 2x)", "#7dd3fc");
  playSound("laser");
  victim.classList.remove("on-fire");
  burningEls.delete(victim);
  victim.classList.add("frozen-card");
  victim.setAttribute("data-ice", "2");
}

function vortexAttack() {
  const targets = getVisibleTargetCards().slice(0, 3);
  if (!targets.length) return;
  spawnShockwave(window.innerWidth / 2, window.innerHeight / 2, "#c084fc");
  playSound("siren");
  showToast("🌪️ GREG CAST GRAVITY VORTEX!!");
  targets.forEach((el) => {
    el.classList.remove("vortex-spin");
    void el.offsetWidth;
    el.classList.add("vortex-spin");
    setTimeout(() => el.classList.remove("vortex-spin"), 1650);
  });
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "vortex_survived" } }));
}

function hitGreg(dmg, label = "BONK!", color = "#a8ff35") {
  if (!gameActive) return;
  if (window.GoonGregAI && window.GoonGregAI.interceptGregHit) {
    const mod = window.GoonGregAI.interceptGregHit(dmg, label);
    if (mod) {
      dmg = mod.dmg;
      if (mod.label) label = mod.label;
      if (mod.color) color = mod.color;
    }
  }
  gregHp = Math.max(0, gregHp - dmg);
  gameScore += dmg * 5 * gameWave;
  gregChar.classList.add("hit");
  setTimeout(() => gregChar.classList.remove("hit"), 170);
  playSound("boom");
  const r = gregChar.getBoundingClientRect();
  spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 16, ["#ffffff", "#a8ff35", "#38bdf8", "#facc15"]);
  spawnFloatPop(r.left + r.width / 2, r.top + 10, `-${dmg} ${label}`, color);
  gregBubble.textContent = ["OW!!", "My hammer!", "Hey!", "NOOO!"][Math.floor(Math.random() * 4)];

  // Phase 2: Enraged Greg below 40% HP!
  if (gregHp > 0 && gregHp <= gregMaxHp * 0.4 && !gregEnraged) {
    gregEnraged = true;
    gregChar.classList.add("enraged");
    gregBubble.textContent = "🔥 PHASE 2: SERIES Z RAGE!!";
    playSound("siren");
    showToast("🚨 GREG ENTERED PHASE 2: SERIES Z RAGE!!");
    const targets = getVisibleTargetCards();
    const gr = gregChar.getBoundingClientRect();
    targets.slice(0, 2).forEach((t, idx) => {
      setTimeout(() => {
        if (gameActive) launchFireball(gr.left + 26, gr.top + 82, t);
      }, idx * 240);
    });
  }

  updateGameHud();
  if (gregHp <= 0) endGame(true);
}

function activateShield(ms = 6000) {
  shieldActive = true;
  document.body.classList.add("shield-active");
  if (shieldTimer) clearTimeout(shieldTimer);
  shieldTimer = setTimeout(() => {
    shieldActive = false;
    document.body.classList.remove("shield-active");
    shieldTimer = null;
  }, ms);
}

function repairAllDamage() {
  document.querySelectorAll(".on-fire, .frozen-card, .hanging-left, .hanging-right, .fallen-element, .wrecked-card, .vortex-spin").forEach((el) => {
    el.classList.remove("on-fire", "frozen-card", "hanging-left", "hanging-right", "fallen-element", "wrecked-card", "vortex-spin");
    el.removeAttribute("data-ice");
  });
  burningEls.clear();
}

function updateGameHud() {
  siteHpFill.style.width = `${Math.max(0, (siteHp / siteMaxHp) * 100)}%`;
  gregHpFill.style.width = `${Math.max(0, (gregHp / gregMaxHp) * 100)}%`;
  siteHpText.textContent = String(Math.max(0, Math.round(siteHp)));
  gregHpText.textContent = String(Math.max(0, Math.round(gregHp)));
  gameScoreEl.textContent = String(gameScore);
  gameWaveEl.textContent = String(gameWave);
}

const GREG_FORMS = [
  { cls: "greg-w1", title: "Wave 1: Mischievous Gremlin" },
  { cls: "greg-w2", title: "Wave 2: Corrupted Greg" },
  { cls: "greg-w3", title: "Wave 3: Demon CEO Greg" },
  { cls: "greg-w4", title: "Wave 4: Cyber-Nightmare Greg" },
  { cls: "greg-w5", title: "Wave 5: ELDRITCH SERIES-Ω GREG" },
  { cls: "greg-w5", title: "Wave 6: OVERLORD GREG & MINION ARMY" },
  { cls: "greg-w5", title: "Wave 7: ANTI-PORK TACTICIAN GREG" },
  { cls: "greg-w5", title: "Wave 8: VOID EMPEROR GREG" },
  { cls: "greg-w5", title: "Wave 9: QUANTUM HYDRA GREG" },
  { cls: "greg-w5", title: "Wave 10+: SINGULARITY GOD-CEO GREG" }
];
const gregFormTitle = document.getElementById("gregFormTitle");
const bossVignette = document.getElementById("bossVignette");
const cloneLayer = document.getElementById("cloneLayer");
let gregDistractedUntil = 0;

function clearClones() {
  if (cloneLayer) cloneLayer.innerHTML = "";
}

function thawAllFrozen() {
  document.querySelectorAll(".frozen-card").forEach((el) => {
    el.classList.remove("frozen-card");
    el.removeAttribute("data-ice");
  });
}

function distractGreg(ms = 4000, msg = "WAIT… IS THAT 203°F BRISKET?!") {
  if (!gameActive) return;
  gregDistractedUntil = Date.now() + ms;
  gregBubble.textContent = msg;
  playSound("boing");
  spawnFloatPop(
    gregChar.getBoundingClientRect().left + 70,
    Math.max(80, gregChar.getBoundingClientRect().top),
    "🥩 DISTRACTED!",
    "#fb923c"
  );
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "brisket_distract" } }));
}

function applyGregWaveAppearance(wave) {
  const idx = Math.min(GREG_FORMS.length - 1, Math.max(0, wave - 1));
  gregChar.classList.remove("greg-w1", "greg-w2", "greg-w3", "greg-w4", "greg-w5");
  gregChar.classList.add(GREG_FORMS[idx].cls);
  if (gregFormTitle) gregFormTitle.textContent = GREG_FORMS[idx].title;
  if (bossVignette) {
    bossVignette.hidden = wave < 3;
    bossVignette.classList.toggle("intense", wave >= 4);
  }
  if (wave >= 4) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "eldritch_wave", wave } }));
  }
}

function lightningStormAttack() {
  const targets = getVisibleTargetCards().slice(0, 3);
  if (!targets.length) return;
  gregChar.style.left = `${Math.max(40, window.innerWidth / 2 - 75)}px`;
  gregChar.style.top = "92px";
  gregBubble.textContent = "⚡ LIGHTNING STORM!!";
  playSound("laser");
  const gr = gregChar.getBoundingClientRect();
  targets.forEach((el, i) => {
    setTimeout(() => {
      if (!gameActive) return;
      const r = el.getBoundingClientRect();
      const tx = r.left + r.width / 2;
      const ty = Math.max(100, Math.min(window.innerHeight - 90, r.top + r.height / 2));
      drawLightning(gr.left + gr.width / 2, gr.top + 80, tx, ty, i % 2 === 0 ? "#38bdf8" : "#c084fc");
      spawnExplosion(tx, ty, 16, ["#e0f2fe", "#38bdf8", "#c084fc"]);
      el.classList.add("glitch-card");
      spawnFloatPop(tx, ty - 16, "⚡ GLITCHED!", "#c084fc");
      setTimeout(() => el.classList.remove("glitch-card"), 5500);
    }, i * 180);
  });
}

function adSwarmAttack() {
  gregBubble.textContent = "🪟 ENJOY MY POPUPS!!";
  playSound("duck");
  if (prankLayer.children.length < 5) {
    spawnPrankPopup({
      title: "😈 GREG'S CURSED AD",
      heading: "Wave " + gameWave + " Takeover!",
      body: "Close me if you can while Greg hammers your cards!"
    });
  }
  if (prankLayer.children.length < 5) {
    setTimeout(() => {
      if (!gameActive) return;
      spawnPrankPopup({
        title: "🔥 FREE FIREBALL",
        heading: "Special Delivery From Greg",
        body: "Accept for totally harmless chaos!"
      });
    }, 240);
  }
}

function spawnShadowClones() {
  clearClones();
  gregBubble.textContent = "👥 WHICH ONE IS REAL?!";
  playSound("siren");
  for (let i = 0; i < 2; i++) {
    const clone = document.createElement("button");
    clone.className = "greg-clone";
    clone.innerHTML = `<span>${gameWave >= 4 ? "👹" : "👻"}</span><small>DECOY?</small>`;
    const cx = 60 + Math.random() * Math.max(120, window.innerWidth - 180);
    const cy = 120 + Math.random() * Math.max(120, window.innerHeight - 260);
    clone.style.left = `${cx}px`;
    clone.style.top = `${cy}px`;
    clone.addEventListener("click", (e) => {
      e.stopPropagation();
      spawnExplosion(e.clientX, e.clientY, 18, ["#c084fc", "#f472b6", "#1e1b4b"]);
      spawnFloatPop(e.clientX, e.clientY - 12, "HAHA DECOY!", "#c084fc");
      playSound("duck");
      clone.remove();
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "clone_busted" } }));
    });
    cloneLayer.appendChild(clone);
  }
  setTimeout(clearClones, 6500);
}

function meteorSabotageAttack() {
  const targets = getVisibleTargetCards().slice(0, 3);
  gregBubble.textContent = "☄️ METEOR SABOTAGE!!";
  playSound("siren");
  triggerQuake();
  targets.forEach((el, i) => {
    setTimeout(() => {
      if (!gameActive) return;
      launchFireball(Math.random() * window.innerWidth, 10, el);
    }, i * 260);
  });
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_sabotage", wave: gameWave } }));
}

function throwElementAtPorkBoy() {
  const targets = getVisibleTargetCards();
  const victim = targets[Math.floor(Math.random() * targets.length)];
  const gr = gregChar.getBoundingClientRect();
  const vr = victim
    ? victim.getBoundingClientRect()
    : { left: Math.max(40, gr.left), top: Math.max(100, gr.top), width: 180, height: 80 };

  const pbActive = !!(window.GoonPorkBoy && window.GoonPorkBoy.isActive());
  const dest = pbActive
    ? window.GoonPorkBoy.getRect()
    : { left: window.innerWidth / 2 - 40, top: window.innerHeight / 2 - 40, width: 80, height: 80 };

  const sx = vr.left + Math.min(vr.width / 2, 120);
  const sy = Math.max(90, Math.min(window.innerHeight - 100, vr.top + 30));
  const dx = dest.left + dest.width / 2;
  const dy = Math.max(90, Math.min(window.innerHeight - 90, dest.top + dest.height / 2));

  gregBubble.textContent = pbActive ? "💥 CATCH THIS, PORK BOY!!" : "💥 YEETING A DIV!!";
  gregChar.classList.add("windup");
  playSound("boing");

  if (victim) {
    victim.classList.remove("hanging-left", "hanging-right", "fallen-element");
    victim.classList.add("fallen-element");
  }

  const label = victim
    ? (victim.querySelector("h2, h3, strong")?.textContent || "DOM Card").slice(0, 22)
    : "<div> Card";
  const proj = document.createElement("div");
  proj.className = "thrown-card-fx";
  proj.textContent = `📦 ${label}`;
  proj.style.left = `${sx}px`;
  proj.style.top = `${sy}px`;
  proj.style.setProperty("--tx", `${dx - sx}px`);
  proj.style.setProperty("--ty", `${dy - sy}px`);
  document.body.appendChild(proj);

  setTimeout(() => {
    gregChar.classList.remove("windup");
    gregChar.classList.add("smashing");
    setTimeout(() => gregChar.classList.remove("smashing"), 260);
    proj.remove();
    if (!gameActive) return;

    if (window.GoonPorkBoy && window.GoonPorkBoy.isActive() && window.GoonPorkBoy.tryParry(dx, dy)) {
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "porkboy_parry" } }));
      return;
    }

    if (window.GoonPorkBoy && window.GoonPorkBoy.isActive() && window.GoonPorkBoy.damagePorkBoy) {
      window.GoonPorkBoy.damagePorkBoy(18, "THROWN CARD!");
    }

    spawnExplosion(dx, dy, 28, ["#facc15", "#f97316", "#ef4444", "#e2e8f0"]);
    spawnShockwave(dx, dy, "#f97316");
    spawnFloatPop(dx, dy - 18, "💥 THROWN CARD!", "#fb923c");
    playSound("boom");
    triggerQuake();
  }, 480);
}

function blackHoleAttack() {
  const targets = getVisibleTargetCards().slice(0, 3);
  if (!targets.length) return;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  gregBubble.textContent = "🕳️ SINGULARITY!!";
  playSound("siren");
  spawnShockwave(cx, cy, "#7e22ce");
  spawnShockwave(cx, cy, "#c084fc");
  spawnFloatPop(cx, Math.max(120, cy - 40), "🕳️ SINGULARITY!", "#c084fc");

  targets.forEach((el) => {
    el.classList.remove("blackhole-pull");
    void el.offsetWidth;
    el.classList.add("blackhole-pull");
  });

  setTimeout(() => {
    targets.forEach((el) => {
      el.classList.remove("blackhole-pull");
      const r = el.getBoundingClientRect();
      if (r.width > 0) {
        spawnExplosion(r.left + r.width / 2, Math.max(90, r.top + 30), 16, ["#7e22ce", "#c084fc", "#f472b6", "#ffffff"]);
      }
    });
    if (gameActive) {
      playSound("boom");
      triggerQuake();
    }
  }, 1500);
}

function stealAndSlamAttack() {
  const targets = getVisibleTargetCards();
  const victim = targets[Math.floor(Math.random() * targets.length)];
  if (!victim) return;
  const vr = victim.getBoundingClientRect();
  gregChar.style.left = `${Math.max(30, Math.min(window.innerWidth - 170, vr.left + vr.width / 2 - 75))}px`;
  gregChar.style.top = `${Math.max(85, Math.min(window.innerHeight - 220, vr.top - 105))}px`;
  gregBubble.textContent = "🏋️ UP… AND SLAM!!";
  gregChar.classList.add("windup");
  victim.classList.remove("hanging-left", "hanging-right", "fallen-element", "card-lifted");
  victim.classList.add("card-lifted");
  playSound("boing");

  setTimeout(() => {
    gregChar.classList.remove("windup");
    victim.classList.remove("card-lifted");
    if (!gameActive) return;
    gregChar.classList.add("smashing");
    victim.classList.add("fallen-element");
    const r = victim.getBoundingClientRect();
    const ix = r.left + r.width / 2;
    const iy = Math.max(110, Math.min(window.innerHeight - 90, r.top + 28));
    spawnShockwave(ix, iy, "#facc15");
    spawnExplosion(ix, iy, 22, ["#facc15", "#ffffff", "#f97316"]);
    spawnFloatPop(ix, iy - 22, "💥 SLAMMED!", "#facc15");
    playSound("boom");
    triggerQuake();
    setTimeout(() => gregChar.classList.remove("smashing"), 320);
  }, 450);
}

function performGregAttack() {
  if (!gameActive) return;
  if (Date.now() < gregDistractedUntil) {
    gregBubble.textContent = "🍖 NOM NOM BRISKET…";
    return;
  }

  const targets = getVisibleTargetCards();
  const victim = targets[Math.floor(Math.random() * targets.length)];
  let forcedAttack = null;
  if (window.GoonGregAI && window.GoonGregAI.chooseStrategicAction) {
    const planRes = window.GoonGregAI.chooseStrategicAction({
      wave: gameWave,
      gregHp,
      gregMaxHp,
      siteHp,
      siteMaxHp,
      shieldActive,
      fireproofMode,
      porkBoyActive: !!(window.GoonPorkBoy && window.GoonPorkBoy.isActive()),
      targetsCount: targets.length
    });
    if (planRes && planRes.handled) {
      const extraDmg = (planRes.siteDmg || 0) * gregDamageBoost;
      gregDamageBoost = 1;
      if (extraDmg > 0) {
        siteHp = Math.max(0, siteHp - extraDmg);
        updateGameHud();
        if (siteHp <= 0) endGame(false);
      }
      return;
    }
    if (planRes && planRes.attackType) forcedAttack = planRes.attackType;
  }

  const pool = ["fireball", "hammer", "shatter", "freeze", "vortex"];
  if (window.GoonPorkBoy && window.GoonPorkBoy.isActive()) pool.push("throw", "throw");
  if (gameWave >= 2) pool.push("lightning", "adswarm", "stealslam");
  if (gameWave >= 3) pool.push("clones", "blackhole");
  if (gameWave >= 4) pool.push("meteor");
  const attackType = forcedAttack || pool[Math.floor(Math.random() * pool.length)];

  const vr = victim ? victim.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 200, height: 100 };

  if (shieldActive) {
    const gr = gregChar.getBoundingClientRect();
    const gx = gr.left + gr.width / 2;
    const gy = gr.top + gr.height / 2;
    spawnShockwave(gx, gy, "#38bdf8");
    spawnFloatPop(gx, gy - 20, "🛡️ DEFLECTED!", "#38bdf8");
    playSound("laser");
    gregBubble.textContent = "HEY! NO FAIR!";
    hitGreg(15, "REFLECT!", "#38bdf8");
    return;
  }

  if (attackType === "fireball" && victim) {
    const gx = Math.max(30, Math.min(window.innerWidth - 170, vr.left < window.innerWidth / 2 ? window.innerWidth - 210 : 80));
    const gy = Math.max(95, Math.min(window.innerHeight - 210, vr.top - 30));
    gregChar.style.left = `${gx}px`;
    gregChar.style.top = `${gy}px`;
    gregBubble.textContent = "🔥 FIREBALL!!";
    gregChar.classList.add("casting");

    setTimeout(() => {
      if (!gameActive) return;
      const gr = gregChar.getBoundingClientRect();
      launchFireball(gr.left + 26, gr.top + 82, victim);
      setTimeout(() => gregChar.classList.remove("casting"), 350);
    }, 340);
  } else if (attackType === "hammer" && victim) {
    const hx = Math.max(30, Math.min(window.innerWidth - 170, vr.left + vr.width / 2 - 75));
    const hy = Math.max(85, Math.min(window.innerHeight - 220, vr.top - 110));
    gregChar.style.left = `${hx}px`;
    gregChar.style.top = `${hy}px`;
    gregBubble.textContent = "🔨 HAMMER SMASH!!";
    gregChar.classList.add("windup");

    setTimeout(() => {
      if (!gameActive) return;
      gregChar.classList.remove("windup");
      gregChar.classList.add("smashing");
      playSound("boom");
      const impactX = vr.left + vr.width / 2;
      const impactY = Math.max(110, Math.min(window.innerHeight - 90, vr.top + 28));
      spawnShockwave(impactX, impactY, "#facc15");
      spawnFloatPop(impactX, impactY - 24, "💥 SMASH!", "#facc15");
      triggerQuake();

      const damageRoll = Math.random();
      victim.classList.remove("hanging-left", "hanging-right", "fallen-element");
      if (damageRoll < 0.36) victim.classList.add("hanging-left");
      else if (damageRoll < 0.72) victim.classList.add("hanging-right");
      else victim.classList.add("fallen-element");

      setTimeout(() => gregChar.classList.remove("smashing"), 320);
    }, 440);
  } else if (attackType === "shatter" && victim) {
    const sx = Math.max(30, Math.min(window.innerWidth - 170, vr.left < window.innerWidth / 2 ? window.innerWidth - 210 : 70));
    const sy = Math.max(95, Math.min(window.innerHeight - 210, vr.top - 30));
    gregChar.style.left = `${sx}px`;
    gregChar.style.top = `${sy}px`;
    gregBubble.textContent = "💥 SHATTERING!!";
    gregChar.classList.add("windup");
    setTimeout(() => {
      if (!gameActive) return;
      gregChar.classList.remove("windup");
      shatterElement(victim);
    }, 400);
  } else if (attackType === "freeze" && victim) {
    const fx = Math.max(30, Math.min(window.innerWidth - 170, vr.left < window.innerWidth / 2 ? window.innerWidth - 200 : 70));
    const fy = Math.max(95, Math.min(window.innerHeight - 210, vr.top - 25));
    gregChar.style.left = `${fx}px`;
    gregChar.style.top = `${fy}px`;
    gregBubble.textContent = "❄️ FREEZE RAY!!";
    gregChar.classList.add("casting");
    setTimeout(() => {
      if (!gameActive) return;
      freezeElement(victim);
      setTimeout(() => gregChar.classList.remove("casting"), 300);
    }, 320);
  } else if (attackType === "vortex") {
    gregBubble.textContent = "🌪️ GRAVITY VORTEX!!";
    vortexAttack();
  } else if (attackType === "lightning") {
    lightningStormAttack();
  } else if (attackType === "adswarm") {
    adSwarmAttack();
  } else if (attackType === "clones") {
    spawnShadowClones();
  } else if (attackType === "meteor") {
    meteorSabotageAttack();
  } else if (attackType === "throw") {
    throwElementAtPorkBoy();
  } else if (attackType === "blackhole") {
    blackHoleAttack();
  } else if (attackType === "stealslam") {
    stealAndSlamAttack();
  } else {
    gregBubble.textContent = GREG_QUOTES[Math.floor(Math.random() * GREG_QUOTES.length)];
  }

  const dmgTaken = (3 + gameWave * 1.1) * (fireproofMode ? 0.5 : 1) * gregDamageBoost;
  gregDamageBoost = 1;
  siteHp = Math.max(0, siteHp - dmgTaken);
  updateGameHud();
  if (siteHp <= 0) endGame(false);
}

function startGregGame(nextWave = false, forceWave = null) {
  if (typeof forceWave === "number" && forceWave >= 1) {
    gameWave = forceWave;
    if (forceWave === 1) gameScore = 0;
  } else if (nextWave) {
    gameWave += 1;
  } else {
    gameWave = 1;
    gameScore = 0;
  }
  repairAllDamage();
  clearClones();
  gregDistractedUntil = 0;
  gregDamageBoost = 1;
  const w6b = document.getElementById("gameWave6Btn");
  if (w6b) w6b.hidden = true;
  siteHp = siteMaxHp;
  gregMaxHp = 100 + (gameWave - 1) * 45;
  gregHp = gregMaxHp;
  gameActive = true;
  gameEndOverlay.hidden = true;
  gameHud.hidden = false;
  gregChar.hidden = false;
  gregEnraged = false;
  gregChar.classList.remove("casting", "windup", "smashing", "hit", "enraged");
  applyGregWaveAppearance(gameWave);
  updateGameHud();
  playSound("airhorn");
  showToast(`🎮 ${GREG_FORMS[Math.min(GREG_FORMS.length - 1, gameWave - 1)].title} appeared!`);
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_wave_start", wave: gameWave } }));
  if (window.GoonGregAI && window.GoonGregAI.onWaveStart) window.GoonGregAI.onWaveStart(gameWave);

  if (gregTimer) clearInterval(gregTimer);
  const speed = Math.round(Math.max(2700, 3900 - gameWave * 160) * gregSlowFactor);
  gregTimer = setInterval(performGregAttack, speed);
  setTimeout(performGregAttack, 1400);
}

function stopGregGame() {
  gameActive = false;
  gregEnraged = false;
  shieldActive = false;
  document.body.classList.remove("shield-active");
  if (shieldTimer) { clearTimeout(shieldTimer); shieldTimer = null; }
  if (gregTimer) { clearInterval(gregTimer); gregTimer = null; }
  gregChar.classList.remove("enraged");
  gregChar.hidden = true;
  gameHud.hidden = true;
  if (bossVignette) bossVignette.hidden = true;
  clearClones();
  if (window.GoonGregAI && window.GoonGregAI.onBattleEnd) window.GoonGregAI.onBattleEnd(false);
}

function endGame(won) {
  gameActive = false;
  gregEnraged = false;
  shieldActive = false;
  gregChar.classList.remove("enraged");
  document.body.classList.remove("mega-shake", "crash-mode", "upside-down", "shield-active");
  if (shieldTimer) { clearTimeout(shieldTimer); shieldTimer = null; }
  if (gregTimer) { clearInterval(gregTimer); gregTimer = null; }
  if (bossVignette) bossVignette.hidden = true;
  clearClones();
  gregChar.hidden = true;
  gameEndOverlay.hidden = false;
  if (window.GoonGregAI && window.GoonGregAI.onBattleEnd) window.GoonGregAI.onBattleEnd(won);
  const w6b = document.getElementById("gameWave6Btn");
  if (w6b) w6b.hidden = !(won && gameWave < 6);

  if (won) {
    playSound("win");
    launchConfetti(140);
    updateValuation(50 * gameWave);
    gameEndTitle.textContent = `🏆 WAVE ${gameWave} CLEARED!`;
    gameEndBody.textContent = `You bonked Greg out of the DOM! Score: ${gameScore}. (+$${50 * gameWave}B imaginary valuation)`;
    document.getElementById("gameReplayBtn").textContent = `⚔️ Start Wave ${gameWave + 1}`;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_defeated", wave: gameWave } }));
  } else {
    playSound("trombone");
    gameEndTitle.textContent = "🔥 GREG WRECKED THE SITE!";
    gameEndBody.textContent = `Everything is burning, shattered, hanging, or fallen! Final Score: ${gameScore}.`;
    document.getElementById("gameReplayBtn").textContent = "🛠️ Repair & Retry";
  }
}

gameEndOverlay.addEventListener("click", (e) => {
  if (e.target === gameEndOverlay) {
    const box = gameEndOverlay.querySelector(".game-end-box");
    playSound("duck");
    showToast("Use the Cancel / Return to Site button to close this popup.");
    if (box) {
      box.classList.remove("modal-locked-nudge");
      void box.offsetWidth;
      box.classList.add("modal-locked-nudge");
      setTimeout(() => box.classList.remove("modal-locked-nudge"), 320);
    }
  }
});

gregChar.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!gameActive) return;
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "greg_bonk" } }));
  hitGreg(bonkDamage, bonkDamage > 20 ? "TITANIUM!" : "BONK!", "#a8ff35");
});

// Click a frozen card to crack & thaw it!
document.addEventListener("click", (e) => {
  const frozen = e.target.closest(".frozen-card");
  if (frozen && !e.target.closest("button")) {
    let ice = Number(frozen.getAttribute("data-ice") || "1") - 1;
    const r = frozen.getBoundingClientRect();
    spawnExplosion(r.left + r.width / 2, r.top + r.height / 2, 16, ["#e0f2fe", "#7dd3fc", "#ffffff"]);
    playSound("laser");
    if (ice <= 0) {
      frozen.classList.remove("frozen-card");
      frozen.removeAttribute("data-ice");
      spawnFloatPop(e.clientX, e.clientY, "❄️ THAWED +35!", "#7dd3fc");
      gameScore += 35;
      updateGameHud();
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "ice_broken" } }));
    } else {
      frozen.setAttribute("data-ice", String(ice));
      spawnFloatPop(e.clientX, e.clientY, "❄️ CRACK! (1 more)", "#bae6fd");
    }
  }
});

// Click a glitched card to debug it for +20 GoonCoins!
document.addEventListener("click", (e) => {
  const glitched = e.target.closest(".glitch-card");
  if (glitched && !e.target.closest("button")) {
    glitched.classList.remove("glitch-card");
    spawnFloatPop(e.clientX, e.clientY, "💻 DEBUGGED +20 🪙!", "#38bdf8");
    playSound("levelup");
    if (window.GoonWallet) window.GoonWallet.add("coins", 20);
  }
});

// Greg can ONLY be summoned via the 5-step DO NOT PRESS gauntlet!
document.getElementById("stopGameBtn").addEventListener("click", () => {
  stopGregGame();
  showToast("Greg retreated to his terrarium.");
});
document.getElementById("extinguishAllBtn").addEventListener("click", () => {
  const count = burningEls.size;
  document.querySelectorAll(".on-fire").forEach((el) => {
    el.classList.remove("on-fire");
    const r = el.getBoundingClientRect();
    spawnExplosion(r.left + r.width / 2, r.top + 20, 14, ["#e0f2fe", "#38bdf8", "#ffffff"]);
  });
  burningEls.clear();
  playSound("duck");
  showToast(count > 0 ? `💧 Put out ${count} fire(s)!` : "💧 Sprayed cold water everywhere anyway.");
});
document.getElementById("repairSiteBtn").addEventListener("click", () => {
  repairAllDamage();
  const rebuilt = rebuildAllShattered();
  siteHp = Math.min(siteMaxHp, siteHp + 30);
  playSound("chaching");
  launchConfetti(35);
  updateGameHud();
  showToast(rebuilt > 0 ? `🛠️ Repaired & rebuilt ${rebuilt} shattered card(s)! (+30 HP)` : "🛠️ Repaired all hanging/fallen/burning elements! (+30 Site HP)");
});
document.getElementById("gameReplayBtn").addEventListener("click", () => {
  rebuildAllShattered();
  startGregGame(gregHp <= 0);
});
document.getElementById("gameWave6Btn").addEventListener("click", () => {
  rebuildAllShattered();
  startGregGame(false, 6);
});
document.getElementById("gameEndCloseBtn").addEventListener("click", () => {
  gameEndOverlay.hidden = true;
  repairAllDamage();
  stopGregGame();
});

// Greg now spawns ONLY when you survive the "DO NOT PRESS" gauntlet (or click Fight Greg!)
// ==========================================
// AUTOMATIC SCATTERED ADS, POPUPS & CHAOS
// ==========================================
let autoChaos = true;

const chillModeBtn = document.getElementById("chillModeBtn");
chillModeBtn.addEventListener("click", () => {
  autoChaos = !autoChaos;
  chillModeBtn.textContent = autoChaos ? "🤪" : "🧘";
  showToast(autoChaos ? "🤪 Auto-popups & chaos RESUMED!" : "🧘 Chill Mode ON — auto-popups paused.");
});

// Live fluctuating visitor counter
const liveVisitorsEl = document.getElementById("liveVisitors");
setInterval(() => {
  const n = 12000 + Math.floor(Math.random() * 88000);
  liveVisitorsEl.textContent = n.toLocaleString();
}, 1800);

// Parody ad buttons across the site
document.querySelectorAll(".ad-click-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    playSound("win");
    launchConfetti(40);
    if (window.triggerRandomChaos) {
      window.triggerRandomChaos(`📢 Ad: ${btn.dataset.ad}`);
    }
    spawnPrankPopup({
      title: `📢 OFFER: ${btn.dataset.ad}`,
      heading: "You Actually Clicked an Ad!",
      body: "Mark Pork is personally proud. Click Accept below for another surprise!"
    });
  });
});

// Side-rail ad close buttons
document.querySelectorAll(".side-ad-close").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.close);
    if (target) target.style.display = "none";
    showToast("Ad closed (for now).");
  });
});

// Spinning corner sticker
document.getElementById("cornerSticker").addEventListener("click", () => {
  playSound("airhorn");
  launchConfetti(70);
  updateValuation(15);
  spawnPrankPopup({
    title: "🎉 JACKPOT STICKER",
    heading: "You Won $1,000,000,000,000!",
    body: "Please pick it up in the GoonVerse metaverse behind the virtual Taco Bell."
  });
});

// Escalating Overtime Popups & Ads Engine
const overtimeAdLayer = document.getElementById("overtimeAdLayer");
let overtimeSeconds = 0;
let adBlockerOwned = false;
let blockedAdCount = 0;
let lastPopupAt = 0;
let lastBannerAdAt = 0;
let lastFullAdAt = 14;
let lastSideReviveAt = 0;
let adInteractCount = 0;

const OVERTIME_ADS = [
  { tag: "SPONSORED", title: "Buy 1 Div, Get 1 Centering Free!", body: "Limited Silicon Valley flex.", cta: "Claim +15 🪙", rewardCoins: 15, style: "ot-neon" },
  { tag: "FLASH DEAL", title: "Mark Pork's Mystery Brisket Box", body: "Includes 1 slightly suspicious lid.", cta: "Open Box", rewardCoins: 10, style: "ot-gold" },
  { tag: "URGENT AD", title: "Download 64GB More Confidence!", body: "Compatible with zero interviews.", cta: "Install Now", rewardCoins: 0, style: "ot-danger" },
  { tag: "VC ALERT", title: "Hot Angel Investors In Your Zip Code", body: "Wire $12M in imaginary vibes.", cta: "Match +15 🪙", rewardCoins: 15, style: "ot-neon" },
  { tag: "MEATA ADS", title: "Upgrade To Blinking Pro v3.0", body: "Guaranteed vertical eyelids.", cta: "Try Free", rewardCoins: 0, style: "ot-gold" },
  { tag: "PARODY AD", title: "Rent-a-Patagonia Vest ($999/hr)", body: "Look 400% more Series A instantly.", cta: "Rent Vibe", rewardCoins: 12, style: "ot-neon" },
  { tag: "CRYPTO-ISH", title: "GoonCoin To The Moon (Maybe)", body: "Source: Intern Kevin's napkin.", cta: "Claim +20 🪙", rewardCoins: 20, style: "ot-gold" },
  { tag: "HR NOTICE", title: "Mandatory 3:14 AM Quick Sync", body: "Agenda: rename 1 button again.", cta: "Accept Chaos", rewardCoins: 0, style: "ot-danger" },
  { tag: "HOT OFFER", title: "CSS Earthquake Insurance", body: "Covers Greg hammer dents.", cta: "Get Covered", rewardCoins: 10, style: "ot-neon" },
  { tag: "EXCLUSIVE", title: "Y-Combinator Waitlist Fast Pass", body: "Skips line #99,412 to #99,411.", cta: "Boost +15 🪙", rewardCoins: 15, style: "ot-gold" }
];

function spawnOvertimeAdBanner() {
  if (!overtimeAdLayer) return;
  const ad = OVERTIME_ADS[Math.floor(Math.random() * OVERTIME_ADS.length)];
  const card = document.createElement("div");
  card.className = `overtime-ad-card ${ad.style}`;
  card.innerHTML = `
    <div class="ot-head">
      <span>${ad.tag}</span>
      <button class="ot-close" aria-label="Close ad">✕</button>
    </div>
    <strong>${ad.title}</strong>
    <p>${ad.body}</p>
    <div class="ot-actions">
      <button class="btn-primary ot-cta">${ad.cta}</button>
    </div>
  `;
  const recordInteract = () => {
    adInteractCount += 1;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "ad_interacted", count: adInteractCount } }));
  };
  card.querySelector(".ot-close").addEventListener("click", () => {
    recordInteract();
    card.remove();
  });
  card.querySelector(".ot-cta").addEventListener("click", () => {
    recordInteract();
    if (ad.rewardCoins > 0 && window.GoonWallet) {
      window.GoonWallet.add("coins", ad.rewardCoins);
      playSound("chaching");
      showToast(`🎁 Ad bonus: +${ad.rewardCoins} 🪙 GoonCoins!`);
    } else if (window.triggerRandomChaos) {
      window.triggerRandomChaos(`📺 Overtime Ad: ${ad.title}`);
    }
    launchConfetti(28);
    card.remove();
  });
  overtimeAdLayer.appendChild(card);
  setTimeout(() => card.remove(), 16000);
}

// Initial gentle popup
setTimeout(() => {
  if (autoChaos && prankLayer.children.length < 2) spawnPrankPopup();
}, 2600);

// Dynamic 1-second overtime escalation ticker (pauses during Greg boss battles!)
setInterval(() => {
  if (!autoChaos || gameActive) return;
  overtimeSeconds += 1;
  const tier = overtimeSeconds >= 135 ? 4 : overtimeSeconds >= 75 ? 3 : overtimeSeconds >= 30 ? 2 : 1;

  // Escalating popup cadence
  const basePopupCd = tier === 4 ? 3.5 : tier === 3 ? 4.5 : tier === 2 ? 6 : 8;
  const popupCd = adBlockerOwned ? basePopupCd * 2.2 : basePopupCd;
  const maxPopups = adBlockerOwned ? 2 : (tier === 4 ? 6 : tier === 3 ? 5 : tier === 2 ? 4 : 3);
  if (overtimeSeconds - lastPopupAt >= popupCd) {
    lastPopupAt = overtimeSeconds;
    if (prankLayer.children.length < maxPopups) {
      spawnPrankPopup();
    } else if (adBlockerOwned) {
      blockedAdCount += 1;
      if (window.GoonWallet) window.GoonWallet.add("coins", 8);
      if (blockedAdCount % 3 === 0) showToast(`🛡️ GoonBlock Pro blocked ${blockedAdCount} popups (+8 🪙 each)!`);
    }
  }

  // Overtime floating bottom-left ad banners (tier 2+)
  if (tier >= 2) {
    const bannerCd = tier === 4 ? 9 : tier === 3 ? 12 : 16;
    if (overtimeSeconds - lastBannerAdAt >= bannerCd) {
      lastBannerAdAt = overtimeSeconds;
      if (adBlockerOwned) {
        blockedAdCount += 1;
        if (window.GoonWallet) window.GoonWallet.add("coins", 8);
        if (blockedAdCount % 3 === 0) showToast(`🛡️ GoonBlock Pro blocked ${blockedAdCount} ads (+8 🪙 each)!`);
      } else {
        const maxBanners = tier >= 4 ? 3 : 2;
        if (overtimeAdLayer && overtimeAdLayer.children.length < maxBanners) {
          spawnOvertimeAdBanner();
        }
      }
    }
  }

  // Tier 3+: gently revive hidden side-rail ads every 35s
  if (tier >= 3 && !adBlockerOwned && overtimeSeconds - lastSideReviveAt >= 35) {
    lastSideReviveAt = overtimeSeconds;
    const leftAd = document.getElementById("sideAdLeft");
    const rightAd = document.getElementById("sideAdRight");
    if (leftAd && leftAd.style.display === "none") leftAd.style.display = "";
    else if (rightAd && rightAd.style.display === "none") rightAd.style.display = "";
  }

  // Tier 4: periodic fullscreen ad when idle (never interrupts Greg boss or GoonOS!)
  const osEl = document.getElementById("osOverlay");
  if (
    tier >= 4 &&
    !adBlockerOwned &&
    overtimeSeconds - lastFullAdAt >= 48 &&
    fullscreenAd.hidden &&
    !gameActive &&
    (!osEl || osEl.hidden)
  ) {
    lastFullAdAt = overtimeSeconds;
    showFullscreenAd();
  }
}, 1000);

// Subtle runaway cursor effect on a couple buttons inside the Escape Arena even before hover
setInterval(() => {
  if (!autoChaos) return;
  const escBtns = document.querySelectorAll(".esc-btn");
  if (escBtns.length > 0 && Math.random() < 0.35) {
    const pick = escBtns[Math.floor(Math.random() * escBtns.length)];
    pick.style.transform = `translate(${(Math.random() - 0.5) * 40}px, ${(Math.random() - 0.5) * 14}px)`;
  }
}, 2600);

// Emoji sparkle trail on mouse click across the whole site!
document.addEventListener("click", (e) => {
  if (e.target.closest("input, textarea")) return;
  const emojis = goldenCursor
    ? ["👑", "💎", "🪙", "🏆", "✨", "🌟"]
    : ["💸", "🚀", "🦆", "🦎", "✨", "🥩", "📈"];
  const span = document.createElement("span");
  span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  span.style.position = "fixed";
  span.style.left = `${e.clientX}px`;
  span.style.top = `${e.clientY}px`;
  span.style.pointerEvents = "none";
  span.style.zIndex = "990";
  span.style.fontSize = "1.35rem";
  span.style.transition = "transform 0.7s ease, opacity 0.7s ease";
  document.body.appendChild(span);
  requestAnimationFrame(() => {
    span.style.transform = `translate(${(Math.random() - 0.5) * 80}px, -65px) scale(1.4)`;
    span.style.opacity = "0";
  });
  setTimeout(() => span.remove(), 750);
});

// ==========================================
// SPIN-THE-WHEEL MINI-GAME (<canvas>)
// ==========================================
const wheelCanvas = document.getElementById("wheelCanvas");
const wCtx = wheelCanvas.getContext("2d");
const wheelResult = document.getElementById("wheelResult");
const WHEEL_SLICES = [
  { label: "+$100B IPO", color: "#a8ff35" },
  { label: "Buy Yacht", color: "#38bdf8" },
  { label: "Intern Kevin", color: "#c084fc" },
  { label: "Brisket Time", color: "#facc15" },
  { label: "SEC Audit", color: "#f87171" },
  { label: "Pivot to AI", color: "#4ade80" },
  { label: "1 LaCroix", color: "#fb923c" },
  { label: "Mark Pork", color: "#f472b6" }
];

function drawWheel() {
  const cx = 160, cy = 160, r = 154;
  const step = (Math.PI * 2) / WHEEL_SLICES.length;
  WHEEL_SLICES.forEach((s, i) => {
    const start = i * step;
    wCtx.beginPath();
    wCtx.moveTo(cx, cy);
    wCtx.arc(cx, cy, r, start, start + step);
    wCtx.closePath();
    wCtx.fillStyle = s.color;
    wCtx.fill();
    wCtx.strokeStyle = "#05070c";
    wCtx.lineWidth = 3;
    wCtx.stroke();

    wCtx.save();
    wCtx.translate(cx, cy);
    wCtx.rotate(start + step / 2);
    wCtx.textAlign = "right";
    wCtx.fillStyle = "#05070c";
    wCtx.font = "bold 14px sans-serif";
    wCtx.fillText(s.label, r - 14, 5);
    wCtx.restore();
  });
}
drawWheel();

let currentDeg = 0;
document.getElementById("spinWheelBtn").addEventListener("click", () => {
  const spin = 1440 + Math.floor(Math.random() * 360);
  currentDeg += spin;
  wheelCanvas.style.transform = `rotate(${currentDeg}deg)`;
  playSound("robot");
  setTimeout(() => {
    const idx = Math.floor(((360 - (currentDeg % 360) + 270) % 360) / (360 / WHEEL_SLICES.length));
    const won = WHEEL_SLICES[idx % WHEEL_SLICES.length].label;
    wheelResult.textContent = `🎉 You landed on: ${won}!`;
    playSound("win");
    launchConfetti(60);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "wheel_spun", won } }));
    spawnPrankPopup({
      title: "🎰 WHEEL RESULT",
      heading: `Outcome: ${won}`,
      body: "Legally binding on Mars and inside this browser tab."
    });
  }, 3850);
});

// ==========================================
// 100 EXTRA ABSURD SUBSCRIPTIONS GENERATOR
// ==========================================
const EXTRA_SUBS = [
  ["Air+ Premium", "$4.99/mo", "Snacks", "Higher quality breathing air near Cupertino."],
  ["Patagonia Vest Rental", "$49/mo", "Ego", "Auto-mailed every time you say 'disrupt'."],
  ["Cloud Matcha Drip", "$199/mo", "Snacks", "Oat milk vibes delivered in spirit."],
  ["Mark Pork Blink Pack", "$9.99/mo", "Lizard", "Unlocks slightly slower vertical blinking."],
  ["Sunscreen XXL Plan", "$29/mo", "Lizard", "White-nose surf protection subscription."],
  ["Smoked Meats Telemetry", "$14/mo", "Lizard", "Push alerts every time brisket hits 203°F."],
  ["Intern Kevin Shield", "$7/mo", "Ego", "Auto-blames Kevin for every typo."],
  ["Fake Zoom Nodding AI", "$19/mo", "AI", "Nods thoughtfully while you eat cereal."],
  ["Buzzword Multiplier", "$89/mo", "AI", "Adds 'agentic' before every noun."],
  ["Yacht-as-a-Service", "$49,000/mo", "Ego", "Virtual yacht wallpaper for standups."],
  ["Cat CEO Advisory", "$12/mo", "Pets", "Your cat silently judges your Q3 KPIs."],
  ["Raccoon Security Suite", "$25/mo", "Pets", "Guards the office trash can 24/7."],
  ["Center-a-Div Concierge", "$99/mo", "AI", "Ships one flexbox tweak per sprint."],
  ["3AM Slack Alarm", "$3/mo", "Ego", "Reminds you sleep is for competitors."],
  ["Invisible Blockchain", "$420/mo", "AI", "Zero chains, zero blocks, pure hype."],
  ["Tax-Free Vibes Vault", "$699/mo", "Ego", "Stores imaginary profits offshore."],
  ["Cold Brew I.V.", "$149/mo", "Snacks", "Replaces blood with espresso foam."],
  ["Stealth Mode Banner", "$8/mo", "Ego", "Tells everyone you are 'building quietly'."],
  ["Anti-Grass Shield", "$6/mo", "Snacks", "Prevents accidental sunlight exposure."],
  ["Dogecoin Time Machine", "$55/mo", "AI", "Only travels backwards into regrets."],
  ["Golden Retriever HR", "$32/mo", "Pets", "Every performance review says 'good boy'."],
  ["Avocado Toast Futures", "$18/mo", "Snacks", "Hedging brunch inflation since 2019."],
  ["Black Turtleneck Club", "$79/mo", "Ego", "Instant keynote authority +40%."],
  ["Meata VR Forehead", "$199/mo", "Lizard", "Leaves a cool square mark on your brow."],
  ["HTML-to-Billionaire", "$1,999/mo", "AI", "Wraps one <h1> tag in VC sparkle."],
  ["Zero-Revenue Badge", "$5/mo", "Ego", "Verified broke on LinkedIn."],
  ["Emergency Pie Chart", "$21/mo", "AI", "Auto-generates upward green arrows."],
  ["Neighbor Wi-Fi Turbo", "$11/mo", "Pets", "Mentally encourages the router."],
  ["Bunker Wi-Fi Booster", "$888/mo", "Lizard", "One crisp bar beneath Hawaii."],
  ["Standing Desk Guilt", "$9/mo", "Pets", "Whispers 'stand up' every 14 minutes."],
  ["Lanyard Prestige Pro", "$15/mo", "Ego", "Neck strap that screams 'important'."],
  ["LaCroix Hint of Code", "$24/mo", "Snacks", "Tastes like someone whispered 'Java'."],
  ["AI That Says 'Synergy'", "$45/mo", "AI", "Replaces your entire sales deck."],
  ["Crypto Hamster Wheel", "$33/mo", "Pets", "Generates 0.00001 coins/decade."],
  ["Podcast Mic Aura", "$69/mo", "Ego", "Everyone assumes you're wise."],
  ["404 Excuse Pack", "$13/mo", "AI", "Blames DNS before users notice."],
  ["B2B Lemonade Stand", "$299/mo", "Snacks", "Lemonade, but with SOC2 slides."],
  ["Lizard Hydration Ping", "$4/mo", "Lizard", "Reminds mammals to sip room-temp water."],
  ["Infinite Waitlist", "$77/mo", "Ego", "Nobody gets in, everyone loves it."],
  ["Pitch Deck Confetti", "$17/mo", "Ego", "Explodes on slide 3 automatically."],
  ["Roomba Startup CTO", "$129/mo", "Pets", "Bumps into walls until it ships."],
  ["Pretend Reading Docs", "$10/mo", "AI", "Scrolls fast when the boss walks by."],
  ["NFT of a Napkin", "$950/mo", "AI", "High-res grease stain included."],
  ["Sourdough Disruptor", "$27/mo", "Snacks", "Ferments at enterprise scale."],
  ["Kombucha Kubernetes", "$310/mo", "Snacks", "Scales fizz across 12 clusters."],
  ["Executive Power Nap", "$199/mo", "Ego", "Calendar shows 'Deep Strategy Block'."],
  ["Goldfish Memory CRM", "$40/mo", "Pets", "Forgets every lead in 3 seconds."],
  ["Sand Hill Sunglasses", "$140/mo", "Ego", "Dims out realistic financial math."],
  ["Hyper-Local Airhorn", "$2/mo", "Snacks", "Honks whenever a commit succeeds."],
  ["Metaverse Lawn Chair", "$38/mo", "Lizard", "Sit digitally on invisible grass."],
  ["Prompt Engineer Cape", "$64/mo", "AI", "Flutters when you type 'act as'."],
  ["Rubber Duck Therapist", "$16/mo", "Pets", "Listens quietly to your bugs."],
  ["CFO Magic 8-Ball", "$29/mo", "AI", "'Outlook hazy, raise Series B.'"],
  ["Tiny Violin API", "$1/mo", "Ego", "Plays for rejected pull requests."],
  ["Pizza Friday Insurance", "$22/mo", "Snacks", "Guarantees at least 1 cold slice."],
  ["Blue Checkmark Illusion", "$8/mo", "Ego", "Looks fancy to your cousin."],
  ["Ping-Pong Table Lease", "$180/mo", "Pets", "Official substitute for raises."],
  ["Beanbag Chair Cloud", "$95/mo", "Pets", "Zero lumbar support, high culture."],
  ["Quantum Toaster Sync", "$59/mo", "AI", "Burns toast in two states at once."],
  ["CEO Sigh Soundpack", "$12/mo", "Ego", "Plays dramatically on earnings calls."],
  ["Sweet Baby Ray’s SDK", "$19/mo", "Lizard", "Enterprise BBQ sauce bindings."],
  ["Palo Alto Parking Pass", "$9,999/mo", "Ego", "Covers 12 minutes near coffee."],
  ["AI Intern Replacer", "$50/mo", "AI", "Writes bugs 10x faster."],
  ["Microwave Fish Blocker", "$7/mo", "Snacks", "Protects office air quality."],
  ["Shark Tank Daydream", "$14/mo", "Ego", "'For those reasons, I'm out.'"],
  ["Dog Walk Standup", "$11/mo", "Pets", "Agile sprint around the block."],
  ["Turtleneck Static Fix", "$6/mo", "Ego", "Anti-zap keynote protection."],
  ["Lizard Terrarium Cam", "$28/mo", "Lizard", "Cozy heat-lamp livestreams."],
  ["VC Ghosting Tracker", "$34/mo", "Ego", "Counts 'let's keep in touch' emails."],
  ["Cloud Banana Peel", "$5/mo", "Snacks", "Classic 1930s henchman physics."],
  ["Infinite Loading Bar", "$3/mo", "AI", "Sits at 99% for character building."],
  ["Spreadsheet Karaoke", "$20/mo", "Snacks", "Sing VLOOKUP formulas live."],
  ["Corporate Lanyard Wax", "$13/mo", "Ego", "Keeps your badge blindingly shiny."],
  ["Squirrel Distraction AI", "$18/mo", "Pets", "Switches tabs every 4 seconds."],
  ["Free Hoodie Lottery", "$23/mo", "Ego", "Winner gets size XXXL only."],
  ["GoonVerse Land Deed", "$1,200/mo", "Lizard", "Three pixels next to a virtual pond."],
  ["Keto Crypto Diet", "$44/mo", "Snacks", "No carbs, only candlesticks."],
  ["Late-Night Ramen API", "$16/mo", "Snacks", "Sends noodles to your dreams."],
  ["Humblebrag Formatter", "$15/mo", "Ego", "Starts posts with 'I am humbled...'"],
  ["Cat-On-Keyboard Guard", "$9/mo", "Pets", "Stops `asdfghjkl;` deploys."],
  ["Blockchain Umbrella", "$37/mo", "AI", "Keeps 0% of rain off you."],
  ["Executive Chair Spin", "$12/mo", "Ego", "Adds +10 villain energy."],
  ["Surfboard Boardroom", "$260/mo", "Lizard", "Conduct Q4 calls while paddling."],
  ["Fake GitHub Streaks", "$11/mo", "AI", "Makes every square neon green."],
  ["Matcha Latte Firewall", "$52/mo", "Snacks", "Blocks bad vibes at port 443."],
  ["AirPod Lost-One Plan", "$31/mo", "Pets", "Replaces only the left earbud."],
  ["Silicon Valley Fog", "$42/mo", "Lizard", "Mysterious bay-area ambiance."],
  ["AI Vibe Checker", "$66/mo", "AI", "Rates emails 'low aura' or 'fire'."],
  ["Office Plant Life Support", "$14/mo", "Pets", "Mails water reminders you ignore."],
  ["Gold-Plated `console.log`", "$99/mo", "AI", "Debugs with billionaire flair."],
  ["Series Z Early Access", "$500/mo", "Ego", "Reserve your seat in the bubble."],
  ["Taco Tuesday Cloud", "$26/mo", "Snacks", "Serverless salsa scaling."],
  ["Uncanny Smile Filter", "$19/mo", "Lizard", "Adds 15% more eye contact."],
  ["Hamster Load Balancer", "$48/mo", "Pets", "Routes traffic via sunflower seeds."],
  ["Keynote Pause Coaching", "$88/mo", "Ego", "Stare dramatically for 4 seconds."],
  ["Enterprise Napkin CRM", "$109/mo", "AI", "Saves ideas written in ketchup."],
  ["Cold Email Confetti", "$17/mo", "Ego", "Auto-celebrates unread spam."],
  ["Wifi Password Tattoo", "$22/mo", "Pets", "Never ask the barista again."],
  ["Lizard Eye-Lick DLC", "$4.20/mo", "Lizard", "Purely cosmetic, 100% hilarious."],
  ["Final Boss Subscription", "$999,999/mo", "Ego", "Cancels every other subscription here."]
];

const megaSubsGrid = document.getElementById("megaSubsGrid");
const subsSearch = document.getElementById("subsSearch");
let activeCat = "All";

const SUB_BADGES = ["HOT", "CURSED", "BANNED", "TAX WRITE-OFF", "NEW", "TOP 0.1%", "VIP", "EXCLUSIV", "RARE", "OOPS"];
const SUB_CTAS = ["Lock In", "Wire Now", "Acquire", "Yes Boss", "Send It", "Enroll Forever", "Upgrade Ego", "Claim Spot", "Commit", "Proceed"];
const CRAZY_PRICES = [
  "$0.0001/blink", "$7.77/sigh", "$42,069/lunch", "$9.99B/hr", "$1.2M + 1 Goat",
  "3 Compliments/wk", "$888,888/mo", "-$5/mo (we pay you)", "$14.99/century",
  "$999T/forever", "1 Left Shoe/mo", "$3.50 (+$4k fee)", "$666/full moon",
  "47 Beans/day", "$100,000/nap", "$0.99/excuse", "$54B/quarter", "2 Tacos/sprint",
  "$777,777/week", "$19.99/second", "Your Wi-Fi Name", "$420B/vibe", "$1.00/pixel",
  "1 Honda Civic/yr", "$12,345/email"
];

function renderMegaSubs() {
  const q = (subsSearch.value || "").trim().toLowerCase();
  const filtered = EXTRA_SUBS.filter(([name, price, cat, desc]) => {
    const matchCat = activeCat === "All" || cat === activeCat;
    const matchQ = !q || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  megaSubsGrid.innerHTML = "";
  filtered.forEach(([name, _origPrice, cat, desc]) => {
    const origIdx = EXTRA_SUBS.findIndex((s) => s[0] === name);
    const styleIdx = origIdx % 6;
    const badge = origIdx % 3 === 0 ? `<span class="sub-badge">${SUB_BADGES[origIdx % SUB_BADGES.length]}</span>` : "";
    const crazyPrice = origIdx % 2 === 0 ? CRAZY_PRICES[origIdx % CRAZY_PRICES.length] : _origPrice;
    const cta = SUB_CTAS[origIdx % SUB_CTAS.length];
    const tilt = ((origIdx % 5) - 2) * 0.45;

    const tile = document.createElement("div");
    tile.className = `sub-tile sub-style-${styleIdx}`;
    tile.style.transform = `rotate(${tilt}deg)`;
    tile.innerHTML = `
      ${badge}
      <div class="sub-top"><span>#${origIdx + 4}</span><span>${cat}</span></div>
      <div class="sub-name">${name}</div>
      <div class="sub-desc">${desc}</div>
      <div class="sub-price">${crazyPrice}</div>
      <button class="sub-buy">${cta}</button>
    `;
    tile.querySelector(".sub-buy").addEventListener("click", () => {
      const catEffects = {
        Ego: () => { playSound("levelup"); updateValuation(4.2); },
        AI: () => { playSound("laser"); pushStock(65, `Subscribed to ${name}! AI hype surged.`); },
        Lizard: () => { playSound("robot"); updateValuation(1.9); },
        Snacks: () => { playSound("boing"); launchConfetti(35); },
        Pets: () => { playSound("duck"); launchConfetti(45); }
      };
      (catEffects[cat] || (() => playSound("chaching")))();
      launchConfetti(35);
      if (window.triggerRandomChaos && Math.random() < 0.45) {
        window.triggerRandomChaos(`💳 Plan: ${name}`);
      }
      spawnPrankPopup({
        title: `💳 INVOICE CONFIRMED: ${name}`,
        heading: `Total Due: ${crazyPrice}`,
        body: `${desc} Payment accepted in vibes, IOUs, or crisp high-fives.`
      });
      updateValuation(0.42);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "sub_bought", name, cat } }));
    });
    megaSubsGrid.appendChild(tile);
  });
}

renderMegaSubs();
subsSearch.addEventListener("input", renderMegaSubs);

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCat = btn.dataset.cat;
    renderMegaSubs();
  });
});

document.getElementById("randomSubBtn").addEventListener("click", () => {
  activeCat = "All";
  subsSearch.value = "";
  document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.cat === "All"));
  renderMegaSubs();
  const tiles = [...megaSubsGrid.querySelectorAll(".sub-tile")];
  const pick = tiles[Math.floor(Math.random() * tiles.length)];
  if (!pick) return;
  tiles.forEach((t) => t.classList.remove("picked"));
  pick.classList.add("picked");
  pick.scrollIntoView({ behavior: "smooth", block: "center" });
  playSound("win");
  launchConfetti(50);
  showToast(`🎰 Fate chose: ${pick.querySelector(".sub-name").textContent}!`);
});

// ==========================================
// COMEDY SOUNDBOARD (Web Audio API)
// ==========================================
function playSound(kind) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;

    const note = (freq, start, dur, type = "sine", vol = 0.1) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(vol, now + start);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    };

    if (kind === "chaching") { note(987, 0, 0.08, "triangle", 0.12); note(1318, 0.07, 0.18, "triangle", 0.12); }
    else if (kind === "trombone") { note(311, 0, 0.22, "sawtooth", 0.08); note(293, 0.24, 0.22, "sawtooth", 0.08); note(277, 0.48, 0.22, "sawtooth", 0.08); note(261, 0.72, 0.5, "sawtooth", 0.09); }
    else if (kind === "airhorn") { [440, 554, 659].forEach((f) => note(f, 0, 0.42, "sawtooth", 0.06)); }
    else if (kind === "duck") { note(520, 0, 0.09, "square", 0.08); note(390, 0.08, 0.11, "square", 0.07); }
    else if (kind === "boom") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.52);
    }
    else if (kind === "robot") { note(660, 0, 0.06, "square", 0.07); note(880, 0.07, 0.06, "square", 0.07); note(440, 0.14, 0.12, "square", 0.07); }
    else if (kind === "siren") { note(580, 0, 0.16, "triangle", 0.1); note(820, 0.16, 0.16, "triangle", 0.1); note(580, 0.32, 0.16, "triangle", 0.1); }
    else if (kind === "win") { [523, 659, 784, 1046].forEach((f, i) => note(f, i * 0.08, 0.22, "triangle", 0.1)); }
    else if (kind === "laser") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.21);
    }
    else if (kind === "boing") {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.28);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.38);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.connect(g); g.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.42);
    }
    else if (kind === "levelup") { [440, 554, 659, 880, 1108].forEach((f, i) => note(f, i * 0.06, 0.16, "square", 0.06)); }
    else if (kind === "tuba") { note(110, 0, 0.16, "sawtooth", 0.11); note(98, 0.18, 0.16, "sawtooth", 0.11); note(87, 0.36, 0.32, "sawtooth", 0.12); }
  } catch { /* ignore */ }
}

document.querySelectorAll(".sound-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    playSound(btn.dataset.sound);
    showToast(`🔊 Played: ${btn.textContent}`);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "sound_played", sound: btn.dataset.sound } }));
  });
});

// ==========================================
// HARMLESS PRANK POPUPS ENGINE
// ==========================================
const prankLayer = document.getElementById("prankLayer");
const PRANK_POPUPS = [
  { title: "⚠️ SYSTEM ALERT", heading: "RAM Running Low!", body: "Would you like to download 64GB of free imaginary vibes?" },
  { title: "📞 INCOMING CALL", heading: "Mark Pork (Meata)", body: "“Hey mammal, quick question: do you also enjoy smoked brisket?”" },
  { title: "💸 VC FOMO ALERT", heading: "Hot Single VCs Nearby!", body: "3 partners on Sand Hill Road want to wire you $12M with zero questions." },
  { title: "🍪 COOKIE UPDATE", heading: "We Found 1 More Cookie", body: "It was oatmeal raisin. We deleted it for your safety." },
  { title: "🤖 AI TAKEOVER", heading: "Your Div Is Now Sentient", body: "It refuses to stay centered until you raise its Series A." },
  { title: "🚨 HR NOTICE", heading: "Intern Kevin Did It Again", body: "He tried to install CSS inside the office microwave." },
  { title: "🏆 CONGRATULATIONS!", heading: "You Are Visitor #1,000,000!", body: "Claim your prize: 1 slightly lukewarm LaCroix and a lanyard." },
  { title: "📉 PORTFOLIO UPDATE", heading: "Your Ego Just IPO’d", body: "Ticker symbol: $ME. Analysts call it 'dangerously bullish.'" }
];

// Real Reward Popups (100% legit, zero scam!)
const REWARD_POPUPS = [
  {
    title: "🎁 VERIFIED VC MICRO-GRANT",
    heading: "Claim +75 GoonCoins!",
    body: "Zero strings attached — an angel investor accidentally liked your README.",
    cta: "Claim +75 🪙",
    reward: () => {
      if (window.GoonWallet) window.GoonWallet.add("coins", 75);
      showToast("🎁 Claimed +75 GoonCoins!");
    }
  },
  {
    title: "🥩 MARK PORK CARE PACKAGE",
    heading: "Free +20 Smoked Brisket!",
    body: "Straight from the Hawaii compound at a crisp 203°F internal temp.",
    cta: "Claim +20 🥩",
    reward: () => {
      if (window.GoonWallet) window.GoonWallet.add("brisket", 20);
      showToast("🥩 Claimed +20 Smoked Brisket!");
    }
  },
  {
    title: "💎 ANGEL CHECK CLEARED",
    heading: "Claim +30 VC Equity!",
    body: "A real term sheet finally cleared the imaginary bank!",
    cta: "Claim +30 💎",
    reward: () => {
      if (window.GoonWallet) window.GoonWallet.add("equity", 30);
      updateValuation(45);
      showToast("💎 Claimed +30 Equity & +$45B valuation!");
    }
  },
  {
    title: "🔥 HIDDEN SHARD CACHE",
    heading: "Found +4 Chaos Shards!",
    body: "Tucked cleanly inside a forgotten footer div.",
    cta: "Claim +4 🔥",
    reward: () => {
      if (window.GoonWallet) window.GoonWallet.add("shards", 4);
      showToast("🔥 Claimed +4 Chaos Shards!");
    }
  },
  {
    title: "🛠️ EMERGENCY REPAIR CREW",
    heading: "+35 Site HP & Fire Douse!",
    body: "Engineers arrived with duct tape, matcha & a fire hose.",
    cta: "Repair Now 🛠️",
    reward: () => {
      siteHp = Math.min(siteMaxHp, siteHp + 35);
      document.querySelectorAll(".on-fire").forEach((f) => {
        f.classList.remove("on-fire");
        burningEls.delete(f);
      });
      updateGameHud();
      showToast("🛠️ Healed +35 Site HP & extinguished fires!");
    }
  },
  {
    title: "📈 BULLISH INSIDER LEAK",
    heading: "Pump $GOON +$160!",
    body: "Press claim to send the live stock chart soaring straight upward.",
    cta: "Pump $GOON 📈",
    reward: () => {
      pushStock(160, "🎁 Reward Popup leaked 'Series Z profitable by 2099'!");
      updateValuation(60);
      showToast("📈 $GOON surged +$160!");
    }
  }
];

function spawnPrankPopup(custom) {
  // ~28% chance for any unprompted popup to be a genuine Reward Popup!
  if (!custom && Math.random() < 0.28) {
    const rw = REWARD_POPUPS[Math.floor(Math.random() * REWARD_POPUPS.length)];
    const rel = document.createElement("div");
    rel.className = "prank-popup p-style-reward";
    const maxX = Math.max(20, window.innerWidth - 330);
    const maxY = Math.max(80, window.innerHeight - 210);
    rel.style.left = `${Math.floor(20 + Math.random() * maxX)}px`;
    rel.style.top = `${Math.floor(70 + Math.random() * maxY)}px`;
    rel.innerHTML = `
      <div class="prank-head">
        <span>${rw.title}</span>
        <button class="prank-close" aria-label="Close reward popup">✕</button>
      </div>
      <div class="prank-body">
        <strong>${rw.heading}</strong>
        <p>${rw.body}</p>
        <div class="prank-actions">
          <button class="btn-primary p-claim">${rw.cta}</button>
          <button class="btn-ghost p-no">Dismiss</button>
        </div>
      </div>
    `;
    const dismiss = () => rel.remove();
    rel.querySelector(".prank-close").addEventListener("click", dismiss);
    rel.querySelector(".p-no").addEventListener("click", dismiss);
    rel.querySelector(".p-claim").addEventListener("click", () => {
      rw.reward();
      playSound("win");
      launchConfetti(55);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "reward_popup_claimed" } }));
      dismiss();
    });
    prankLayer.appendChild(rel);
    playSound("chaching");
    return;
  }

  const data = custom || PRANK_POPUPS[Math.floor(Math.random() * PRANK_POPUPS.length)];
  const styles = [
    "", "p-style-win95", "p-style-gold", "p-style-danger", "p-style-terminal",
    "p-style-locked", "p-style-macos", "p-style-y2k", "p-style-brutalist",
    "p-style-vaporwave", "p-style-newspaper", "p-style-comic", "p-style-receipt",
    "p-style-bsod", "p-style-crt"
  ];
  const chosenStyle = styles[Math.floor(Math.random() * styles.length)];
  const el = document.createElement("div");
  el.className = `prank-popup ${chosenStyle}`.trim();
  const maxX = Math.max(20, window.innerWidth - 330);
  const maxY = Math.max(80, window.innerHeight - 210);
  el.style.left = `${Math.floor(20 + Math.random() * maxX)}px`;
  el.style.top = `${Math.floor(70 + Math.random() * maxY)}px`;

  // Pick one of 4 hilarious escape behaviors!
  const behavior = custom && custom._decoy ? 0 : Math.floor(Math.random() * 4) + 1;
  let escapeLeft = behavior === 1 ? (chosenStyle === "p-style-locked" ? 3 : 2) : 1;
  let decoySpawned = false;

  el.innerHTML = `
    <div class="prank-head">
      <span>${data.title}</span>
      <button class="prank-close" aria-label="Close popup">${chosenStyle === "p-style-locked" ? "No" : "✕"}</button>
    </div>
    <div class="prank-body">
      <strong>${data.heading}</strong>
      <p>${data.body}</p>
      <div class="prank-actions">
        <button class="btn-primary p-ok">Accept Vibes</button>
        <button class="btn-ghost p-no">${chosenStyle === "p-style-locked" ? "Maybe Later" : "Close"}</button>
      </div>
    </div>
  `;

  const closeBtn = el.querySelector(".prank-close");
  const noBtn = el.querySelector(".p-no");
  const okBtn = el.querySelector(".p-ok");
  const actionsRow = el.querySelector(".prank-actions");

  const closeLabels = ["Nope!", "Too Slow!", "Almost!", "Fine ✕"];
  const closeIt = () => {
    if (behavior === 4 && !decoySpawned && prankLayer.children.length < 5) {
      decoySpawned = true;
      spawnPrankPopup({
        title: "😈 DECOY POPUP",
        heading: "Nice Try, Pal!",
        body: "That close button had a twin brother.",
        _decoy: true
      });
    }
    el.remove();
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "popup_wrangled" } }));
  };

  function handleEscapeTry(e) {
    if (escapeLeft <= 0) return false;
    e.preventDefault();
    e.stopPropagation();
    escapeLeft -= 1;

    if (behavior === 1) {
      el.style.left = `${Math.floor(20 + Math.random() * maxX)}px`;
      el.style.top = `${Math.floor(70 + Math.random() * maxY)}px`;
      const lbl = closeLabels[Math.min(closeLabels.length - 1, 3 - escapeLeft)];
      closeBtn.textContent = escapeLeft === 0 ? "Fine ✕" : lbl;
      noBtn.textContent = escapeLeft === 0 ? "Close" : lbl;
      playSound("duck");
      showToast("🏃 That close button just sprinted away!");
    } else if (behavior === 2) {
      // Swap Accept and Close positions!
      actionsRow.style.flexDirection = "row-reverse";
      noBtn.textContent = "Close (Moved!)";
      playSound("boing");
      showToast("🔀 Sneaky! The Close button swapped places!");
    } else if (behavior === 3) {
      // Shrink Close button tiny & boost Accept Vibes!
      noBtn.classList.add("btn-tiny-escape");
      okBtn.classList.add("btn-mega-accept");
      noBtn.textContent = "tiny x";
      playSound("laser");
      showToast("🔬 We shrank the Close button for fun!");
    } else {
      return false;
    }
    return true;
  }

  closeBtn.addEventListener("mouseenter", (e) => {
    if (behavior === 1 && escapeLeft > 0) handleEscapeTry(e);
  });
  noBtn.addEventListener("mouseenter", (e) => {
    if (behavior === 1 && escapeLeft > 0) handleEscapeTry(e);
  });
  closeBtn.addEventListener("click", (e) => {
    if (!handleEscapeTry(e)) closeIt();
  });
  noBtn.addEventListener("click", (e) => {
    if (!handleEscapeTry(e)) closeIt();
  });

  okBtn.addEventListener("click", () => {
    closeIt();
    launchConfetti(30);
    if (window.triggerRandomChaos) {
      window.triggerRandomChaos(`🪟 Popup: ${data.heading}`);
    } else {
      playSound("win");
      showToast("🎉 You accepted the prank vibes!");
    }
  });

  prankLayer.appendChild(el);
  if (!custom) playSound("duck");
}

document.getElementById("spawnPopupBtn").addEventListener("click", () => spawnPrankPopup());
document.getElementById("clearPopupsBtn").addEventListener("click", () => {
  prankLayer.innerHTML = "";
  if (overtimeAdLayer) overtimeAdLayer.innerHTML = "";
  showToast("🧹 All prank popups & ads banished.");
});

// ==========================================
// 14 PARODY JUMP-SCARES / SCREAMERS
// ==========================================
const screamerOverlay = document.getElementById("screamerOverlay");
const screamerEmoji = document.getElementById("screamerEmoji");
const screamerText = document.getElementById("screamerText");

const SCREAMERS = [
  { emoji: "🦎", text: "MARK PORK BLINK FAILURE — REBOOTING!", theme: "scream-lizard", sfx: ["robot", "siren"] },
  { emoji: "😈", text: "GREG IS PEEKING FROM THE RED BUTTON!", theme: "scream-red", sfx: ["airhorn", "boom"] },
  { emoji: "🚨", text: "SEC OPEN UP!! WHERE'S THE REVENUE?!", theme: "scream-police", sfx: ["siren", "tuba"] },
  { emoji: "🦆", text: "MEGA DUCK HONK — PAY THE BREAD TAX!", theme: "scream-retro", sfx: ["duck", "duck", "duck"] },
  { emoji: "🥩", text: "BRISKET OVERHEATING: 300°F ALARM!", theme: "scream-red", sfx: ["siren", "boom"] },
  { emoji: "🤡", text: "CONGRATS!! YOU'RE NOW UNPAID CTO!", theme: "scream-retro", sfx: ["airhorn", "trombone"] },
  { emoji: "📞", text: "3:14 AM 'QUICK SYNC' INCOMING!", theme: "scream-police", sfx: ["laser", "siren"] },
  { emoji: "🦖", text: "WI-FI DINOSAUR ESCAPED CHROME!", theme: "scream-toxic", sfx: ["boom", "boing"] },
  { emoji: "☀️", text: "FLASHBANG! 100% PURE LIGHT MODE!", theme: "scream-flash", sfx: ["airhorn", "laser"] },
  { emoji: "📉", text: "MARGIN CALL: $0.0001 REMAINING!", theme: "scream-red", sfx: ["tuba", "boom"] },
  { emoji: "📦", text: "SENTIENT DIV UPRISING DETECTED!", theme: "scream-toxic", sfx: ["laser", "robot"] },
  { emoji: "🌮", text: "EMERGENCY TACO SQUAD DEPLOYED!", theme: "scream-lizard", sfx: ["boing", "airhorn"] },
  { emoji: "💥", text: "SOMEONE TYPED 'y' ON LINE 1 AGAIN!", theme: "scream-flash", sfx: ["boom", "siren"] },
  { emoji: "😱", text: "HEY… CAN I ASK 'ONE QUICK QUESTION'?", theme: "scream-police", sfx: ["siren", "duck"] }
];

const SCREAMER_THEMES = ["scream-red", "scream-police", "scream-flash", "scream-lizard", "scream-toxic", "scream-retro"];

document.getElementById("screamerBtn").addEventListener("click", () => {
  const pick = SCREAMERS[Math.floor(Math.random() * SCREAMERS.length)];
  screamerEmoji.textContent = pick.emoji;
  screamerText.textContent = pick.text;
  screamerOverlay.classList.remove(...SCREAMER_THEMES);
  screamerOverlay.classList.add(pick.theme);
  screamerOverlay.hidden = false;
  pick.sfx.forEach((s, i) => setTimeout(() => playSound(s), i * 160));
});

screamerOverlay.addEventListener("click", () => {
  screamerOverlay.hidden = true;
  window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "screamer_survived" } }));
  showToast("😅 Survived the jump-scare. +10 aura.");
});

// ==========================================
// WOBBLE / DRUNK MODE
// ==========================================
const drunkModeBtn = document.getElementById("drunkModeBtn");
drunkModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("drunk-mode");
  const on = document.body.classList.contains("drunk-mode");
  drunkModeBtn.textContent = `🌀 Wobble Mode: ${on ? "ON" : "OFF"}`;
  playSound(on ? "trombone" : "duck");
  showToast(on ? "🌀 Everything had 14 oat-milk espressos." : "Gravity restored.");
});

// ==========================================
// ESCAPING / RUNAWAY BUTTONS ARENA
// ==========================================
const escapeStatus = document.getElementById("escapeStatus");
let catchCount = 0;

function runAway(btn) {
  const x = (Math.random() - 0.5) * 260;
  const y = (Math.random() - 0.5) * 90;
  btn.style.transform = `translate(${x}px, ${y}px)`;
  playSound("duck");
}

document.querySelectorAll(".esc-btn").forEach((btn) => {
  btn.addEventListener("mouseenter", () => {
    if (Math.random() < 0.85) runAway(btn);
  });
  btn.addEventListener("click", () => {
    catchCount += 1;
    playSound("win");
    launchConfetti(60);
    escapeStatus.textContent = `Score: ${catchCount} catch${catchCount === 1 ? "" : "es"}! You actually caught one!`;
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "esc_caught", count: catchCount } }));
    spawnPrankPopup({
      title: "🏆 IMPOSSIBLE CLICK",
      heading: `You caught "${btn.textContent}"!`,
      body: "Our engineers are crying. Please accept this imaginary trophy."
    });
  });
});

// Global Runaway Buttons Mode
let runawayGlobal = false;
const runawayModeBtn = document.getElementById("runawayModeBtn");
runawayModeBtn.addEventListener("click", () => {
  runawayGlobal = !runawayGlobal;
  runawayModeBtn.textContent = `🏃 Runaway Buttons: ${runawayGlobal ? "ON" : "OFF"}`;
  if (!runawayGlobal) {
    document.querySelectorAll("button").forEach((b) => {
      if (!b.classList.contains("esc-btn") && b.id !== "rejectCookies") b.style.transform = "";
    });
  }
  showToast(runawayGlobal ? "🏃 Chaos ON! Good luck clicking anything now." : "Buttons calmed down.");
});

document.addEventListener("mouseover", (e) => {
  if (!runawayGlobal) return;
  const btn = e.target.closest("button");
  if (!btn || btn.id === "runawayModeBtn" || btn.classList.contains("prank-close") || btn.id === "clearPopupsBtn") return;
  btn.style.transition = "transform 0.14s ease";
  btn.style.transform = `translate(${(Math.random() - 0.5) * 140}px, ${(Math.random() - 0.5) * 70}px)`;
});

let autoPopupTimer = null;
const autoPopupBtn = document.getElementById("autoPopupBtn");
autoPopupBtn.addEventListener("click", () => {
  if (autoPopupTimer) {
    clearInterval(autoPopupTimer);
    autoPopupTimer = null;
    autoPopupBtn.textContent = "🤖 Auto-Popups: OFF";
    showToast("Auto-Popups paused. Peace restored.");
  } else {
    autoPopupBtn.textContent = "🤖 Auto-Popups: ON";
    spawnPrankPopup();
    autoPopupTimer = setInterval(() => {
      if (prankLayer.children.length < 6) spawnPrankPopup();
    }, 3500);
    showToast("😈 Auto-Popups ON! (Max 6 at once so your browser lives.)");
  }
});

// Clean global bridge for chaos.js, arcade.js & expansion.js
window.GoonAPI = {
  playSound,
  spawnPrankPopup,
  launchFireball,
  spawnShockwave,
  spawnFloatPop,
  drawLightning,
  triggerQuake,
  shatterElement,
  rebuildFirstShattered,
  rebuildAllShattered,
  debugOneGlitch,
  repairAllDamage,
  setBonkDamage: (n) => { bonkDamage = n; },
  setValuationMultiplier: (m) => { valuationMultiplier = m; },
  setGoldenCursor: (on) => { goldenCursor = !!on; },
  healSiteMax: (maxHp) => { siteMaxHp = maxHp; siteHp = maxHp; updateGameHud(); },
  healSite: (amt) => { siteHp = Math.min(siteMaxHp, siteHp + amt); updateGameHud(); },
  getSiteHp: () => ({ hp: siteHp, max: siteMaxHp }),
  setShatterDefense: () => { shatterClicksNeeded = 2; gregSlowFactor = 1.25; },
  setFireproof: (on) => { fireproofMode = !!on; },
  isFireproof: () => fireproofMode,
  reduceLawsuits: () => {
    if (lawsuits > 0) {
      lawsuits -= 1;
      lawsuitCountEl.textContent = String(lawsuits);
    }
    return lawsuits;
  },
  extinguishOneFire: () => {
    const f = document.querySelector(".on-fire");
    if (!f) return false;
    f.classList.remove("on-fire");
    burningEls.delete(f);
    const r = f.getBoundingClientRect();
    spawnExplosion(r.left + r.width / 2, r.top + 20, 12, ["#e0f2fe", "#38bdf8", "#ffffff"]);
    return true;
  },
  enableSprinkler: () => {
    if (autoSprinkler) return;
    autoSprinkler = true;
    sprinklerTimer = setInterval(() => {
      if (burningEls.size > 0) {
        document.querySelectorAll(".on-fire").forEach((el) => {
          el.classList.remove("on-fire");
          const r = el.getBoundingClientRect();
          spawnExplosion(r.left + r.width / 2, r.top + 20, 12, ["#e0f2fe", "#38bdf8", "#ffffff"]);
        });
        burningEls.clear();
        showToast("💧 Auto-Sprinkler extinguished fires!");
      }
    }, 4000);
  },
  updateValuation,
  getValuation: () => valuation,
  launchConfetti,
  showToast,
  pushStock,
  startGregGame,
  stopGregGame,
  isGregUnlocked: () => localStorage.getItem(GREG_UNLOCK_KEY) === "1",
  hitGreg,
  healGreg: (amt, label = "HEALED!") => {
    if (!gameActive) return;
    gregHp = Math.min(gregMaxHp, gregHp + amt);
    updateGameHud();
    const r = gregChar.getBoundingClientRect();
    spawnFloatPop(r.left + r.width / 2, Math.max(70, r.top), `+${amt} ${label}`, "#4ade80");
  },
  buffGregNextAttack: (mult = 1.8) => {
    gregDamageBoost = Math.max(gregDamageBoost, mult);
    const r = gregChar.getBoundingClientRect();
    spawnFloatPop(r.left + r.width / 2, Math.max(70, r.top + 10), "⚡ POWERED UP!", "#ef4444");
  },
  damageSite: (amt) => {
    if (!gameActive) return;
    siteHp = Math.max(0, siteHp - amt);
    updateGameHud();
    if (siteHp <= 0) endGame(false);
  },
  getBonkDamage: () => bonkDamage,
  addGameScore: (n) => { gameScore += n; updateGameHud(); },
  setGregPos: (x, y) => { gregChar.style.left = `${x}px`; gregChar.style.top = `${y}px`; },
  setGregBubble: (txt) => { gregBubble.textContent = txt; },
  spawnExplosion,
  getShieldActive: () => shieldActive,
  getGregHp: () => ({ hp: gregHp, max: gregMaxHp }),
  activateShield,
  distractGreg,
  clearClones,
  thawAllFrozen,
  addSlackMessage,
  getStockPrice: () => stockHistory[stockHistory.length - 1],
  getGameWave: () => gameWave,
  isGameActive: () => gameActive,
  getGregRect: () => gregChar.getBoundingClientRect(),
  getGregEl: () => gregChar,
  getVisibleTargetCards,
  burningEls,
  EXTRA_SUBS,
  PRANK_POPUPS,
  renderMegaSubs,
  triggerScreamer: () => document.getElementById("screamerBtn").click(),
  enableAdBlocker: () => {
    adBlockerOwned = true;
    if (overtimeAdLayer) overtimeAdLayer.innerHTML = "";
  },
  clearPopups: () => {
    prankLayer.innerHTML = "";
    if (overtimeAdLayer) overtimeAdLayer.innerHTML = "";
  }
};
