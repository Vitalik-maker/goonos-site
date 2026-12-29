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
    terminal: { title: "💻 GoonTerm.exe", w: 500 },
    radar: { title: "📡 GregRadar.exe", w: 360 },
    miner: { title: "⚡ CoinMiner.exe", w: 350 },
    taskmgr: { title: "📊 TaskMgr.exe", w: 390 },
    ramexe: { title: "💾 DownloadRAM.exe", w: 360 },
    paint: { title: "🎨 PixelPaint.exe", w: 340 },
    dino: { title: "🦖 Chrome Dino (No Wi-Fi Edition)", w: 556 },
    snake: { title: "🐍 Pork Snake (Brisket Edition)", w: 400 },
    notepad: { title: "📝 Manifesto.txt", w: 380 },
    calc: { title: "🧮 VC Valuation Calculator", w: 300 },
    files: { title: "📁 Secret Files Explorer", w: 460 },
    piano: { title: "🎹 Neon Synth Piano", w: 430 },
    settings: { title: "⚙️ GoonOS Settings", w: 360 }
  };

  let zCounter = 10;
  let osBootedOnce = false;
  let activeWallpaper = "wp-aurora";
  const openWindows = new Map(); // appId -> { win, tab, cleanup }
  let activeGameKey = null;
  const gregStatusEl = document.getElementById("osGregStatus");
  const ctxMenu = document.getElementById("osContextMenu");
  const WALLPAPERS = ["wp-aurora", "wp-matrix", "wp-hawaii", "wp-bliss98"];

  // Live clock + wallet + Greg tray updater
  function updateTray() {
    const now = new Date();
    if (clockEl) {
      clockEl.textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    if (walletMiniEl && WALLET && WALLET.get) {
      const w = WALLET.get();
      walletMiniEl.textContent = `🪙 ${Math.floor(w.coins)} • 🥩 ${Math.floor(w.brisket)}`;
    }
    if (gregStatusEl) {
      const active = API.isGameActive && API.isGameActive();
      gregStatusEl.classList.toggle("active", !!active);
      gregStatusEl.textContent = active ? `🔴 Greg W${API.getGameWave()}` : "🟢 Calm";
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
  // APP 5: SECRET FILES EXPLORER (Runnable .exes!)
  // ==========================================
  function mountFiles(body) {
    let coinsClaimed = localStorage.getItem("goonos_free_coins_exe") === "1";
    const files = [
      { id: "brisket", icon: "🥩", name: "brisket_secret.txt", text: "TOP SECRET (Mark Pork):\nSmoke at 225°F with post oak.\nWrap in butcher paper at 165°F.\nRest 2 hours before Congress hearing." },
      { id: "greg", icon: "😈", name: "greg_weakness.md", text: "# Greg Vulnerability Report\n- Weak to 203°F Brisket Bait\n- Hates cyan Forcefield Shield\n- Panics when Pork Boy parries his thrown cards" },
      { id: "kevin", icon: "📄", name: "kevin_apology.txt", text: "Dear Team,\nI am sorry for putting CSS inside the office microwave and typing 'y' on line 1.\n— Intern Kevin" },
      { id: "exe", icon: "🪙", name: "free_coins.exe", text: "Executing totally legitimate VC grant binary…" },
      { id: "ram", icon: "💾", name: "download_ram.exe", runApp: "ramexe" },
      { id: "miner", icon: "⚡", name: "coin_miner.exe", runApp: "miner" },
      { id: "radar", icon: "📡", name: "greg_radar.exe", runApp: "radar" },
      { id: "term", icon: "💻", name: "goon_term.exe", runApp: "terminal" },
      { id: "repair", icon: "🛠️", name: "repair_site.exe", action: "repair" },
      { id: "math", icon: "📊", name: "valuation_math.xlsx", text: "Revenue: $0.00\nAI Buzzwords: 14\nVibe Multiplier: 42,069x\nFinal Valuation: $1.2 Trillion (Probably)" },
      { id: "blink", icon: "👁️", name: "blink_schedule.cfg", text: "mode=VERTICAL_HUMAN\ninterval_ms=4200\nsunscreen_spf=9999\nhydration_check=ON" }
    ];
    body.innerHTML = `
      <div class="explorer-grid">
        ${files.map((f) => `<button class="explorer-file" data-fid="${f.id}"><span>${f.icon}</span><small>${f.name}</small></button>`).join("")}
      </div>
      <div class="explorer-preview">Select a file above to read or execute it! (.exe binaries actually run!)</div>
    `;
    const preview = body.querySelector(".explorer-preview");
    body.querySelectorAll(".explorer-file").forEach((btn) => {
      btn.addEventListener("click", () => {
        body.querySelectorAll(".explorer-file").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = files.find((x) => x.id === btn.dataset.fid);
        if (!f) return;
        if (f.runApp) {
          openApp(f.runApp);
          preview.textContent = `▶ Launched ${f.name}!`;
          return;
        }
        if (f.action === "repair") {
          const rebuilt = repairEntireSite();
          preview.textContent = `✅ repair_site.exe completed! Restored fires/ice/chaos & rebuilt ${rebuilt} shattered card(s).`;
          return;
        }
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
          window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "free_coins" } }));
          return;
        }
        API.playSound("duck");
        preview.textContent = f.text;
      });
    });
  }

  function repairEntireSite() {
    API.repairAllDamage();
    const rebuilt = API.rebuildAllShattered ? API.rebuildAllShattered() : 0;
    if (API.healSite) API.healSite(40);
    if (window.GoonGregAI && window.GoonGregAI.clearAllIllusions) window.GoonGregAI.clearAllIllusions();
    document.body.classList.remove("tilt-mode", "drunk-mode", "upside-down", "mirror-mode", "blur-mode", "shrink-mode");
    document.querySelectorAll(".glitch-card").forEach((el) => el.classList.remove("glitch-card"));
    API.playSound("chaching");
    API.launchConfetti(35);
    API.showToast(`🛠️ Site repaired! (+40 HP, ${rebuilt} card(s) rebuilt)`);
    return rebuilt;
  }

  // ==========================================
  // APP 8: GOONTERM.EXE (Interactive Terminal)
  // ==========================================
  let termMineCd = 0;
  let termSudoCd = 0;
  const EXTRA_TERM_CMDS = {};
  const RUN_ALIASES = {
    terminal: "terminal", goonterm: "terminal", "goonterm.exe": "terminal", "goon_term.exe": "terminal",
    miner: "miner", coinminer: "miner", "coinminer.exe": "miner", "coin_miner.exe": "miner",
    radar: "radar", gregradar: "radar", "gregradar.exe": "radar", "greg_radar.exe": "radar",
    taskmgr: "taskmgr", "taskmgr.exe": "taskmgr",
    ramexe: "ramexe", ram: "ramexe", "ram.exe": "ramexe", "downloadram.exe": "ramexe", "download_ram.exe": "ramexe",
    paint: "paint", pixelpaint: "paint", "paint.exe": "paint", "pixelpaint.exe": "paint",
    dino: "dino", snake: "snake", files: "files", notepad: "notepad", calc: "calc", piano: "piano", settings: "settings"
  };

  function mountTerminal(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "terminal" } }));
    const quick = ["help", "status", "repair", "greg zap", "greg status", "mine", "porkboy", "run ram.exe"];
    body.innerHTML = `
      <div class="term-output"></div>
      <div class="term-input-row">
        <span class="term-prompt">root@goonos:~$</span>
        <input class="term-input" type="text" placeholder="Type a command (try: help, repair, greg status)" autocomplete="off" />
      </div>
      <div class="term-chips">
        ${quick.map((q) => `<button data-cmd="${q}">${q}</button>`).join("")}
      </div>
    `;
    const out = body.querySelector(".term-output");
    const inp = body.querySelector(".term-input");
    const hist = [];
    let hIdx = -1;

    function print(text, cls = "") {
      const div = document.createElement("div");
      if (cls) div.className = cls;
      div.textContent = text;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    }

    print("GoonTerm.exe v99.4 — Zero Real Kernel Detected.", "term-line-sys");
    print("Type 'help' for commands affecting Greg, repairs, wallet & apps.", "term-line-sys");

    function execCmd(raw) {
      const line = (raw || "").trim();
      if (!line) return;
      hist.push(line);
      hIdx = hist.length;
      print(`> ${line}`);
      window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "term_cmd", cmd: line } }));

      const parts = line.toLowerCase().split(/\s+/);
      const cmd = parts[0];
      const arg = parts[1] || "";

      if (cmd === "clear") { out.innerHTML = ""; return; }
      if (cmd === "exit") { closeOS(); return; }

      if (cmd === "help") {
        print("COMMANDS:\n  help                    Show command list\n  status                  Full live site & boss report\n  repair                  Fix all damage, fires & shattered cards\n  greg status             Greg HP, wave, plan & threats\n  greg spawn [n]          Respawn Greg (unlocked after DNP!)\n  greg zap | bonk         Orbital zap Greg (-45 HP)\n  greg heal               Heal Greg (+30 HP)\n  greg bait | calm        Distract Greg 4s (10 Brisket)\n  greg clear              Wipe illusions & disarm all traps\n  greg minion | trap      Force spawn Pyro Imp or Trap\n  greg stop               Dismiss Greg\n  porkboy                 Summon Pork Boy or show status\n  stock pump | dump       Move $GOON +$120 / -$100\n  wallet                  Show 4 currencies\n  mine                    Quick mine +15 GoonCoins (10s cd)\n  theme dark|light|hacker|matrix\n  run <app.exe>           Launch app (miner, radar, taskmgr, ram.exe, paint, dino, snake)\n  sudo make-me-billionaire +$50B valuation (15s cd)\n  clear | exit", "term-line-ok");
        return;
      }

      if (cmd === "status") {
        const w = WALLET ? WALLET.get() : { coins: 0, brisket: 0, equity: 0, shards: 0 };
        const shp = API.getSiteHp ? API.getSiteHp() : { hp: 100, max: 100 };
        const stk = API.getStockPrice ? Math.round(API.getStockPrice()) : 0;
        const lv = window.GoonPorkBoy && window.GoonPorkBoy.getLevel ? window.GoonPorkBoy.getLevel() : 1;
        const sum = window.GoonGregAI ? window.GoonGregAI.getThreatSummary() : { plan: "Dormant", minions: 0, illusions: 0, traps: 0 };
        print(`Site HP: ${Math.round(shp.hp)}/${shp.max} | $GOON: $${stk} | Pork Boy: Lv.${lv}\nWallet: ${Math.floor(w.coins)}🪙 ${Math.floor(w.brisket)}🥩 ${Math.floor(w.equity)}💎 ${Math.floor(w.shards)}🔥\nGreg: ${API.isGameActive() ? `ACTIVE Wave ${API.getGameWave()} — Plan: ${sum.plan}` : "Offline"} (M:${sum.minions} I:${sum.illusions} T:${sum.traps})`, "term-line-sys");
        return;
      }

      if (cmd === "repair") {
        const n = repairEntireSite();
        print(`✅ Repaired DOM, healed +40 Site HP, cleared illusions & rebuilt ${n} shattered card(s).`, "term-line-ok");
        return;
      }

      if (cmd === "wallet") {
        const w = WALLET ? WALLET.get() : { coins: 0, brisket: 0, equity: 0, shards: 0 };
        print(`🪙 Coins: ${Math.floor(w.coins)} | 🥩 Brisket: ${Math.floor(w.brisket)} | 💎 Equity: ${Math.floor(w.equity)} | 🔥 Shards: ${Math.floor(w.shards)}`, "term-line-ok");
        return;
      }

      if (cmd === "mine") {
        const now = Date.now();
        if (now < termMineCd) { print(`⏳ Cooldown ${Math.ceil((termMineCd - now) / 1000)}s.`, "term-line-err"); return; }
        termMineCd = now + 10000;
        if (WALLET) WALLET.add("coins", 15);
        API.playSound("chaching");
        print("⛏️ Block mined! Deposited +15 🪙 GoonCoins.", "term-line-ok");
        return;
      }

      if (cmd === "sudo" && line.toLowerCase().includes("billionaire")) {
        const now = Date.now();
        if (now < termSudoCd) { print(`⏳ SEC watching! Wait ${Math.ceil((termSudoCd - now) / 1000)}s.`, "term-line-err"); return; }
        termSudoCd = now + 15000;
        API.updateValuation(50);
        API.launchConfetti(60);
        API.playSound("win");
        print("💎 SUDO ACCEPTED: +$50B imaginary valuation!", "term-line-ok");
        return;
      }

      if (cmd === "stock") {
        if (arg === "pump") { API.pushStock(120, "💻 GoonTerm pumped $GOON!"); print("📈 $GOON pumped +$120!", "term-line-ok"); }
        else if (arg === "dump") { API.pushStock(-100, "💻 GoonTerm dumped $GOON!"); print("📉 $GOON dumped -$100!", "term-line-err"); }
        else print("Usage: stock pump | stock dump", "term-line-err");
        return;
      }

      if (cmd === "theme") {
        document.body.classList.remove("light-mode", "matrix-mode");
        if (arg === "dark") { document.getElementById("resetChaosBtn")?.click(); print("🌙 Dark Mode restored.", "term-line-ok"); }
        else if (arg === "light") { document.body.classList.add("light-mode"); print("☀️ Light Mode ON.", "term-line-ok"); }
        else if (arg === "hacker" || arg === "matrix") { document.body.classList.add("matrix-mode"); print("🕶️ Matrix Hacker Mode ON.", "term-line-ok"); }
        else print("Usage: theme dark | light | hacker | matrix", "term-line-err");
        return;
      }

      if (cmd === "run") {
        const target = RUN_ALIASES[arg];
        if (!target) { print(`Unknown app '${arg}'. Try: miner, radar, taskmgr, ram.exe, paint, dino, snake`, "term-line-err"); return; }
        openApp(target);
        print(`▶ Launched ${APP_META[target].title}`, "term-line-ok");
        return;
      }

      if (cmd === "porkboy") {
        const btn = document.getElementById("callPorkBoyBtn");
        if (btn && !btn.hidden && API.isGameActive()) {
          btn.click();
          print("🦸 Deployed Pork Boy!", "term-line-ok");
        } else {
          print("Ask Mark Pork AI to 'Summon Pork Boy' first (or start a Greg battle).", "term-line-sys");
        }
        return;
      }

      if (cmd === "greg") {
        if (arg === "status") {
          const sum = window.GoonGregAI ? window.GoonGregAI.getThreatSummary() : { plan: "Dormant", minions: 0, illusions: 0, traps: 0 };
          const ghp = API.getGregHp ? API.getGregHp() : { hp: 0, max: 100 };
          print(API.isGameActive()
            ? `Greg Wave ${API.getGameWave()} | HP: ${Math.round(ghp.hp)}/${ghp.max} | Plan: ${sum.plan} | Minions: ${sum.minions} | Illusions: ${sum.illusions} | Traps: ${sum.traps}`
            : `Greg is offline. Respawn unlocked: ${API.isGregUnlocked && API.isGregUnlocked() ? "YES" : "NO (press DO NOT PRESS once)"}`, "term-line-sys");
          return;
        }
        if (arg === "spawn") {
          if (!API.isGregUnlocked || !API.isGregUnlocked()) {
            print("🔒 Locked! Complete the DO NOT PRESS gauntlet once first.", "term-line-err");
            return;
          }
          const w = Number(parts[2]);
          closeOS();
          API.rebuildAllShattered();
          API.startGregGame(false, Number.isFinite(w) && w >= 1 ? Math.floor(w) : null);
          return;
        }
        if (!API.isGameActive()) {
          print("Greg isn't active right now. Try 'greg spawn' (after unlocking).", "term-line-err");
          return;
        }
        if (arg === "zap" || arg === "bonk") { API.hitGreg(45, "💻 SUDO ZAP!", "#38bdf8"); API.playSound("laser"); print("⚡ Zapped Greg for 45 DMG!", "term-line-ok"); return; }
        if (arg === "heal") { if (API.healGreg) API.healGreg(30, "TERM HEAL"); print("💚 Healed Greg +30 HP (why?!).", "term-line-err"); return; }
        if (arg === "bait" || arg === "calm") {
          if (!WALLET || !WALLET.spend("brisket", 10)) { print("Need 10 🥩 Brisket!", "term-line-err"); return; }
          API.distractGreg(4000);
          print("🥩 Greg distracted for 4 seconds!", "term-line-ok");
          return;
        }
        if (arg === "clear") {
          let i = 0; let t = 0;
          if (window.GoonGregAI) {
            i = window.GoonGregAI.clearAllIllusions();
            while (window.GoonGregAI.disarmOneTrap()) t += 1;
          }
          print(`🧹 Cleared ${i} illusion(s) & disarmed ${t} trap(s)!`, "term-line-ok");
          return;
        }
        if (arg === "minion") {
          const valid = window.GoonGregAI && window.GoonGregAI.getAllMinionKinds
            ? window.GoonGregAI.getAllMinionKinds()
            : ["pyro", "sab", "heal", "frost", "bomber", "vamp", "nullbot"];
          const req = valid.includes(parts[2]) ? parts[2] : valid[Math.floor(Math.random() * valid.length)];
          if (window.GoonGregAI) window.GoonGregAI.spawnMinion(req);
          print(`👾 Spawned '${req}' minion! (types: ${valid.join(", ")})`, "term-line-err");
          return;
        }
        if (arg === "trap") {
          if (window.GoonGregAI) window.GoonGregAI.spawnGregTrapElement();
          print("🤡 Spawned a deceptive trap button!", "term-line-err");
          return;
        }
        if (arg === "stop") { if (API.stopGregGame) API.stopGregGame(); print("🛑 Greg dismissed.", "term-line-ok"); return; }
        print("Usage: greg status|spawn [n]|zap|heal|bait|clear|minion|trap|stop", "term-line-err");
        return;
      }

      if (EXTRA_TERM_CMDS[cmd]) {
        EXTRA_TERM_CMDS[cmd]({ args: parts.slice(1), raw: line, print, openApp, closeOS, API, WALLET });
        return;
      }

      print(`Command not found: '${cmd}'. Type 'help'.`, "term-line-err");
    }

    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        execCmd(inp.value);
        inp.value = "";
      } else if (e.key === "ArrowUp" && hist.length) {
        hIdx = Math.max(0, hIdx - 1);
        inp.value = hist[hIdx];
      } else if (e.key === "ArrowDown" && hist.length) {
        hIdx = Math.min(hist.length, hIdx + 1);
        inp.value = hist[hIdx] || "";
      }
    });
    body.querySelectorAll(".term-chips button").forEach((b) => {
      b.addEventListener("click", () => execCmd(b.dataset.cmd));
    });
    setTimeout(() => inp.focus(), 60);
  }

  // ==========================================
  // APP 9: COINMINER.EXE
  // ==========================================
  function mountMiner(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "miner" } }));
    let prog = 0;
    let pending = 0;
    let heat = 22;
    let auto = false;

    body.innerHTML = `
      <div class="miner-box">
        <div class="miner-stats">
          <div><small>Pending</small><strong class="m-pend">0 🪙</strong></div>
          <div><small>Hash</small><strong class="m-pct">0%</strong></div>
          <div><small>Heat</small><strong class="m-temp">22°C</strong></div>
        </div>
        <div class="miner-bar"><div class="miner-fill" style="width:0%"></div></div>
        <div class="miner-bar"><div class="miner-temp-fill" style="width:22%"></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="btn-primary m-mine">⛏️ Mine Block</button>
          <button class="btn-secondary m-auto">🤖 Auto: OFF</button>
          <button class="btn-ghost m-cool">❄️ Cool Fan</button>
          <button class="btn-primary m-cash">💸 Withdraw</button>
        </div>
      </div>
    `;
    const pendEl = body.querySelector(".m-pend");
    const pctEl = body.querySelector(".m-pct");
    const tempEl = body.querySelector(".m-temp");
    const fill = body.querySelector(".miner-fill");
    const tFill = body.querySelector(".miner-temp-fill");
    const autoBtn = body.querySelector(".m-auto");

    function render() {
      pendEl.textContent = `${pending} 🪙`;
      pctEl.textContent = `${prog}%`;
      tempEl.textContent = `${Math.round(heat)}°C`;
      fill.style.width = `${prog}%`;
      tFill.style.width = `${Math.min(100, heat)}%`;
    }

    function mineStep(amt = 28) {
      if (heat >= 95) { API.showToast("🔥 CoinMiner overheating! Hit ❄️ Cool Fan!"); return; }
      prog += amt;
      heat = Math.min(100, heat + 6);
      if (prog >= 100) {
        prog = 0;
        pending += 8;
        API.playSound("chaching");
      }
      render();
    }

    body.querySelector(".m-mine").addEventListener("click", () => mineStep(34));
    body.querySelector(".m-cool").addEventListener("click", () => {
      heat = Math.max(20, heat - 28);
      API.playSound("duck");
      render();
    });
    autoBtn.addEventListener("click", () => {
      auto = !auto;
      autoBtn.textContent = `🤖 Auto: ${auto ? "ON" : "OFF"}`;
    });
    body.querySelector(".m-cash").addEventListener("click", () => {
      if (pending <= 0) return;
      if (WALLET) WALLET.add("coins", pending);
      API.launchConfetti(30);
      API.playSound("win");
      API.showToast(`💸 Withdrew +${pending} 🪙 from CoinMiner.exe!`);
      pending = 0;
      render();
    });

    const iv = setInterval(() => {
      if (auto && heat < 90) mineStep(18);
      else heat = Math.max(20, heat - 2.5);
      render();
    }, 650);

    return () => clearInterval(iv);
  }

  // ==========================================
  // APP 10: GREGRADAR.EXE (Live Sonar Canvas)
  // ==========================================
  function mountRadar(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "radar" } }));
    body.innerHTML = `
      <canvas class="radar-canvas" width="320" height="200"></canvas>
      <div class="radar-actions">
        <button class="btn-primary r-zap">⚡ Orbital Zap</button>
        <button class="btn-secondary r-disarm">✂️ Disarm Traps</button>
        <button class="btn-secondary r-clear">🧹 Clear Illusions</button>
        <button class="btn-ghost r-repair">🛠️ Repair Site</button>
        <button class="btn-danger r-respawn" style="flex:1 1 100%;">⚔️ Respawn Greg</button>
      </div>
    `;
    const canvas = body.querySelector(".radar-canvas");
    const ctx = canvas.getContext("2d");
    let angle = 0;
    let rafId = null;

    function drawBlip(x, y, color, label) {
      const bx = 30 + (x / Math.max(1, window.innerWidth)) * (canvas.width - 60);
      const by = 24 + (y / Math.max(1, window.innerHeight)) * (canvas.height - 48);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "bold 9px monospace";
      ctx.fillText(label, bx + 7, by + 3);
    }

    function loop() {
      ctx.fillStyle = "rgba(2, 11, 6, 0.35)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      ctx.strokeStyle = "rgba(74, 222, 128, 0.25)";
      ctx.lineWidth = 1;
      [32, 64, 92].forEach((r) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      });

      angle += 0.045;
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * 95, cy + Math.sin(angle) * 95);
      ctx.stroke();

      if (API.isGameActive()) {
        const gr = API.getGregRect();
        drawBlip(gr.left + gr.width / 2, gr.top + gr.height / 2, "#ef4444", "GREG");
      }
      document.querySelectorAll(".greg-minion").forEach((el) => {
        const r = el.getBoundingClientRect();
        drawBlip(r.left + r.width / 2, r.top + r.height / 2, "#f97316", "IMP");
      });
      document.querySelectorAll(".greg-illusion").forEach((el) => {
        const r = el.getBoundingClientRect();
        drawBlip(r.left + r.width / 2, r.top + r.height / 2, "#c084fc", "FAKE");
      });
      document.querySelectorAll(".greg-trap-el").forEach((el) => {
        const r = el.getBoundingClientRect();
        drawBlip(r.left + r.width / 2, r.top + r.height / 2, "#facc15", "TRAP");
      });
      if (window.GoonPorkBoy && window.GoonPorkBoy.isActive()) {
        const pr = window.GoonPorkBoy.getRect();
        drawBlip(pr.left + pr.width / 2, pr.top + pr.height / 2, "#38bdf8", "PORK");
      }

      rafId = requestAnimationFrame(loop);
    }
    loop();

    body.querySelector(".r-zap").addEventListener("click", () => {
      if (!API.isGameActive()) { API.showToast("No Greg signal detected."); return; }
      API.hitGreg(35, "📡 RADAR ZAP!", "#4ade80");
    });
    body.querySelector(".r-disarm").addEventListener("click", () => {
      let c = 0;
      if (window.GoonGregAI) while (window.GoonGregAI.disarmOneTrap()) c += 1;
      API.showToast(c ? `✂️ Disarmed ${c} trap(s)!` : "No active traps.");
    });
    body.querySelector(".r-clear").addEventListener("click", () => {
      const c = window.GoonGregAI ? window.GoonGregAI.clearAllIllusions() : 0;
      API.showToast(c ? `🧹 Wiped ${c} illusion(s)!` : "No illusions active.");
    });
    body.querySelector(".r-repair").addEventListener("click", repairEntireSite);
    body.querySelector(".r-respawn").addEventListener("click", () => {
      if (!API.isGregUnlocked || !API.isGregUnlocked()) {
        API.showToast("🔒 Complete DO NOT PRESS once first to unlock Respawn Greg!");
        return;
      }
      closeOS();
      API.rebuildAllShattered();
      API.startGregGame(false);
    });

    return () => cancelAnimationFrame(rafId);
  }

  // ==========================================
  // APP 11: TASKMGR.EXE
  // ==========================================
  function mountTaskMgr(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "taskmgr" } }));
    body.innerHTML = `<div class="tm-list"></div>`;
    const list = body.querySelector(".tm-list");

    function render() {
      const rows = [];
      if (API.isGameActive()) rows.push({ name: "greg_boss.exe", info: `Wave ${API.getGameWave()} • High CPU`, kill: () => API.stopGregGame && API.stopGregGame() });
      const fires = document.querySelectorAll(".on-fire").length;
      if (fires > 0) rows.push({ name: "burning_divs.sys", info: `${fires} card(s) on fire`, kill: repairEntireSite });
      const traps = document.querySelectorAll(".greg-trap-el").length;
      if (traps > 0) rows.push({ name: "greg_traps.svc", info: `${traps} deceptive button(s)`, kill: () => { if (window.GoonGregAI) while (window.GoonGregAI.disarmOneTrap()) {} } });
      const popups = document.getElementById("prankLayer")?.children.length || 0;
      if (popups > 0) rows.push({ name: "prank_popups.svc", info: `${popups} floating popup(s)`, kill: () => API.clearPopups() });
      openWindows.forEach((_v, k) => {
        if (k === "taskmgr") return;
        rows.push({ name: `${k}.app`, info: "GoonOS Window", kill: () => closeApp(k) });
      });
      if (rows.length === 0) rows.push({ name: "idle_vibes.dll", info: "0% CPU • All calm", kill: null });

      list.innerHTML = rows.map((r, i) => `
        <div class="tm-row">
          <div><strong>${r.name}</strong><small>${r.info}</small></div>
          ${r.kill ? `<button class="tm-kill" data-i="${i}">End Task</button>` : `<span style="color:#4ade80;font-size:0.7rem;">OK</span>`}
        </div>
      `).join("");
      list.querySelectorAll(".tm-kill").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = rows[Number(btn.dataset.i)];
          if (item && item.kill) { item.kill(); API.playSound("duck"); render(); }
        });
      });
    }

    render();
    const iv = setInterval(render, 1200);
    return () => clearInterval(iv);
  }

  // ==========================================
  // APP 12: DOWNLOADRAM.EXE
  // ==========================================
  function mountRamExe(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "ramexe" } }));
    body.innerHTML = `
      <p style="margin:0;font-size:0.82rem;color:#cbd5e1;">Download <strong>128GB DDR9 Imaginary RAM</strong> straight into your browser vibes.</p>
      <div class="ram-prog"><div class="ram-fill" style="width:0%"></div></div>
      <div class="ram-log">&gt; Ready to download suspiciously fast memory…</div>
      <button class="btn-primary full-btn ram-go" style="margin-top:8px;">💾 Install 128GB RAM</button>
    `;
    const fill = body.querySelector(".ram-fill");
    const log = body.querySelector(".ram-log");
    const go = body.querySelector(".ram-go");
    const STEPS = [
      "Contacting Mark Pork's RAM farm…",
      "Bypassing physics & motherboard slots…",
      "Sprinkling RGB lighting directly onto CSS…",
      "Blaming Intern Kevin for checksum warning…",
      "SUCCESS! 128GB Imaginary RAM installed!"
    ];
    let iv = null;

    go.addEventListener("click", () => {
      if (iv) return;
      go.disabled = true;
      let pct = 0;
      let sIdx = 0;
      log.textContent = "> Initializing installer…\n";
      iv = setInterval(() => {
        pct = Math.min(100, pct + 10);
        fill.style.width = `${pct}%`;
        if (pct % 20 === 0 && sIdx < STEPS.length) {
          log.textContent += `> ${STEPS[sIdx++]}\n`;
          log.scrollTop = log.scrollHeight;
        }
        if (pct >= 100) {
          clearInterval(iv);
          iv = null;
          go.disabled = false;
          go.textContent = "💾 Reinstall More Vibes";
          const first = localStorage.getItem("goonos_ram_installed") !== "1";
          if (first) {
            try { localStorage.setItem("goonos_ram_installed", "1"); } catch { /* ignore */ }
            if (WALLET) WALLET.add("coins", 35);
            API.updateValuation(25);
            API.showToast("💾 Installed! +35 🪙 GoonCoins & +$25B valuation!");
          } else {
            API.updateValuation(10);
            API.showToast("💾 Downloaded extra vibes! (+$10B valuation)");
          }
          API.playSound("win");
          API.launchConfetti(50);
        }
      }, 220);
    });

    return () => { if (iv) clearInterval(iv); };
  }

  // ==========================================
  // APP 13: PIXELPAINT.EXE (16x16 NFT Studio)
  // ==========================================
  function mountPaint(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "paint" } }));
    const COLORS = ["#a8ff35", "#38bdf8", "#c084fc", "#facc15", "#f97316", "#ef4444", "#ffffff", "#020617"];
    let color = COLORS[0];
    let painting = false;
    let sharedOnce = false;

    body.innerHTML = `
      <div class="paint-palette">
        ${COLORS.map((c, i) => `<button class="paint-swatch ${i === 0 ? "active" : ""}" data-c="${c}" style="background:${c}" title="${c === "#020617" ? "Eraser" : c}"></button>`).join("")}
      </div>
      <div class="paint-grid"></div>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button class="btn-ghost p-clear">🧹 Clear</button>
        <button class="btn-primary p-share" style="flex:1;">📢 Share Art to Slack</button>
      </div>
    `;
    const grid = body.querySelector(".paint-grid");
    for (let i = 0; i < 256; i++) {
      const cell = document.createElement("div");
      cell.className = "paint-cell";
      cell.addEventListener("mousedown", () => { painting = true; cell.style.background = color; });
      cell.addEventListener("mouseenter", () => { if (painting) cell.style.background = color; });
      grid.appendChild(cell);
    }
    const stopPaint = () => { painting = false; };
    window.addEventListener("mouseup", stopPaint);

    body.querySelectorAll(".paint-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        body.querySelectorAll(".paint-swatch").forEach((s) => s.classList.remove("active"));
        sw.classList.add("active");
        color = sw.dataset.c;
      });
    });
    body.querySelector(".p-clear").addEventListener("click", () => {
      grid.querySelectorAll(".paint-cell").forEach((c) => { c.style.background = "#020617"; });
    });
    body.querySelector(".p-share").addEventListener("click", () => {
      const painted = [...grid.querySelectorAll(".paint-cell")].filter((c) => c.style.background && c.style.background !== "rgb(2, 6, 23)").length;
      if (API.addSlackMessage) {
        API.addSlackMessage(window.GoonFounderName || "Founder", "🎨", "#a8ff35", `Just minted a ${painted}-pixel masterpiece in PixelPaint.exe! Asking $4.2M.`);
      }
      if (!sharedOnce && WALLET) { sharedOnce = true; WALLET.add("coins", 10); }
      API.playSound("chaching");
      API.showToast("🎨 Shared your pixel art to 3AM Slack!");
    });

    return () => window.removeEventListener("mouseup", stopPaint);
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
    terminal: mountTerminal,
    radar: mountRadar,
    miner: mountMiner,
    taskmgr: mountTaskMgr,
    ramexe: mountRamExe,
    paint: mountPaint,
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
          <button class="os-max" title="Maximize">□</button>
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
    win.querySelector(".os-max").addEventListener("click", (e) => {
      e.stopPropagation();
      win.classList.toggle("maximized");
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
    if (ctxMenu && !e.target.closest("#osContextMenu")) {
      ctxMenu.hidden = true;
    }
  });
  overlay.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".os-win") || e.target.closest(".os-taskbar") || e.target.closest("#osStartMenu")) return;
    e.preventDefault();
    if (!ctxMenu) return;
    ctxMenu.style.left = `${Math.min(e.clientX, window.innerWidth - 205)}px`;
    ctxMenu.style.top = `${Math.min(e.clientY, window.innerHeight - 210)}px`;
    ctxMenu.hidden = false;
  });
  ctxMenu?.querySelectorAll("button").forEach((b) => {
    b.addEventListener("click", () => {
      ctxMenu.hidden = true;
      const act = b.dataset.ctx;
      if (act === "terminal") openApp("terminal");
      else if (act === "repair") repairEntireSite();
      else if (act === "wallpaper") {
        overlay.classList.remove(activeWallpaper);
        activeWallpaper = WALLPAPERS[(WALLPAPERS.indexOf(activeWallpaper) + 1) % WALLPAPERS.length];
        overlay.classList.add(activeWallpaper);
        API.playSound("duck");
      } else if (act === "cascade") {
        let idx = 0;
        openWindows.forEach((entry) => {
          entry.win.classList.remove("maximized", "minimized");
          entry.win.style.left = `${120 + idx * 28}px`;
          entry.win.style.top = `${36 + idx * 28}px`;
          idx += 1;
        });
      } else if (act === "exit") closeOS();
    });
  });
  document.getElementById("osExitBtn").addEventListener("click", closeOS);
  document.getElementById("osQuickTermBtn")?.addEventListener("click", () => openApp("terminal"));

  // Header & Arcade launch triggers
  document.getElementById("openOsBtn")?.addEventListener("click", () => openOS());
  document.getElementById("launchDesktopBtn")?.addEventListener("click", () => openOS());
  document.getElementById("launchDinoBtn")?.addEventListener("click", () => openOS("dino"));
  document.getElementById("launchSnakeBtn")?.addEventListener("click", () => openOS("snake"));
  document.getElementById("launchTermBtn")?.addEventListener("click", () => openOS("terminal"));
  document.getElementById("launchTycoonBtn")?.addEventListener("click", () => openOS("tycoon"));

  // Escape closes OS overlay
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) {
      closeOS();
    }
  });

  window.GoonOS = {
    registerApp: (id, meta, mounter) => {
      APP_META[id] = meta;
      MOUNTERS[id] = mounter;
    },
    addRunAlias: (alias, appId) => {
      RUN_ALIASES[alias.toLowerCase()] = appId;
    },
    registerTerminalCommand: (name, fn) => {
      if (name && typeof fn === "function") EXTRA_TERM_CMDS[name.toLowerCase()] = fn;
    },
    getAppMeta: () => ({ ...APP_META }),
    openOS,
    openApp,
    closeOS,
    isOpen: () => !overlay.hidden
  };
})();
