// ==========================================
// GoonOS™ comedy-arcade.js — Pillar 6
// Congress Hearing, Tech Keynote Simulator,
// 3:14 AM Friday Deploy CYOA (15 Endings),
// +110 Subs, +42 Popups & 10 New Synth Sounds
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!API) return;

  let congressSusMult = 1;
  let keynoteHypeMult = 1;
  let storyOracleBonus = 0;

  if (window.GoonShop && window.GoonShop.registerUpgrades) {
    window.GoonShop.registerUpgrades({
      congress_coach: {
        cost: { coins: 130, equity: 10 },
        reusable: false,
        apply: () => { congressSusMult = 0.7; },
        msg: "🏛️ Senate Media Coach hired! -30% Suspicion gain in Congress Hearing!"
      },
      keynote_hype: {
        cost: { coins: 110, equity: 12 },
        reusable: false,
        apply: () => { keynoteHypeMult = 1.5; },
        msg: "🎤 Turtleneck Amplifier active! +50% Crowd Hype in Tech Keynote!"
      },
      story_oracle: {
        cost: { coins: 145, brisket: 15 },
        reusable: false,
        apply: () => { storyOracleBonus = 40; },
        msg: "🕒 3AM Rollback Oracle unlocked! +40 🪙 bonus per CYOA ending!"
      }
    });
  }

  // ==========================================
  // 1. 10 NEW WEB AUDIO SOUNDBOARD SYNTHS
  // ==========================================
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur, type = "sine", vol = 0.14, delay = 0, slideTo = null) {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noiseBurst(dur, vol = 0.08, delay = 0, bandFreq = 1200) {
    const ctx = getCtx();
    if (!ctx) return;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = bandFreq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(ctx.currentTime + delay);
  }

  const NEW_SYNTHS = {
    bruh: () => { tone(120, 0.42, "sawtooth", 0.16, 0, 58); tone(60, 0.45, "triangle", 0.18, 0.02, 42); },
    dialup: () => {
      [1209, 1336, 1477, 941, 1633].forEach((f, i) => tone(f, 0.09, "square", 0.07, i * 0.09));
      noiseBurst(0.32, 0.06, 0.46, 2200);
    },
    glitch: () => { for (let i = 0; i < 6; i += 1) tone(200 + Math.random() * 1400, 0.05, "square", 0.08, i * 0.045); },
    fanfare: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i === 3 ? 0.45 : 0.14, "sawtooth", 0.09, i * 0.12));
    },
    cashreg: () => { tone(1480, 0.08, "triangle", 0.15, 0); tone(1976, 0.25, "sine", 0.14, 0.08); noiseBurst(0.08, 0.06, 0, 3200); },
    boowomp: () => { tone(310, 0.24, "triangle", 0.15, 0, 175); tone(210, 0.34, "sawtooth", 0.1, 0.18, 92); },
    cowbell: () => { [0, 0.18, 0.36, 0.54].forEach((d) => { tone(540, 0.09, "square", 0.1, d); tone(800, 0.09, "square", 0.08, d); }); },
    ufo: () => { for (let i = 0; i < 8; i += 1) tone(i % 2 ? 980 : 620, 0.09, "sine", 0.1, i * 0.08, i % 2 ? 620 : 980); },
    applause: () => { for (let i = 0; i < 10; i += 1) noiseBurst(0.11, 0.06, i * 0.075, 1100 + Math.random() * 700); },
    crickets: () => { [0, 0.22, 0.52, 0.74].forEach((d) => { tone(4200, 0.05, "sine", 0.06, d); tone(4350, 0.05, "sine", 0.05, d + 0.06); }); }
  };

  Object.entries(NEW_SYNTHS).forEach(([k, fn]) => {
    const btn = document.querySelector(`.sound-btn[data-sound="${k}"]`);
    if (btn) btn.addEventListener("click", () => { try { fn(); } catch { /* ignore */ } });
  });

  // ==========================================
  // 2. +110 MORE ABSURD SUBSCRIPTIONS (360+!)
  // ==========================================
  if (Array.isArray(API.EXTRA_SUBS)) {
    const ADJ = ["Agentic", "Cloud-Native", "Smoked", "Quantum", "Pre-Revenue", "Artisanal", "Blockchain", "Vertical", "Oat-Milk", "Zero-Latency", "Unicorn-Grade"];
    const NOUN = ["Paperclip", "Thermostat", "Div Centerer", "Spreadsheet", "Patagonia Vest", "Rubber Duck", "Pitch Deck", "Brisket Timer", "Dark Mode Toggle", "Zoom Background"];
    const TIERS = ["Starter", "Founder", "Series-Z", "Enterprise", "Immortal", "Pro Max", "Overclocked", "Galactic"];
    const EXTRA_NEW = [];
    for (let i = 0; i < 110; i += 1) {
      const a = ADJ[i % ADJ.length];
      const n = NOUN[(i * 3) % NOUN.length];
      const t = TIERS[(i * 5) % TIERS.length];
      const price = `$${(19 + ((i * 73) % 980)).toLocaleString()}/mo`;
      const cat = i % 3 === 0 ? "saas" : i % 3 === 1 ? "chaos" : "lifestyle";
      EXTRA_NEW.push({
        name: `${a} ${n} ${t}`,
        price,
        desc: `Includes ${2 + (i % 9)} imaginary GPUs, ${10 + (i % 40)}% vibes, and zero actual support.`,
        cta: ["Subscribe Blindly", "Invoice My VC", "Put On Cap Table", "YOLO Buy"][i % 4],
        cat
      });
    }
    EXTRA_NEW.forEach((item) => API.EXTRA_SUBS.push(item));
    const HAND_CRAFTED_SUBS = [
      { name: "Vertical Blink Tutor Pro", price: "$49/mo", desc: "Daily 3-minute eyelid drills certified by Palo Alto mammal coaches.", cta: "Train Eyes", cat: "lifestyle" },
      { name: "Emergency Div Centerer API", price: "$199/mo", desc: "Returns `display: grid; place-items: center;` over enterprise gRPC.", cta: "Center Now", cat: "saas" },
      { name: "Friday Deploy Courage Pass", price: "$77/mo", desc: "Streams soothing lo-fi beats while production melts gracefully.", cta: "YOLO Sub", cat: "chaos" },
      { name: "Oat-Milk Hedge Fund", price: "$420/mo", desc: "Allocates 90% into foam art futures and 10% into vibes.", cta: "Invest Blindly", cat: "saas" },
      { name: "Patagonia Vest Insurance", price: "$88/mo", desc: "Covers fleece zipper failure during Series-B pitch meetings.", cta: "Protect Fleece", cat: "lifestyle" },
      { name: "Ghost-Writer for LinkedIn", price: "$64/mo", desc: "Turns every sneeze into a 9-paragraph B2B leadership lesson.", cta: "Agree?", cat: "saas" },
      { name: "Quantum Rubber Duck", price: "$129/mo", desc: "Simultaneously fixes and causes your async race condition.", cta: "Debug Maybe", cat: "chaos" },
      { name: "Dark Mode Legal Shield", price: "$95/mo", desc: "Files instant cease-and-desists against rogue Light Mode popups.", cta: "Shield Eyes", cat: "chaos" },
      { name: "Hawaii Bunker Weather Cam", price: "$310/mo", desc: "24/7 livestream of Mark Pork's brisket smoke ring.", cta: "Watch Smoke", cat: "lifestyle" },
      { name: "Pre-Seed Nap Pod Cloud", price: "$149/mo", desc: "Virtual beanbag latency guaranteed under 12 milliseconds.", cta: "Reserve Nap", cat: "lifestyle" },
      { name: "Infinite Waitlist Generator", price: "$250/mo", desc: "Always keeps new signups at #99,412 for maximum exclusivity.", cta: "Hype It", cat: "saas" },
      { name: "Slack @channel Blocker", price: "$59/mo", desc: "Auto-replies 'great point!' and closes your laptop lid.", cta: "Mute Earth", cat: "saas" },
      { name: "Greg Restraining Order", price: "$666/mo", desc: "Legally keeps Greg 20 pixels away from your footer (usually).", cta: "File Order", cat: "chaos" },
      { name: "AI Meeting Nodder Bot", price: "$89/mo", desc: "Joins 14 Zoom calls/day and nods thoughtfully at spreadsheets.", cta: "Skip Calls", cat: "saas" },
      { name: "Brisket Telemetry SDK", price: "$175/mo", desc: "Pushes WebSocket alerts whenever smoker temp drifts by 0.5°F.", cta: "Track Meat", cat: "saas" },
      { name: "Unicorn Horn Polish Club", price: "$39/mo", desc: "Monthly microfiber cloth for imaginary $1B+ valuations.", cta: "Polish Now", cat: "lifestyle" },
      { name: "Micro-Pivot As A Service", price: "$299/mo", desc: "Renames your startup to `.ai` every Tuesday at midnight.", cta: "Auto-Pivot", cat: "saas" },
      { name: "Zero-Revenue PR Agency", price: "$850/mo", desc: "Gets you quoted on TechCringe wearing sunglasses indoors.", cta: "Get Famous", cat: "lifestyle" },
      { name: "CSS !important Amnesty", price: "$45/mo", desc: "No judgment forgiveness plan for legacy stylesheet crimes.", cta: "Confess CSS", cat: "chaos" },
      { name: "Executive Turtleneck Crate", price: "$115/mo", desc: "Delivers 4 identical black sweaters labeled Q1 through Q4.", cta: "Dress CEO", cat: "lifestyle" },
      { name: "Cap Table Confetti Cannon", price: "$79/mo", desc: "Fires virtual gold foil whenever you lose 1% dilution.", cta: "Celebrate", cat: "chaos" },
      { name: "VC Coffee Ghosting Alert", price: "$55/mo", desc: "Detects 'let's circle back' with 99.8% heartbreak accuracy.", cta: "Know Truth", cat: "saas" },
      { name: "Intern Kevin Rollback Plan", price: "$350/mo", desc: "Reverts production before Kevin finishes typing git push.", cta: "Save Prod", cat: "chaos" },
      { name: "Matcha Whisk Calibration", price: "$42/mo", desc: "Bamboo firmware updates delivered over Bluetooth 6.0.", cta: "Whisk Smart", cat: "lifestyle" },
      { name: "Series-Ω Pitch Teleprompter", price: "$188/mo", desc: "Auto-injects 'agentic', 'moat', and 'flywheel' every 4 words.", cta: "Sound Rich", cat: "saas" },
      { name: "Billboard on Highway 101", price: "$999/mo", desc: "Displays only your logo and the word 'DISRUPT' in neon lime.", cta: "Claim 101", cat: "lifestyle" },
      { name: "Enterprise Emoji Pack", price: "$69/mo", desc: "Unlocks 4,000 animated rocket emojis for quarterly losses.", cta: "React Fast", cat: "chaos" },
      { name: "Founder Cry Booth Pass", price: "$90/mo", desc: "Soundproof acoustic pod next to the cold-brew tap.", cta: "Book 10m", cat: "lifestyle" },
      { name: "Synergy Alignment Yoga", price: "$68/mo", desc: "Downward dog while reciting quarterly OKR percentages.", cta: "Stretch", cat: "lifestyle" },
      { name: "Cold Brew IV Drip SaaS", price: "$240/mo", desc: "99.99% uptime caffeine SLA with weekend burst mode.", cta: "Plug In", cat: "lifestyle" },
      { name: "Quantum Spreadsheet Pro", price: "$160/mo", desc: "SUM() returns whatever makes the board slide look green.", cta: "Cook Cells", cat: "saas" },
      { name: "Robo-Cat CFO Seat", price: "$499/mo", desc: "Knocks overpriced vendors straight off the desk quarterly.", cta: "Hire Cat", cat: "chaos" },
      { name: "Duck Breadcrumb Escrow", price: "$28/mo", desc: "Holds premium sourdough in cold storage for Sir Quacks-a-Lot.", cta: "Quack Hold", cat: "chaos" },
      { name: "3:14 AM PagerDuty Remix", price: "$44/mo", desc: "Turns outage sirens into catchy 128 BPM techno bangers.", cta: "Rave Alert", cat: "chaos" },
      { name: "Vaporwave Theme License", price: "$29/mo", desc: "Adds pink sunset grids to your boring tax invoices.", cta: "Retro-fy", cat: "lifestyle" },
      { name: "Server Basement Roomba", price: "$72/mo", desc: "Sweeps stray NaN values away from Rack 03 daily.", cta: "Clean Bits", cat: "saas" },
      { name: "Founder Podcast Mic Lease", price: "$105/mo", desc: "Includes 30-second intro bragging about waking up at 4 AM.", cta: "Record Ep1", cat: "lifestyle" },
      { name: "Anti-Gravity Beanbag", price: "$195/mo", desc: "Floats 3 inches above Palo Alto floor to boost morale.", cta: "Float Now", cat: "lifestyle" },
      { name: "Crypto Rug-Pull Early Warning", price: "$145/mo", desc: "Sends a sad trombone 2 seconds after the liquidity leaves.", cta: "Alert Me", cat: "chaos" },
      { name: "SEC Parody Legal Retainer", price: "$555/mo", desc: "Responds to every audit email with a brisket coupon.", cta: "Retain Now", cat: "saas" },
      { name: "HTML Semantic Guilt Shield", price: "$19/mo", desc: "Hides 47 nested divs inside one reassuring comment.", cta: "Hide Divs", cat: "chaos" },
      { name: "Chrome Dino Coach", price: "$33/mo", desc: "Teaches frame-perfect cactus jumps during Zoom outages.", cta: "Jump Better", cat: "lifestyle" },
      { name: "PixelPaint NFT Minter", price: "$81/mo", desc: "Turns 3 green squares into an imaginary museum piece.", cta: "Mint Art", cat: "chaos" },
      { name: "DownloadRAM Cloud Mirror", price: "$52/mo", desc: "Double the imaginary gigabytes at half the realism.", cta: "More RAM", cat: "chaos" },
      { name: "Brisket Smoke Ring Analyzer", price: "$92/mo", desc: "Computer vision grades your barbecue bark out of 100.", cta: "Scan Ribs", cat: "saas" },
      { name: "Board Deck Slide Reducer", price: "$61/mo", desc: "Automatically shrinks every chart until it looks like a hockey stick.", cta: "Zoom In", cat: "saas" },
      { name: "Standing Desk Height AI", price: "$47/mo", desc: "Adjusts desk height according to live $GOON volatility.", cta: "Rise Up", cat: "lifestyle" },
      { name: "All-Hands Confetti SLA", price: "$118/mo", desc: "Guarantees 99.9% rainbow bursts on every missed deadline.", cta: "Drop Foil", cat: "chaos" },
      { name: "Venture Buzzword Firewall", price: "$83/mo", desc: "Filters out 'synergistic', 'paradigm', and 'disruptive' live.", cta: "Filter Talk", cat: "saas" },
      { name: "Keynote Applause Track", price: "$66/mo", desc: "Studio-recorded cheers whenever you mention dark mode.", cta: "Hear Cheers", cat: "lifestyle" },
      { name: "Git Force-Push Excuse Bot", price: "$97/mo", desc: "Blames solar flares, Wi-Fi gremlins, or daylight savings.", cta: "Alibi Now", cat: "chaos" },
      { name: "Pork Boy Spatula Polish", price: "$36/mo", desc: "Keeps golden alloy gleaming through Wave 10+ boss raids.", cta: "Buff Hero", cat: "chaos" },
      { name: "Billionaire Yacht Tracker", price: "$215/mo", desc: "Shows which international waters hold your tax snacks.", cta: "Track Hull", cat: "lifestyle" },
      { name: "Mars Colony Brisket Pass", price: "$950/mo", desc: "Priority seating on the first low-gravity oak smoker shuttle.", cta: "Book Mars", cat: "lifestyle" },
      { name: "Oat-Milk Foam Artist API", price: "$112/mo", desc: "Renders your startup logo inside every morning latte.", cta: "Pour Logo", cat: "lifestyle" },
      { name: "CEO Sunscreen Auto-Ship", price: "$58/mo", desc: "Monthly pallet of SPF 9999 shipped straight to Hawaii.", cta: "Block Sun", cat: "lifestyle" },
      { name: "Infinite Scroll Fuel Pack", price: "$41/mo", desc: "Adds 500 extra meters of questionable Silicon Valley lore.", cta: "Scroll Deep", cat: "chaos" },
      { name: "AI Vibe Check Endpoint", price: "$134/mo", desc: "Returns HTTP 200 OK as long as you believe in yourself.", cta: "Check Vibe", cat: "saas" },
      { name: "Term Sheet Translator", price: "$172/mo", desc: "Converts 40 pages of legalese into 'we own your dog now.'", cta: "Translate", cat: "saas" },
      { name: "GoonOS Gold Membership", price: "$777/mo", desc: "Zero extra features, massive psychological superiority.", cta: "Ascend", cat: "lifestyle" }
    ];
    HAND_CRAFTED_SUBS.forEach((item) => API.EXTRA_SUBS.push(item));
    if (API.renderMegaSubs) {
      try { API.renderMegaSubs(); } catch { /* ignore */ }
    }
    const sc = document.getElementById("subsCount");
    if (sc) sc.textContent = String(3 + API.EXTRA_SUBS.length);
  }

  // ==========================================
  // 3. +42 NEW PRANK & REWARD POPUPS
  // ==========================================
  if (Array.isArray(API.PRANK_POPUPS)) {
    const NEW_POPUPS = [
      { title: "⚠️ Div Slightly Off-Center", body: "Your left sidebar moved 1px. Emergency board meeting scheduled.", btn: "Call CSS Police" },
      { title: "🥩 Urgent Brisket Update", body: "Mark Pork says the smoke ring is 'emotionally transcendent.'", btn: "Smell It" },
      { title: "📈 $GOON Passed $0 Revenue!", body: "Analysts baffled. Stock climbs anyway on pure confidence.", btn: "Raise Series Ω" },
      { title: "🦆 Sir Quacks-a-Lot Memo", body: "Quack quack quack. (You owe us 12 breadcrumbs.)", btn: "Pay Duck" },
      { title: "🚨 Friday 4:59 PM PR", body: "Intern Kevin renamed index.html to final_v2.html.txt.", btn: "Pray & Merge" },
      { title: "🤖 AI Wrote This Popup", body: "We spent $80M training a model to display this exact rectangle.", btn: "Clap Politely" },
      { title: "☕ Matcha Shortage Alert", body: "Engineering productivity dropped 99.4% immediately.", btn: "Order Oat Milk" },
      { title: "🧊 Free Patagonia Vest?", body: "Just surrender 35% of your soul and all future Saturdays.", btn: "No Thanks (Yes)" },
      { title: "🎉 Reward: 100% Real Vibes", body: "Congratulations! You survived reading 4 lines of satire.", btn: "Claim Clout" },
      { title: "📉 Down-Round Detector", body: "Brad Chadley smelled uncertainty from 4 miles away.", btn: "Hide Metrics" },
      { title: "🕶️ Hacker Mode Check", body: "Did you remember to wear sunglasses indoors today?", btn: "Yes, Obviously" },
      { title: "🔧 Wi-Fi Outage Simulator", body: "Time to beat your Chrome Dino high score.", btn: "Launch Dino" },
      { title: "💎 Equity Expiration Notice", body: "Your imaginary stock options vest in the year 2142.", btn: "HODL Forever" },
      { title: "📢 Mandatory Synergy Call", body: "Could've been an email. Will be a 90-minute Slack huddle.", btn: "Join Muted" },
      { title: "🦎 Reptile Check Passed", body: "You blinked vertically with 94% mammal realism!", btn: "Sip Water" },
      { title: "🍕 Startup Pizza Party!", body: "Record $0 profits! Everyone gets 0.4 slices of cold cheese.", btn: "Thank CEO" },
      { title: "🔥 Server Room Is Cozy", body: "Intern Kevin says the flames are 'just ambient RGB.'", btn: "Grab Hose" },
      { title: "🏆 Forbes 30 Under 30 (Spam)", body: "Send 99 GoonCoins to be listed next to fictional founders.", btn: "Frame It" },
      { title: "🧠 Prompt Engineering Tip", body: "Add 'please' and 'act like a trillionaire' for 10x output.", btn: "Copy Tip" },
      { title: "🎯 Escaping Button spotted", body: "Look behind you! It's running toward the footer.", btn: "Chase It" },
      { title: "💌 Fan Mail From Greg", body: "“I promise not to throw a fireball for the next 3 seconds.”", btn: "Doubt It" },
      { title: "📊 Q4 Pie Chart", body: "98% Coffee & Matcha, 2% Changing Button Border-Radius.", btn: "Approve Budget" },
      { title: "🚀 Moon Mission Waitlist", body: "Mars Brisket Colony boarding starts when CSS Grid agrees.", btn: "Book Seat" },
      { title: "🛸 Alien Angel Investor", body: "Wants 5% equity in exchange for anti-gravity beanbags.", btn: "Sign Memo" },
      { title: "🔔 14 New @channel Pings", body: "Somebody asked 'is anyone else's Slack lagging?'", btn: "Mute Earth" },
      { title: "💾 Download 128GB RAM?", body: "Totally works via pure positive affirmations.", btn: "Download Now" },
      { title: "🎨 Rebrand Alert #42", body: "We changed our logo font from Inter to slightly wider Inter.", btn: "Celebrate" },
      { title: "📱 App Permission Request", body: "GoonOS™ wants access to your brisket thermometer & vibes.", btn: "Allow Once" },
      { title: "🧊 Cold Brew Pipeline", body: "CI/CD now stands for Caffeine In / Chaos Delivered.", btn: "Deploy Brew" },
      { title: "👑 Unicorn Status Audit", body: "Confirmed: Still zero horn, 100% imaginary sparkle.", btn: "Polish Horn" },
      { title: "⚖️ Terms of Service v99", body: "By breathing near your keyboard you adopt 1 rubber duck.", btn: "Adopt Duck" },
      { title: "🕵️ SEC Internship Offer", body: "Unpaid, remote, requires explaining what a meme coin is.", btn: "Ignore Boldly" },
      { title: "🎵 Hold Music Remix", body: "Now playing: Smooth Jazz on a broken 90s fax machine.", btn: "Vibe Hard" },
      { title: "🧩 Flexbox Confession", body: "Everyone just copies the centering snippet from StackOverflow.", btn: "Same tbh" },
      { title: "💸 Burn Rate High Score", body: "New record! $18,400 spent on custom Slack emojis.", btn: "Add More" },
      { title: "🌙 Dark Mode Patrol", body: "Checking retina safety… Approved. Keep it obsidian.", btn: "Stay Dark" },
      { title: "🧪 Beta Feature Enabled", body: "Auto-hype now nods aggressively at every spreadsheet.", btn: "Nice" },
      { title: "🎁 Mystery SaaS Box", body: "Inside: another subscription that cancels your other subs.", btn: "Unbox" },
      { title: "🐱 Robo-Cat Board Seat", body: "Unanimous vote to replace VP of Finance with laser pointer.", btn: "Purr-fect" },
      { title: "📋 OKR Alignment Check", body: "Objective: Be cool. Key Result: Ship funnier popups.", btn: "Track 100%" },
      { title: "🕰️ Daylight Savings Bug", body: "The clock moved back 1 hour and forward 40 years.", btn: "Fix Later" },
      { title: "🎤 Surprise All-Hands!", body: "CEO will now read 62 slides with 4 words per slide.", btn: "Open Dino" }
    ];
    NEW_POPUPS.forEach((p) => API.PRANK_POPUPS.push(p));
  }

  // ==========================================
  // 4. MARK PORK'S CONGRESS HEARING (20 Q&A!)
  // ==========================================
  const SENATE_QS = [
    { q: "Mr. Pork, how do you make money if the app is free?", opts: ["We run ads… and sell vibes.", "Magic brisket smoke.", "I blink once per dollar."], good: 0 },
    { q: "Why did your site turn bright white during my demo?", opts: ["Intern Kevin hit Light Mode.", "It's a solar-powered IPO.", "I am immune to brightness."], good: 0 },
    { q: "Are you a lizard person from the Metaverse?", opts: ["No, I love regular mammal water.", "Define 'mammal' legally.", "Only on Tuesdays."], good: 0 },
    { q: "What is your policy on uncentered divs?", opts: ["Display: grid; place-items: center;", "Ban all CSS immediately.", "Blame Greg under oath."], good: 0 },
    { q: "Why is burn rate $94,000 per minute?", opts: ["Artisanal oat-milk matcha.", "We heat the office with GPUs.", "Vibes require high wattage."], good: 0 },
    { q: "Did you name a variable 'temp_FINAL_2'?", opts: ["I plead the fifth.", "It was legacy brisket code.", "Yes and it's load-bearing."], good: 0 },
    { q: "Who authorized the rubber duck CFO?", opts: ["The Board voted unanimously.", "He had the highest quack ratio.", "No comment, Senator."], good: 1 },
    { q: "Does GoonOS™ track my BBQ temperature?", opts: ["Only with 4,200 cookies.", "Strictly for safety compliance.", "Your ribs looked dry, Senator."], good: 1 },
    { q: "Explain '$GOON +42,069%' with $0 revenue.", opts: ["Market optimism & pure memes.", "We rounded up slightly.", "Our spreadsheet uses Comic Sans."], good: 0 },
    { q: "Who is Greg and why is he on your screen?", opts: ["An escaped QA tester.", "Chief Chaos Officer.", "My emotional support gremlin."], good: 0 },
    { q: "Why do your popups run away from my mouse?", opts: ["Gamified UX engagement.", "They're shy, Senator.", "Anti-bot cardio training."], good: 0 },
    { q: "What temperature should brisket reach?", opts: ["203°F low & slow at 225°F.", "Microwave on high for 4 min.", "Room temp for vibes."], good: 0 },
    { q: "Why did Intern Kevin delete the color blue?", opts: ["Typo in find-and-replace.", "Blue wasn't scalable.", "We pivoted to neon lime."], good: 0 },
    { q: "Is Pork Boy a licensed superhero?", opts: ["Certified by Meatverse HR.", "He wears a golden spatula.", "Pending Series-Z approval."], good: 0 },
    { q: "How many meetings could have been emails?", opts: ["Approximately 98.4%.", "Meetings build vest synergy.", "Zero—we only Slack huddle."], good: 0 },
    { q: "Do you own 200 Patagonia vests?", opts: ["204, technically.", "It's our official uniform.", "They are tax-deductible armor."], good: 1 },
    { q: "Will you stop pushing code at 3:14 AM Friday?", opts: ["We'll try… no promises.", "3:14 AM is peak Pi energy.", "Only if Slack stops pinging."], good: 0 },
    { q: "What does 'Agentic AI' even mean here?", opts: ["A button that talks back.", "Honestly we're still Googling it.", "Three if-statements in a coat."], good: 0 },
    { q: "Why is Chrome Dino inside your OS?", opts: ["For when Wi-Fi loses faith.", "Mandatory team-building.", "To train investor patience."], good: 0 },
    { q: "Final question: Will you fix the hearing Wi-Fi?", opts: ["Have you tried rebooting?", "Yes, with Pork AI.", "Calling Intern Kevin now."], good: 0 }
  ];

  const congressEl = document.getElementById("congressArena");
  if (congressEl) {
    let idx = 0; let sus = 12; let active = false; let sipMsg = "Under oath. Stay cool, sip water, blink normally.";
    let blinking = false; let sipping = false;

    function renderCongress() {
      const q = SENATE_QS[idx];
      const svg = `
        <svg viewBox="0 0 180 160" width="165" height="146" class="${sipping ? "mp-sipping" : ""}">
          <rect x="18" y="108" width="144" height="44" rx="8" fill="#451a03" stroke="#92400e" stroke-width="2.5"/>
          <text x="90" y="135" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="900">SENATE DESK</text>
          <rect x="58" y="72" width="64" height="38" rx="14" fill="#1e293b" stroke="#475569" stroke-width="2"/>
          <circle cx="90" cy="48" r="28" fill="#fbcfe8" stroke="#9d174d" stroke-width="2.5"/>
          <path d="M62 42 Q90 12 118 42 Z" fill="#78350f"/>
          <rect x="74" y="42" width="10" height="${blinking ? 2 : 9}" rx="4" fill="#0f172a"/>
          <rect x="96" y="42" width="10" height="${blinking ? 2 : 9}" rx="4" fill="#0f172a"/>
          <path d="M78 62 Q90 67 102 62" fill="none" stroke="#831843" stroke-width="2.2" stroke-linecap="round"/>
          <g class="mp-cup">
            <rect x="122" y="82" width="18" height="26" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="2"/>
            <text x="131" y="99" text-anchor="middle" font-size="9">💧</text>
          </g>
        </svg>
      `;

      if (!active) {
        congressEl.innerHTML = `
          <div class="ca-stage">
            <div class="ca-svg-box">${svg}</div>
            <div>
              <span class="ca-speaker">🏛️ Senate Subcommittee</span>
              <p class="ca-quote">${sipMsg}</p>
              <button class="btn-primary cg-start">⚖️ Start Hearing (20 Questions)</button>
            </div>
          </div>
        `;
        congressEl.querySelector(".cg-start").addEventListener("click", () => {
          idx = 0; sus = 10; active = true; sipMsg = "Senator raises eyebrow. Answer smoothly!";
          API.playSound("siren");
          renderCongress();
        });
        return;
      }

      congressEl.innerHTML = `
        <div class="ca-head">
          <div class="ca-meters">
            <span>Q: <strong>${idx + 1}/${SENATE_QS.length}</strong></span>
            <span>Suspicion: <div class="ca-meter-bar"><div class="ca-meter-fill ca-fill-sus" style="width:${Math.min(100, sus)}%"></div></div> <strong>${Math.round(sus)}%</strong></span>
          </div>
          <div class="ca-actions-bar">
            <button class="ca-action-btn cg-sip">💧 Sip Water (-8%)</button>
            <button class="ca-action-btn cg-blink">👁️ Blink Vertically (-6%)</button>
          </div>
        </div>
        <div class="ca-stage">
          <div class="ca-svg-box">${svg}</div>
          <div>
            <span class="ca-speaker">Senator #${idx + 1}</span>
            <p class="ca-quote">“${q.q}”</p>
            <div class="ca-options">
              ${q.opts.map((o, i) => `<button class="ca-opt-btn" data-ans="${i}">${o}</button>`).join("")}
            </div>
          </div>
        </div>
        <div class="ca-feedback ${sus >= 70 ? "bad" : ""}">${sipMsg}</div>
      `;

      congressEl.querySelector(".cg-sip").addEventListener("click", () => {
        sipping = true;
        sus = Math.max(0, sus - 8);
        sipMsg = "💧 Awkwardly smooth mammal sip. Suspicion -8%!";
        API.playSound("duck");
        renderCongress();
        setTimeout(() => { sipping = false; }, 350);
      });
      congressEl.querySelector(".cg-blink").addEventListener("click", () => {
        blinking = true;
        sus = Math.max(0, sus - 6);
        sipMsg = "👁️ Convincing normal blink executed! Suspicion -6%!";
        API.playSound("robot");
        renderCongress();
        setTimeout(() => { blinking = false; renderCongress(); }, 220);
      });
      congressEl.querySelectorAll("[data-ans]").forEach((b) => {
        b.addEventListener("click", () => {
          const ok = Number(b.dataset.ans) === q.good;
          if (ok) {
            sus = Math.max(0, sus - 3);
            sipMsg = "✅ Committee nods politely! +6 🪙";
            if (WALLET) WALLET.add("coins", 6);
            API.playSound("chaching");
          } else {
            sus += Math.round(18 * congressSusMult);
            sipMsg = "🚨 Senator narrows eyes! Suspicion spiked!";
            API.playSound("trombone");
          }
          if (sus >= 100) {
            active = false;
            sipMsg = "💀 Suspicion hit 100%! Subpoenaed for more brisket recipes. Try again!";
          } else if (idx >= SENATE_QS.length - 1) {
            active = false;
            const bonus = 120;
            if (WALLET) { WALLET.add("coins", bonus); WALLET.add("equity", 20); }
            API.updateValuation(50);
            API.launchConfetti(90);
            API.playSound("win");
            sipMsg = `🏆 HEARING SURVIVED! Paid +${bonus} 🪙, +20 💎 & +$50B!`;
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "congress_done" } }));
          } else {
            idx += 1;
          }
          renderCongress();
        });
      });
    }
    renderCongress();
  }

  // ==========================================
  // 5. LIVE TECH KEYNOTE SIMULATOR
  // ==========================================
  const keynoteEl = document.getElementById("keynoteArena");
  if (keynoteEl) {
    const BUZZWORDS = [
      { label: "🚀 'One More Thing…'", hype: 22, coin: 12 },
      { label: "🧠 'Agentic Brisket'", hype: 18, coin: 9 },
      { label: "✨ 'Thinnest Button Ever'", hype: 16, coin: 8 },
      { label: "🌐 'Spatial Cloud Vibes'", hype: 20, coin: 10 },
      { label: "🖤 Adjust Black Turtleneck", hype: 14, coin: 7 },
      { label: "📈 '42,000% Faster!'", hype: 19, coin: 11 }
    ];
    let hype = 18;
    let combo = 0;
    let crashed = false;
    let msg = "Step onto the stage and chain buzzwords to hit 100% Crowd Hype!";
    let lastPressRelease = "Click 'Generate Release' to craft an absurd Silicon Valley announcement (+8 🪙).";

    function renderKeynote() {
      const bars = Array.from({ length: 18 }, (_, i) => {
        const h = Math.max(12, Math.min(68, Math.round(hype * 0.6 + Math.sin(i + combo) * 14)));
        return `<div class="kn-person" style="height:${h}px"></div>`;
      }).join("");

      keynoteEl.innerHTML = `
        <div class="ca-head">
          <div class="ca-meters">
            <span>Crowd Hype: <div class="ca-meter-bar"><div class="ca-meter-fill ca-fill-hype" style="width:${Math.min(100, hype)}%"></div></div> <strong>${Math.round(hype)}%</strong></span>
            <span>Combo: <strong>${combo}×</strong></span>
          </div>
          <button class="ca-action-btn kn-reset">↻ Restart Keynote</button>
        </div>
        <div class="kn-crowd">${bars}</div>
        ${crashed ? `
          <div class="kn-crash-alert">
            <strong>💥 LIVE DEMO CRASHED! (Error: undefined is not a unicorn)</strong>
            <button class="btn-danger kn-recover">😎 Say "That Was Intentional!" (Recover)</button>
          </div>
        ` : `
          <div class="kn-buzz-grid">
            ${BUZZWORDS.map((b, i) => `<button class="kn-buzz-btn" data-bz="${i}">${b.label}</button>`).join("")}
          </div>
        `}
        <div class="ca-feedback">${msg}</div>
        <div class="kn-pr-box" style="margin-top:8px;padding:14px;border-radius:14px;background:rgba(2,6,23,0.75);border:1px solid rgba(56,189,248,0.28);">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="color:#7dd3fc;font-size:0.88rem;">📰 Parody Press-Release Generator</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="ca-action-btn kn-gen-pr">✨ Generate Release</button>
              <button class="ca-action-btn kn-slack-pr">📣 Post to Slack</button>
            </div>
          </div>
          <p class="kn-pr-out" style="margin:0;font-size:0.82rem;color:#cbd5e1;line-height:1.5;">${lastPressRelease}</p>
        </div>
      `;

      keynoteEl.querySelector(".kn-gen-pr").addEventListener("click", () => {
        const openers = ["FOR IMMEDIATE RELEASE:", "BREAKING FROM PALO ALTO:", "EXCLUSIVE DISPATCH:", "LEAKED INTERNAL MEMO:"];
        const verbs = ["boldly disrupts", "reinvents with 0 GPUs", "wraps in neon gradients", "smokes low-and-slow"];
        const nouns = ["enterprise spreadsheets", "vertical blinking", "Friday deploys", "artisal oat-milk latency", "uncentered divs"];
        const quotes = [
          "“We raised $4.2B because someone clapped during slide 3.”",
          "“Revenue is a legacy distraction from our brisket roadmap.”",
          "“Mark Pork blinked calmly while approving this announcement.”",
          "“Intern Kevin has been placed in read-only mode indefinitely.”"
        ];
        lastPressRelease = `${openers[Math.floor(Math.random() * openers.length)]} GoonOS™ ${verbs[Math.floor(Math.random() * verbs.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}. ${quotes[Math.floor(Math.random() * quotes.length)]} Expected valuation: $${Math.round(40 + Math.random() * 900)}B.`;
        API.playSound("robot");
        if (WALLET) WALLET.add("coins", 8);
        renderKeynote();
      });
      keynoteEl.querySelector(".kn-slack-pr").addEventListener("click", () => {
        if (API.addSlackMessage) API.addSlackMessage("PR Bot", "PR", "#0ea5e9", lastPressRelease);
        API.showToast("📣 Press release blasted to #ship-it-or-cry Slack! (+5 🪙)");
        if (WALLET) WALLET.add("coins", 5);
        API.playSound("chaching");
      });

      keynoteEl.querySelector(".kn-reset").addEventListener("click", () => {
        hype = 18; combo = 0; crashed = false; msg = "Spotlight on. Stage ready!";
        renderKeynote();
      });
      keynoteEl.querySelector(".kn-recover")?.addEventListener("click", () => {
        crashed = false;
        hype = Math.min(100, hype + 14);
        msg = "👏 Crowd bought the excuse! Standing ovation (+15 🪙)!";
        if (WALLET) WALLET.add("coins", 15);
        API.playSound("levelup");
        renderKeynote();
      });
      keynoteEl.querySelectorAll("[data-bz]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const bz = BUZZWORDS[Number(btn.dataset.bz)];
          combo += 1;
          const gain = Math.round(bz.hype * keynoteHypeMult);
          hype = Math.min(100, hype + gain);
          if (WALLET) WALLET.add("coins", bz.coin);
          API.playSound("chaching");
          msg = `${bz.label}! +${gain}% Hype & +${bz.coin} 🪙!`;
          if (hype >= 100) {
            if (WALLET) { WALLET.add("equity", 25); WALLET.add("coins", 60); }
            API.updateValuation(45);
            API.launchConfetti(85);
            API.playSound("win");
            msg = "🏆 100% HYPE! 'One More Thing' legendary keynote! +60 🪙, +25 💎, +$45B!";
            window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "keynote_100" } }));
            hype = 25; combo = 0;
          } else if (combo >= 2 && Math.random() < 0.28) {
            crashed = true;
            API.playSound("trombone");
          }
          renderKeynote();
        });
      });
    }
    renderKeynote();
  }

  // ==========================================
  // 6. 3:14 AM FRIDAY DEPLOY CYOA (15 ENDINGS!)
  // ==========================================
  const STORY_KEY = "goonos_story_endings";
  let foundEndings = new Set();
  try {
    const s = JSON.parse(localStorage.getItem(STORY_KEY) || "[]");
    if (Array.isArray(s)) foundEndings = new Set(s);
  } catch { /* ignore */ }

  const SCENES = {
    start: {
      title: "3:14 AM • Friday Deploy",
      text: "The office is silent except for one humming oat-milk fridge. Intern Kevin stares at a glowing green button labeled 'DEPLOY TO PROD'. Mark Pork is asleep near the smoker. What do you do?",
      choices: [
        { label: "🚀 Smash DEPLOY (YOLO)", to: "yolo" },
        { label: "🧪 Run Tests First", to: "tests" },
        { label: "🥩 Wake Mark Pork", to: "mark" },
        { label: "🔌 Unplug Wi-Fi & Nap", to: "end_nap" }
      ]
    },
    yolo: {
      title: "3:15 AM • Prod Is On Fire",
      text: "The hero background turned neon beige and every button shouts 'QUACK'. Slack explodes with 400 @channel pings!",
      choices: [
        { label: "📣 Call It An AI Feature", to: "end_ai_feature" },
        { label: "↩️ Rollback via GoonTerm", to: "rollback" },
        { label: " blame Intern Kevin", to: "kevin" }
      ]
    },
    tests: {
      title: "3:16 AM • Tests Pass?!",
      text: "Wait. All 1 test ('expect(true).toBe(true)') passed! Suddenly Greg climbs out of the air vent holding a giant CSS hammer.",
      choices: [
        { label: "🦸 Summon Pork Boy", to: "end_porkboy_win" },
        { label: "🥩 Toss Him Brisket", to: "end_brisket_truce" },
        { label: "📋 Hand Him A Term Sheet", to: "end_greg_vc" }
      ]
    },
    mark: {
      title: "3:17 AM • Mark Pork Wakes",
      text: "Mark blinks vertically twice, checks the smoker thermometer (225°F), and whispers: 'Have you tried turning capitalism off and on again?'",
      choices: [
        { label: "🔄 Reboot Capitalism", to: "end_ipo" },
        { label: "🧴 Hand Him SPF 9999", to: "end_spf" },
        { label: "💻 Open Secret Bunker", to: "bunker" }
      ]
    },
    rollback: {
      title: "3:19 AM • Rollback Roulette",
      text: "You type `git revert --yolo`. Two branches appear: `main-backup-2019` and `definitely-not-greg`.",
      choices: [
        { label: "🕰️ Deploy 2019 Backup", to: "end_retro" },
        { label: "😈 Deploy Greg Branch", to: "end_greg_ceo" }
      ]
    },
    kevin: {
      title: "3:20 AM • Kevin's Defense",
      text: "Kevin pulls out a 90-slide Canva deck proving the beige screen increased investor confusion by 300%.",
      choices: [
        { label: "👑 Promote Kevin to CTO", to: "end_kevin_cto" },
        { label: "🦆 Consult Sir Quacks-a-Lot", to: "end_duck_law" }
      ]
    },
    bunker: {
      title: "3:21 AM • Hawaii Vault",
      text: "Inside the bunker sits one golden keyboard and a sign: 'DO NOT TYPE SUDO MAKE-ME-RICH'.",
      choices: [
        { label: "⌨️ Type It Immediately", to: "end_sudo" },
        { label: "🔒 Lock Vault & Go Home", to: "end_healthy" },
        { label: "🐦 Launch FlappyPork Instead", to: "end_flappy" }
      ]
    },
    // 15 Unique Endings!
    end_nap: { ending: true, id: "e1", title: "😴 Ending #1: Healthy Sleep", text: "You unplug the router and sleep 9 glorious hours. The bug fixes itself out of respect." },
    end_ai_feature: { ending: true, id: "e2", title: "🚀 Ending #2: Beige AI Unicorn", text: "VCs adore the bold 'Minimalist Beige' pivot and wire $2.4B before breakfast!" },
    end_porkboy_win: { ending: true, id: "e3", title: "🦸 Ending #3: Spatula Justice", text: "Pork Boy flattens Greg into a pancake and centers every div on Earth." },
    end_brisket_truce: { ending: true, id: "e4", title: "🥩 Ending #4: BBQ Peace Treaty", text: "Greg eats 3 ribs, cries happy tears, and joins QA." },
    end_greg_vc: { ending: true, id: "e5", title: "🐍 Ending #5: Greg Becomes a VC", text: "He wears a Patagonia vest and immediately asks for 45% equity." },
    end_ipo: { ending: true, id: "e6", title: "💎 Ending #6: Accidental IPO", text: "Capitalism reboots into Dark Mode. GoonOS rings the Nasdaq bell!" },
    end_spf: { ending: true, id: "e7", title: "🧴 Ending #7: Radiant CEO", text: "Mark Pork ascends into a shimmering SPF-9999 beam of pure synergy." },
    end_retro: { ending: true, id: "e8", title: "🕹️ Ending #8: 2019 Nostalgia", text: "The site looks retro cool. Everyone pays $49/mo for the nostalgia!" },
    end_greg_ceo: { ending: true, id: "e9", title: "👑 Ending #9: All Hail Greg", text: "Chaos reigns, every button escapes, and somehow valuation hits $5T." },
    end_kevin_cto: { ending: true, id: "e10", title: "🧑‍💻 Ending #10: CTO Kevin", text: "He replaces the entire backend with a single sticky note and it works." },
    end_duck_law: { ending: true, id: "e11", title: "🦆 Ending #11: Quack Verdict", text: "Sir Quacks-a-Lot declares everyone innocent and orders extra fries." },
    end_sudo: { ending: true, id: "e12", title: "💻 Ending #12: Root Billionaire", text: "Confetti erupts from every USB port in Palo Alto!" },
    end_healthy: { ending: true, id: "e13", title: "🌿 Ending #13: Touch Grass", text: "You log off, watch the sunrise, and win at actual life." },
    end_flappy: { ending: true, id: "e14", title: "🐦 Ending #14: Arcade Legend", text: "You set a new FlappyPork record while the deploy magically succeeds." },
    end_bonus: { ending: true, id: "e15", title: "🏆 Ending #15: True Multiverse", text: "You found a hidden timeline! Mark Pork hands you the Golden Keyboard." }
  };

  const storyEl = document.getElementById("storyArena");
  const endCountEl = document.getElementById("storyEndingsCount");
  if (storyEl) {
    let cur = "start";
    function renderStory() {
      const sc = SCENES[cur] || SCENES.start;
      if (endCountEl) endCountEl.textContent = `${foundEndings.size}/15`;
      const pills = Array.from({ length: 15 }, (_, i) => {
        const id = `e${i + 1}`;
        return `<span class="st-end-pill ${foundEndings.has(id) ? "found" : ""}">#${i + 1}</span>`;
      }).join("");

      if (sc.ending) {
        const isNew = !foundEndings.has(sc.id);
        foundEndings.add(sc.id);
        if (foundEndings.size >= 14 && !foundEndings.has("e15")) foundEndings.add("e15");
        try { localStorage.setItem(STORY_KEY, JSON.stringify([...foundEndings])); } catch { /* ignore */ }
        if (endCountEl) endCountEl.textContent = `${foundEndings.size}/15`;
        if (isNew) {
          const bonus = 30 + storyOracleBonus;
          if (WALLET) { WALLET.add("coins", bonus); WALLET.add("shards", 1); }
          API.playSound("win");
          API.launchConfetti(45);
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "story_end", id: sc.id, count: foundEndings.size } }));
        }
        storyEl.innerHTML = `
          <div class="st-ending-box">
            <span class="st-scene-badge">🎉 ${isNew ? "NEW ENDING DISCOVERED!" : "ENDING REPLAYED"}</span>
            <h3>${sc.title}</h3>
            <p>${sc.text}</p>
            <button class="btn-primary st-restart">↻ Play Another Path</button>
            <div class="st-endings-strip">${pills}</div>
          </div>
        `;
        storyEl.querySelector(".st-restart").addEventListener("click", () => { cur = "start"; renderStory(); });
        return;
      }

      storyEl.innerHTML = `
        <div><span class="st-scene-badge">🕒 ${sc.title}</span></div>
        <div class="st-body">${sc.text}</div>
        <div class="ca-options">
          ${sc.choices.map((c) => `<button class="ca-opt-btn" data-to="${c.to}">${c.label}</button>`).join("")}
        </div>
        <div class="st-endings-strip">${pills}</div>
      `;
      storyEl.querySelectorAll("[data-to]").forEach((b) => {
        b.addEventListener("click", () => {
          cur = b.dataset.to;
          API.playSound("duck");
          renderStory();
        });
      });
    }
    renderStory();
  }
})();

