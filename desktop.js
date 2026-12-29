// ==========================================
// GoonOS™ desktop.js — Real Interactive OS,
// Window Manager, Chrome Dino, Pork Snake &
// 5 Extra Working Desktop Apps
// ==========================================

(function () {
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  const overlay = document.getElementById("osOverlay");
  const windowsEl = document.getElementById("osWindows");
  const taskTabsEl = document.getElementById("osTaskTabs");
  const startMenu = document.getElementById("osStartMenu");
  const startBtn = document.getElementById("osStartBtn");
  const clockEl = document.getElementById("osClock");
  const walletMiniEl = document.getElementById("osWalletMini");

  if (!overlay || !windowsEl || !API) return;

  const APP_META = {
    dino: { title: "🦖 Chrome Dino (No Wi-Fi Edition)", w: 556 },
    snake: { title: "🐍 Pork Snake (Brisket Edition)", w: 400 },
    notepad: { title: "📝 Manifesto.txt", w: 380 },
    calc: { title: "🧮 VC Valuation Calculator", w: 300 },
    files: { title: "📁 Secret Files Explorer", w: 430 },
    piano: { title: "🎹 Neon Synth Piano", w: 430 },
    settings: { title: "⚙️ GoonOS Settings", w: 360 }
  };

  let zCounter = 10;
  let osBootedOnce = false;
  let activeWallpaper = "wp-aurora";
  const openWindows = new Map(); // appId -> { win, tab, cleanup }
  let activeGameKey = null;

  // Live clock + wallet tray updater
  function updateTray() {
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    if (walletMiniEl && WALLET && WALLET.get) {
      const w = WALLET.get();
      walletMiniEl.textContent = `🪙 ${Math.floor(w.coins)} • 🥩 ${Math.floor(w.brisket)}`;
    }
  }
  setInterval(updateTray, 1000);
  updateTray();

  function openOS(initialApp) {
    overlay.hidden = false;
    startMenu.hidden = true;
    updateTray();
    if (!osBootedOnce) {
      osBootedOnce = true;
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "os_booted" } }));
      API.playSound("levelup");
    }
    if (initialApp) openApp(initialApp);
  }

  function closeOS() {
    overlay.hidden = true;
    startMenu.hidden = true;
    activeGameKey = null;
  }

  function focusWindow(appId) {
    const entry = openWindows.get(appId);
    if (!entry) return;
    zCounter += 1;
    entry.win.classList.remove("minimized");
    entry.win.style.zIndex = String(zCounter);
    openWindows.forEach((v, k) => v.tab.classList.toggle("active", k === appId));
    if (appId === "dino" || appId === "snake") activeGameKey = appId;
  }

  function closeApp(appId) {
    const entry = openWindows.get(appId);
    if (!entry) return;
    if (entry.cleanup) entry.cleanup();
    entry.win.remove();
    entry.tab.remove();
    openWindows.delete(appId);
    if (activeGameKey === appId) activeGameKey = null;
  }

  function makeDraggable(win, bar) {
    let dragging = false;
    let ox = 0;
    let oy = 0;
    bar.addEventListener("mousedown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      const r = win.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
    });
    window.addEventListener("mousemove", (e) => {
      if (!dragging) return;
      const nx = Math.max(0, Math.min(window.innerWidth - 120, e.clientX - ox));
      const ny = Math.max(0, Math.min(window.innerHeight - 90, e.clientY - oy));
      win.style.left = `${nx}px`;
      win.style.top = `${ny}px`;
    });
    window.addEventListener("mouseup", () => { dragging = false; });
  }

  // ==========================================
  // APP 1: PLAYABLE CHROME DINO
  // ==========================================
  function mountDino(body) {
    const BEST_KEY = "goonos_dino_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;
    body.innerHTML = `
      <div class="os-game-hud">
        <span>Score: <strong class="d-score">0</strong></span>
        <span>Best: <strong class="d-best">${best}</strong></span>
        <button class="btn-primary d-start">▶ Start / Jump</button>
      </div>
      <canvas class="dino-canvas" width="520" height="190"></canvas>
      <p class="os-game-tip">Space / ↑ / Click canvas to jump • ↓ to duck • Earn GoonCoins on Game Over!</p>
    `;

    const canvas = body.querySelector(".dino-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = body.querySelector(".d-score");
    const bestEl = body.querySelector(".d-best");
    const startBtn = body.querySelector(".d-start");

    const GROUND = 154;
    let running = false;
    let gameOver = false;
    let rafId = null;
    let score = 0;
    let speed = 4.6;
    let spawnCd = 55;
    let dino = { x: 48, y: GROUND, vy: 0, duck: false };
    let obstacles = [];
    let rewardPaid = false;
    let dino150Sent = false;

    function resetGame() {
      score = 0;
      speed = 4.6;
      spawnCd = 55;
      dino = { x: 48, y: GROUND, vy: 0, duck: false };
      obstacles = [];
      gameOver = false;
      running = true;
      rewardPaid = false;
      dino150Sent = false;
      scoreEl.textContent = "0";
      activeGameKey = "dino";
      API.playSound("levelup");
    }

    function jump() {
      if (!running || gameOver) {
        resetGame();
        return;
      }
      if (dino.y >= GROUND - 1) {
        dino.vy = -11.4;
        API.playSound("boing");
      }
    }

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sky & stars
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND + 4);
      ctx.lineTo(canvas.width, GROUND + 4);
      ctx.stroke();

      if (running && !gameOver) {
        score += 0.25;
        const intScore = Math.floor(score);
        scoreEl.textContent = String(intScore);
        speed = Math.min(9.5, 4.6 + intScore * 0.008);

        if (intScore >= 150 && !dino150Sent) {
          dino150Sent = true;
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "dino_150" } }));
        }
        if (intScore >= 300) {
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "dino_300" } }));
        }

        dino.vy += 0.62;
        dino.y += dino.vy;
        if (dino.y > GROUND) { dino.y = GROUND; dino.vy = 0; }

        spawnCd -= 1;
        if (spawnCd <= 0) {
          const roll = Math.random();
          const kind = roll < 0.55 ? { icon: "🌵", y: GROUND, h: 30, w: 22 }
            : roll < 0.8 ? { icon: "💼", y: GROUND, h: 28, w: 24 }
              : { icon: "😈", y: GROUND - 38, h: 26, w: 26 };
          obstacles.push({ x: canvas.width + 18, ...kind });
          spawnCd = Math.max(36, 82 - Math.floor(intScore / 15) + Math.floor(Math.random() * 24));
        }

        const dTop = dino.duck ? dino.y - 20 : dino.y - 34;
        const dBot = dino.y;
        const dLeft = dino.x - 10;
        const dRight = dino.x + 12;

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          o.x -= speed;
          if (o.x < -30) { obstacles.splice(i, 1); continue; }
          if (dRight > o.x - 8 && dLeft < o.x + o.w - 8 && dBot > o.y - o.h + 4 && dTop < o.y) {
            gameOver = true;
            running = false;
            API.playSound("trombone");
            if (intScore > best) {
              best = intScore;
              bestEl.textContent = String(best);
              try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
            }
            if (!rewardPaid) {
              rewardPaid = true;
              const coins = Math.floor(intScore / 15);
              if (coins > 0 && WALLET) {
                WALLET.add("coins", coins);
                API.showToast(`🦖 Chrome Dino paid +${coins} 🪙 GoonCoins!`);
              }
            }
          }
        }
      }

      // Draw Dino
      ctx.font = dino.duck ? "24px serif" : "34px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("🦖", dino.x, dino.y + 4);

      // Draw Obstacles
      ctx.font = "26px serif";
      obstacles.forEach((o) => {
        ctx.fillText(o.icon, o.x + 8, o.y + 4);
      });

      if (!running) {
        ctx.fillStyle = "rgba(15,23,42,0.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = gameOver ? "#f87171" : "#a8ff35";
        ctx.font = "bold 20px Inter, sans-serif";
        ctx.textBaseline = "middle";
        ctx.fillText(gameOver ? `GAME OVER — Score ${Math.floor(score)}` : "CHROME DINO — READY?", canvas.width / 2, canvas.height / 2 - 12);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "13px Inter, sans-serif";
        ctx.fillText("Press Space / Click to play!", canvas.width / 2, canvas.height / 2 + 18);
      }

      rafId = requestAnimationFrame(step);
    }

    const onKeyDown = (e) => {
      if (overlay.hidden || activeGameKey !== "dino") return;
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        dino.duck = true;
      }
    };
    const onKeyUp = (e) => {
      if (e.code === "ArrowDown") dino.duck = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("click", jump);
    startBtn.addEventListener("click", jump);
    step();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }

  // ==========================================
  // APP 2: PLAYABLE PORK SNAKE (18x14)
  // ==========================================
  function mountSnake(body) {
    const BEST_KEY = "goonos_snake_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;
    body.innerHTML = `
      <div class="os-game-hud">
        <span>Brisket: <strong class="s-score">0</strong></span>
        <span>Best: <strong class="s-best">${best}</strong></span>
        <button class="btn-primary s-start">▶ Start</button>
      </div>
      <canvas class="snake-canvas" width="360" height="280"></canvas>
      <div class="snake-dpad">
        <button data-dir="0,-1">▲</button>
        <div class="snake-dpad-row">
          <button data-dir="-1,0">◀</button>
          <button data-dir="0,1">▼</button>
          <button data-dir="1,0">▶</button>
        </div>
      </div>
      <p class="os-game-tip">Arrow keys / WASD / D-pad • Each 🥩 eaten grants +3 Brisket!</p>
    `;

    const canvas = body.querySelector(".snake-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = body.querySelector(".s-score");
    const bestEl = body.querySelector(".s-best");
    const startBtn = body.querySelector(".s-start");

    const COLS = 18;
    const ROWS = 14;
    const CELL = 20;
    let snake = [{ x: 9, y: 7 }, { x: 8, y: 7 }, { x: 7, y: 7 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 13, y: 7 };
    let score = 0;
    let running = false;
    let dead = false;
    let tickTimer = null;

    function placeFood() {
      let fx;
      let fy;
      do {
        fx = Math.floor(Math.random() * COLS);
        fy = Math.floor(Math.random() * ROWS);
      } while (snake.some((s) => s.x === fx && s.y === fy));
      food = { x: fx, y: fy };
    }

    function draw() {
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(148,163,184,0.08)";
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, canvas.height); ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(canvas.width, y * CELL); ctx.stroke();
      }

      // Food
      ctx.font = "16px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🥩", food.x * CELL + CELL / 2, food.y * CELL + CELL / 2 + 1);

      // Snake
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? "#a8ff35" : "#38bdf8";
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });

      if (!running) {
        ctx.fillStyle = "rgba(15,23,42,0.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = dead ? "#f87171" : "#a8ff35";
        ctx.font = "bold 18px Inter, sans-serif";
        ctx.fillText(dead ? `GAME OVER — ${score} 🥩` : "PORK SNAKE", canvas.width / 2, canvas.height / 2 - 10);
        ctx.fillStyle = "#e2e8f0";
        ctx.font = "12px Inter, sans-serif";
        ctx.fillText("Click Start or press Arrow/WASD", canvas.width / 2, canvas.height / 2 + 16);
      }
    }

    function step() {
      if (!running) return;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || snake.some((s) => s.x === head.x && s.y === head.y)) {
        running = false;
        dead = true;
        clearInterval(tickTimer);
        tickTimer = null;
        API.playSound("trombone");
        if (score > best) {
          best = score;
          bestEl.textContent = String(best);
          try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
        }
        draw();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        scoreEl.textContent = String(score);
        if (WALLET) WALLET.add("brisket", 3);
        API.playSound("chaching");
        placeFood();
        if (score >= 5) {
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "snake_5" } }));
        }
        if (score >= 8) {
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "snake_8" } }));
        }
      } else {
        snake.pop();
      }
      draw();
    }

    function startSnake() {
      if (tickTimer) clearInterval(tickTimer);
      snake = [{ x: 9, y: 7 }, { x: 8, y: 7 }, { x: 7, y: 7 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      dead = false;
      running = true;
      activeGameKey = "snake";
      scoreEl.textContent = "0";
      placeFood();
      draw();
      tickTimer = setInterval(step, 125);
    }

    function setDir(dx, dy) {
      if (dx === -dir.x && dy === -dir.y) return;
      nextDir = { x: dx, y: dy };
    }

    const onKeyDown = (e) => {
      if (overlay.hidden || activeGameKey !== "snake") return;
      if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); setDir(0, -1); }
      else if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); setDir(0, 1); }
      else if (e.code === "ArrowLeft" || e.code === "KeyA") { e.preventDefault(); setDir(-1, 0); }
      else if (e.code === "ArrowRight" || e.code === "KeyD") { e.preventDefault(); setDir(1, 0); }
    };

    window.addEventListener("keydown", onKeyDown);
    startBtn.addEventListener("click", startSnake);
    body.querySelectorAll(".snake-dpad button").forEach((b) => {
      b.addEventListener("click", () => {
        const [dx, dy] = b.dataset.dir.split(",").map(Number);
        setDir(dx, dy);
        if (!running) startSnake();
      });
    });
    draw();

    return () => {
      if (tickTimer) clearInterval(tickTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }

  // ==========================================
  // APP 3: NOTEPAD (Manifesto.txt)
  // ==========================================
  function mountNotepad(body) {
    const NOTE_KEY = "goonos_notes";
    const saved = localStorage.getItem(NOTE_KEY) || "Step 1: Add 'Agentic' to README\nStep 2: Smoke brisket at 225°F\nStep 3: Raise $4.2B before lunch";
    body.innerHTML = `
      <textarea class="os-notes-area"></textarea>
      <div style="display:flex;gap:8px;margin-top:8px;align-items:center;justify-content:space-between;">
        <small style="color:#94a3b8;">Auto-saved locally</small>
        <button class="btn-primary os-post-slack">📢 Post to 3AM Slack</button>
      </div>
    `;
    const ta = body.querySelector(".os-notes-area");
    ta.value = saved;
    ta.addEventListener("input", () => {
      try { localStorage.setItem(NOTE_KEY, ta.value); } catch { /* ignore */ }
    });
    body.querySelector(".os-post-slack").addEventListener("click", () => {
      const msg = (ta.value.trim().split("\n")[0] || "Founder manifesto updated.").slice(0, 140);
      if (API.addSlackMessage) API.addSlackMessage(window.GoonFounderName || "Founder", `📝 ${msg}`);
      API.playSound("chaching");
      API.showToast("📢 Posted note to #ship-it-or-cry Slack!");
    });
  }

  // ==========================================
  // APP 4: VC CALCULATOR (with ×1000 VC)
  // ==========================================
  function mountCalc(body) {
    body.innerHTML = `
      <div class="calc-display">0</div>
      <div class="calc-grid">
        <button data-k="C">C</button><button data-k="÷">÷</button><button data-k="×">×</button><button data-k="←">⌫</button>
        <button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button><button data-k="-">−</button>
        <button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button><button data-k="+">+</button>
        <button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button><button class="calc-eq" data-k="=">=</button>
        <button data-k="0">0</button><button data-k=".">.</button><button class="calc-vc" data-k="VC">×1000 VC</button>
      </div>
    `;
    const disp = body.querySelector(".calc-display");
    let expr = "";
    function show(val) { disp.textContent = String(val).slice(0, 16); }
    body.querySelectorAll(".calc-grid button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.k;
        if (k === "C") { expr = ""; show("0"); return; }
        if (k === "←") { expr = expr.slice(0, -1); show(expr || "0"); return; }
        if (k === "VC") {
          const num = parseFloat(disp.textContent) || 0;
          const res = num * 1000;
          expr = String(res);
          show(res);
          API.playSound("chaching");
          return;
        }
        if (k === "=") {
          try {
            const safe = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/[^0-9+\-*/.() ]/g, "");
            const val = safe ? Function(`"use strict";return (${safe})`)() : 0;
            expr = String(Number.isFinite(val) ? Number(val.toFixed(6)) : 0);
            show(expr);
          } catch {
            expr = "";
            show("ERR");
          }
          return;
        }
        expr += k;
        show(expr);
      });
    });
  }

  // ==========================================
  // APP 5: SECRET FILES EXPLORER
  // ==========================================
  function mountFiles(body) {
    let coinsClaimed = localStorage.getItem("goonos_free_coins_exe") === "1";
    const files = [
      { id: "brisket", icon: "🥩", name: "brisket_secret.txt", text: "TOP SECRET (Mark Pork):\nSmoke at 225°F with post oak.\nWrap in butcher paper at 165°F.\nRest 2 hours before Congress hearing." },
      { id: "greg", icon: "😈", name: "greg_weakness.md", text: "# Greg Vulnerability Report\n- Weak to 203°F Brisket Bait\n- Hates cyan Forcefield Shield\n- Panics when Pork Boy parries his thrown cards" },
      { id: "kevin", icon: "📄", name: "kevin_apology.txt", text: "Dear Team,\nI am sorry for putting CSS inside the office microwave and typing 'y' on line 1.\n— Intern Kevin" },
      { id: "exe", icon: "🪙", name: "free_coins.exe", text: "Executing totally legitimate VC grant binary…" },
      { id: "math", icon: "📊", name: "valuation_math.xlsx", text: "Revenue: $0.00\nAI Buzzwords: 14\nVibe Multiplier: 42,069x\nFinal Valuation: $1.2 Trillion (Probably)" },
      { id: "blink", icon: "👁️", name: "blink_schedule.cfg", text: "mode=VERTICAL_HUMAN\ninterval_ms=4200\nsunscreen_spf=9999\nhydration_check=ON" }
    ];
    body.innerHTML = `
      <div class="explorer-grid">
        ${files.map((f) => `<button class="explorer-file" data-fid="${f.id}"><span>${f.icon}</span><small>${f.name}</small></button>`).join("")}
      </div>
      <div class="explorer-preview">Select a file above to inspect its classified contents.</div>
    `;
    const preview = body.querySelector(".explorer-preview");
    body.querySelectorAll(".explorer-file").forEach((btn) => {
      btn.addEventListener("click", () => {
        body.querySelectorAll(".explorer-file").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = files.find((x) => x.id === btn.dataset.fid);
        if (!f) return;
        if (f.id === "exe") {
          if (!coinsClaimed) {
            coinsClaimed = true;
            try { localStorage.setItem("goonos_free_coins_exe", "1"); } catch { /* ignore */ }
            if (WALLET) WALLET.add("coins", 30);
            API.playSound("win");
            API.launchConfetti(40);
            preview.textContent = "✅ SUCCESS! free_coins.exe deposited +30 🪙 GoonCoins (one-time grant)!";
          } else {
            API.playSound("duck");
            preview.textContent = "ℹ️ Already executed! The CFO locked the vault after your first +30 🪙.";
          }
          return;
        }
        API.playSound("duck");
        preview.textContent = f.text;
      });
    });
  }

  // ==========================================
  // APP 6: NEON SYNTH PIANO (Web Audio)
  // ==========================================
  function mountPiano(body) {
    const notes = [
      ["C4", 261.63], ["D4", 293.66], ["E4", 329.63], ["F4", 349.23],
      ["G4", 392.0], ["A4", 440.0], ["B4", 493.88], ["C5", 523.25]
    ];
    let wave = "triangle";
    let audio = null;
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong style="font-size:0.84rem;color:#38bdf8;">Waveform: <span class="pw-lbl">${wave}</span></strong>
        <button class="btn-secondary pw-toggle">Switch Wave</button>
      </div>
      <div class="piano-keys">
        ${notes.map(([n, f]) => `<button class="piano-key" data-freq="${f}">${n}</button>`).join("")}
      </div>
    `;
    const lbl = body.querySelector(".pw-lbl");
    const waves = ["triangle", "sine", "sawtooth", "square"];
    body.querySelector(".pw-toggle").addEventListener("click", () => {
      wave = waves[(waves.indexOf(wave) + 1) % waves.length];
      lbl.textContent = wave;
    });
    body.querySelectorAll(".piano-key").forEach((key) => {
      key.addEventListener("click", () => {
        try {
          if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audio.createOscillator();
          const gain = audio.createGain();
          osc.type = wave;
          osc.frequency.value = Number(key.dataset.freq);
          gain.gain.setValueAtTime(0.14, audio.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.38);
          osc.connect(gain);
          gain.connect(audio.destination);
          osc.start();
          osc.stop(audio.currentTime + 0.4);
        } catch { /* ignore */ }
        key.classList.add("playing");
        setTimeout(() => key.classList.remove("playing"), 180);
      });
    });
  }

  // ==========================================
  // APP 7: SETTINGS
  // ==========================================
  function mountSettings(body) {
    body.innerHTML = `
      <div class="settings-group">
        <label>Desktop Wallpaper</label>
        <div class="settings-row">
          <button class="btn-secondary wp-btn" data-wp="wp-aurora">Aurora</button>
          <button class="btn-secondary wp-btn" data-wp="wp-matrix">Matrix</button>
          <button class="btn-secondary wp-btn" data-wp="wp-hawaii">Hawaii</button>
          <button class="btn-secondary wp-btn" data-wp="wp-bliss98">Bliss 98</button>
        </div>
      </div>
      <div class="settings-group">
        <label>Global Site Theme</label>
        <div class="settings-row">
          <button class="btn-secondary th-btn" data-th="dark">🌙 Dark</button>
          <button class="btn-secondary th-btn" data-th="light">☀️ Light</button>
          <button class="btn-secondary th-btn" data-th="hacker">🕶️ Hacker</button>
        </div>
      </div>
      <button class="btn-danger os-settings-exit" style="width:100%;">✕ Exit GoonOS Desktop</button>
    `;
    body.querySelectorAll(".wp-btn").forEach((b) => {
      b.addEventListener("click", () => {
        overlay.classList.remove(activeWallpaper);
        activeWallpaper = b.dataset.wp;
        overlay.classList.add(activeWallpaper);
        API.playSound("duck");
      });
    });
    body.querySelectorAll(".th-btn").forEach((b) => {
      b.addEventListener("click", () => {
        if (b.dataset.th === "dark") {
          document.body.classList.remove("light-mode", "matrix-mode");
          document.getElementById("resetChaosBtn")?.click();
        } else if (b.dataset.th === "light") {
          document.body.classList.remove("matrix-mode");
          document.body.classList.add("light-mode");
        } else {
          document.body.classList.remove("light-mode");
          document.body.classList.add("matrix-mode");
        }
        API.playSound("robot");
      });
    });
    body.querySelector(".os-settings-exit").addEventListener("click", closeOS);
  }

  const MOUNTERS = {
    dino: mountDino,
    snake: mountSnake,
    notepad: mountNotepad,
    calc: mountCalc,
    files: mountFiles,
    piano: mountPiano,
    settings: mountSettings
  };

  function openApp(appId) {
    startMenu.hidden = true;
    if (openWindows.has(appId)) {
      focusWindow(appId);
      return;
    }
    const meta = APP_META[appId];
    const mounter = MOUNTERS[appId];
    if (!meta || !mounter) return;

    const win = document.createElement("div");
    win.className = "os-win";
    const offset = (openWindows.size % 6) * 28;
    win.style.width = `${Math.min(meta.w, window.innerWidth - 28)}px`;
    win.style.left = `${Math.min(Math.max(24, 150 + offset), Math.max(10, window.innerWidth - meta.w - 20))}px`;
    win.style.top = `${Math.min(Math.max(20, 42 + offset), Math.max(20, window.innerHeight - 280))}px`;
    win.innerHTML = `
      <div class="os-win-bar">
        <span class="os-win-title">${meta.title}</span>
        <div class="os-win-controls">
          <button class="os-min" title="Minimize">_</button>
          <button class="os-close" title="Close">✕</button>
        </div>
      </div>
      <div class="os-win-body"></div>
    `;

    const tab = document.createElement("button");
    tab.className = "os-tab active";
    tab.textContent = meta.title.split(" (")[0];
    tab.addEventListener("click", () => focusWindow(appId));

    win.addEventListener("mousedown", () => focusWindow(appId));
    win.querySelector(".os-min").addEventListener("click", (e) => {
      e.stopPropagation();
      win.classList.add("minimized");
      tab.classList.remove("active");
    });
    win.querySelector(".os-close").addEventListener("click", (e) => {
      e.stopPropagation();
      closeApp(appId);
    });

    makeDraggable(win, win.querySelector(".os-win-bar"));
    const cleanup = mounter(win.querySelector(".os-win-body"));

    windowsEl.appendChild(win);
    taskTabsEl.appendChild(tab);
    openWindows.set(appId, { win, tab, cleanup });
    focusWindow(appId);
  }

  // Wire desktop icons & start menu
  document.querySelectorAll(".os-icon, .os-start-app").forEach((btn) => {
    btn.addEventListener("click", () => openApp(btn.dataset.app));
  });
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    startMenu.hidden = !startMenu.hidden;
  });
  overlay.addEventListener("click", (e) => {
    if (!e.target.closest("#osStartMenu") && !e.target.closest("#osStartBtn")) {
      startMenu.hidden = true;
    }
  });
  document.getElementById("osExitBtn").addEventListener("click", closeOS);

  // Header & Arcade launch triggers
  document.getElementById("openOsBtn")?.addEventListener("click", () => openOS());
  document.getElementById("launchDesktopBtn")?.addEventListener("click", () => openOS());
  document.getElementById("launchDinoBtn")?.addEventListener("click", () => openOS("dino"));
  document.getElementById("launchSnakeBtn")?.addEventListener("click", () => openOS("snake"));

  // Escape closes OS overlay
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) {
      closeOS();
    }
  });
})();
