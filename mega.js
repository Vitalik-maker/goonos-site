// ==========================================
// GoonOS™ mega.js — Billionaire Slot Machine,
// Fake Antivirus Vibe Scanner, Movie Hacker
// Typer & Bait-Ad Achievement Wiring
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const ARCADE = window.GoonArcade;
  if (!API) return;

  const unlock = (id) => {
    if (ARCADE && ARCADE.unlockTrophy) ARCADE.unlockTrophy(id);
  };

  // Wire DO NOT PRESS bait ads to unlock "Hook, Line & Sinker"
  document.querySelectorAll(".bait-jump-btn").forEach((btn) => {
    btn.addEventListener("click", () => unlock("bait_victim"));
  });

  // ==========================================
  // 1. BILLIONAIRE SLOT MACHINE
  // ==========================================
  const slotR1 = document.getElementById("slotR1");
  const slotR2 = document.getElementById("slotR2");
  const slotR3 = document.getElementById("slotR3");
  const slotResult = document.getElementById("slotResult");
  const slotSpinBtn = document.getElementById("slotSpinBtn");
  const SLOT_ICONS = ["🦄", "🥩", "💎", "🦆", "🦎", "😈", "🪙"];
  let slotBusy = false;
  let loadedDice = false;
  window.GoonSlots = { enableLoadedDice: () => { loadedDice = true; } };

  slotSpinBtn.addEventListener("click", () => {
    if (slotBusy) return;
    const paid = WALLET ? WALLET.spend("coins", 20) : false;
    slotBusy = true;
    slotSpinBtn.disabled = true;
    [slotR1, slotR2, slotR3].forEach((r) => r.classList.add("spinning"));
    slotResult.textContent = paid ? "Spinning (-20 🪙)..." : "Broke founder free spin!";
    API.playSound("robot");

    let ticks = 0;
    const iv = setInterval(() => {
      ticks += 1;
      slotR1.textContent = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
      slotR2.textContent = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
      slotR3.textContent = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
      if (ticks >= 14) {
        clearInterval(iv);
        [slotR1, slotR2, slotR3].forEach((r) => r.classList.remove("spinning"));

        // Slightly generous odds so it feels super fun!
        let a, b, c;
        const luck = Math.random();
        const jackOdds = loadedDice ? 0.28 : 0.14;
        const pairOdds = loadedDice ? 0.56 : 0.42;
        if (luck < jackOdds) {
          a = b = c = SLOT_ICONS[Math.floor(Math.random() * (SLOT_ICONS.length - 2))];
        } else if (luck < pairOdds) {
          a = b = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
          c = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
        } else {
          a = slotR1.textContent;
          b = slotR2.textContent;
          c = slotR3.textContent;
        }
        slotR1.textContent = a;
        slotR2.textContent = b;
        slotR3.textContent = c;

        if (a === b && b === c) {
          if (a === "😈") {
            slotResult.textContent = "😈 TRIPLE GREG! Press DO NOT PRESS if you dare!";
            API.playSound("siren");
          } else {
            slotResult.textContent = `🎉 JACKPOT 3× ${a}! +250 🪙 & +25 💎!`;
            if (WALLET) { WALLET.add("coins", 250); WALLET.add("equity", 25); }
            API.updateValuation(120);
            API.launchConfetti(110);
            API.playSound("win");
            unlock("slot_jackpot");
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "slot_win", jackpot: true } }));
          }
        } else if (a === b || b === c || a === c) {
          slotResult.textContent = "✨ 2× Match! +45 🪙 GoonCoins!";
          if (WALLET) WALLET.add("coins", 45);
          API.playSound("chaching");
          API.launchConfetti(35);
        } else {
          slotResult.textContent = "No match — classic Series B burn rate.";
          API.playSound("tuba");
        }

        slotBusy = false;
        slotSpinBtn.disabled = false;
      }
    }, 90);
  });

  // ==========================================
  // 2. FAKE ANTIVIRUS VIBE SCANNER
  // ==========================================
  const virusScanBtn = document.getElementById("virusScanBtn");
  const virusFixBtn = document.getElementById("virusFixBtn");
  const virusProgFill = document.getElementById("virusProgFill");
  const virusLog = document.getElementById("virusLog");
  const virusThreatCount = document.getElementById("virusThreatCount");

  const FAKE_FILES = [
    "C:/Memes/uncentered_div.css",
    "C:/Startup/pitch_deck_final_v47_REAL.pdf",
    "~/MarkPork/blink_firmware_patch.sys",
    "~/Brisket/smoke_temp_203F.log",
    "C:/System32/intern_kevin_oops.js",
    "/var/www/free_128gb_ram.exe",
    "C:/Crypto/diamond_hands.dll",
    "~/Browser/tab_number_84.html",
    "C:/Ads/hot_single_vcs.bat",
    "C:/Chaos/greg_hammer_blueprint.svg",
    "~/Snacks/lukewarm_lacroix.cfg",
    "C:/Legacy/line_1_typo_y.txt"
  ];
  let scanning = false;
  let threats = 0;

  virusScanBtn.addEventListener("click", () => {
    if (scanning) return;
    scanning = true;
    threats = 0;
    virusThreatCount.textContent = "0";
    virusFixBtn.disabled = true;
    virusScanBtn.disabled = true;
    virusProgFill.style.width = "0%";
    virusLog.innerHTML = "&gt; Starting deep vibe scan…";
    API.playSound("laser");

    let idx = 0;
    const iv = setInterval(() => {
      const f = FAKE_FILES[idx];
      const bad = Math.random() < 0.55;
      if (bad) threats += 1;
      virusThreatCount.textContent = String(threats);
      const line = document.createElement("div");
      line.style.color = bad ? "#f87171" : "#4ade80";
      line.textContent = bad ? `[THREAT] ${f} (Too Funny)` : `[OK]     ${f}`;
      virusLog.appendChild(line);
      virusLog.scrollTop = virusLog.scrollHeight;

      idx += 1;
      virusProgFill.style.width = `${Math.round((idx / FAKE_FILES.length) * 100)}%`;

      if (idx >= FAKE_FILES.length) {
        clearInterval(iv);
        scanning = false;
        virusScanBtn.disabled = false;
        virusFixBtn.disabled = false;
        API.playSound("siren");
        unlock("virus_hunter");
        API.showToast(`🛡️ Scan complete! Found ${threats} questionable memes.`);
      }
    }, 240);
  });

  virusFixBtn.addEventListener("click", () => {
    virusFixBtn.disabled = true;
    threats = 0;
    virusThreatCount.textContent = "0";
    const line = document.createElement("div");
    line.style.color = "#a8ff35";
    line.textContent = "> QUARANTINED ALL BRAINROT! Earned +3 🔥 Shards & +30 🪙!";
    virusLog.appendChild(line);
    virusLog.scrollTop = virusLog.scrollHeight;
    if (WALLET) { WALLET.add("shards", 3); WALLET.add("coins", 30); }
    API.playSound("win");
    API.launchConfetti(45);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "virus_quarantined" } }));
  });

  // ==========================================
  // 3. MOVIE HACKER TYPER TERMINAL
  // ==========================================
  const hackerBox = document.getElementById("hackerBox");
  const hackerOutput = document.getElementById("hackerOutput");
  const hackerPct = document.getElementById("hackerPct");
  const hackerProgFill = document.getElementById("hackerProgFill");
  const accessBanner = document.getElementById("accessBanner");
  const hackerMashBtn = document.getElementById("hackerMashBtn");
  const hackerResetBtn = document.getElementById("hackerResetBtn");

  const HACK_SOURCE = `
// INIT: GoonOS Kernel Breach Suite v99.4
import { BrisketFirewall } from "meata://bunker/hawaii";
const target = resolveMainframe("mark-pork-smoker.local");

function bypassBlinkingCheck(eyelids) {
  return eyelids.syncVertical({ toleranceMs: 0.04, sunscreenSPF: 9999 });
}

async function elevateVibesToSeriesZ() {
  const tokens = await spoofPatagoniaVest({ buzzwords: ["agentic", "synergy", "10x"] });
  if (!tokens.verified) throw new Error("INTERN_KEVIN_DETECTED");
  console.log("[OK] Div successfully centered.");
  console.log("[OK] Rerouting cold brew coolant to RACK_04...");
  return { equity: Infinity, revenue: 0.00, vibes: "UNHINGED" };
}

// INJECTING PAYLOAD...
const packet = buildQuantumDuckPayload({ honkLevel: 9001 });
transmit(target, packet).then(() => {
  console.log(">>> ACCESS GRANTED: WELCOME, BILLIONAIRE.");
});
`.trim();

  let hackPos = 0;
  let hackGranted = false;

  function advanceHack() {
    if (hackGranted) return;
    const step = document.body.classList.contains("matrix-mode") ? 68 : 34;
    hackPos = Math.min(HACK_SOURCE.length, hackPos + step);
    hackerOutput.textContent = HACK_SOURCE.slice(0, hackPos);
    const pct = Math.round((hackPos / HACK_SOURCE.length) * 100);
    hackerPct.textContent = `${pct}%`;
    hackerProgFill.style.width = `${pct}%`;
    hackerBox.scrollTop = hackerBox.scrollHeight;
    API.playSound("robot");

    if (hackPos >= HACK_SOURCE.length) {
      hackGranted = true;
      accessBanner.hidden = false;
      if (WALLET) { WALLET.add("coins", 35); WALLET.add("equity", 10); }
      API.playSound("win");
      API.launchConfetti(85);
      unlock("movie_hacker");
      API.showToast("💻 I'M IN! ACCESS GRANTED! (+35 🪙, +10 💎)");
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "hacker_granted" } }));
    }
  }

  hackerBox.addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key === "Escape") return;
    e.preventDefault();
    advanceHack();
  });
  hackerMashBtn.addEventListener("click", advanceHack);
  hackerResetBtn.addEventListener("click", () => {
    hackPos = 0;
    hackGranted = false;
    hackerOutput.textContent = "// Click here and mash ANY keys on your keyboard...";
    hackerPct.textContent = "0%";
    hackerProgFill.style.width = "0%";
    accessBanner.hidden = true;
  });
})();