// ==========================================
// Extended Comedy Labs (Append Module)
// 1) Startup Idea Generator & VC Roast Lab
// 2) Meeting Buzzword Bingo (5x5 Interactive)
// 3) Outage Excuse Vault & Founder Quiz
// ==========================================
(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const host = document.getElementById("storySection");
  if (!API || !host) return;

  const container = document.createElement("div");
  container.className = "ca-lab-card";
  host.appendChild(container);

  const IDEA_PREFIX = ["Uber for", "Agentic AI", "Blockchain", "Zero-GPU", "Cloud-Native", "Subscription", "Spatial AR", "Artisanal", "Quantum", "Self-Healing"];
  const IDEA_TARGET = ["vertical blinking", "leftover brisket", "uncentered divs", "Patagonia vests", "oat-milk foam", "Friday deploys", "rubber ducks", "awkward Zoom pauses", "elevator small talk", "broken Wi-Fi routers"];
  const IDEA_MODEL = ["charging $499/mo per sigh", "monetizing confusion via tokens", "taking 40% of grandma's cookies", "selling imaginary horn polish", "bundling 12 spreadsheets as SaaS", "invoicing VCs for emotional labor", "running ads inside your toast", "licensing vibes on a 99-year lease"];
  const ROASTS = [
    "Brad Chadley says: 'Total addressable market is literally 4 guys and a duck. Here's $200M!'",
    "Mark Pork says: 'Intriguing mammal concept. Have you tried adding slow-smoked paprika?'",
    "SEC Bot says: 'Please stop calling a text file a decentralized layer-2 protocol.'",
    "Intern Kevin says: 'I tried building this in Excel and my laptop tried to leave the room.'",
    "Sir Quacks-a-Lot says: 'QUACK. (Translation: burn rate too low, add marble counters.)'",
    "Robo-Cat CFO says: 'I knocked your revenue projection straight onto the floor. Purr-fect.'"
  ];

  const BINGO_WORDS = [
    "Let's Circle Back", "Move The Needle", "Low-Hanging Fruit", "Synergy", "Agentic AI",
    "Take This Offline", "Pivot to Video", "Deep Dive", "Zero Revenue", "Pre-Seed Vibes",
    "Black Turtleneck", "Unpack That", "FREE: Brisket", "3:14 AM Deploy", "Double-Click That",
    "Paradigm Shift", "10x Engineer", "Blame Kevin", "Oat-Milk Matcha", "Hockey Stick",
    "Value-Add", "Disruptive Moat", "North Star", "Run It Up Flagpole", "One More Thing"
  ];

  const EXCUSES = [
    { cat: "DNS", text: "A rogue raccoon unplugged Rack 02 while looking for sourdough breadcrumbs." },
    { cat: "CSS", text: "Someone removed `display: flex` from a load-bearing navbar and gravity reversed." },
    { cat: "GIT", text: "Intern Kevin force-pushed `final_FINAL_ok_v9` straight through the branch guard." },
    { cat: "CLOUD", text: "The Cloud™ flew slightly too close to a warm brisket smoker and condensed." },
    { cat: "AI", text: "Our 0-GPU frontier model refused to answer until praised as a warm-blooded mammal." },
    { cat: "TIME", text: "Daylight savings time moved production into next Tuesday unexpectedly." },
    { cat: "VC", text: "Brad Chadley demanded a gradient change live during the investor demo." },
    { cat: "WIFI", text: "All packets are currently waiting patiently in line to play Chrome Dino." },
    { cat: "HR", text: "The rubber duck CFO called an unscheduled emergency crumb alignment meeting." },
    { cat: "FONT", text: "We changed font-weight from 700 to 701 and the server gained self-awareness." },
    { cat: "MEAT", text: "Brisket telemetry peaked at 203°F, briefly redirecting all HTTP traffic to Texas." },
    { cat: "CACHE", text: "It works perfectly on my laptop (which is currently on airplane mode)." }
  ];

  const QUIZ_QS = [
    { q: "What is the scientifically mandated smoker temp for Mark Pork's brisket?", opts: ["225°F low & slow", "650°F turbo microwave", "Room temp on a MacBook"], good: 0 },
    { q: "When Greg activates his pink Mirror Aura, how do you shatter it?", opts: ["Manually BONK Greg!", "Turn on Light Mode", "Ignore it loudly"], good: 0 },
    { q: "What should you do when you see a suspicious 'DESTROY GREG' button?", opts: ["Click its tiny 🗑️ Disarm icon", "Mash the big glowing button", "Sign a 40-page NDA"], good: 0 },
    { q: "How do you unlock superhero ally Pork Boy for the first time?", opts: ["Ask Mark Pork AI to Summon Pork Boy", "Buy 99 Patagonia vests", "Reboot your Wi-Fi router"], good: 0 },
    { q: "What happens if you click the backdrop outside the Next-Wave Victory popup?", opts: ["Nothing! Only Cancel/Next closes it", "It deletes your save file", "It plays Beethoven's 5th"], good: 0 },
    { q: "Which CSS rule is FORBIDDEN on bare `body` or `html` in GoonOS™?", opts: ["transform / filter", "background-color", "font-family"], good: 0 },
    { q: "Who is most likely to delete the color blue at 3:14 AM on a Friday?", opts: ["Intern Kevin", "Sir Quacks-a-Lot", "The Senate Stenographer"], good: 0 },
    { q: "Which currency comes from Mark Pork's Hawaii Bunker & AI prompts?", opts: ["🥩 Brisket", "🪙 GoonCoins", "💎 Equity"], good: 0 },
    { q: "How many unique endings are hidden in the Friday Deploy CYOA?", opts: ["15 endings", "3 endings", "Just 1 sad trombone"], good: 0 },
    { q: "What is the shortcut for GoonOS's Quick-Jump Command Palette?", opts: ["Ctrl+K", "Alt+F4 (do not)", "Shift+Backspace+Pray"], good: 0 }
  ];

  let labTab = "idea";
  let selPre = 0; let selTgt = 2; let selMod = 0;
  let lastIdea = { title: "Uber for uncentered divs", pitch: "Click 'Generate & Roast' to pitch an absurd unicorn idea (+10 🪙)!", roast: ROASTS[0], score: 94 };
  let marked = new Set([12]);
  let bingoWon = false;
  let quizIdx = 0; let quizScore = 0; let quizMsg = "Prove you are certified 10x Silicon Valley royalty!";

  function checkBingo() {
    const lines = [
      [0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14],[15,16,17,18,19],[20,21,22,23,24],
      [0,5,10,15,20],[1,6,11,16,21],[2,7,12,17,22],[3,8,13,18,23],[4,9,14,19,24],
      [0,6,12,18,24],[4,8,12,16,20]
    ];
    return lines.some((ln) => ln.every((i) => marked.has(i)));
  }

  function renderLab() {
    let bodyHtml = "";
    if (labTab === "idea") {
      bodyHtml = `
        <div class="ca-idea-controls">
          <select class="il-pre">${IDEA_PREFIX.map((x, i) => `<option value="${i}" ${selPre === i ? "selected" : ""}>${x}</option>`).join("")}</select>
          <select class="il-tgt">${IDEA_TARGET.map((x, i) => `<option value="${i}" ${selTgt === i ? "selected" : ""}>${x}</option>`).join("")}</select>
          <select class="il-mod">${IDEA_MODEL.map((x, i) => `<option value="${i}" ${selMod === i ? "selected" : ""}>${x}</option>`).join("")}</select>
        </div>
        <div class="ca-actions-bar">
          <button class="btn-primary il-gen">🚀 Pitch &amp; Roast Idea (+10 🪙)</button>
          <button class="btn-secondary il-rand">🎲 Randomize Unicorn</button>
          <button class="btn-ghost il-slack">📣 Post to Slack</button>
        </div>
        <div class="ca-idea-out">
          <h4>🦄 “${lastIdea.title}” — Delusion Score: ${lastIdea.score}/100</h4>
          <p>${lastIdea.pitch}</p>
          <div class="ca-idea-roast">${lastIdea.roast}</div>
        </div>
      `;
    } else if (labTab === "bingo") {
      bodyHtml = `
        <div class="ca-bingo-grid">
          ${BINGO_WORDS.map((w, i) => `
            <button class="ca-bingo-cell ${i === 12 ? "free" : ""} ${marked.has(i) ? "marked" : ""}" data-bg="${i}">${w}</button>
          `).join("")}
        </div>
        <div class="ca-actions-bar">
          <button class="ca-action-btn bg-reset">↻ Reset Board</button>
          <span style="font-size:0.82rem;color:${bingoWon ? "#a8ff35" : "#94a3b8"};font-weight:800;">
            ${bingoWon ? "🎉 BINGO! Earned +50 🪙 & +10 💎!" : "Get 5 in a row to win a Series-A payout!"}
          </span>
        </div>
      `;
    } else if (labTab === "excuses") {
      bodyHtml = `
        <div class="ca-excuse-grid">
          ${EXCUSES.map((ex, i) => `
            <div class="ca-excuse-card">
              <strong>${ex.cat}</strong>
              <span>“${ex.text}”</span>
              <button data-ex="${i}">📣 Blame In Slack</button>
            </div>
          `).join("")}
        </div>
      `;
    } else {
      const q = QUIZ_QS[quizIdx];
      bodyHtml = `
        <div class="ca-quiz-wrap">
          <span class="ca-quiz-badge">Question ${quizIdx + 1}/${QUIZ_QS.length} • Score: ${quizScore}</span>
          <p class="ca-quiz-q">${q.q}</p>
          <div class="ca-options">
            ${q.opts.map((o, i) => `<button class="ca-opt-btn" data-qz="${i}">${o}</button>`).join("")}
          </div>
        </div>
        <div class="ca-feedback">${quizMsg}</div>
      `;
    }

    container.innerHTML = `
      <div class="ca-lab-head">
        <div>
          <h3>🧪 Bonus Comedy Labs</h3>
          <small>Idea Roast Machine • Meeting Buzzword Bingo • Outage Excuses • Founder Quiz</small>
        </div>
        <div class="ca-actions-bar">
          <button class="ca-action-btn ${labTab === "idea" ? "active" : ""}" data-lt="idea">💡 Idea Lab</button>
          <button class="ca-action-btn ${labTab === "bingo" ? "active" : ""}" data-lt="bingo">🎯 Buzzword Bingo</button>
          <button class="ca-action-btn ${labTab === "excuses" ? "active" : ""}" data-lt="excuses">🚨 Excuse Vault</button>
          <button class="ca-action-btn ${labTab === "quiz" ? "active" : ""}" data-lt="quiz">🧠 Trivia Quiz</button>
        </div>
      </div>
      ${bodyHtml}
    `;

    container.querySelectorAll("[data-lt]").forEach((b) => {
      b.addEventListener("click", () => { labTab = b.dataset.lt; renderLab(); });
    });

    if (labTab === "idea") {
      container.querySelector(".il-pre").addEventListener("change", (e) => { selPre = Number(e.target.value); });
      container.querySelector(".il-tgt").addEventListener("change", (e) => { selTgt = Number(e.target.value); });
      container.querySelector(".il-mod").addEventListener("change", (e) => { selMod = Number(e.target.value); });
      const buildIdea = () => {
        const title = `${IDEA_PREFIX[selPre]} ${IDEA_TARGET[selTgt]}`;
        const pitch = `A revolutionary platform disrupting ${IDEA_TARGET[selTgt]} by ${IDEA_MODEL[selMod]}. Projected valuation: $${40 + Math.floor(Math.random() * 880)}B before lunch.`;
        const roast = ROASTS[Math.floor(Math.random() * ROASTS.length)];
        const score = 62 + Math.floor(Math.random() * 39);
        lastIdea = { title, pitch, roast, score };
        if (WALLET) WALLET.add("coins", 10);
        API.playSound("chaching");
        renderLab();
      };
      container.querySelector(".il-gen").addEventListener("click", buildIdea);
      container.querySelector(".il-rand").addEventListener("click", () => {
        selPre = Math.floor(Math.random() * IDEA_PREFIX.length);
        selTgt = Math.floor(Math.random() * IDEA_TARGET.length);
        selMod = Math.floor(Math.random() * IDEA_MODEL.length);
        buildIdea();
      });
      container.querySelector(".il-slack").addEventListener("click", () => {
        if (API.addSlackMessage) API.addSlackMessage("Idea Bot", "ID", "#a855f7", `NEW PITCH (${lastIdea.score}/100): ${lastIdea.title} — ${lastIdea.pitch}`);
        API.showToast("📣 Pitched your absurd startup in #ship-it-or-cry Slack!");
        API.playSound("duck");
      });
    } else if (labTab === "bingo") {
      container.querySelectorAll("[data-bg]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = Number(b.dataset.bg);
          if (i === 12) return;
          if (marked.has(i)) marked.delete(i);
          else marked.add(i);
          API.playSound("duck");
          if (!bingoWon && checkBingo()) {
            bingoWon = true;
            if (WALLET) { WALLET.add("coins", 50); WALLET.add("equity", 10); }
            API.launchConfetti(80);
            API.playSound("win");
            API.showToast("🎯 BUZZWORD BINGO! +50 🪙 & +10 💎!");
          }
          renderLab();
        });
      });
      container.querySelector(".bg-reset").addEventListener("click", () => {
        marked = new Set([12]);
        bingoWon = false;
        renderLab();
      });
    } else if (labTab === "excuses") {
      container.querySelectorAll("[data-ex]").forEach((b) => {
        b.addEventListener("click", () => {
          const ex = EXCUSES[Number(b.dataset.ex)];
          if (API.addSlackMessage) API.addSlackMessage("Incident Bot", "🔥", "#ef4444", `[${ex.cat}] ${ex.text}`);
          API.showToast(`🚨 Posted ${ex.cat} excuse to Slack! (+4 🪙)`);
          if (WALLET) WALLET.add("coins", 4);
          API.playSound("robot");
        });
      });
    } else if (labTab === "quiz") {
      container.querySelectorAll("[data-qz]").forEach((b) => {
        b.addEventListener("click", () => {
          const q = QUIZ_QS[quizIdx];
          if (Number(b.dataset.qz) === q.good) {
            quizScore += 1;
            if (WALLET) WALLET.add("coins", 12);
            quizMsg = "✅ Spot on! +12 🪙 GoonCoins!";
            API.playSound("chaching");
          } else {
            quizMsg = `❌ Oops! Correct answer: "${q.opts[q.good]}"`;
            API.playSound("trombone");
          }
          if (quizIdx >= QUIZ_QS.length - 1) {
            API.showToast(`🧠 Trivia finished! Score: ${quizScore}/${QUIZ_QS.length}!`);
            if (quizScore >= 8) { API.launchConfetti(60); if (WALLET) WALLET.add("equity", 15); }
            quizIdx = 0; quizScore = 0;
          } else {
            quizIdx += 1;
          }
          renderLab();
        });
      });
    }
  }
  renderLab();
})();

