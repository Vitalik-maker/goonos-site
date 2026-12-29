// ==========================================
// GoonOS™ synergy.js — Cross-System Website
// Synergies Connecting Greg, Mark Pork AI,
// Bunker Smoker, Server Basement, $GOON Stock,
// Antivirus, Hacker Typer & 3AM Slack!
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!API) return;

  function fireSynergy(msg) {
    API.showToast(msg);
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "synergy_hit" } }));
  }

  function postSlack(name, av, bg, text) {
    if (API.addSlackMessage) API.addSlackMessage(name, av, bg, text);
  }

  // ==========================================
  // 1. 🥩 BRISKET BAIT (Bunker -> Greg Boss!)
  // ==========================================
  const brisketBaitBtn = document.getElementById("brisketBaitBtn");
  if (brisketBaitBtn) {
    brisketBaitBtn.addEventListener("click", () => {
      if (!API.isGameActive()) {
        API.showToast("Greg isn't active right now — press DO NOT PRESS first!");
        return;
      }
      if (!WALLET || !WALLET.spend("brisket", 10)) {
        API.playSound("tuba");
        API.showToast("Need 10 🥩 Brisket! Smoke some in Mark Pork's Bunker or ask Pork AI.");
        return;
      }
      API.distractGreg(4000, "WAIT… IS THAT 203°F BRISKET?!");
      API.launchConfetti(40);
      fireSynergy("🥩 Synergy! Brisket distracted Greg for 4 seconds!");
      postSlack("Mark Pork", "MP", "#a8ff35", "WHO threw my prized brisket at Greg?! …clever though.");
    });
  }

  // ==========================================
  // 2. LIVE $GOON BULL / BEAR MARKET BUFF
  // ==========================================
  const marketBuffChip = document.getElementById("marketBuffChip");
  setInterval(() => {
    if (!marketBuffChip || !API.getStockPrice || !WALLET || !WALLET.setCoinMultiplier) return;
    const price = API.getStockPrice();
    if (price >= 700) {
      marketBuffChip.hidden = false;
      marketBuffChip.classList.remove("bear");
      marketBuffChip.textContent = `📈 BULL ($${Math.round(price)}) +25% 🪙`;
      WALLET.setCoinMultiplier(1.25);
    } else if (price < 200) {
      marketBuffChip.hidden = false;
      marketBuffChip.classList.add("bear");
      marketBuffChip.textContent = `📉 BEAR ($${Math.round(price)})`;
      WALLET.setCoinMultiplier(1);
    } else {
      marketBuffChip.hidden = true;
      WALLET.setCoinMultiplier(1);
    }
  }, 2000);

  // ==========================================
  // 3. CROSS-SYSTEM EVENT SYNERGIES
  // ==========================================
  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};

    // Mark Pork AI -> Orbital Brisket Laser vs Greg!
    if (d.type === "pork_prompt" && /greg|nuke|laser|help|nerf/i.test(d.text || "")) {
      if (API.isGameActive()) {
        const porkEl = document.getElementById("porkTerminal");
        const pr = porkEl ? porkEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: 200, width: 100 };
        const gr = API.getGregRect();
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            API.drawLightning(
              pr.left + pr.width / 2,
              Math.max(80, pr.top + 40),
              gr.left + gr.width / 2,
              gr.top + gr.height / 2,
              i === 1 ? "#fef08a" : "#f97316"
            );
          }, i * 110);
        }
        API.playSound("laser");
        API.hitGreg(35, "PORK LASER!", "#facc15");
        postSlack("Mark Pork", "MP", "#a8ff35", "Orbital Brisket Laser deployed against Greg. You're welcome.");
        fireSynergy("🦎 Synergy! Mark Pork AI zapped Greg for 35 DMG!");
      }
    }

    // Server Basement Racks -> Real Live Effects!
    if (d.type === "rack_flipped") {
      if (d.rack === "1") {
        // Oat-Milk Cooling cools Smoker -25°F & extinguishes 1 burning card!
        if (window.GoonBunker) window.GoonBunker.addTemp(-25);
        const burning = document.querySelector(".on-fire");
        if (burning) {
          burning.classList.remove("on-fire");
          API.burningEls.delete(burning);
        }
        fireSynergy("❄️ Synergy! Rack 01 cooled Mark Pork's smoker (-25°F) & doused fires!");
      } else if (d.rack === "3" && API.isGameActive()) {
        const gr = API.getGregRect();
        API.drawLightning(window.innerWidth * 0.5, window.innerHeight - 100, gr.left + gr.width / 2, gr.top + gr.height / 2, "#c084fc");
        API.hitGreg(25, "CONTAINED!", "#c084fc");
        fireSynergy("🖥️ Synergy! Rack 03 Containment zapped Greg for 25 DMG!");
      } else if (d.rack === "6") {
        if (WALLET) WALLET.add("coins", 20);
        API.launchConfetti(80);
      }
    }

    // Hacker Typer Breach -> Pump $GOON Stock & Hack Greg!
    if (d.type === "hacker_granted") {
      API.pushStock(180, "Mainframe breached! Analysts wildly bullish for no reason.");
      if (API.isGameActive()) {
        API.hitGreg(50, "HACKED!", "#22c55e");
        fireSynergy("💻 Synergy! Breached Meata -> +$180 stock & -50 HP to Greg!");
      } else {
        fireSynergy("💻 Synergy! Breached Meata -> $GOON surged +$180!");
      }
      postSlack("Intern Kevin", "IK", "#c084fc", "Uh… did someone just root the brisket firewall? Stock is up!");
    }

    // Antivirus Quarantine -> Clear Popups & Thaw Frozen Cards!
    if (d.type === "virus_quarantined") {
      API.clearPopups();
      if (API.thawAllFrozen) API.thawAllFrozen();
      fireSynergy("🛡️ Synergy! Antivirus cleared all popups & thawed frozen cards!");
    }

    // Greg Meteor Sabotage -> Crash Stock + Overheat Smoker + Slack Panic!
    if (d.type === "greg_sabotage") {
      API.pushStock(-140, "☄️ Greg's Meteor Sabotage rattled investors!");
      if (window.GoonBunker) window.GoonBunker.addTemp(55);
      const rackLog = document.getElementById("rackLog");
      if (rackLog) rackLog.textContent = "> [ALERT] GREG SABOTAGE: Smoker spiked +55°F & Rack 01 strained!";
      postSlack("Legal (Crying)", "LG", "#f87171", "Greg just dropped meteors on our Q4 forecast AND the brisket!");
      fireSynergy("☄️ Greg sabotaged $GOON stock (-$140) & spiked Mark Pork's smoker!");
    }

    // Live 3AM Slack Reactions Across the Website!
    if (d.type === "greg_wave_start") {
      if (d.wave === 1) postSlack("Intern Kevin", "IK", "#c084fc", "WHO PRESSED THE RED BUTTON?! Greg is here!!");
      else if (d.wave === 3) postSlack("Mark Pork", "MP", "#a8ff35", "Uh oh. Greg grew demon wings. Totally normal.");
      else if (d.wave >= 5) postSlack("Brad Chadley (VC)", "VC", "#38bdf8", "ELDRITCH GREG?! Extremely bullish! Wiring $400M.");
    } else if (d.type === "slot_win" && d.jackpot) {
      postSlack("Brad Chadley (VC)", "VC", "#38bdf8", "Someone just hit a 3× Slot Jackpot. Double their equity!");
    } else if (d.type === "shop_bought") {
      postSlack("Mark Pork", "MP", "#a8ff35", `Nice upgrade (${d.upgrade}). Put it on the company card.`);
    }
  });
})();
