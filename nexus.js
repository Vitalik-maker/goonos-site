// ==========================================
// GoonOS™ nexus.js — 14 Full-Website
// Cross-System Interconnections + Live Feed
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const ARCADE = window.GoonArcade;
  if (!API) return;

  const unlock = (id) => {
    if (ARCADE && ARCADE.unlockTrophy) ARCADE.unlockTrophy(id);
  };

  const nexusLog = document.getElementById("nexusLog");
  const buffFounder = document.getElementById("buffFounder");
  const buffSubs = document.getElementById("buffSubs");
  const buffZen = document.getElementById("buffZen");
  const buffFireproof = document.getElementById("buffFireproof");
  const buffOverclock = document.getElementById("buffOverclock");

  let chainCount = 0;

  function pulseNode(nodeKey) {
    const el = document.querySelector(`.nx-node[data-node="${nodeKey}"]`);
    if (!el) return;
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
    setTimeout(() => el.classList.remove("pulse"), 950);
  }

  function logLink(from, to, message) {
    pulseNode(from);
    pulseNode(to);
    chainCount += 1;
    if (chainCount >= 10) unlock("nexus_master");

    if (nexusLog) {
      const entry = document.createElement("div");
      entry.className = "nx-entry";
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      entry.textContent = `[${time}] ${message}`;
      nexusLog.prepend(entry);
      while (nexusLog.children.length > 7) {
        nexusLog.lastChild.remove();
      }
    }
  }

  function postSlack(name, av, bg, text) {
    if (API.addSlackMessage) API.addSlackMessage(name, av, bg, text);
  }

  // ==========================================
  // 1. HYPE SLIDER <-> STOCK / SLACK / SMOKER
  // ==========================================
  const hypeSlider = document.getElementById("hypeSlider");
  let lastHypePing = 0;
  if (hypeSlider) {
    hypeSlider.addEventListener("input", () => {
      const v = Number(hypeSlider.value);
      const now = Date.now();
      if (now - lastHypePing < 6000) return;

      if (v >= 85) {
        lastHypePing = now;
        API.pushStock(45, "🦄 Peak buzzword hype pumped $GOON +$45!");
        postSlack("Brad Chadley (VC)", "VC", "#38bdf8", "Hype Slider at max?! Literally shaking, sending wire.");
        logLink("hype", "stock", "🔗 Hype Slider (85%+) → $GOON +$45 & Slack VC frenzy");
      } else if (v <= 15) {
        lastHypePing = now;
        if (window.GoonBunker) window.GoonBunker.addTemp(-12);
        if (WALLET) WALLET.add("coins", 10);
        logLink("hype", "bunker", "🔗 Honest Engineering (≤15%) → Smoker -12°F & +10 🪙 stipend");
      }
    });
  }

  // ==========================================
  // 2. BIO-BREAK TIMER <-> SITE HP / BLINK / COINS
  // ==========================================
  let zenActive = false;
  let lastPepTalk = 0;
  setInterval(() => {
    if (zenActive && WALLET) {
      WALLET.add("coins", 5);
      logLink("timer", "bunker", "🔗 Zen Focus tick → +5 🪙 passive focus bonus");
    }
  }, 15000);

  // ==========================================
  // 3. 253 SUBSCRIPTIONS <-> PASSIVE INCOME ENGINE
  // ==========================================
  const subsPortfolio = { Ego: 0, AI: 0, Lizard: 0, Snacks: 0, Pets: 0 };
  let totalSubsOwned = 0;

  setInterval(() => {
    if (totalSubsOwned === 0 || !WALLET) return;
    const coinGain = Math.min(25, subsPortfolio.Ego * 2 + subsPortfolio.Pets * 2);
    const brisketGain = Math.min(12, subsPortfolio.Lizard * 2 + subsPortfolio.Snacks * 2);
    const equityGain = Math.min(10, subsPortfolio.AI * 2);
    if (coinGain > 0) WALLET.add("coins", coinGain);
    if (brisketGain > 0) WALLET.add("brisket", brisketGain);
    if (equityGain > 0) WALLET.add("equity", equityGain);
    if (subsPortfolio.AI > 0) API.pushStock(Math.min(30, subsPortfolio.AI * 6));
    logLink("subs", "stock", `🔗 ${totalSubsOwned} Active Sub(s) → +${coinGain}🪙 +${brisketGain}🥩 +${equityGain}💎`);
  }, 8000);

  // ==========================================
  // 4. LORE SCHOLAR TRACKER (4 ERAS + 5 TIMELINE)
  // ==========================================
  const seenEras = new Set();
  const seenYears = new Set();
  let loreComplete = false;

  function checkLoreProgress() {
    if (WALLET) WALLET.add("coins", 15);
    if (!loreComplete && seenEras.size >= 4 && seenYears.size >= 5) {
      loreComplete = true;
      if (WALLET) WALLET.add("coins", 100);
      unlock("lore_scholar");
      API.launchConfetti(80);
      API.showToast("📚 Lore Scholar! Explored all 4 Eras & 5 Milestones (+100 🪙)");
    }
  }

  // ==========================================
  // 5. SUNSCREEN FIREPROOF & OVERCLOCKED DATACENTER
  // ==========================================
  let datacenterOverclocked = false;
  setInterval(() => {
    if (!window.GoonBunker) return;
    const spf = window.GoonBunker.getSpf ? window.GoonBunker.getSpf() : 30;
    const fp = spf >= 9000;
    if (API.setFireproof) API.setFireproof(fp);
    if (buffFireproof) buffFireproof.hidden = !fp;

    const racksOn = window.GoonBunker.getActiveRackCount ? window.GoonBunker.getActiveRackCount() : 0;
    const oc = racksOn >= 6;
    if (buffOverclock) buffOverclock.hidden = !oc;
    if (oc && !datacenterOverclocked) {
      datacenterOverclocked = true;
      unlock("datacenter_god");
      API.showToast("⚡ ALL 6 RACKS ON! Datacenter Overclock active (+10 🪙/10s)!");
      logLink("basement", "stock", "🔗 Datacenter Overclock → 6/6 Racks humming!");
    } else if (!oc) {
      datacenterOverclocked = false;
    }
  }, 1500);

  setInterval(() => {
    if (datacenterOverclocked && WALLET) {
      WALLET.add("coins", 10);
      logLink("basement", "stock", "🔗 Overclocked Datacenter tick → +10 🪙");
    }
  }, 10000);

  // ==========================================
  // 6. MAIN CROSS-SYSTEM EVENT ROUTER
  // ==========================================
  window.addEventListener("goon:event", (e) => {
    const d = e.detail || {};

    // Subscriptions -> Passive Portfolio
    if (d.type === "sub_bought") {
      totalSubsOwned += 1;
      if (d.cat && d.cat in subsPortfolio) subsPortfolio[d.cat] += 1;
      if (buffSubs) buffSubs.textContent = `🔄 Passive Subs: ${totalSubsOwned}`;
      if (totalSubsOwned >= 5) unlock("passive_tycoon");
      logLink("subs", "bunker", `🔗 Subscribed (${d.name}) → Added to passive income loop!`);
    }

    // Term Sheet Signed -> Global Founder Identity + Stock + Wallet
    if (d.type === "term_signed") {
      if (buffFounder) buffFounder.textContent = `👑 CEO: ${d.name}`;
      if (WALLET) { WALLET.add("equity", 80); WALLET.add("coins", 100); }
      API.pushStock(150, `👑 ${d.name} just signed the Series Z term sheet!`);
      postSlack("Mark Pork", "MP", "#a8ff35", `Welcome aboard, CEO ${d.name}! Grab a lanyard & smoke meats.`);
      logLink("hype", "slack", `🔗 Term Sheet signed (${d.name}) → +100🪙 +80💎 +$150 $GOON`);
    }

    // Bio-Break Timer -> Site HP / Blink Suspicion
    if (d.type === "timer_state") {
      zenActive = !!d.active;
      if (buffZen) buffZen.hidden = !zenActive;
      if (zenActive) {
        if (API.healSite) API.healSite(15);
        if (window.GoonBunker && window.GoonBunker.reduceSuspicion) window.GoonBunker.reduceSuspicion(100);
        logLink("timer", "porkboy", "🔗 Bio-Break started → +15 Site HP & Blink Suspicion reset!");
      }
    }

    // Pep Talk -> Equity + Slack
    if (d.type === "peptalk_clicked") {
      const now = Date.now();
      if (now - lastPepTalk > 6000) {
        lastPepTalk = now;
        if (WALLET) WALLET.add("equity", 3);
        postSlack("Patagonia Vest", "PV", "#facc15", d.quote || "Hydrate & ship!");
        logLink("timer", "slack", "🔗 CEO Pep Talk → Posted to Slack & +3 💎");
      }
    }

    // Translator -> Slack / Stock / Brisket / Shards
    if (d.type === "translated") {
      if (d.mode === "vc") {
        API.pushStock(30, "VC jargon memo boosted analyst sentiment.");
        postSlack("Brad Chadley (VC)", "VC", "#38bdf8", d.output);
        logLink("translator", "slack", "🔗 VC Translation → Shared to Slack & +$30 $GOON");
      } else if (d.mode === "pork") {
        if (WALLET) WALLET.add("brisket", 4);
        logLink("translator", "bunker", "🔗 Mark Pork Translation → +4 🥩 Brisket");
      } else if (d.mode === "crypto") {
        if (WALLET) WALLET.add("shards", 1);
        postSlack("Brad Chadley (VC)", "VC", "#38bdf8", "WAGMI energy detected in translator!");
        logLink("translator", "chaos", "🔗 Crypto Translation → +1 🔥 Shard & Slack hype");
      }
    }

    // Pitch Generator -> Equity + Slack
    if (d.type === "pitch_generated") {
      if (WALLET) WALLET.add("equity", 10);
      postSlack("Brad Chadley (VC)", "VC", "#38bdf8", `PITCH INBOUND: "${d.text}" — wiring vibes!`);
      logLink("translator", "slack", "🔗 $10B Pitch → +10 💎 Equity & Slack viral");
    }

    // CEO Excuses -> Reduce Lawsuits + Stock + Intern Kevin Slack
    if (d.type === "excuse_made") {
      if (API.reduceLawsuits) API.reduceLawsuits();
      API.pushStock(35, "Investors loved that outage excuse.");
      postSlack("Legal (Crying)", "LG", "#f87171", `Using excuse: ${d.text}`);
      logLink("hype", "slack", "🔗 CEO Excuse → -1 Lawsuit & +$35 $GOON");
    }
    if (d.type === "intern_blamed") {
      if (WALLET) WALLET.add("coins", 15);
      postSlack("Intern Kevin", "IK", "#c084fc", "Hey!! I didn't even touch the server today!! (Okay maybe once.)");
      logLink("hype", "slack", "🔗 Blamed Intern Kevin → +15 🪙 & Slack drama");
    }

    // Lore Scholar Rewards
    if (d.type === "era_viewed" && !seenEras.has(d.era)) {
      seenEras.add(d.era);
      checkLoreProgress();
      logLink("translator", "arcade", `🔗 Era discovered (${d.era}) → +15 🪙`);
    }
    if (d.type === "timeline_viewed" && !seenYears.has(d.year)) {
      seenYears.add(d.year);
      checkLoreProgress();
      logLink("translator", "arcade", `🔗 Timeline milestone (${d.year}) → +15 🪙`);
    }

    // Soundboard -> Live Effects
    if (d.type === "sound_played") {
      if (d.sound === "airhorn" && API.isGameActive()) {
        API.hitGreg(10, "AIRHORN!", "#f97316");
        logLink("chaos", "greg", "🔗 Airhorn sonic blast → -10 HP to Greg!");
      } else if (d.sound === "siren") {
        API.pushStock(-40, "SEC Siren spooked day traders.");
        postSlack("Legal (Crying)", "LG", "#f87171", "Did someone just hit the SEC Siren again?!");
        logLink("chaos", "stock", "🔗 SEC Siren → -$40 $GOON & Legal panicked");
      } else if (d.sound === "boom") {
        API.triggerQuake();
      } else if (d.sound === "duck" && WALLET) {
        WALLET.add("coins", 5);
      }
    }

    // Billionaire Wheel -> Real Outcomes Across Every System!
    if (d.type === "wheel_spun") {
      const won = d.won || "";
      if (won === "+$100B IPO") {
        API.updateValuation(100);
        if (WALLET) { WALLET.add("coins", 80); WALLET.add("equity", 25); }
      } else if (won === "Buy Yacht") {
        API.pushStock(-35, "Wheel bought another 'mobile productivity yacht'.");
        postSlack("Brad Chadley (VC)", "VC", "#38bdf8", "Wheel approved a yacht purchase. Respect.");
      } else if (won === "Intern Kevin") {
        if (API.reduceLawsuits) API.reduceLawsuits();
        postSlack("Intern Kevin", "IK", "#c084fc", "Wait why am I on the Billionaire Wheel?!");
      } else if (won === "Brisket Time") {
        if (window.GoonBunker && window.GoonBunker.setTemp) window.GoonBunker.setTemp(228);
        if (WALLET) WALLET.add("brisket", 25);
      } else if (won === "SEC Audit") {
        API.pushStock(-60, "Wheel triggered an imaginary SEC audit!");
        postSlack("Legal (Crying)", "LG", "#f87171", "Hide the spreadsheets!!");
      } else if (won === "Pivot to AI") {
        API.pushStock(95, "Wheel pivoted the entire company to .ai!");
        if (WALLET) WALLET.add("equity", 15);
      } else if (won === "1 LaCroix") {
        if (API.healSite) API.healSite(20);
      } else if (won === "Mark Pork") {
        if (window.GoonBunker && window.GoonBunker.reduceSuspicion) window.GoonBunker.reduceSuspicion(100);
        if (WALLET) WALLET.add("brisket", 12);
      }
      logLink("arcade", "bunker", `🔗 Wheel [${won}] → Applied live website effect!`);
    }

    // Blink Failure -> Slack Panic
    if (d.type === "blink_fail") {
      postSlack("Mark Pork", "MP", "#a8ff35", "WHOOPS! Forgot to blink vertically for 30 seconds. Nothing to see here.");
      logLink("bunker", "slack", "🔗 Blink-O-Meter hit 100% → Screamer & Slack panic!");
    }

    // Whack-a-VC Round Bonus -> Wallet
    if (d.type === "whack_round_end" && d.score > 0 && WALLET) {
      const bonus = Math.floor(d.score / 10);
      WALLET.add("coins", bonus);
      logLink("arcade", "subs", `🔗 Whack-a-VC (${d.score} pts) → +${bonus} 🪙 payout!`);
    }

    // Chaos Wall -> Wallet & Blink Calm
    if (d.type === "chaos") {
      if (d.key === "money" && WALLET) { WALLET.add("coins", 25); logLink("chaos", "subs", "🔗 Cash Rain → +25 🪙 GoonCoins"); }
      else if (d.key === "tacos" && WALLET) { WALLET.add("brisket", 10); logLink("chaos", "bunker", "🔗 Taco Storm → +10 🥩 snacks"); }
    }
    if (d.type === "reset_dark") {
      if (window.GoonBunker && window.GoonBunker.reduceSuspicion) window.GoonBunker.reduceSuspicion(30);
      document.querySelectorAll(".glitch-card").forEach((el) => el.classList.remove("glitch-card"));
      logLink("chaos", "bunker", "🔗 Dark Mode restored → -30% Suspicion & cleared glitches");
    }
  });
})();