// ==========================================
// Extended Comedy Labs Pt. 2:
// 1) English <-> Silicon Valley VC Translator
// 2) Satirical LinkedIn Post Simulator
// 3) Mark Pork's Official 225F Brisket Guide
// 4) Daily Founder Affirmations Deck
// ==========================================
(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const host = document.getElementById("congressSection");
  if (!API || !host) return;

  const box = document.createElement("div");
  box.className = "ca-lab-card";
  host.appendChild(box);

  const DICT = [
    ["We have no idea what we're doing", "We are actively navigating uncharted asymmetric upside."],
    ["Our site is completely broken", "Users are experiencing high-variance exploratory UX."],
    ["Nobody pays for this app", "We are aggressively prioritizing frictionless top-of-funnel delight."],
    ["Intern Kevin deleted the database", "We executed an unplanned zero-trust clean-slate migration."],
    ["I need a nap", "Stepping away for a high-leverage cognitive recalibration sprint."],
    ["Let's stop having this meeting", "Let's park this in the parking lot and circle back asynchronously."],
    ["We spent all our money on coffee", "Strategic investments in artisanal cognitive velocity infrastructure."],
    ["Greg attacked the homepage", "A passionate external QA stakeholder stress-tested our DOM resilience."],
    ["I copied this code from online", "Leveraged battle-tested open-source intellectual synergy."],
    ["Please don't press that red button", "Definitively avoid triggering the opt-out engagement funnel."],
    ["We renamed the button to AI", "Completed our landmark generational platform architecture pivot."],
    ["I accidentally deployed on Friday", "Shipped a bold weekend alpha to maximize live learning velocity."]
  ];

  const LI_INTROS = [
    "Yesterday I dropped my brisket on a spreadsheet.",
    "At 4:12 AM I refused to drink regular coffee.",
    "A rubber duck rejected my pitch deck. Twice.",
    "Everyone told me NOT to press the red button.",
    "My toaster crashed with Error 500 this morning."
  ];
  const LI_LESSONS = [
    "It taught me 7 brutal lessons about B2B SaaS synergy:",
    "Here is what it revealed about trillion-dollar leadership:",
    "That is when I realized revenue is actually optional:",
    "So I fired my alarm clock and hired 3 Patagonia vests:"
  ];
  const LI_OUTROS = [
    "Agree? Comment 'BRISKET' and I'll DM you my 4-page Notion link.",
    "Repost if you ship on Fridays and fear nothing.",
    "Thoughts? Let's unpack this in the comments. 🚀🔥",
    "Follow for more 10x mammal habits. (Not financial advice.)"
  ];

  const AFFIRMATIONS = [
    "I am worthy of a $4.2B pre-revenue valuation.",
    "My divs center effortlessly on the first try (eventually).",
    "My brisket stays juicy and my Dark Mode stays obsidian.",
    "I release all anxiety about Intern Kevin's pull requests.",
    "Greg cannot hurt my self-esteem (only my navbar).",
    "Every rubber duck in Silicon Valley supports my roadmap.",
    "I blink like a calm, confident, totally normal mammal.",
    "My pitch deck hockey-stick chart inspires awe and mild confusion."
  ];

  const BRISKET_STEPS = [
    { step: "1. Trim & Rub", detail: "50% coarse black pepper, 50% kosher salt, 100% Silicon Valley delusion." },
    { step: "2. Fire Up Smoker", detail: "Lock offset smoker at 225°F with post oak logs. Do NOT microwave." },
    { step: "3. Monitor The Stall", detail: "At ~165°F internal temp, play Chrome Dino instead of opening the lid." },
    { step: "4. Wrap In Paper", detail: "Pink butcher paper preserves the bark like Dark Mode preserves retinas." },
    { step: "5. Pull At 203°F", detail: "Probe tender like melted butter. Check Mark Pork approval." },
    { step: "6. Rest 2 Hours", detail: "Rest in cooler while drafting a Series-Ω press release." }
  ];

  let tab = "trans";
  let transIdx = 0;
  let liPost = { text: "Click 'Write Viral Post' to generate peak LinkedIn cringe!", likes: 0, comments: 0 };
  let affIdx = 0;

  function render() {
    let html = "";
    if (tab === "trans") {
      const [eng, vc] = DICT[transIdx];
      html = `
        <div class="ca-idea-out">
          <h4>🗣️ Plain English</h4>
          <p>“${eng}”</p>
          <h4 style="color:#38bdf8;margin-top:10px;">💼 Silicon Valley VC Translation</h4>
          <p>“${vc}”</p>
        </div>
        <div class="ca-actions-bar">
          <button class="btn-primary tr-next">🔄 Translate Next Phrase (+3 🪙)</button>
          <button class="btn-secondary tr-slack">📣 Share in Slack</button>
        </div>
      `;
    } else if (tab === "linkedin") {
      html = `
        <div class="ca-idea-out">
          <h4>💼 LinkedIn Post Preview</h4>
          <p style="white-space:pre-line;">${liPost.text}</p>
          <div style="display:flex;gap:16px;font-size:0.8rem;color:#a8ff35;font-weight:800;margin-top:8px;">
            <span>👍 ${liPost.likes.toLocaleString()} Likes</span>
            <span>💬 ${liPost.comments.toLocaleString()} “Agree!” Comments</span>
          </div>
        </div>
        <div class="ca-actions-bar">
          <button class="btn-primary li-gen">✨ Write Viral Post (+8 🪙)</button>
          <button class="btn-secondary li-like">👍 Farm Engagement</button>
        </div>
      `;
    } else if (tab === "brisket") {
      html = `
        <div class="ca-excuse-grid">
          ${BRISKET_STEPS.map((b) => `
            <div class="ca-excuse-card">
              <strong>🥩 ${b.step}</strong>
              <span>${b.detail}</span>
            </div>
          `).join("")}
        </div>
        <div class="ca-actions-bar">
          <button class="btn-primary br-baste">🔥 Baste Imaginary Brisket (+5 🥩)</button>
        </div>
      `;
    } else {
      html = `
        <div class="ca-idea-out" style="text-align:center;">
          <h4>🧘 Founder Daily Affirmation</h4>
          <p style="font-size:1.12rem;font-style:italic;color:#fef08a;">“${AFFIRMATIONS[affIdx]}”</p>
        </div>
        <div class="ca-actions-bar" style="justify-content:center;">
          <button class="btn-primary af-next">✨ Next Affirmation (+4 🪙)</button>
        </div>
      `;
    }

    box.innerHTML = `
      <div class="ca-lab-head">
        <div>
          <h3>💼 Corporate Satire Toolkit</h3>
          <small>VC Translator • LinkedIn Cringe Generator • 225°F Brisket Guide • Affirmations</small>
        </div>
        <div class="ca-actions-bar">
          <button class="ca-action-btn ${tab === "trans" ? "active" : ""}" data-st="trans">🗣️ Translator</button>
          <button class="ca-action-btn ${tab === "linkedin" ? "active" : ""}" data-st="linkedin">💼 LinkedIn</button>
          <button class="ca-action-btn ${tab === "brisket" ? "active" : ""}" data-st="brisket">🥩 Brisket Guide</button>
          <button class="ca-action-btn ${tab === "aff" ? "active" : ""}" data-st="aff">🧘 Affirmations</button>
        </div>
      </div>
      ${html}
    `;

    box.querySelectorAll("[data-st]").forEach((b) => {
      b.addEventListener("click", () => { tab = b.dataset.st; render(); });
    });

    if (tab === "trans") {
      box.querySelector(".tr-next").addEventListener("click", () => {
        transIdx = (transIdx + 1) % DICT.length;
        if (WALLET) WALLET.add("coins", 3);
        API.playSound("robot");
        render();
      });
      box.querySelector(".tr-slack").addEventListener("click", () => {
        if (API.addSlackMessage) API.addSlackMessage("PR Spin Bot", "VC", "#38bdf8", DICT[transIdx][1]);
        API.showToast("📣 Posted VC spin to #ship-it-or-cry!");
        API.playSound("duck");
      });
    } else if (tab === "linkedin") {
      box.querySelector(".li-gen").addEventListener("click", () => {
        const i = LI_INTROS[Math.floor(Math.random() * LI_INTROS.length)];
        const l = LI_LESSONS[Math.floor(Math.random() * LI_LESSONS.length)];
        const o = LI_OUTROS[Math.floor(Math.random() * LI_OUTROS.length)];
        liPost = {
          text: `${i}\n\n${l}\n• Move fast, hydrate slowly.\n• Ship before coffee cools.\n• Always keep Dark Mode ON.\n\n${o}`,
          likes: 120 + Math.floor(Math.random() * 900),
          comments: 14 + Math.floor(Math.random() * 140)
        };
        if (WALLET) WALLET.add("coins", 8);
        API.playSound("chaching");
        render();
      });
      box.querySelector(".li-like").addEventListener("click", () => {
        liPost.likes += 420;
        liPost.comments += 37;
        API.playSound("duck");
        render();
      });
    } else if (tab === "brisket") {
      box.querySelector(".br-baste").addEventListener("click", () => {
        if (WALLET) WALLET.add("brisket", 5);
        API.playSound("boing");
        API.showToast("🥩 Brisket basted to perfection! +5 🥩");
      });
    } else {
      box.querySelector(".af-next").addEventListener("click", () => {
        affIdx = (affIdx + 1) % AFFIRMATIONS.length;
        if (WALLET) WALLET.add("coins", 4);
        API.playSound("levelup");
        render();
      });
    }
  }
  render();
})();
