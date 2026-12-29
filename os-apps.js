// ==========================================
// GoonOS™ os-apps.js — Pillar 4b
// 5 Full Working Desktop Apps:
// CryptoCasino.exe, GoonMail.exe, GoonChat.exe,
// PitchDeck.exe & OSStore.exe
// ==========================================

(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  let insiderBonus = 1;
  if (window.GoonShop && window.GoonShop.registerUpgrades) {
    window.GoonShop.registerUpgrades({
      crypto_insider: {
        cost: { equity: 35, coins: 120 },
        reusable: false,
        apply: () => { insiderBonus = 1.2; },
        msg: "📈 Oat-Milk Insider NDA signed! +20% bonus profit on winning crypto trades!"
      }
    });
  }

  // ==========================================
  // 1. CRYPTOCASINO.EXE
  // ==========================================
  const TOKENS = [
    { sym: "$GOON", name: "GoonLabs", price: 100, hist: [92, 95, 98, 96, 100, 103, 100], vol: 0.11 },
    { sym: "$PORK", name: "Mark Pork", price: 65, hist: [62, 60, 64, 67, 63, 66, 65], vol: 0.13 },
    { sym: "$BRISKET", name: "Smoked Meat", price: 42, hist: [40, 41, 44, 43, 42, 40, 42], vol: 0.1 },
    { sym: "$KEVIN", name: "Intern Coin", price: 18, hist: [24, 21, 15, 19, 14, 17, 18], vol: 0.22 },
    { sym: "$DUCK", name: "QuackYield", price: 54, hist: [48, 50, 52, 55, 51, 53, 54], vol: 0.14 },
    { sym: "$MATCHA", name: "Oat Latte", price: 33, hist: [30, 32, 31, 35, 34, 32, 33], vol: 0.12 },
    { sym: "$VEST", name: "Fleece Index", price: 88, hist: [82, 85, 84, 87, 90, 86, 88], vol: 0.09 },
    { sym: "$DIV", name: "CenterCoin", price: 12, hist: [15, 13, 14, 11, 10, 13, 12], vol: 0.25 }
  ];
  const NEWS_HEADLINES = [
    "📰 Mark Pork blinked vertically — $PORK surges +18%!",
    "🚨 Intern Kevin accidentally pushed the private key to Slack — $KEVIN dumps!",
    "🥩 Texas declares Sunday BBQ a reserve asset — $BRISKET moons!",
    "🦆 Sir Quacks-a-Lot rings the Nasdaq bell — $DUCK pumps!",
    "💼 VC tweets 'few understand' — $GOON pumps on zero revenue!",
    "📉 Regulators ask what '$GOON' actually does — temporary dip!"
  ];
  const positions = {}; // sym -> { qty, entry, lev }
  let newsLine = "📊 Live Parody Exchange Open — Buy low, sell high, blame Greg!";
  let cryptoUiRefresh = null;

  setInterval(() => {
    TOKENS.forEach((t) => {
      const pct = (Math.random() - 0.49) * t.vol * 2;
      t.price = Math.max(4, Math.round(t.price * (1 + pct) * 10) / 10);
      t.hist.push(t.price);
      if (t.hist.length > 18) t.hist.shift();
    });
    if (Math.random() < 0.22) {
      const idx = Math.floor(Math.random() * TOKENS.length);
      const bump = Math.random() < 0.55 ? 1.18 : 0.84;
      TOKENS[idx].price = Math.max(4, Math.round(TOKENS[idx].price * bump * 10) / 10);
      TOKENS[idx].hist[TOKENS[idx].hist.length - 1] = TOKENS[idx].price;
      newsLine = NEWS_HEADLINES[Math.floor(Math.random() * NEWS_HEADLINES.length)];
    }
    if (cryptoUiRefresh) cryptoUiRefresh();
  }, 2400);

  function mountCrypto(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "crypto" } }));
    let lev = 1;

    function render() {
      const posList = Object.entries(positions).map(([s, p]) => `${s}×${p.qty} (${p.lev}x)`).join(" • ") || "None";
      body.innerHTML = `
        <div class="cc-shell">
          <div class="cc-news">${newsLine}</div>
          <div class="cc-lev-bar">
            <span>Vibe Leverage (higher risk, higher payout!):</span>
            <div class="cc-lev-btns">
              ${[1, 5, 10].map((l) => `<button class="cc-lev-btn ${lev === l ? "active" : ""}" data-lev="${l}">${l}× Vibe</button>`).join("")}
            </div>
          </div>
          <div class="cc-grid">
            ${TOKENS.map((t) => {
              const prev = t.hist[Math.max(0, t.hist.length - 2)] || t.price;
              const diff = ((t.price - prev) / Math.max(1, prev)) * 100;
              const pos = positions[t.sym];
              const buyCost = 25;
              return `
                <div class="cc-row">
                  <div class="cc-sym"><strong>${t.sym}</strong><small>${t.name}${pos ? ` • Hold ${pos.qty}` : ""}</small></div>
                  <canvas class="cc-spark" data-sym="${t.sym}" width="150" height="34"></canvas>
                  <div class="cc-price"><strong>$${t.price.toFixed(1)}</strong><small class="${diff >= 0 ? "cc-up" : "cc-dn"}">${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%</small></div>
                  <div class="cc-actions">
                    <button class="cc-buy" data-buy="${t.sym}">Buy ${buyCost}🪙</button>
                    <button class="cc-sell" data-sell="${t.sym}" ${pos ? "" : "disabled"}>Sell</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="cc-port">
            <span>Positions: <strong>${posList}</strong></span>
            <span>Bonus Profit: <strong>${insiderBonus > 1 ? "+20% NDA" : "0%"}</strong></span>
          </div>
        </div>
      `;

      // Draw sparklines
      body.querySelectorAll(".cc-spark").forEach((cv) => {
        const t = TOKENS.find((x) => x.sym === cv.dataset.sym);
        if (!t) return;
        const ctx = cv.getContext("2d");
        const w = cv.width; const h = cv.height;
        const min = Math.min(...t.hist);
        const max = Math.max(...t.hist);
        const span = Math.max(1, max - min);
        const up = t.hist[t.hist.length - 1] >= t.hist[0];
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = up ? "#4ade80" : "#fb7185";
        ctx.lineWidth = 2;
        ctx.beginPath();
        t.hist.forEach((v, i) => {
          const x = (i / Math.max(1, t.hist.length - 1)) * (w - 4) + 2;
          const y = h - 4 - ((v - min) / span) * (h - 8);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      });

      body.querySelectorAll(".cc-lev-btn").forEach((b) => {
        b.addEventListener("click", () => { lev = Number(b.dataset.lev); render(); });
      });

      body.querySelectorAll(".cc-buy").forEach((b) => {
        b.addEventListener("click", () => {
          const sym = b.dataset.buy;
          const t = TOKENS.find((x) => x.sym === sym);
          if (!t || !WALLET || !WALLET.spend("coins", 25)) {
            API.playSound("tuba");
            API.showToast("Need 25 🪙 GoonCoins to buy!");
            return;
          }
          if (!positions[sym]) positions[sym] = { qty: 0, entry: t.price, lev, cost: 0 };
          positions[sym].entry = (positions[sym].entry * positions[sym].qty + t.price) / (positions[sym].qty + 1);
          positions[sym].qty += 1;
          positions[sym].cost += 25;
          positions[sym].lev = lev;
          API.playSound("chaching");
          render();
        });
      });

      body.querySelectorAll(".cc-sell").forEach((b) => {
        b.addEventListener("click", () => {
          const sym = b.dataset.sell;
          const t = TOKENS.find((x) => x.sym === sym);
          const pos = positions[sym];
          if (!t || !pos) return;
          const pct = (t.price - pos.entry) / Math.max(1, pos.entry);
          let pnl = Math.round(pos.cost * pct * pos.lev);
          if (pnl > 0) pnl = Math.round(pnl * insiderBonus);
          const payout = Math.max(5, pos.cost + pnl);
          if (WALLET) WALLET.add("coins", payout);
          delete positions[sym];
          API.playSound(pnl > 0 ? "win" : "trombone");
          API.showToast(`${pnl >= 0 ? "🚀 PROFIT" : "📉 OUCH"} on ${sym}: ${pnl >= 0 ? "+" : ""}${pnl} 🪙 (payout ${payout} 🪙)`);
          if (pnl > 0) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "crypto_profit", pnl } }));
          render();
        });
      });
    }

    cryptoUiRefresh = () => { if (body.isConnected) render(); };
    render();
    return () => { cryptoUiRefresh = null; };
  }

  // ==========================================
  // 2. GOONMAIL.EXE (32 Parody Emails!)
  // ==========================================
  const EMAILS = [
    { from: "Mark Pork <ceo@goonlabs.ai>", subj: "Urgent: Brisket Temp?", body: "Fellow mammal. The Hawaii bunker smoker dropped to 219°F. Please verify humidity immediately and wire me your favorite barbecue sauce.", reward: { brisket: 8 } },
    { from: "Intern Kevin <kevin@goonlabs.ai>", subj: "I deleted production blue", body: "Hey boss tiny oopsie — I ran find-and-replace on #38bdf8 and now the ocean is purple. Can we call it a feature?", reward: { coins: 15 } },
    { from: "Brad Chadley <brad@10xvc.fund>", subj: "Coffee chat? (No revenue req)", body: "Yo! Loved the gradient on your hero section. Would you trade 40% equity for 20 minutes of unsolicited LinkedIn advice?", reward: { equity: 8 } },
    { from: "Legal Dept <dontsue@goonlabs.ai>", subj: "Fwd: Greg Subpoena", body: "Greg filed a trademark claim on the word 'Bonk'. Please stop clicking him directly or switch to titanium spatulas.", reward: { coins: 20 } },
    { from: "SEC Bot <audit@sec-parody.gov>", subj: "Quick Question About $GOON", body: "We noticed your live stock chart went up 42,069% because you clicked 'Pivot to AI'. Is this audited?", reward: { shards: 2 } },
    { from: "Greg <greg@chaosbunker.net>", subj: "Free Destroy Greg Coupon!", body: "Totally legit button inside! Definitely not a trap that heals me +50 HP. Trust me bro.", reward: { coins: 18 } },
    { from: "HR <vibes@goonlabs.ai>", subj: "Mandatory Vertical Blinking", body: "Reminder: All employees must blink sideways only once per quarter during all-hands meetings.", reward: { coins: 10 } },
    { from: "OatMilk Express <orders@oat.io>", subj: "Monthly Invoice: $18,400", body: "Your startup ordered 912 ceremonial matcha lattes before writing line 1 of backend code. Thank you for disrupting thirst.", reward: { brisket: 5 } },
    { from: "Cloud Vendor <bills@thecloud.lol>", subj: "You left 14 GPUs spinning", body: "Good news: your AI wrapper generated 3 haikus about brisket. Bad news: you owe us $4.2 million.", reward: { equity: 6 } },
    { from: "Sir Quacks-a-Lot <quack@pond.vc>", subj: "QUACK (Series A Memo)", body: "Quack quack quack bread crumbs quack. Translation: bullish on your roadmap.", reward: { coins: 14 } },
    { from: "Robo-Cat CFO <meow@audit.ai>", subj: "Meow-Q3 Burn Report", body: "I knocked the Excel sheet off the table. Burn rate looks purr-fectly unsustainable.", reward: { coins: 16 } },
    { from: "Figma Fairy <align@design.io>", subj: "That div is 2px off", body: "We noticed a button is shifted 2 pixels right. The entire engineering org has stopped working until Friday.", reward: { shards: 1 } },
    { from: "Patagonia Outlet <vip@vest.biz>", subj: "Your Fleet of 200 Vests", body: "Custom embroidered 'Pre-Revenue Unicorn' fleece vests have shipped via helicopter.", reward: { coins: 12 } },
    { from: "Forbes 30 List <pr@forbes-ish.com>", subj: "Congrats! (Pay $9,999)", body: "You've been nominated for Top Imaginary Founder! Please send 500 GoonCoins or a brisket.", reward: { equity: 7 } },
    { from: "Dark Mode Union <eyes@dark.org>", subj: "Stop Flashbanging Users", body: "If one more popup turns on Light Mode, we are unplugging the microwave.", reward: { coins: 15 } },
    { from: "Mom <mom@family.net>", subj: "Are you eating vegetables?", body: "Your cousin said you run a 'GoonOS'. Is that like Windows XP? Please call me and stop eating only brisket.", reward: { brisket: 10 } },
    { from: "AI Safety Guy <pause@lab.ai>", subj: "Your Pork AI is too chill", body: "We tried red-teaming Mark Pork AI and it just gave us a dry-rub recipe. Is it sentient?", reward: { shards: 2 } },
    { from: "GitHub Actions <ci@github.com>", subj: "Build Failed at 3:14 AM", body: "Intern Kevin pushed 'final_FINAL_v2_REALLYFINAL.js' directly to main. Good luck.", reward: { coins: 14 } },
    { from: "SlackBot <bot@slack.com>", subj: "@channel pinged 42 times", body: "Everyone in #ship-it-or-cry is muted except you and Greg.", reward: { coins: 11 } },
    { from: "Domain Squatter <buy@goon.ai>", subj: "Selling goon.ai for $80M", body: "Price goes up every time you blink. Firm offer. No lowballs.", reward: { equity: 5 } },
    { from: "Wi-Fi Router <admin@local>", subj: "🦖 Dino Game High Score", body: "I unplugged the modem on purpose so you'd play Chrome Dino.", reward: { coins: 12 } },
    { from: "LinkedIn Guru <hustle@li.com>", subj: "What brisket taught me about B2B", body: "Agree? Repost? Comment 'SYNERGY' for my 99-page Notion template.", reward: { coins: 9 } },
    { from: "Crypto Bro <wagmi@rug.io>", subj: "NEW TOKEN: $AIR", body: "Zero utility, zero roadmap, infinite vibes. Definitely not a rug.", reward: { coins: 16 } },
    { from: "Facilities <fix@office.hq>", subj: "Microwave smells like CSS", body: "Kevin tried reheating a flexbox container. Fire department is amused.", reward: { brisket: 6 } },
    { from: "Venture Scout <scout@a17z.com>", subj: "Can we pre-seed your pre-idea?", body: "We love founders who don't have a product, website, or alarm clock.", reward: { equity: 10 } },
    { from: "Senate Staff <hearing@gov.us>", subj: "Bring Your Own Water Cup", body: "Your hearing starts soon. Please practice nodding calmly like a normal mammal.", reward: { coins: 20 } },
    { from: "Y-Combinatorish <hi@yc-ish.org>", subj: "Waitlist #99,411!", body: "Congrats, you moved up 1 spot because someone got lost in the Metaverse.", reward: { equity: 6 } },
    { from: "Pork Boy <hero@meatverse.io>", subj: "Spatula Maintenance Log", body: "Golden spatula sharpened. Ready to deflect fireballs & shred illusions on demand!", reward: { brisket: 12 } },
    { from: "PixelPaint Collector <art@nft.lol>", subj: "Bid: $4.2M for your smiley", body: "Our hedge fund loves green squares painted at 2 AM.", reward: { coins: 22 } },
    { from: "DNS Gremlin <dns@basement.local>", subj: "Check Rack 02!", body: "Someone flipped Rack 02 upside down and now all packets are flowing uphill.", reward: { shards: 2 } },
    { from: "Keynote Producer <stage@tech.io>", subj: "Black Turtleneck Ready", body: "Teleprompter loaded with 400 buzzwords. Please try not to crash the live demo.", reward: { coins: 15 } },
    { from: "Founder Oracle <3am@deploy.sh>", subj: "DO NOT DEPLOY FRIDAY", body: "You're going to click the button anyway, aren't you? Bring snacks.", reward: { shards: 1 } },
    { from: "Thermostat AI <heat@smoker.io>", subj: "Oak Wood Low Warning", body: "Only 42 logs left before brisket morale plunges into a bear market.", reward: { brisket: 9 } },
    { from: "Board Chair <chair@delusion.vc>", subj: "Can we make the logo bigger?", body: "The board unanimously feels the glowing G should be 14% more disruptively round.", reward: { equity: 8 } },
    { from: "Greg HR <hr@chaosbunker.net>", subj: "Performance Review: Greg", body: "Strengths: fireballs, illusions. Areas to improve: letting Pork Boy win.", reward: { coins: 17 } },
    { from: "Font Foundry <bill@inter.lol>", subj: "Boldness Royalty Fee", body: "You used font-weight: 900 too enthusiastically on the hero headline.", reward: { coins: 13 } },
    { from: "Podcast Host <mic@grind.fm>", subj: "Guest Invite: 4AM Club", body: "Come explain how you reached $1T valuation without a single database table.", reward: { equity: 9 } },
    { from: "Office Plants <leaf@hq.local>", subj: "Please stop watering w/ oat milk", body: "The monstera next to the foosball table is jittering at 120 BPM.", reward: { brisket: 4 } },
    { from: "Apple Parody <dev@walled.biz>", subj: "App Rejected: Too Funny", body: "Reviewers laughed for 6 minutes and accidentally approved dark mode.", reward: { coins: 20 } },
    { from: "CSS Working Group <w3@style.org>", subj: "Thank You For Centering", body: "Your Victory over Sentient <div> Titan inspired millions of junior devs.", reward: { shards: 2 } },
    { from: "Crypto Tax Bot <irs@meme.gov>", subj: "Form 1099-BRISKET", body: "Please report all unrealized smoked meat gains before April 15.", reward: { coins: 15 } },
    { from: "Kevin's Mom <k-mom@email.net>", subj: "Is Kevin doing okay?", body: "He texted saying he broke the color blue again. Should I send cookies?", reward: { brisket: 7 } },
    { from: "Moon Base Ops <ops@luna.goon>", subj: "Zero-G BBQ Test #4", body: "The pepper floated into the Starlink dish. Latency improved somehow.", reward: { equity: 10 } },
    { from: "Mars Colony <red@mars.goon>", subj: "Dust Storm Delayed Pitch", body: "Brad Chadley refused to land unless we promised him oat milk on arrival.", reward: { coins: 22 } },
    { from: "Rubber Duck Union <quack@union.io>", subj: "Demand: More Breadcrumbs", body: "If duck snacks don't double by Tuesday we are muting your alerts.", reward: { coins: 14 } },
    { from: "SpaceVCs Pilot <ace@space.vc>", subj: "UFO Sighting Above HQ", body: "Turns out it was just an angel investor throwing term sheets from orbit.", reward: { shards: 2 } },
    { from: "Flappy Trainer <fly@arcade.io>", subj: "Aerodynamics Memo", body: "Tap gently! Congress microphones have a surprisingly generous hitbox.", reward: { coins: 11 } },
    { from: "BrickBreaker Lab <smash@neon.io>", subj: "SYNERGY Bricks Hardened", body: "Level 2 bricks require two hits because enterprise jargon is dense.", reward: { coins: 16 } },
    { from: "Clippy-Pork <help@os.goon>", subj: "It looks like you're reading email!", body: "Need help replying? Just press Reply & Claim for free imaginary loot!", reward: { coins: 12 } },
    { from: "Dark Mode Guild <ops@obsidian.dev>", subj: "Retina Appreciation Day", body: "Thank you for keeping GoonOS dark by default. Your reward awaits.", reward: { shards: 1 } },
    { from: "Keynote Stage <av@amphitheater.io>", subj: "Mic Check 1-2", body: "Remember: pause dramatically after saying 'One More Thing' for max hype.", reward: { equity: 6 } },
    { from: "Fortune Cookie <msg@takeout.ai>", subj: "You Will Raise Series Ω", body: "Lucky numbers: 225, 203, 9999, 42069.", reward: { coins: 18 } }
  ];

  const handledMail = new Set();
  function mountMail(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "mail" } }));
    let sel = 0;

    function fmtR(r) {
      return Object.entries(r).map(([k, v]) => `+${v} ${k === "coins" ? "🪙" : k === "brisket" ? "🥩" : k === "equity" ? "💎" : "🔥"}`).join(" ");
    }

    function render() {
      const em = EMAILS[sel];
      const done = handledMail.has(sel);
      body.innerHTML = `
        <div class="gm-shell">
          <div class="gm-list">
            ${EMAILS.map((m, i) => `
              <button class="gm-item ${i === sel ? "active" : ""} ${handledMail.has(i) ? "handled" : ""}" data-idx="${i}">
                <strong>${handledMail.has(i) ? "✓ " : "● "}${m.subj}</strong>
                <small>${m.from.split("<")[0].trim()}</small>
              </button>
            `).join("")}
          </div>
          <div class="gm-reader">
            <h4>${em.subj}</h4>
            <div class="gm-from">From: ${em.from} • Reward: ${fmtR(em.reward)}</div>
            <div class="gm-body">${em.body}</div>
            <div class="gm-actions">
              <button class="gm-reply" data-act="reply" ${done ? "disabled" : ""}>↩️ Reply &amp; Claim</button>
              <button class="gm-sec" data-act="sec" ${done ? "disabled" : ""}>⚖️ Forward to SEC</button>
              <button class="gm-del" data-act="del" ${done ? "disabled" : ""}>🗑️ Archive</button>
            </div>
            <small style="color:#94a3b8;font-size:0.7rem;">Handled: ${handledMail.size}/${EMAILS.length} emails</small>
          </div>
        </div>
      `;
      body.querySelectorAll(".gm-item").forEach((b) => {
        b.addEventListener("click", () => { sel = Number(b.dataset.idx); render(); });
      });
      body.querySelectorAll("[data-act]").forEach((b) => {
        b.addEventListener("click", () => {
          if (handledMail.has(sel)) return;
          handledMail.add(sel);
          const act = b.dataset.act;
          if (act === "reply" && WALLET) {
            Object.entries(em.reward).forEach(([k, v]) => WALLET.add(k, v));
            API.playSound("chaching");
            API.showToast(`📧 Replied! Claimed ${fmtR(em.reward)}`);
          } else if (act === "sec") {
            if (WALLET) WALLET.add("shards", 1);
            API.updateValuation(8);
            API.playSound("siren");
            API.showToast("⚖️ Forwarded to SEC! +1 🔥 Shard & +$8B drama valuation!");
          } else {
            API.playSound("duck");
          }
          if (handledMail.size >= 5) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "mail_handled_5", count: handledMail.size } }));
          render();
        });
      });
    }
    render();
  }

  // ==========================================
  // 3. GOONCHAT.EXE (Dynamic AI Channels!)
  // ==========================================
  const CHAT_LOGS = {
    general: [
      { who: "Mark Pork", txt: "Welcome to GoonChat. Remember to hydrate like a warm-blooded human." },
      { who: "Intern Kevin", txt: "Guys I accidentally centered a div. Should I call the police?" }
    ],
    brisket: [
      { who: "Mark Pork", txt: "225°F oak smoke. Never rush greatness or Series B valuations." }
    ],
    boss: [
      { who: "Greg", txt: "I am definitely NOT hiding behind your hero section with a hammer." },
      { who: "Pork Boy", txt: "Bring it, purple nerd. My spatula is overclocked." }
    ],
    vc: [
      { who: "Brad Chadley", txt: "Drop your valuation below and I'll say 'intriguing' then ghost you." }
    ]
  };

  function getDynamicReply(ch, msg) {
    const val = API.getValuation ? Math.round(API.getValuation()) : 14;
    const stk = API.getStockPrice ? Math.round(API.getStockPrice()) : 420;
    const m = msg.toLowerCase();
    if (ch === "brisket") return { who: "Mark Pork", txt: `Smoker notes received! At $${val}B valuation I recommend adding 20% more black pepper.` };
    if (ch === "boss") return { who: API.isGameActive() ? "Greg" : "Pork Boy", txt: API.isGameActive() ? "STOP TYPING AND BONK ME, COWARD!" : `Standing by! $GOON is $${stk} and my shield dome is shiny.` };
    if (ch === "vc") return { who: "Brad Chadley", txt: m.includes("ai") ? "OH YES! Wiring $12B in vibes right now. Wait—no revenue? Even better!" : `Intriguing deck. At $${val}B let's circle back in Q7.` };
    const pool = [
      { who: "Intern Kevin", txt: `Copy that! I'll push "${msg.slice(0, 22)}" straight to main on Friday.` },
      { who: "Mark Pork", txt: `Fascinating human statement. Valuation now $${val}B, $GOON at $${stk}.` },
      { who: "Sir Quacks-a-Lot", txt: "QUACK. (Bullish.)" }
    ];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function mountChat(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "chat" } }));
    let ch = "general";

    function render() {
      const msgs = CHAT_LOGS[ch] || [];
      body.innerHTML = `
        <div class="gc-shell">
          <div class="gc-channels">
            <button class="gc-ch ${ch === "general" ? "active" : ""}" data-ch="general"># general</button>
            <button class="gc-ch ${ch === "brisket" ? "active" : ""}" data-ch="brisket"># brisket-lab</button>
            <button class="gc-ch ${ch === "boss" ? "active" : ""}" data-ch="boss"># boss-intel</button>
            <button class="gc-ch ${ch === "vc" ? "active" : ""}" data-ch="vc"># vc-delusions</button>
          </div>
          <div class="gc-main">
            <div class="gc-log">
              ${msgs.map((m) => `<div class="gc-msg ${m.me ? "me" : ""}"><strong>${m.who}:</strong><span>${m.txt}</span></div>`).join("")}
            </div>
            <div class="gc-input-row">
              <input class="gc-input" type="text" placeholder="Message #${ch}..." />
              <button class="gc-send">Send</button>
            </div>
          </div>
        </div>
      `;
      const logEl = body.querySelector(".gc-log");
      logEl.scrollTop = logEl.scrollHeight;

      body.querySelectorAll(".gc-ch").forEach((b) => {
        b.addEventListener("click", () => { ch = b.dataset.ch; render(); });
      });

      const send = () => {
        const inp = body.querySelector(".gc-input");
        const txt = (inp.value || "").trim();
        if (!txt) return;
        if (txt.startsWith("/")) {
          const cmd = txt.toLowerCase().split(" ")[0];
          CHAT_LOGS[ch].push({ who: window.GoonFounderName || "You", txt, me: true });
          inp.value = "";
          let reply = null;
          if (cmd === "/help") reply = { who: "GoonBot", txt: "Slash commands: /val, /stock, /brisket, /roll, /flip, /roast, /greg, /pork" };
          else if (cmd === "/val") reply = { who: "GoonBot", txt: `Current imaginary valuation: $${(API.getValuation?.() || 14).toFixed(2)}B` };
          else if (cmd === "/stock") reply = { who: "GoonBot", txt: `$GOON live price: $${Math.round(API.getStockPrice?.() || 420)}` };
          else if (cmd === "/brisket") reply = { who: "Mark Pork", txt: `Smoker holding steady at ${Math.round(window.GoonBunker?.getTemp?.() || 225)}°F. Chef's kiss.` };
          else if (cmd === "/roll") reply = { who: "DiceBot", txt: `🎲 Rolled a ${1 + Math.floor(Math.random() * 100)}/100!` };
          else if (cmd === "/flip") reply = { who: "DiceBot", txt: `🪙 Coin landed on: ${Math.random() < 0.5 ? "HEADS (Bull Market!)" : "TAILS (Pivot to AI!)"}` };
          else if (cmd === "/roast") reply = { who: "Brad Chadley", txt: "Nice gradient. Where's the revenue? Just kidding—send wire instructions." };
          else if (cmd === "/greg") reply = { who: "GregRadar", txt: API.isGameActive() ? `⚠️ Greg ACTIVE Wave ${API.getGameWave()}!` : "🟢 Greg currently napping." };
          else if (cmd === "/pork") reply = { who: "Pork Boy", txt: `Hero status: ${window.GoonPorkBoy?.isUnlocked?.() ? `Lv.${window.GoonPorkBoy.getLevel()} READY!` : "Locked — ask Mark Pork AI!"}` };
          else reply = { who: "GoonBot", txt: "Unknown slash command. Try /help!" };
          CHAT_LOGS[ch].push(reply);
          API.playSound("robot");
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "chat_sent", ch } }));
          render();
          return;
        }
        CHAT_LOGS[ch].push({ who: window.GoonFounderName || "You", txt, me: true });
        inp.value = "";
        API.playSound("robot");
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "chat_sent", ch } }));
        render();
        setTimeout(() => {
          CHAT_LOGS[ch].push(getDynamicReply(ch, txt));
          if (body.isConnected) render();
        }, 550);
      };
      body.querySelector(".gc-send").addEventListener("click", send);
      body.querySelector(".gc-input").addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });
    }
    render();
  }

  // ==========================================
  // 4. PITCHDECK.EXE
  // ==========================================
  const DECK_OPTS = {
    problem: [
      { label: "People blink vertically", score: 26 },
      { label: "Divs refuse to center", score: 28 },
      { label: "Toast falls butter-side down", score: 18 },
      { label: "Too much actual revenue", score: 22 }
    ],
    solution: [
      { label: "Agentic AI Brisket Wrapper", score: 28 },
      { label: "Blockchain Patagonia Vest", score: 20 },
      { label: "0-GPU Mark Pork LLM", score: 27 },
      { label: "Quantum Spreadsheet", score: 23 }
    ],
    moat: [
      { label: "Trust Me Bro Energy", score: 22 },
      { label: "Vibe Lock-In + Dark Mode", score: 26 },
      { label: "Patented Rubber Duck", score: 19 },
      { label: "Unreadable Gradient UI", score: 25 }
    ],
    ask: [
      { label: "$4.2B for 1% Equity", score: 20 },
      { label: "$500M Seed (Pre-Idea)", score: 24 },
      { label: "Unlimited Oat Milk", score: 16 },
      { label: "Two Briskets & A Yacht", score: 21 }
    ]
  };

  function mountPitchDeck(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "pitchdeck" } }));
    const pick = { problem: 1, solution: 0, moat: 1, ask: 1 };
    let lastResult = "Pick 4 absurd slides and pitch Brad Chadley for real Equity & Valuation!";
    let pitchCd = 0;

    function render() {
      const p = DECK_OPTS.problem[pick.problem];
      const s = DECK_OPTS.solution[pick.solution];
      const m = DECK_OPTS.moat[pick.moat];
      const a = DECK_OPTS.ask[pick.ask];
      body.innerHTML = `
        <div class="pd-shell">
          <div class="pd-slides">
            ${Object.entries(DECK_OPTS).map(([k, arr]) => `
              <div class="pd-field">
                <label>${k}</label>
                <select data-key="${k}">
                  ${arr.map((o, i) => `<option value="${i}" ${pick[k] === i ? "selected" : ""}>${o.label}</option>`).join("")}
                </select>
              </div>
            `).join("")}
          </div>
          <div class="pd-preview">
            <h4>“${s.label}”</h4>
            <p>Solving <strong>${p.label.toLowerCase()}</strong> with <strong>${m.label}</strong> • Asking <strong>${a.label}</strong></p>
          </div>
          <button class="osg-btn pd-pitch-btn">🎤 PITCH TO VCs!</button>
          <div class="pd-result">${lastResult}</div>
        </div>
      `;
      body.querySelectorAll("select").forEach((sel) => {
        sel.addEventListener("change", () => { pick[sel.dataset.key] = Number(sel.value); render(); });
      });
      body.querySelector(".pd-pitch-btn").addEventListener("click", () => {
        if (Date.now() < pitchCd) {
          API.showToast(`VCs are still digesting your last deck! Wait ${Math.ceil((pitchCd - Date.now()) / 1000)}s.`);
          return;
        }
        pitchCd = Date.now() + 8000;
        const base = p.score + s.score + m.score + a.score;
        const score = Math.max(25, Math.min(100, base + Math.floor(Math.random() * 11) - 5));
        const eq = Math.round(score / 6);
        const val = Math.round(score / 3);
        if (WALLET) { WALLET.add("equity", eq); WALLET.add("coins", Math.round(score / 2)); }
        API.updateValuation(val);
        API.playSound(score >= 80 ? "win" : "chaching");
        if (score >= 80) {
          API.launchConfetti(60);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "pitch_80", score } }));
        }
        lastResult = `VC Score: ${score}/100! ${score >= 80 ? "🦄 TERM SHEET SIGNED!" : "👍 Seed Funded!"} (+${eq} 💎, +$${val}B)`;
        render();
      });
    }
    render();
  }

  // ==========================================
  // 5. OSSTORE.EXE (Wallpapers, Widgets & FX)
  // ==========================================
  const STORE_KEY = "goonos_store";
  let store = { owned: [], activeWp: "", widgets: [], fx: "none" };
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    if (s && typeof s === "object") store = { owned: [], activeWp: "", widgets: [], fx: "none", ...s };
  } catch { /* ignore */ }

  const WP_ITEMS = [
    { id: "wp-cyber", name: "Cyber Teal", cost: 40, desc: "Neon datacenter aura" },
    { id: "wp-brisket", name: "BBQ Ember", cost: 45, desc: "Slow-smoked 225°F glow" },
    { id: "wp-vapor", name: "Vaporwave VC", cost: 60, desc: "1986 synthwave unicorn" },
    { id: "wp-gold", name: "Billionaire Gold", cost: 80, desc: "Pure vanity obsidian" }
  ];
  const WIDGET_ITEMS = [
    { id: "w-weather", name: "Brisket Weather", cost: 35, desc: "99% chance of smoke" },
    { id: "w-notes", name: "Sticky Note", cost: 30, desc: "Save notes on desktop" },
    { id: "w-stock", name: "Live Stock Mini", cost: 50, desc: "Real-time $GOON ticker" }
  ];
  const FX_ITEMS = [
    { id: "fx-spark", name: "✨ Spark Click", cost: 40, char: "✨" },
    { id: "fx-money", name: "💸 Cash Click", cost: 50, char: "💸" },
    { id: "fx-meat", name: "🥩 Brisket Click", cost: 55, char: "🥩" }
  ];

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* ignore */ }
  }

  function applyStoreVisuals() {
    const ov = document.getElementById("osOverlay");
    if (ov && store.activeWp) {
      WP_ITEMS.forEach((w) => ov.classList.remove(w.id));
      ov.classList.add(store.activeWp);
    }
    const wl = document.getElementById("osWidgetLayer");
    if (!wl) return;
    const html = [];
    if (store.widgets.includes("w-weather")) {
      html.push(`<div class="os-widget"><strong>🌦️ Palo Alto Weather</strong>99% Chance of Brisket • 225°F Smoke Index • Light Oat-Milk Drizzle</div>`);
    }
    if (store.widgets.includes("w-notes")) {
      const saved = localStorage.getItem("goonos_sticky_note") || "1. Pivot to AI\n2. Don't press red btn\n3. Buy more brisket";
      html.push(`<div class="os-widget"><strong>📝 Founder Sticky</strong><textarea class="os-sticky-ta">${saved}</textarea></div>`);
    }
    if (store.widgets.includes("w-stock")) {
      const p = API.getStockPrice ? Math.round(API.getStockPrice()) : 420;
      html.push(`<div class="os-widget"><strong>📈 $GOON Live</strong>$${p} • Status: Unhinged</div>`);
    }
    wl.innerHTML = html.join("");
    wl.querySelector(".os-sticky-ta")?.addEventListener("input", (e) => {
      try { localStorage.setItem("goonos_sticky_note", e.target.value); } catch { /* ignore */ }
    });
  }
  applyStoreVisuals();
  setInterval(() => { if (store.widgets.includes("w-stock")) applyStoreVisuals(); }, 3500);

  document.addEventListener("pointerdown", (e) => {
    if (!store.fx || store.fx === "none") return;
    const fx = FX_ITEMS.find((x) => x.id === store.fx);
    if (!fx) return;
    const dot = document.createElement("span");
    dot.className = "fx-store-dot";
    dot.textContent = fx.char;
    dot.style.left = `${e.clientX}px`;
    dot.style.top = `${e.clientY}px`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
  });

  function mountStore(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "osstore" } }));

    function buyOrUse(id, cost, onDone) {
      if (!store.owned.includes(id)) {
        if (!WALLET || !WALLET.spend("coins", cost)) {
          API.playSound("tuba");
          API.showToast(`Need ${cost} 🪙 GoonCoins!`);
          return;
        }
        store.owned.push(id);
        API.playSound("win");
        window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "osstore_bought", id } }));
      } else {
        API.playSound("duck");
      }
      onDone();
      saveStore();
      applyStoreVisuals();
      render();
    }

    function render() {
      body.innerHTML = `
        <div class="oss-shell">
          <div>
            <p class="oss-sec-title">🎨 Desktop Wallpapers</p>
            <div class="oss-grid">
              ${WP_ITEMS.map((w) => `
                <div class="oss-card">
                  <strong>${w.name}</strong><small>${w.desc}</small>
                  <button class="oss-btn ${store.activeWp === w.id ? "active" : ""}" data-wp="${w.id}">
                    ${store.activeWp === w.id ? "Active" : store.owned.includes(w.id) ? "Apply" : `${w.cost} 🪙`}
                  </button>
                </div>
              `).join("")}
            </div>
          </div>
          <div>
            <p class="oss-sec-title">🧩 Desktop Widgets</p>
            <div class="oss-grid">
              ${WIDGET_ITEMS.map((w) => {
                const on = store.widgets.includes(w.id);
                return `
                  <div class="oss-card">
                    <strong>${w.name}</strong><small>${w.desc}</small>
                    <button class="oss-btn ${on ? "active" : ""}" data-wg="${w.id}">
                      ${on ? "Hide" : store.owned.includes(w.id) ? "Show" : `${w.cost} 🪙`}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
          <div>
            <p class="oss-sec-title">✨ Click Cursor FX</p>
            <div class="oss-grid">
              ${FX_ITEMS.map((f) => `
                <div class="oss-card">
                  <strong>${f.name}</strong><small>Click particle effect</small>
                  <button class="oss-btn ${store.fx === f.id ? "active" : ""}" data-fx="${f.id}">
                    ${store.fx === f.id ? "On (Off)" : store.owned.includes(f.id) ? "Enable" : `${f.cost} 🪙`}
                  </button>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
      body.querySelectorAll("[data-wp]").forEach((b) => {
        const it = WP_ITEMS.find((x) => x.id === b.dataset.wp);
        b.addEventListener("click", () => buyOrUse(it.id, it.cost, () => { store.activeWp = it.id; }));
      });
      body.querySelectorAll("[data-wg]").forEach((b) => {
        const it = WIDGET_ITEMS.find((x) => x.id === b.dataset.wg);
        b.addEventListener("click", () => buyOrUse(it.id, it.cost, () => {
          const i = store.widgets.indexOf(it.id);
          if (i >= 0) store.widgets.splice(i, 1);
          else store.widgets.push(it.id);
        }));
      });
      body.querySelectorAll("[data-fx]").forEach((b) => {
        const it = FX_ITEMS.find((x) => x.id === b.dataset.fx);
        b.addEventListener("click", () => buyOrUse(it.id, it.cost, () => {
          store.fx = store.fx === it.id ? "none" : it.id;
        }));
      });
    }
    render();
  }

  // Register all 5 apps & GoonTerm aliases
  OS.registerApp("crypto", { title: "📈 CryptoCasino.exe", w: 560 }, mountCrypto);
  OS.registerApp("mail", { title: "📧 GoonMail.exe", w: 580 }, mountMail);
  OS.registerApp("chat", { title: "💬 GoonChat.exe", w: 520 }, mountChat);
  OS.registerApp("pitchdeck", { title: "🎬 PitchDeck.exe", w: 520 }, mountPitchDeck);
  OS.registerApp("osstore", { title: "🛍️ OSStore.exe", w: 560 }, mountStore);

  OS.addRunAlias("crypto", "crypto");
  OS.addRunAlias("cryptocasino.exe", "crypto");
  OS.addRunAlias("mail", "mail");
  OS.addRunAlias("goonmail.exe", "mail");
  OS.addRunAlias("chat", "chat");
  OS.addRunAlias("goonchat.exe", "chat");
  OS.addRunAlias("pitchdeck", "pitchdeck");
  OS.addRunAlias("pitchdeck.exe", "pitchdeck");
  OS.addRunAlias("osstore", "osstore");
  OS.addRunAlias("store", "osstore");
  OS.addRunAlias("osstore.exe", "osstore");
})();

// ==========================================
// 6. RESUMEROAST.EXE & 7. BRISKETTIMER.EXE
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  const ROAST_TEMPLATES = [
    "Strong 'puts AI in email signature' energy. Investors give you 8/10 vibes and $0 revenue.",
    "Listed 'Microsoft Paint' next to 'Distributed Rust Systems.' Respect the chaos.",
    "14 jobs called 'Co-Founder & Stealth Visionary' — zero launched websites detected!",
    "Impressive font choices. Sadly, Brad Chadley rejected it because it lacks a Patagonia vest.",
    "Peak Silicon Valley! Mark Pork approves your brisket-to-buzzword ratio.",
    "We fed this resume to our 0-GPU model and it immediately ordered an iced matcha."
  ];

  function mountResume(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "resumeroast" } }));
    let last = "Paste a hilarious fake job title or bio and get roasted by GoonOS VCs!";
    body.innerHTML = `
      <div class="pd-shell">
        <div class="pd-field">
          <label>Your Founder Bio / Resume Line</label>
          <textarea class="rr-input" rows="4" style="background:rgba(2,6,23,0.92);color:#fff;border:1px solid rgba(255,255,255,0.16);border-radius:8px;padding:8px;font-size:0.8rem;" placeholder="Ex: 10x ninja rockstar disrupting toast with agentic spreadsheets..."></textarea>
        </div>
        <button class="osg-btn rr-go">🔥 ROAST MY RESUME (+8 🪙)</button>
        <div class="pd-result rr-out">${last}</div>
      </div>
    `;
    body.querySelector(".rr-go").addEventListener("click", () => {
      const txt = (body.querySelector(".rr-input").value || "").trim();
      const score = Math.min(99, 45 + Math.floor(Math.random() * 54) + (txt.toLowerCase().includes("ai") ? 10 : 0));
      const line = ROAST_TEMPLATES[Math.floor(Math.random() * ROAST_TEMPLATES.length)];
      last = `Score: ${score}/100 — ${line}`;
      body.querySelector(".rr-out").textContent = last;
      if (WALLET) WALLET.add("coins", 8);
      API.playSound("trombone");
    });
  }

  function mountJukebox(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "jukebox" } }));
    const tracks = [
      { id: "chaching", label: "💸 Cha-Ching" },
      { id: "airhorn", label: "📢 Airhorn" },
      { id: "duck", label: "🦆 Rubber Duck" },
      { id: "laser", label: "🔫 Pew Laser" },
      { id: "boing", label: "🦘 Boing" },
      { id: "siren", label: "🚨 SEC Siren" },
      { id: "tuba", label: "📯 Sad Tuba" },
      { id: "win", label: "🎉 IPO Fanfare" },
      { id: "robot", label: "🤖 Mark Boop" },
      { id: "boom", label: "💥 Vine Boom" }
    ];
    body.innerHTML = `
      <div class="oss-shell">
        <p class="oss-sec-title">🎧 Instant Meme Soundboard Jukebox</p>
        <div class="oss-grid">
          ${tracks.map((t) => `<button class="oss-btn" data-snd="${t.id}" style="padding:12px;">${t.label}</button>`).join("")}
        </div>
        <button class="osg-btn jb-remix">🎶 Play Chaos Remix!</button>
      </div>
    `;
    body.querySelectorAll("[data-snd]").forEach((b) => {
      b.addEventListener("click", () => API.playSound(b.dataset.snd));
    });
    body.querySelector(".jb-remix").addEventListener("click", () => {
      ["duck", "airhorn", "laser", "chaching", "win"].forEach((s, i) => {
        setTimeout(() => API.playSound(s), i * 180);
      });
    });
  }

  // Enhanced GoonMail Compose Modal injector inside any open GoonMail window
  const EXTRA_CONTACTS = {
    "Mark Pork": "Solid memo, fellow mammal. I am forwarding this to the brisket smoker. (+5 🥩)",
    "Greg": "Nice email. I just printed it out and threw it at your navbar. (+5 🪙)",
    "Brad Chadley": "Intriguing subject line. Let's circle back in Q9 with 20% more vibes. (+4 💎)",
    "Intern Kevin": "Got it! I replied-all to the entire internet by accident. (+8 🪙)",
    "Legal": "Redacted for your protection. Please enjoy 1 chaos shard. (+1 🔥)"
  };

  OS.registerApp("resumeroast", { title: "🔥 ResumeRoast.exe", w: 460 }, mountResume);
  OS.registerApp("jukebox", { title: "🎧 SoundJukebox.exe", w: 460 }, mountJukebox);
  OS.addRunAlias("resume", "resumeroast");
  OS.addRunAlias("roast", "resumeroast");
  OS.addRunAlias("jukebox", "jukebox");
  OS.addRunAlias("sounds", "jukebox");

  window.GoonOSContacts = EXTRA_CONTACTS;
})();

// ==========================================
// 8. RUNWAYCALC.EXE, 9. PASSGEN.EXE &
// 10. POMODORO.EXE (Founder Productivity Trio)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mountRunway(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "runway" } }));
    let cash = 500000;
    let devs = 6;
    let matcha = 18;
    let aiMode = true;

    function render() {
      const burn = devs * 12000 + matcha * 1200;
      const months = Math.max(0.1, cash / Math.max(1, burn));
      const valB = Math.round(((devs * 4 + matcha * 1.5) * (aiMode ? 4.2 : 0.9)) * 10) / 10;
      const verdict = months < 3 ? "🚨 PANIC! Call Brad Chadley!" : months < 9 ? "⚠️ Ramen & Brisket Mode" : "✅ Smooth Unicorn Cruise!";

      body.innerHTML = `
        <div class="pd-shell">
          <div class="pd-slides">
            <div class="pd-field">
              <label>Cash in Bank ($${(cash / 1000).toFixed(0)}k)</label>
              <input class="rc-cash" type="range" min="100000" max="5000000" step="50000" value="${cash}" />
            </div>
            <div class="pd-field">
              <label>Engineers (${devs})</label>
              <input class="rc-devs" type="range" min="1" max="40" step="1" value="${devs}" />
            </div>
            <div class="pd-field">
              <label>Daily Matchas (${matcha})</label>
              <input class="rc-mat" type="range" min="0" max="100" step="1" value="${matcha}" />
            </div>
            <div class="pd-field">
              <label>Added ".ai" To Name?</label>
              <button class="oss-btn rc-ai ${aiMode ? "active" : ""}">${aiMode ? "YES (4.2× Valuation!)" : "NO (0.9× Sad)"}</button>
            </div>
          </div>
          <div class="pd-preview">
            <h4>Runway: ${months.toFixed(1)} Months</h4>
            <p>Monthly Burn: <strong>$${burn.toLocaleString()}</strong> • Fake Valuation: <strong>$${valB}B</strong></p>
          </div>
          <div class="pd-result">${verdict}</div>
        </div>
      `;
      body.querySelector(".rc-cash").addEventListener("input", (e) => { cash = Number(e.target.value); render(); });
      body.querySelector(".rc-devs").addEventListener("input", (e) => { devs = Number(e.target.value); render(); });
      body.querySelector(".rc-mat").addEventListener("input", (e) => { matcha = Number(e.target.value); render(); });
      body.querySelector(".rc-ai").addEventListener("click", () => { aiMode = !aiMode; API.playSound("chaching"); render(); });
    }
    render();
  }

  function mountPassGen(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "passgen" } }));
    const W1 = ["Smoked", "Agentic", "Vertical", "Unicorn", "Quantum", "Obsidian", "Spicy", "PreSeed"];
    const W2 = ["Brisket", "Patagonia", "RubberDuck", "Flexbox", "Matcha", "Spatula", "Turtleneck", "Div"];
    const W3 = ["Blinker", "Pivot", "Unicorn", "Deploy", "Bunker", "SeriesZ", "Synergy", "Quack"];
    let current = "Click Generate for uncrackable Silicon Valley entropy!";

    function gen() {
      const p1 = W1[Math.floor(Math.random() * W1.length)];
      const p2 = W2[Math.floor(Math.random() * W2.length)];
      const p3 = W3[Math.floor(Math.random() * W3.length)];
      const n = 100 + Math.floor(Math.random() * 899);
      current = `${p1}-${p2}-${p3}-${n}!`;
      body.querySelector(".pg-out").textContent = current;
      API.playSound("robot");
    }

    body.innerHTML = `
      <div class="pd-shell">
        <div class="pd-preview">
          <h4 class="pg-out" style="font-family:monospace;word-break:break-all;">${current}</h4>
          <p>Strength: <strong>Unfathomably Silly (999+ bits of brisket entropy)</strong></p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="osg-btn pg-gen" style="flex:1;">🎲 Generate Passphrase</button>
          <button class="osg-btn-sec pg-copy">📋 Copy</button>
        </div>
      </div>
    `;
    body.querySelector(".pg-gen").addEventListener("click", gen);
    body.querySelector(".pg-copy").addEventListener("click", () => {
      navigator.clipboard?.writeText(current).catch(() => {});
      API.showToast("📋 Copied absurd passphrase!");
      API.playSound("duck");
    });
  }

  function mountPomo(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "pomodoro" } }));
    let secs = 1500;
    let running = false;
    let iv = null;

    function fmt(s) {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    }

    function render() {
      body.innerHTML = `
        <div class="pd-shell">
          <div class="pd-preview">
            <h4 style="font-size:2.3rem;font-family:monospace;letter-spacing:0.06em;">${fmt(secs)}</h4>
            <p>${running ? "Deep Work Sprint active — Do NOT deploy!" : "Ready for focused Unicorn building."}</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="oss-btn" data-m="1500">25m Focus</button>
            <button class="oss-btn" data-m="300">5m Brisket Break</button>
            <button class="oss-btn" data-m="60">1m Quick Test</button>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="osg-btn pm-tog" style="flex:1;">${running ? "⏸ Pause" : "▶ Start Timer"}</button>
            <button class="osg-btn-sec pm-reset">↻ Reset</button>
          </div>
        </div>
      `;
      body.querySelectorAll("[data-m]").forEach((b) => {
        b.addEventListener("click", () => {
          if (iv) { clearInterval(iv); iv = null; }
          running = false;
          secs = Number(b.dataset.m);
          render();
        });
      });
      body.querySelector(".pm-reset").addEventListener("click", () => {
        if (iv) { clearInterval(iv); iv = null; }
        running = false;
        secs = 1500;
        render();
      });
      body.querySelector(".pm-tog").addEventListener("click", () => {
        if (running) {
          running = false;
          clearInterval(iv);
          iv = null;
          render();
        } else {
          running = true;
          iv = setInterval(() => {
            if (!body.isConnected) { clearInterval(iv); return; }
            secs = Math.max(0, secs - 1);
            if (secs === 0) {
              running = false;
              clearInterval(iv);
              iv = null;
              if (WALLET) WALLET.add("coins", 35);
              API.playSound("win");
              API.showToast("⏱️ Sprint complete! Earned +35 🪙 GoonCoins!");
            }
            render();
          }, 1000);
          render();
        }
      });
    }
    render();
    return () => { if (iv) clearInterval(iv); };
  }

  OS.registerApp("runway", { title: "🧮 RunwayCalc.exe", w: 480 }, mountRunway);
  OS.registerApp("passgen", { title: "🔐 PassGen.exe", w: 440 }, mountPassGen);
  OS.registerApp("pomodoro", { title: "⏱️ FocusTimer.exe", w: 420 }, mountPomo);
  OS.addRunAlias("runway", "runway");
  OS.addRunAlias("passgen", "passgen");
  OS.addRunAlias("timer", "pomodoro");
  OS.addRunAlias("pomodoro", "pomodoro");
})();

// ==========================================
// 11. BUGTRACKER.EXE (Parody Jira Board!)
// 12. BRANDLAB.EXE (Startup Name & Palette!)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  const TICKETS = [
    { id: "GOON-101", title: "Center that one sneaky <div>", col: 0, pts: 10 },
    { id: "GOON-102", title: "Stop Kevin from deleting blue", col: 0, pts: 12 },
    { id: "GOON-103", title: "Add 400 more Patagonia vests", col: 0, pts: 8 },
    { id: "GOON-104", title: "Teach Mark Pork horizontal blink", col: 1, pts: 15 },
    { id: "GOON-105", title: "Fix Greg escaping Hawaii bunker", col: 1, pts: 18 },
    { id: "GOON-106", title: "Investigate $0 revenue mystery", col: 1, pts: 14 },
    { id: "GOON-107", title: "Rename index.html to vibe.ai", col: 0, pts: 9 },
    { id: "GOON-108", title: "Upgrade oat-milk pipeline SLA", col: 0, pts: 11 },
    { id: "GOON-109", title: "Silence @channel at 3:14 AM", col: 1, pts: 13 },
    { id: "GOON-110", title: "Ship Dark Mode forever", col: 2, pts: 10 }
  ];

  function mountBugs(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "bugs" } }));
    const COLS = ["Backlog", "In Progress", "Shipped (YOLO)"];

    function render() {
      body.innerHTML = `
        <div class="oss-shell">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${COLS.map((cname, ci) => `
              <div style="background:rgba(2,6,23,0.72);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;">
                <strong style="font-size:0.74rem;color:${ci === 2 ? "#a8ff35" : ci === 1 ? "#38bdf8" : "#94a3b8"};text-transform:uppercase;">${cname}</strong>
                ${TICKETS.filter((t) => t.col === ci).map((t) => `
                  <div style="padding:7px;border-radius:8px;background:rgba(15,23,42,0.9);border:1px solid rgba(255,255,255,0.1);font-size:0.71rem;">
                    <strong style="color:#facc15;display:block;">${t.id}</strong>
                    <span style="color:#e2e8f0;display:block;margin:2px 0 5px;">${t.title}</span>
                    ${ci < 2 ? `<button class="oss-btn" data-adv="${t.id}" style="width:100%;padding:3px;">${ci === 0 ? "Start →" : "Ship 🚀"}</button>` : `<small style="color:#4ade80;">✓ Done</small>`}
                  </div>
                `).join("")}
              </div>
            `).join("")}
          </div>
          <div class="osg-controls-row"><span>Ship parody tickets to earn live GoonCoins!</span><span class="osg-reward-tag">+8–18 🪙 per shipped ticket</span></div>
        </div>
      `;
      body.querySelectorAll("[data-adv]").forEach((b) => {
        b.addEventListener("click", () => {
          const t = TICKETS.find((x) => x.id === b.dataset.adv);
          if (!t || t.col >= 2) return;
          t.col += 1;
          if (t.col === 2) {
            if (WALLET) WALLET.add("coins", t.pts);
            API.playSound("win");
            API.showToast(`🚀 Shipped ${t.id}! +${t.pts} 🪙!`);
          } else {
            API.playSound("duck");
          }
          render();
        });
      });
    }
    render();
  }

  function mountBrandLab(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "brandlab" } }));
    const A = ["Pork", "Goon", "Brisket", "Matcha", "Vibe", "Quack", "Hyper", "Turbo", "Cloud", "Synergy"];
    const B = ["ify", "Flow", "Stack", "Labs", "OS", "Grid", "Wave", "Craft", "Forge", ".ai"];
    const EMO = ["🦄", "🚀", "🥩", "💎", "🔥", "⚡", "🦆", "👑", "🌌", "🤖"];
    const PALS = [
      ["#a8ff35", "#38bdf8", "Neon VC"],
      ["#f97316", "#facc15", "BBQ Ember"],
      ["#ec4899", "#8b5cf6", "Vaporwave"],
      ["#2dd4bf", "#0ea5e9", "Patagonia Teal"]
    ];
    let cur = { name: "GoonLabs.ai", ico: "🚀", pal: PALS[0] };

    function render() {
      body.innerHTML = `
        <div class="pd-shell">
          <div class="pd-preview" style="border-color:${cur.pal[0]};background:linear-gradient(135deg,#0f172a,${cur.pal[1]}33);">
            <div style="font-size:2.4rem;margin-bottom:4px;">${cur.ico}</div>
            <h4 style="color:${cur.pal[0]};font-size:1.35rem;">${cur.name}</h4>
            <p>Brand Palette: <strong>${cur.pal[2]}</strong> (${cur.pal[0]} / ${cur.pal[1]})</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="osg-btn bl-gen" style="flex:1;">🎨 Generate Billion-Dollar Brand</button>
            <button class="osg-btn-sec bl-slack">📣 Pitch to Slack</button>
          </div>
        </div>
      `;
      body.querySelector(".bl-gen").addEventListener("click", () => {
        cur = {
          name: A[Math.floor(Math.random() * A.length)] + B[Math.floor(Math.random() * B.length)],
          ico: EMO[Math.floor(Math.random() * EMO.length)],
          pal: PALS[Math.floor(Math.random() * PALS.length)]
        };
        if (WALLET) WALLET.add("coins", 5);
        API.playSound("chaching");
        render();
      });
      body.querySelector(".bl-slack").addEventListener("click", () => {
        if (API.addSlackMessage) API.addSlackMessage("Brand Lab", cur.ico, cur.pal[0], `New spinout brand: ${cur.ico} ${cur.name} (${cur.pal[2]})! Asking $900M Seed.`);
        API.showToast(`📣 Announced ${cur.name} in Slack!`);
        API.playSound("duck");
      });
    }
    render();
  }

  OS.registerApp("bugs", { title: "📋 BugTracker.exe", w: 560 }, mountBugs);
  OS.registerApp("brandlab", { title: "🎨 BrandLab.exe", w: 450 }, mountBrandLab);
  OS.addRunAlias("bugs", "bugs");
  OS.addRunAlias("jira", "bugs");
  OS.addRunAlias("brand", "brandlab");
  OS.addRunAlias("brandlab", "brandlab");
})();
