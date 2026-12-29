// ==========================================
// GoonOS™ os-games.js — Pillar 4a
// 3 Full Playable Canvas Games inside GoonOS:
// FlappyPork.exe, BrickBreaker.exe, SpaceVCs.exe
// ==========================================

(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  let arcadeGoldMult = 1;
  if (window.GoonShop && window.GoonShop.registerUpgrades) {
    window.GoonShop.registerUpgrades({
      arcade_gold: {
        cost: { coins: 175, brisket: 15 },
        reusable: false,
        apply: () => { arcadeGoldMult = 2; },
        msg: "🕹️ Golden Quarters active! FlappyPork, BrickBreaker & SpaceVCs pay 2× Coins!"
      }
    });
  }

  function payCoins(amount) {
    const total = Math.max(0, Math.round(amount * arcadeGoldMult));
    if (WALLET && total > 0) WALLET.add("coins", total);
    return total;
  }

  // ==========================================
  // 1. FLAPPYPORK.EXE
  // ==========================================
  function mountFlappy(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "flappy" } }));
    const BEST_KEY = "goonos_flappy_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;

    body.innerHTML = `
      <div class="osg-shell osg-flappy">
        <div class="osg-hud">
          <div class="osg-hud-stats">
            <span>Score: <strong class="fp-score">0</strong></span>
            <span>Best: <strong class="osg-badge-best fp-best">${best}</strong></span>
            <span>🪙 Earned: <strong class="fp-coins">0</strong></span>
          </div>
          <button class="osg-btn-sec fp-restart">↻ Restart</button>
        </div>
        <div class="osg-stage">
          <canvas class="osg-canvas fp-canvas" width="460" height="320"></canvas>
          <div class="osg-overlay-msg fp-overlay">
            <h3>🐦 FlappyPork.exe</h3>
            <p>Dodge Congress microphones &amp; giant SPF sunscreen bottles. Collect floating brisket icons for bonus Coins!</p>
            <button class="osg-btn fp-start">▶ FLY PORK</button>
          </div>
        </div>
        <div class="osg-controls-row">
          <span><span class="osg-key">Space</span> / <span class="osg-key">↑</span> / Click to flap</span>
          <span class="osg-reward-tag">+3 🪙/pipe • 15+ unlocks trophy!</span>
        </div>
      </div>
    `;

    const canvas = body.querySelector(".fp-canvas");
    const ctx = canvas.getContext("2d");
    const overlay = body.querySelector(".fp-overlay");
    const scoreEl = body.querySelector(".fp-score");
    const bestEl = body.querySelector(".fp-best");
    const coinsEl = body.querySelector(".fp-coins");

    const W = canvas.width;
    const H = canvas.height;
    let rafId = null;
    let alive = true;
    let state = "idle"; // idle | play | over
    let score = 0;
    let runCoins = 0;
    let frame = 0;
    let bird = { x: 105, y: 150, vy: 0, r: 15, tilt: 0 };
    let pipes = [];
    let pickups = [];
    let clouds = [
      { x: 60, y: 50, s: 1 },
      { x: 240, y: 92, s: 0.7 },
      { x: 390, y: 42, s: 1.15 }
    ];

    function resetGame() {
      score = 0;
      runCoins = 0;
      frame = 0;
      bird = { x: 105, y: 150, vy: 0, r: 15, tilt: 0 };
      pipes = [];
      pickups = [];
      scoreEl.textContent = "0";
      coinsEl.textContent = "0";
    }

    function startGame() {
      resetGame();
      state = "play";
      overlay.hidden = true;
      flap();
      API.playSound("levelup");
    }

    function gameOver() {
      if (state === "over") return;
      state = "over";
      API.playSound("trombone");
      const paid = payCoins(score * 3 + runCoins);
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
      }
      if (score >= 15) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "flappy_15", score } }));
      overlay.querySelector("h3").textContent = "💥 Subpoenaed by Congress!";
      overlay.querySelector("p").textContent = `Score: ${score} (Best: ${best}) • Earned +${paid} 🪙 GoonCoins!`;
      overlay.querySelector(".fp-start").textContent = "↻ Fly Again";
      overlay.hidden = false;
    }

    function flap() {
      if (state !== "play") return;
      bird.vy = -5.7;
      API.playSound("boing");
    }

    function spawnPipe() {
      const gap = Math.max(92, 118 - Math.min(26, score * 1.1));
      const topH = 44 + Math.random() * (H - gap - 108);
      const kind = Math.random() < 0.5 ? "mic" : "spf";
      pipes.push({ x: W + 20, topH, gap, w: 46, passed: false, kind });
      if (Math.random() < 0.6) {
        pickups.push({ x: W + 43, y: topH + gap / 2 + (Math.random() - 0.5) * 28, taken: false });
      }
    }

    function drawPipe(p) {
      const colMain = p.kind === "mic" ? "#334155" : "#fef3c7";
      const colEdge = p.kind === "mic" ? "#94a3b8" : "#f59e0b";
      // Top obstacle
      ctx.fillStyle = colMain;
      ctx.strokeStyle = colEdge;
      ctx.lineWidth = 2;
      ctx.fillRect(p.x, 0, p.w, p.topH);
      ctx.strokeRect(p.x, 0, p.w, p.topH);
      ctx.fillStyle = p.kind === "mic" ? "#ef4444" : "#38bdf8";
      ctx.fillRect(p.x - 4, p.topH - 18, p.w + 8, 18);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.kind === "mic" ? "MIC" : "SPF", p.x + p.w / 2, p.topH - 6);

      // Bottom obstacle
      const botY = p.topH + p.gap;
      const botH = H - botY - 24;
      ctx.fillStyle = colMain;
      ctx.fillRect(p.x, botY, p.w, botH);
      ctx.strokeRect(p.x, botY, p.w, botH);
      ctx.fillStyle = p.kind === "mic" ? "#ef4444" : "#38bdf8";
      ctx.fillRect(p.x - 4, botY, p.w + 8, 18);
      ctx.fillStyle = "#fff";
      ctx.fillText(p.kind === "mic" ? "OATH" : "9999", p.x + p.w / 2, botY + 12);
    }

    function drawBird() {
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(Math.max(-0.55, Math.min(0.85, bird.vy * 0.08)));
      // Little wings
      const wingY = Math.sin(frame * 0.35) * 5;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(-6, wingY, 10, 6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Mark Pork face
      ctx.fillStyle = "#fbcfe8";
      ctx.strokeStyle = "#831843";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, bird.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.arc(0, -8, 12, Math.PI, 0);
      ctx.fill();
      // Sunglasses / visor
      ctx.fillStyle = "#020617";
      ctx.fillRect(-3, -6, 15, 6);
      ctx.fillStyle = "#a8ff35";
      ctx.fillRect(4, -5, 6, 3);
      // Tiny snout
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.ellipse(9, 4, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function step() {
      if (!alive) return;
      frame += 1;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0b1124");
      sky.addColorStop(0.65, "#172554");
      sky.addColorStop(1, "#0f172a");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Parallax clouds
      ctx.fillStyle = "rgba(148,163,184,0.16)";
      clouds.forEach((c) => {
        if (state === "play") c.x -= 0.6 * c.s;
        if (c.x < -60) c.x = W + 50;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, 28 * c.s, 11 * c.s, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      if (state === "play") {
        bird.vy += 0.31;
        bird.y += bird.vy;
        if (frame % 92 === 0) spawnPipe();

        for (let i = pipes.length - 1; i >= 0; i -= 1) {
          const p = pipes[i];
          p.x -= 2.35 + Math.min(1.4, score * 0.04);
          if (!p.passed && p.x + p.w < bird.x) {
            p.passed = true;
            score += 1;
            scoreEl.textContent = String(score);
            API.playSound("chaching");
            if (score === 15) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "flappy_15", score } }));
          }
          // Collision
          const hitX = bird.x + bird.r - 4 > p.x && bird.x - bird.r + 4 < p.x + p.w;
          const hitY = bird.y - bird.r + 4 < p.topH || bird.y + bird.r - 4 > p.topH + p.gap;
          if (hitX && hitY) gameOver();
          if (p.x + p.w < -20) pipes.splice(i, 1);
        }

        for (let i = pickups.length - 1; i >= 0; i -= 1) {
          const pk = pickups[i];
          pk.x -= 2.35 + Math.min(1.4, score * 0.04);
          if (!pk.taken && Math.hypot(bird.x - pk.x, bird.y - pk.y) < 22) {
            pk.taken = true;
            runCoins += 5;
            if (WALLET) WALLET.add("brisket", 2);
            coinsEl.textContent = String(score * 3 + runCoins);
            API.playSound("duck");
          }
          if (pk.x < -30 || pk.taken) pickups.splice(i, 1);
        }

        if (bird.y - bird.r < 0 || bird.y + bird.r > H - 24) gameOver();
      } else if (state === "idle") {
        bird.y = 150 + Math.sin(frame * 0.08) * 8;
      }

      pipes.forEach(drawPipe);
      pickups.forEach((pk) => {
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🥩", pk.x, pk.y + 7);
      });

      // Ground
      ctx.fillStyle = "#166534";
      ctx.fillRect(0, H - 24, W, 6);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, H - 18, W, 18);

      drawBird();
      rafId = requestAnimationFrame(step);
    }

    const onKey = (e) => {
      if ((e.code === "Space" || e.code === "ArrowUp") && body.isConnected) {
        e.preventDefault();
        if (state === "play") flap();
        else if (state === "idle" || state === "over") startGame();
      }
    };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", () => { if (state === "play") flap(); });
    body.querySelector(".fp-start").addEventListener("click", startGame);
    body.querySelector(".fp-restart").addEventListener("click", startGame);

    rafId = requestAnimationFrame(step);
    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKey);
    };
  }

  // ==========================================
  // 2. BRICKBREAKER.EXE
  // ==========================================
  function mountBricks(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "bricks" } }));
    const BEST_KEY = "goonos_bricks_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;

    body.innerHTML = `
      <div class="osg-shell osg-bricks">
        <div class="osg-hud">
          <div class="osg-hud-stats">
            <span>Score: <strong class="bb-score">0</strong></span>
            <span>Lvl: <strong class="osg-badge-lvl bb-lvl">1</strong></span>
            <span>Lives: <strong class="osg-badge-lives bb-lives">3</strong></span>
            <span>Best: <strong class="osg-badge-best bb-best">${best}</strong></span>
          </div>
          <button class="osg-btn-sec bb-restart">↻ Reset</button>
        </div>
        <div class="osg-stage">
          <canvas class="osg-canvas bb-canvas" width="480" height="320"></canvas>
          <div class="osg-overlay-msg bb-overlay">
            <h3>🧱 BrickBreaker.exe</h3>
            <p>Smash buzzword bricks ("SYNERGY", "AGENTIC", "WEB4") and catch falling power-ups: Wide Paddle, Multi-Ball &amp; Bonus Coins!</p>
            <button class="osg-btn bb-start">▶ START SMASHING</button>
          </div>
        </div>
        <div class="osg-power-legend">
          <span>🟦 <strong>WIDE</strong> paddle</span>
          <span>🟡 <strong>MULTI</strong> ball</span>
          <span>🟢 <strong>+15 🪙</strong> bonus</span>
          <span>Move mouse or <span class="osg-key">←</span> <span class="osg-key">→</span></span>
        </div>
      </div>
    `;

    const canvas = body.querySelector(".bb-canvas");
    const ctx = canvas.getContext("2d");
    const overlay = body.querySelector(".bb-overlay");
    const scoreEl = body.querySelector(".bb-score");
    const lvlEl = body.querySelector(".bb-lvl");
    const livesEl = body.querySelector(".bb-lives");
    const bestEl = body.querySelector(".bb-best");

    const W = canvas.width;
    const H = canvas.height;
    const WORDS = ["SYNERGY", "AGENTIC", "WEB4", "AI-OPS", "PIVOT", "DISRUPT", "MOAT", "CLOUD", "HYPE", "SEED"];
    const ROW_COLORS = ["#ec4899", "#a855f7", "#38bdf8", "#a8ff35", "#facc15"];

    let rafId = null;
    let alive = true;
    let running = false;
    let score = 0;
    let level = 1;
    let lives = 3;
    let paddle = { x: W / 2 - 48, y: H - 24, w: 96, h: 12, wideTimer: 0 };
    let balls = [];
    let bricks = [];
    let drops = [];
    let keys = { left: false, right: false };

    function buildBricks() {
      bricks = [];
      const rows = Math.min(5, 3 + level - 1);
      const cols = 6;
      const bw = 70;
      const bh = 22;
      const gap = 6;
      const startX = (W - (cols * bw + (cols - 1) * gap)) / 2;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          bricks.push({
            x: startX + c * (bw + gap),
            y: 38 + r * (bh + gap),
            w: bw,
            h: bh,
            hp: level >= 2 && r === 0 ? 2 : 1,
            color: ROW_COLORS[r % ROW_COLORS.length],
            word: WORDS[(r * cols + c + level) % WORDS.length]
          });
        }
      }
    }

    function resetBall() {
      const spd = 3.6 + Math.min(1.6, (level - 1) * 0.45);
      balls = [{ x: W / 2, y: H - 42, vx: spd * (Math.random() < 0.5 ? 1 : -1) * 0.85, vy: -spd, r: 7 }];
    }

    function startGame() {
      score = 0;
      level = 1;
      lives = 3;
      drops = [];
      paddle.w = 96;
      paddle.wideTimer = 0;
      scoreEl.textContent = "0";
      lvlEl.textContent = "1";
      livesEl.textContent = "3";
      buildBricks();
      resetBall();
      running = true;
      overlay.hidden = true;
      API.playSound("levelup");
    }

    function endGame(won) {
      running = false;
      const paid = payCoins(Math.floor(score / 4));
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
      }
      API.playSound(won ? "win" : "trombone");
      overlay.querySelector("h3").textContent = won ? "🎉 Buzzwords Destroyed!" : "💀 Out of Balls!";
      overlay.querySelector("p").textContent = `Score: ${score} • Level ${level} • Earned +${paid} 🪙!`;
      overlay.querySelector(".bb-start").textContent = "↻ Play Again";
      overlay.hidden = false;
    }

    function loop() {
      if (!alive) return;
      ctx.fillStyle = "#060814";
      ctx.fillRect(0, 0, W, H);

      // Subtle neon grid
      ctx.strokeStyle = "rgba(56,189,248,0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }

      if (running) {
        if (keys.left) paddle.x -= 6.5;
        if (keys.right) paddle.x += 6.5;
        paddle.x = Math.max(4, Math.min(W - paddle.w - 4, paddle.x));
        if (paddle.wideTimer > 0) {
          paddle.wideTimer -= 1;
          if (paddle.wideTimer === 0) paddle.w = 96;
        }

        // Update balls
        for (let bi = balls.length - 1; bi >= 0; bi -= 1) {
          const b = balls[bi];
          b.x += b.vx;
          b.y += b.vy;
          if (b.x - b.r < 0 || b.x + b.r > W) { b.vx *= -1; b.x = Math.max(b.r, Math.min(W - b.r, b.x)); }
          if (b.y - b.r < 0) { b.vy *= -1; b.y = b.r; }

          // Paddle bounce
          if (b.vy > 0 && b.y + b.r >= paddle.y && b.y - b.r <= paddle.y + paddle.h && b.x >= paddle.x && b.x <= paddle.x + paddle.w) {
            const rel = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
            const spd = Math.hypot(b.vx, b.vy);
            b.vx = rel * spd * 0.92;
            b.vy = -Math.max(2.6, Math.sqrt(Math.max(1, spd * spd - b.vx * b.vx)));
            API.playSound("duck");
          }

          // Bricks collision
          for (let i = bricks.length - 1; i >= 0; i -= 1) {
            const br = bricks[i];
            if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
              b.vy *= -1;
              br.hp -= 1;
              score += 25;
              scoreEl.textContent = String(score);
              API.playSound("laser");
              if (br.hp <= 0) {
                bricks.splice(i, 1);
                if (Math.random() < 0.24) {
                  const kinds = ["wide", "multi", "coin"];
                  drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: kinds[Math.floor(Math.random() * kinds.length)] });
                }
              }
              break;
            }
          }

          if (b.y - b.r > H) balls.splice(bi, 1);
        }

        // Update power-up drops
        for (let i = drops.length - 1; i >= 0; i -= 1) {
          const d = drops[i];
          d.y += 2.3;
          if (d.y + 10 >= paddle.y && d.y <= paddle.y + paddle.h && d.x >= paddle.x && d.x <= paddle.x + paddle.w) {
            if (d.kind === "wide") { paddle.w = 148; paddle.wideTimer = 500; }
            else if (d.kind === "multi" && balls.length < 4) {
              const src = balls[0] || { x: W / 2, y: H - 60, vx: 3.4, vy: -3.4, r: 7 };
              balls.push({ x: src.x, y: src.y, vx: -src.vx, vy: src.vy, r: 7 });
            } else {
              payCoins(15);
            }
            API.playSound("chaching");
            drops.splice(i, 1);
            continue;
          }
          if (d.y > H + 20) drops.splice(i, 1);
        }

        if (balls.length === 0) {
          lives -= 1;
          livesEl.textContent = String(lives);
          if (lives <= 0) endGame(false);
          else resetBall();
        }

        if (bricks.length === 0 && running) {
          level += 1;
          lvlEl.textContent = String(level);
          if (level >= 2) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "bricks_lvl2", level } }));
          if (level > 3) endGame(true);
          else {
            buildBricks();
            resetBall();
            API.playSound("win");
          }
        }
      }

      // Draw bricks
      bricks.forEach((br) => {
        ctx.fillStyle = br.hp > 1 ? "#f8fafc" : br.color;
        ctx.fillRect(br.x, br.y, br.w, br.h);
        ctx.strokeStyle = "rgba(0,0,0,0.4)";
        ctx.strokeRect(br.x, br.y, br.w, br.h);
        ctx.fillStyle = "#020617";
        ctx.font = "900 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(br.word, br.x + br.w / 2, br.y + 14);
      });

      // Draw drops
      drops.forEach((d) => {
        ctx.fillStyle = d.kind === "wide" ? "#38bdf8" : d.kind === "multi" ? "#facc15" : "#4ade80";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#020617";
        ctx.font = "bold 9px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.kind === "wide" ? "W" : d.kind === "multi" ? "M" : "$", d.x, d.y + 3);
      });

      // Draw paddle
      const pg = ctx.createLinearGradient(paddle.x, 0, paddle.x + paddle.w, 0);
      pg.addColorStop(0, "#38bdf8");
      pg.addColorStop(1, "#a8ff35");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 6);
      ctx.fill();

      // Draw balls
      balls.forEach((b) => {
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId = requestAnimationFrame(loop);
    }

    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      paddle.x = Math.max(4, Math.min(W - paddle.w - 4, x - paddle.w / 2));
    });
    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
    };
    const onUp = (e) => {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    body.querySelector(".bb-start").addEventListener("click", startGame);
    body.querySelector(".bb-restart").addEventListener("click", startGame);

    buildBricks();
    resetBall();
    rafId = requestAnimationFrame(loop);
    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }

  // ==========================================
  // 3. SPACEVCS.EXE (Space Invaders)
  // ==========================================
  function mountInvaders(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "invaders" } }));
    const BEST_KEY = "goonos_invaders_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;

    body.innerHTML = `
      <div class="osg-shell osg-invaders">
        <div class="osg-hud">
          <div class="osg-hud-stats">
            <span>Score: <strong class="sv-score">0</strong></span>
            <span>Wave: <strong class="osg-badge-lvl sv-wave">1</strong></span>
            <span>Lives: <strong class="osg-badge-lives sv-lives">3</strong></span>
            <span>Best: <strong class="osg-badge-best sv-best">${best}</strong></span>
          </div>
          <button class="osg-btn-sec sv-restart">↻ Reset</button>
        </div>
        <div class="osg-stage">
          <canvas class="osg-canvas sv-canvas" width="480" height="330"></canvas>
          <div class="osg-overlay-msg sv-overlay">
            <h3>👾 SpaceVCs.exe</h3>
            <p>Defend your startup from descending VC pitch decks, SEC lasers &amp; rogue UFO angel investors!</p>
            <button class="osg-btn sv-start">▶ LAUNCH DEFENSE</button>
          </div>
        </div>
        <div class="osg-touch-bar">
          <button class="osg-touch-btn sv-left">◀ Left</button>
          <button class="osg-touch-btn sv-fire">🔫 Fire</button>
          <button class="osg-touch-btn sv-right">Right ▶</button>
        </div>
        <div class="osg-controls-row">
          <span><span class="osg-key">←</span> <span class="osg-key">→</span> move • <span class="osg-key">Space</span> fire</span>
          <span class="osg-reward-tag">500+ unlocks SEC Evader trophy!</span>
        </div>
      </div>
    `;

    const canvas = body.querySelector(".sv-canvas");
    const ctx = canvas.getContext("2d");
    const overlay = body.querySelector(".sv-overlay");
    const scoreEl = body.querySelector(".sv-score");
    const waveEl = body.querySelector(".sv-wave");
    const livesEl = body.querySelector(".sv-lives");
    const bestEl = body.querySelector(".sv-best");

    const W = canvas.width;
    const H = canvas.height;
    let rafId = null;
    let alive = true;
    let running = false;
    let score = 0;
    let wave = 1;
    let lives = 3;
    let ship = { x: W / 2, y: H - 28, w: 34 };
    let bullets = [];
    let enemyBullets = [];
    let enemies = [];
    let shields = [];
    let ufo = null;
    let dir = 1;
    let tick = 0;
    let fireCd = 0;
    let keys = { left: false, right: false, fire: false };

    function spawnWave() {
      enemies = [];
      const rows = 4;
      const cols = 7;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          enemies.push({
            x: 56 + c * 54,
            y: 44 + r * 30,
            ico: r === 0 ? "🛸" : r === 1 ? "📄" : r === 2 ? "💼" : "🤑",
            pts: r === 0 ? 40 : r === 1 ? 30 : 20
          });
        }
      }
      shields = [
        { x: 75, y: H - 72, w: 54, hp: 5 },
        { x: 213, y: H - 72, w: 54, hp: 5 },
        { x: 351, y: H - 72, w: 54, hp: 5 }
      ];
      bullets = [];
      enemyBullets = [];
    }

    function startGame() {
      score = 0;
      wave = 1;
      lives = 3;
      ufo = null;
      ship.x = W / 2;
      scoreEl.textContent = "0";
      waveEl.textContent = "1";
      livesEl.textContent = "3";
      spawnWave();
      running = true;
      overlay.hidden = true;
      API.playSound("levelup");
    }

    function endGame() {
      running = false;
      const paid = payCoins(Math.floor(score / 8));
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
      }
      if (score >= 500) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "invaders_500", score } }));
      API.playSound("boom");
      overlay.querySelector("h3").textContent = "📉 Term Sheet Invasion!";
      overlay.querySelector("p").textContent = `Score: ${score} (Best: ${best}) • Earned +${paid} 🪙!`;
      overlay.querySelector(".sv-start").textContent = "↻ Defend Again";
      overlay.hidden = false;
    }

    function tryFire() {
      if (!running || fireCd > 0) return;
      bullets.push({ x: ship.x, y: ship.y - 12 });
      fireCd = 14;
      API.playSound("laser");
    }

    function loop() {
      if (!alive) return;
      tick += 1;
      ctx.fillStyle = "#03050c";
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      for (let i = 0; i < 24; i += 1) {
        ctx.fillRect((i * 73 + tick * 0.2) % W, (i * 41) % H, 2, 2);
      }

      if (running) {
        if (keys.left) ship.x -= 4.8;
        if (keys.right) ship.x += 4.8;
        ship.x = Math.max(22, Math.min(W - 22, ship.x));
        if (fireCd > 0) fireCd -= 1;
        if (keys.fire) tryFire();

        // Enemy formation drift
        const spd = 0.7 + (wave - 1) * 0.25 + (28 - enemies.length) * 0.035;
        let hitEdge = false;
        enemies.forEach((en) => {
          en.x += dir * spd;
          if (en.x < 26 || en.x > W - 26) hitEdge = true;
        });
        if (hitEdge) {
          dir *= -1;
          enemies.forEach((en) => {
            en.y += 12;
            if (en.y > H - 56) endGame();
          });
        }

        // Enemy fire
        if (enemies.length && tick % Math.max(24, 52 - wave * 5) === 0) {
          const shooter = enemies[Math.floor(Math.random() * enemies.length)];
          enemyBullets.push({ x: shooter.x, y: shooter.y + 10 });
        }

        // UFO bonus
        if (!ufo && Math.random() < 0.0022) {
          ufo = { x: -30, y: 20, vx: 2.3 };
        }
        if (ufo) {
          ufo.x += ufo.vx;
          if (ufo.x > W + 40) ufo = null;
        }

        // Player bullets
        for (let i = bullets.length - 1; i >= 0; i -= 1) {
          const b = bullets[i];
          b.y -= 6.5;
          let hit = false;
          if (ufo && Math.hypot(b.x - ufo.x, b.y - ufo.y) < 18) {
            score += 120;
            scoreEl.textContent = String(score);
            API.playSound("chaching");
            ufo = null;
            hit = true;
          }
          for (let j = enemies.length - 1; j >= 0 && !hit; j -= 1) {
            if (Math.hypot(b.x - enemies[j].x, b.y - enemies[j].y) < 17) {
              score += enemies[j].pts;
              scoreEl.textContent = String(score);
              enemies.splice(j, 1);
              hit = true;
              if (score >= 500) window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "invaders_500", score } }));
            }
          }
          if (hit || b.y < -10) bullets.splice(i, 1);
        }

        // Enemy bullets
        for (let i = enemyBullets.length - 1; i >= 0; i -= 1) {
          const eb = enemyBullets[i];
          eb.y += 3.6 + wave * 0.25;
          let used = false;
          for (const sh of shields) {
            if (sh.hp > 0 && eb.x > sh.x && eb.x < sh.x + sh.w && eb.y > sh.y && eb.y < sh.y + 14) {
              sh.hp -= 1;
              used = true;
              break;
            }
          }
          if (!used && Math.hypot(eb.x - ship.x, eb.y - ship.y) < 18) {
            lives -= 1;
            livesEl.textContent = String(lives);
            API.playSound("trombone");
            used = true;
            if (lives <= 0) endGame();
          }
          if (used || eb.y > H + 12) enemyBullets.splice(i, 1);
        }

        if (enemies.length === 0 && running) {
          wave += 1;
          waveEl.textContent = String(wave);
          payCoins(25);
          API.playSound("win");
          spawnWave();
        }
      }

      // Draw shields
      shields.forEach((sh) => {
        if (sh.hp <= 0) return;
        ctx.fillStyle = sh.hp >= 4 ? "#4ade80" : sh.hp >= 2 ? "#facc15" : "#ef4444";
        ctx.fillRect(sh.x, sh.y, sh.w, 12);
      });

      // Draw UFO
      if (ufo) {
        ctx.font = "20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("💎", ufo.x, ufo.y + 6);
      }

      // Draw enemies
      ctx.font = "20px sans-serif";
      ctx.textAlign = "center";
      enemies.forEach((en) => ctx.fillText(en.ico, en.x, en.y + 7));

      // Draw ship
      ctx.fillStyle = "#a8ff35";
      ctx.beginPath();
      ctx.moveTo(ship.x, ship.y - 16);
      ctx.lineTo(ship.x - 16, ship.y + 10);
      ctx.lineTo(ship.x + 16, ship.y + 10);
      ctx.closePath();
      ctx.fill();

      // Draw bullets
      ctx.fillStyle = "#38bdf8";
      bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 8, 4, 12));
      ctx.fillStyle = "#f43f5e";
      enemyBullets.forEach((eb) => ctx.fillRect(eb.x - 2.5, eb.y, 5, 11));

      rafId = requestAnimationFrame(loop);
    }

    const onDown = (e) => {
      if (e.key === "ArrowLeft") keys.left = true;
      if (e.key === "ArrowRight") keys.right = true;
      if (e.code === "Space") { e.preventDefault(); keys.fire = true; }
    };
    const onUp = (e) => {
      if (e.key === "ArrowLeft") keys.left = false;
      if (e.key === "ArrowRight") keys.right = false;
      if (e.code === "Space") keys.fire = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);

    const holdBtn = (sel, key) => {
      const b = body.querySelector(sel);
      b.addEventListener("pointerdown", () => { keys[key] = true; });
      b.addEventListener("pointerup", () => { keys[key] = false; });
      b.addEventListener("pointerleave", () => { keys[key] = false; });
    };
    holdBtn(".sv-left", "left");
    holdBtn(".sv-right", "right");
    holdBtn(".sv-fire", "fire");

    body.querySelector(".sv-start").addEventListener("click", startGame);
    body.querySelector(".sv-restart").addEventListener("click", startGame);

    spawnWave();
    rafId = requestAnimationFrame(loop);
    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }

  // Register apps & GoonTerm aliases
  OS.registerApp("flappy", { title: "🐦 FlappyPork.exe", w: 500 }, mountFlappy);
  OS.registerApp("bricks", { title: "🧱 BrickBreaker.exe", w: 520 }, mountBricks);
  OS.registerApp("invaders", { title: "👾 SpaceVCs.exe", w: 520 }, mountInvaders);

  OS.addRunAlias("flappy", "flappy");
  OS.addRunAlias("flappypork", "flappy");
  OS.addRunAlias("flappypork.exe", "flappy");
  OS.addRunAlias("bricks", "bricks");
  OS.addRunAlias("brickbreaker", "bricks");
  OS.addRunAlias("brickbreaker.exe", "bricks");
  OS.addRunAlias("invaders", "invaders");
  OS.addRunAlias("spacevcs", "invaders");
  OS.addRunAlias("spacevcs.exe", "invaders");
})();

// ==========================================
// 4. GOON2048.EXE (Playable 4x4 Startup Merge!)
// 5. MEMORYMATCH.EXE (Silicon Valley Pairs!)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mount2048(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "g2048" } }));
    const BEST_KEY = "goonos_2048_best";
    let best = Number(localStorage.getItem(BEST_KEY) || "0") || 0;
    const LABELS = {
      2: ["INT", "#334155", "#f8fafc"],
      4: ["PRE", "#1e3a8a", "#e0f2fe"],
      8: ["SEED", "#065f46", "#d1fae5"],
      16: ["SER A", "#0d9488", "#f0fdfa"],
      32: ["SER B", "#4338ca", "#e0e7ff"],
      64: ["SER C", "#7e22ce", "#f3e8ff"],
      128: ["DECA", "#be185d", "#fce7f3"],
      256: ["UNI", "#b45309", "#fef3c7"],
      512: ["HEXA", "#ea580c", "#ffedd5"],
      1024: ["MEGA", "#dc2626", "#fee2e2"],
      2048: ["$1T!", "#a8ff35", "#020617"]
    };

    let grid = [];
    let score = 0;

    function addRandom() {
      const empty = [];
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 4; c += 1) {
          if (grid[r][c] === 0) empty.push([r, c]);
        }
      }
      if (!empty.length) return;
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      grid[r][c] = Math.random() < 0.85 ? 2 : 4;
    }

    function reset() {
      grid = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ];
      score = 0;
      addRandom();
      addRandom();
      render();
    }

    function slideLine(line) {
      const filtered = line.filter((v) => v !== 0);
      let gained = 0;
      for (let i = 0; i < filtered.length - 1; i += 1) {
        if (filtered[i] === filtered[i + 1]) {
          filtered[i] *= 2;
          gained += filtered[i];
          filtered.splice(i + 1, 1);
        }
      }
      while (filtered.length < 4) filtered.push(0);
      return { line: filtered, gained };
    }

    function move(dir) {
      const prev = JSON.stringify(grid);
      let totalGain = 0;
      if (dir === "left" || dir === "right") {
        for (let r = 0; r < 4; r += 1) {
          const row = dir === "right" ? [...grid[r]].reverse() : [...grid[r]];
          const res = slideLine(row);
          grid[r] = dir === "right" ? res.line.reverse() : res.line;
          totalGain += res.gained;
        }
      } else {
        for (let c = 0; c < 4; c += 1) {
          const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
          const work = dir === "down" ? [...col].reverse() : col;
          const res = slideLine(work);
          const out = dir === "down" ? res.line.reverse() : res.line;
          for (let r = 0; r < 4; r += 1) grid[r][c] = out[r];
          totalGain += res.gained;
        }
      }
      if (JSON.stringify(grid) !== prev) {
        score += totalGain;
        if (totalGain > 0) {
          API.playSound(totalGain >= 64 ? "chaching" : "duck");
          if (totalGain >= 16 && WALLET) WALLET.add("coins", Math.min(25, Math.floor(totalGain / 8)));
        }
        if (score > best) {
          best = score;
          try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* ignore */ }
        }
        addRandom();
        render();
      }
    }

    function render() {
      const cells = grid.flat().map((v) => {
        if (!v) return `<div style="height:64px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.06);"></div>`;
        const [lbl, bg, fg] = LABELS[v] || [String(v), "#facc15", "#020617"];
        return `<div style="height:64px;border-radius:10px;background:${bg};color:${fg};display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;box-shadow:inset 0 0 12px rgba(255,255,255,0.12);">
          <span style="font-size:0.95rem;">${v}</span>
          <small style="font-size:0.62rem;opacity:0.9;">${lbl}</small>
        </div>`;
      }).join("");

      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Score: <strong class="g2-score">${score}</strong></span>
              <span>Best: <strong class="osg-badge-best">${best}</strong></span>
            </div>
            <button class="osg-btn-sec g2-reset">↻ New Run</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px;border-radius:14px;background:#020617;border:2px solid rgba(168,255,53,0.35);">
            ${cells}
          </div>
          <div class="osg-touch-bar">
            <button class="osg-touch-btn" data-mv="left">← Left</button>
            <button class="osg-touch-btn" data-mv="up">↑ Up</button>
            <button class="osg-touch-btn" data-mv="down">↓ Down</button>
            <button class="osg-touch-btn" data-mv="right">Right →</button>
          </div>
          <div class="osg-controls-row">
            <span>Merge INT → SEED → UNI → $1T!</span>
            <span class="osg-reward-tag">High merges pay live 🪙!</span>
          </div>
        </div>
      `;
      body.querySelector(".g2-reset").addEventListener("click", reset);
      body.querySelectorAll("[data-mv]").forEach((b) => {
        b.addEventListener("click", () => move(b.dataset.mv));
      });
    }

    const onKey = (e) => {
      if (!body.isConnected) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); move("left"); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move("right"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move("up"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move("down"); }
    };
    window.addEventListener("keydown", onKey);
    reset();
    return () => window.removeEventListener("keydown", onKey);
  }

  function mountMemory(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "memmatch" } }));
    const ICONS = ["🦄", "🥩", "🦆", "💎", "🚀", "🦖", "🔥", "👑"];
    let deck = [];
    let flipped = [];
    let matched = new Set();
    let moves = 0;
    let locked = false;

    function setup() {
      deck = [...ICONS, ...ICONS]
        .map((icon, idx) => ({ id: idx, icon, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort);
      flipped = [];
      matched = new Set();
      moves = 0;
      locked = false;
      render();
    }

    function render() {
      const done = matched.size === deck.length;
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Moves: <strong>${moves}</strong></span>
              <span>Pairs: <strong class="osg-badge-lvl">${matched.size / 2}/${ICONS.length}</strong></span>
            </div>
            <button class="osg-btn-sec mm-reset">↻ Shuffle</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px;border-radius:14px;background:#020617;border:2px solid rgba(56,189,248,0.4);">
            ${deck.map((c, i) => {
              const show = matched.has(i) || flipped.includes(i);
              return `<button data-ci="${i}" style="height:64px;border-radius:10px;border:1px solid ${matched.has(i) ? "#a8ff35" : "rgba(255,255,255,0.16)"};background:${show ? "rgba(56,189,248,0.22)" : "rgba(15,23,42,0.9)"};font-size:1.5rem;cursor:pointer;color:#e2e8f0;">
                ${show ? c.icon : "❓"}
              </button>`;
            }).join("")}
          </div>
          <div class="osg-controls-row">
            <span>${done ? `🎉 Cleared in ${moves} moves! +45 🪙!` : "Match all 8 Silicon Valley icon pairs!"}</span>
            <span class="osg-reward-tag">Reward: +45 🪙</span>
          </div>
        </div>
      `;
      body.querySelector(".mm-reset").addEventListener("click", setup);
      body.querySelectorAll("[data-ci]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.ci);
          if (locked || matched.has(i) || flipped.includes(i)) return;
          flipped.push(i);
          API.playSound("duck");
          render();
          if (flipped.length === 2) {
            moves += 1;
            const [a, b] = flipped;
            if (deck[a].icon === deck[b].icon) {
              matched.add(a);
              matched.add(b);
              flipped = [];
              API.playSound("chaching");
              if (matched.size === deck.length) {
                if (WALLET) WALLET.add("coins", 45);
                API.playSound("win");
              }
              render();
            } else {
              locked = true;
              setTimeout(() => {
                flipped = [];
                locked = false;
                if (body.isConnected) render();
              }, 600);
            }
          }
        });
      });
    }
    setup();
  }

  OS.registerApp("g2048", { title: "🧮 Goon2048.exe", w: 420 }, mount2048);
  OS.registerApp("memmatch", { title: "🃏 MemoryMatch.exe", w: 420 }, mountMemory);
  OS.addRunAlias("2048", "g2048");
  OS.addRunAlias("goon2048", "g2048");
  OS.addRunAlias("match", "memmatch");
  OS.addRunAlias("memory", "memmatch");
})();

// ==========================================
// 6. SIMONSAYS.EXE, 7. REACTIONTEST.EXE
// & 8. WORDSCRAMBLE.EXE (Playable Arcade Trio!)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mountSimon(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "simon" } }));
    const PADS = [
      { id: 0, label: "AI", color: "#a8ff35", bg: "rgba(168,255,53,0.22)", snd: "chaching" },
      { id: 1, label: "VC", color: "#38bdf8", bg: "rgba(56,189,248,0.22)", snd: "laser" },
      { id: 2, label: "BBQ", color: "#f97316", bg: "rgba(249,115,22,0.22)", snd: "boing" },
      { id: 3, label: "SEC", color: "#ec4899", bg: "rgba(236,72,153,0.22)", snd: "duck" }
    ];
    let seq = [];
    let input = [];
    let playing = false;
    let showing = false;
    let best = Number(localStorage.getItem("goonos_simon_best") || "0") || 0;
    let msg = "Press Start and repeat the neon Silicon Valley sequence!";

    function flashPad(id) {
      const el = body.querySelector(`[data-sp="${id}"]`);
      if (!el) return;
      el.style.filter = "brightness(2.2)";
      el.style.transform = "scale(1.06)";
      API.playSound(PADS[id].snd);
      setTimeout(() => {
        el.style.filter = "";
        el.style.transform = "";
      }, 280);
    }

    function playSeq() {
      showing = true;
      input = [];
      msg = `Watch carefully… (Level ${seq.length})`;
      render();
      seq.forEach((p, idx) => {
        setTimeout(() => flashPad(p), 420 + idx * 520);
      });
      setTimeout(() => {
        showing = false;
        msg = `Your turn! Repeat ${seq.length} pad(s).`;
        render();
      }, 460 + seq.length * 520);
    }

    function start() {
      seq = [Math.floor(Math.random() * 4)];
      playing = true;
      playSeq();
    }

    function render() {
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Level: <strong>${seq.length}</strong></span>
              <span>Best: <strong class="osg-badge-best">${best}</strong></span>
            </div>
            <button class="osg-btn-sec sm-start">${playing ? "↻ Restart" : "▶ Start"}</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:10px;background:#020617;border-radius:14px;border:2px solid rgba(56,189,248,0.35);">
            ${PADS.map((p) => `
              <button data-sp="${p.id}" style="height:82px;border-radius:14px;border:2px solid ${p.color};background:${p.bg};color:${p.color};font-size:1.15rem;font-weight:900;cursor:pointer;transition:transform 0.12s,filter 0.12s;">
                ${p.label}
              </button>
            `).join("")}
          </div>
          <div class="osg-controls-row"><span>${msg}</span><span class="osg-reward-tag">+6 🪙 per level!</span></div>
        </div>
      `;
      body.querySelector(".sm-start").addEventListener("click", start);
      body.querySelectorAll("[data-sp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!playing || showing) return;
          const id = Number(btn.dataset.sp);
          flashPad(id);
          input.push(id);
          const pos = input.length - 1;
          if (seq[pos] !== id) {
            playing = false;
            msg = `💀 Wrong pad! Reached Level ${seq.length}.`;
            API.playSound("trombone");
            render();
            return;
          }
          if (input.length === seq.length) {
            if (WALLET) WALLET.add("coins", 6);
            if (seq.length > best) {
              best = seq.length;
              try { localStorage.setItem("goonos_simon_best", String(best)); } catch { /* ignore */ }
            }
            seq.push(Math.floor(Math.random() * 4));
            setTimeout(playSeq, 550);
          }
        });
      });
    }
    render();
  }

  function mountReaction(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "reaction" } }));
    let phase = "idle"; // idle | wait | go | done
    let t0 = 0;
    let timer = null;
    let lastMs = null;
    let bestMs = Number(localStorage.getItem("goonos_rx_best") || "0") || 0;
    let msg = "Click Start, wait for the GREEN UNICORN, then tap as fast as humanly (or reptilianly) possible!";

    function rank(ms) {
      if (ms < 210) return "⚡ 10x Reflex God";
      if (ms < 270) return "🚀 Series-Z Ninja";
      if (ms < 350) return "😎 Caffeinated Founder";
      if (ms < 460) return "🐢 Sleepy Mammal";
      return "😴 Post-Brisket Nap";
    }

    function render() {
      const bg = phase === "go" ? "#16a34a" : phase === "wait" ? "#991b1b" : "#0f172a";
      const lbl = phase === "go" ? "🦄 TAP NOW!!" : phase === "wait" ? "⏳ WAIT FOR GREEN…" : phase === "done" ? `${lastMs} ms — ${rank(lastMs)}` : "🎯 Click to Test Reflexes";
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Last: <strong>${lastMs ? `${lastMs}ms` : "—"}</strong></span>
              <span>Best: <strong class="osg-badge-best">${bestMs ? `${bestMs}ms` : "—"}</strong></span>
            </div>
            <button class="osg-btn-sec rx-go">▶ ${phase === "wait" ? "Cancel" : "Start"}</button>
          </div>
          <button class="rx-pad" style="height:175px;width:100%;border-radius:16px;border:2px solid rgba(168,255,53,0.45);background:${bg};color:#fff;font-size:1.35rem;font-weight:900;cursor:pointer;">
            ${lbl}
          </button>
          <div class="osg-controls-row"><span>${msg}</span><span class="osg-reward-tag">&lt;300ms pays +15 🪙!</span></div>
        </div>
      `;
      body.querySelector(".rx-go").addEventListener("click", () => {
        if (timer) { clearTimeout(timer); timer = null; }
        if (phase === "wait") { phase = "idle"; render(); return; }
        phase = "wait";
        msg = "Don't click early or Brad steals your coffee.";
        render();
        timer = setTimeout(() => {
          phase = "go";
          t0 = performance.now();
          if (body.isConnected) render();
        }, 1400 + Math.random() * 2400);
      });
      body.querySelector(".rx-pad").addEventListener("click", () => {
        if (phase === "wait") {
          clearTimeout(timer);
          phase = "idle";
          msg = "❌ Too early! Resetting…";
          API.playSound("trombone");
          render();
        } else if (phase === "go") {
          lastMs = Math.round(performance.now() - t0);
          phase = "done";
          if (!bestMs || lastMs < bestMs) {
            bestMs = lastMs;
            try { localStorage.setItem("goonos_rx_best", String(bestMs)); } catch { /* ignore */ }
          }
          if (lastMs < 300 && WALLET) { WALLET.add("coins", 15); API.playSound("win"); }
          else API.playSound("chaching");
          msg = `Logged ${lastMs}ms! (${rank(lastMs)})`;
          render();
        }
      });
    }
    render();
    return () => { if (timer) clearTimeout(timer); };
  }

  function mountScramble(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "scramble" } }));
    const WORDS = [
      ["BRISKET", "Mark Pork's 225°F obsession"],
      ["SYNERGY", "Corporate word for teamwork vibes"],
      ["UNICORN", "$1B+ startup with $0 revenue"],
      ["AGENTIC", "Buzzword slapped on every button"],
      ["FLEXBOX", "CSS savior for uncentered divs"],
      ["MATCHA", "$18k/mo oat-milk fuel"],
      ["SPATULA", "Pork Boy's legendary weapon"],
      ["SUBPOENA", "Unwanted Senate party invite"],
      ["VALUATION", "Made-up trillionaire number"],
      ["EQUITY", "Imaginary stock slice"],
      ["GOONCOIN", "Main parody arcade currency"],
      ["ROLLBACK", "Emergency 3:14 AM lifesaver"],
      ["SUNSCREEN", "SPF 9999 billionaire armor"],
      ["DARKMODE", "Mandatory retina protection"],
      ["DISRUPT", "Renaming a toaster to .ai"],
      ["ILLUSION", "Purple Greg copy (0 DMG)"],
      ["QUACK", "Sir Quacks-a-Lot's entire memo"],
      ["TURTLENECK", "Black sweater of keynote hype"]
    ];
    let idx = Math.floor(Math.random() * WORDS.length);
    let streak = 0;
    let msg = "Unscramble the Silicon Valley buzzword!";

    function shuffle(str) {
      const a = str.split("");
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a.join("") === str ? a.reverse().join("") : a.join("");
    }
    let scrambled = shuffle(WORDS[idx][0]);

    function nextWord() {
      idx = (idx + 1 + Math.floor(Math.random() * (WORDS.length - 1))) % WORDS.length;
      scrambled = shuffle(WORDS[idx][0]);
    }

    function render() {
      const [, hint] = WORDS[idx];
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Streak: <strong>${streak}</strong></span>
            </div>
            <button class="osg-btn-sec ws-skip">⏭ Skip</button>
          </div>
          <div style="padding:18px;border-radius:14px;background:#020617;border:2px solid rgba(250,204,21,0.4);text-align:center;">
            <div style="font-size:1.75rem;font-weight:900;letter-spacing:0.2em;color:#facc15;margin-bottom:6px;">${scrambled}</div>
            <small style="color:#94a3b8;">Hint: ${hint}</small>
          </div>
          <div style="display:flex;gap:8px;">
            <input class="gc-input ws-in" type="text" placeholder="Type answer..." autocomplete="off" />
            <button class="osg-btn ws-sub">Check</button>
          </div>
          <div class="osg-controls-row"><span>${msg}</span><span class="osg-reward-tag">+14 🪙 per correct word!</span></div>
        </div>
      `;
      const check = () => {
        const val = (body.querySelector(".ws-in").value || "").trim().toUpperCase();
        if (val === WORDS[idx][0]) {
          streak += 1;
          if (WALLET) WALLET.add("coins", 14);
          API.playSound("chaching");
          msg = `✅ Correct: ${WORDS[idx][0]}! +14 🪙!`;
          nextWord();
        } else {
          streak = 0;
          API.playSound("trombone");
          msg = "❌ Not quite — try checking the hint!";
        }
        render();
      };
      body.querySelector(".ws-sub").addEventListener("click", check);
      body.querySelector(".ws-in").addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      body.querySelector(".ws-skip").addEventListener("click", () => { nextWord(); msg = "Skipped!"; render(); });
      setTimeout(() => body.querySelector(".ws-in")?.focus(), 40);
    }
    render();
  }

  OS.registerApp("simon", { title: "🧠 SimonSays.exe", w: 420 }, mountSimon);
  OS.registerApp("reaction", { title: "⚡ ReactionTest.exe", w: 430 }, mountReaction);
  OS.registerApp("scramble", { title: "🔤 WordScramble.exe", w: 440 }, mountScramble);
  OS.addRunAlias("simon", "simon");
  OS.addRunAlias("reaction", "reaction");
  OS.addRunAlias("scramble", "scramble");
})();

// ==========================================
// 9. MINESWEEPER.EXE (Greg Minefield)
// 10. TICTACTOE.EXE (Mark vs Greg)
// 11. RPSARENA.EXE (Showdown vs Brad)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mountMines(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "mines" } }));
    const N = 6;
    const MINES = 6;
    let board = [];
    let revealed = new Set();
    let flags = new Set();
    let over = false;
    let won = false;
    let flagMode = false;

    function init() {
      board = Array(N * N).fill(0);
      revealed = new Set();
      flags = new Set();
      over = false;
      won = false;
      const placed = new Set();
      while (placed.size < MINES) {
        const p = Math.floor(Math.random() * N * N);
        if (!placed.has(p)) { placed.add(p); board[p] = -1; }
      }
      for (let i = 0; i < N * N; i += 1) {
        if (board[i] === -1) continue;
        const r = Math.floor(i / N); const c = i % N;
        let cnt = 0;
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let dc = -1; dc <= 1; dc += 1) {
            const nr = r + dr; const nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr * N + nc] === -1) cnt += 1;
          }
        }
        board[i] = cnt;
      }
      render();
    }

    function revealCell(idx) {
      if (over || revealed.has(idx) || flags.has(idx)) return;
      revealed.add(idx);
      if (board[idx] === -1) {
        over = true;
        won = false;
        API.playSound("boom");
        render();
        return;
      }
      if (board[idx] === 0) {
        const r = Math.floor(idx / N); const c = idx % N;
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let dc = -1; dc <= 1; dc += 1) {
            const nr = r + dr; const nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N) revealCell(nr * N + nc);
          }
        }
      }
      if (revealed.size === N * N - MINES) {
        over = true;
        won = true;
        if (WALLET) { WALLET.add("coins", 55); WALLET.add("shards", 1); }
        API.playSound("win");
        API.showToast("💣 Minefield Cleared! +55 🪙 & +1 🔥!");
      } else {
        API.playSound("duck");
      }
      render();
    }

    function render() {
      const cells = board.map((v, i) => {
        const rev = revealed.has(i) || (over && v === -1);
        const flg = flags.has(i);
        let txt = "";
        let bg = "rgba(15,23,42,0.9)";
        let fg = "#f8fafc";
        if (rev) {
          if (v === -1) { txt = "💣"; bg = "rgba(153,27,27,0.85)"; }
          else { txt = v ? String(v) : ""; bg = "rgba(30,41,59,0.55)"; fg = v === 1 ? "#38bdf8" : v === 2 ? "#4ade80" : "#facc15"; }
        } else if (flg) {
          txt = "🚩";
          bg = "rgba(120,53,15,0.6)";
        }
        return `<button data-mi="${i}" style="height:44px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);background:${bg};color:${fg};font-weight:900;font-size:0.98rem;cursor:pointer;">${txt}</button>`;
      }).join("");

      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Bombs: <strong>${MINES - flags.size}</strong></span>
              <span>Status: <strong class="${won ? "osg-badge-best" : ""}">${over ? (won ? "WON!" : "BOOM!") : "Active"}</strong></span>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="osg-btn-sec ms-flg">${flagMode ? "🚩 Flag: ON" : "🚩 Flag: OFF"}</button>
              <button class="osg-btn-sec ms-reset">↻ New</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;padding:8px;background:#020617;border-radius:12px;border:2px solid rgba(244,63,94,0.4);">
            ${cells}
          </div>
          <div class="osg-controls-row"><span>Avoid all 6 hidden Greg bombs!</span><span class="osg-reward-tag">Win = +55 🪙 +1 🔥</span></div>
        </div>
      `;
      body.querySelector(".ms-reset").addEventListener("click", init);
      body.querySelector(".ms-flg").addEventListener("click", () => { flagMode = !flagMode; render(); });
      body.querySelectorAll("[data-mi]").forEach((b) => {
        const i = Number(b.dataset.mi);
        b.addEventListener("click", () => {
          if (flagMode) {
            if (!revealed.has(i)) {
              if (flags.has(i)) flags.delete(i); else flags.add(i);
              render();
            }
          } else {
            revealCell(i);
          }
        });
        b.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          if (!revealed.has(i) && !over) {
            if (flags.has(i)) flags.delete(i); else flags.add(i);
            render();
          }
        });
      });
    }
    init();
  }

  function mountTTT(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "ttt" } }));
    let board = Array(9).fill("");
    let wins = 0;
    let status = "You are 🦎 (Mark Pork). Beat 😈 (Greg)!";
    let done = false;

    const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function checkWin(b, sym) {
      return LINES.some((l) => l.every((i) => b[i] === sym));
    }

    function aiMove() {
      const empties = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      if (!empties.length) return;
      // Win if possible, block if needed, else center/random
      for (const i of empties) { const c = [...board]; c[i] = "O"; if (checkWin(c, "O")) { board[i] = "O"; return; } }
      for (const i of empties) { const c = [...board]; c[i] = "X"; if (checkWin(c, "X")) { board[i] = "O"; return; } }
      if (!board[4]) { board[4] = "O"; return; }
      board[empties[Math.floor(Math.random() * empties.length)]] = "O";
    }

    function reset() {
      board = Array(9).fill("");
      done = false;
      status = "Your move, fellow mammal!";
      render();
    }

    function render() {
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats"><span>Wins: <strong>${wins}</strong></span></div>
            <button class="osg-btn-sec ttt-reset">↻ New Match</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px;background:#020617;border-radius:14px;border:2px solid rgba(168,255,53,0.4);">
            ${board.map((v, i) => `
              <button data-tt="${i}" style="height:74px;border-radius:12px;border:1px solid rgba(255,255,255,0.16);background:rgba(15,23,42,0.86);font-size:2rem;cursor:pointer;">
                ${v === "X" ? "🦎" : v === "O" ? "😈" : ""}
              </button>
            `).join("")}
          </div>
          <div class="osg-controls-row"><span>${status}</span><span class="osg-reward-tag">Win = +25 🪙</span></div>
        </div>
      `;
      body.querySelector(".ttt-reset").addEventListener("click", reset);
      body.querySelectorAll("[data-tt]").forEach((b) => {
        b.addEventListener("click", () => {
          const i = Number(b.dataset.tt);
          if (done || board[i]) return;
          board[i] = "X";
          API.playSound("duck");
          if (checkWin(board, "X")) {
            done = true; wins += 1;
            if (WALLET) WALLET.add("coins", 25);
            status = "🎉 YOU BEAT GREG! +25 🪙!";
            API.playSound("win");
          } else if (board.every(Boolean)) {
            done = true; status = "🤝 Stalemate! Both refused to center.";
          } else {
            aiMove();
            if (checkWin(board, "O")) { done = true; status = "😈 Greg won! Rematch immediately."; API.playSound("trombone"); }
            else if (board.every(Boolean)) { done = true; status = "🤝 Stalemate!"; }
          }
          render();
        });
      });
    }
    render();
  }

  function mountRPS(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "rps" } }));
    const MOVES = [
      { id: "rock", ico: "🔨", label: "Hammer" },
      { id: "paper", ico: "📄", label: "Term Sheet" },
      { id: "scissors", ico: "✂️", label: "Budget Cut" }
    ];
    let pScore = 0; let bScore = 0;
    let msg = "Challenge Brad Chadley: Hammer beats Budget Cut, Budget Cut beats Term Sheet, Term Sheet beats Hammer!";

    function play(pick) {
      const brad = MOVES[Math.floor(Math.random() * 3)].id;
      const win = (pick === "rock" && brad === "scissors") || (pick === "paper" && brad === "rock") || (pick === "scissors" && brad === "paper");
      if (pick === brad) {
        msg = `🤝 Tie! Both threw ${pick.toUpperCase()}.`;
        API.playSound("duck");
      } else if (win) {
        pScore += 1;
        if (WALLET) WALLET.add("coins", 12);
        msg = `🎉 You beat Brad's ${brad.toUpperCase()}! +12 🪙!`;
        API.playSound("chaching");
      } else {
        bScore += 1;
        msg = `🐍 Brad threw ${brad.toUpperCase()} and took 5% vibes!`;
        API.playSound("trombone");
      }
      render();
    }

    function render() {
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>You: <strong>${pScore}</strong></span>
              <span>Brad: <strong class="osg-badge-lives">${bScore}</strong></span>
            </div>
            <button class="osg-btn-sec rps-rst">↻ Zero</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
            ${MOVES.map((m) => `
              <button data-rp="${m.id}" style="padding:18px 8px;border-radius:14px;border:1.5px solid rgba(56,189,248,0.45);background:rgba(15,23,42,0.88);color:#f8fafc;cursor:pointer;">
                <span style="font-size:2rem;display:block;margin-bottom:4px;">${m.ico}</span>
                <strong style="font-size:0.8rem;">${m.label}</strong>
              </button>
            `).join("")}
          </div>
          <div class="osg-controls-row"><span>${msg}</span></div>
        </div>
      `;
      body.querySelector(".rps-rst").addEventListener("click", () => { pScore = 0; bScore = 0; msg = "Scores reset!"; render(); });
      body.querySelectorAll("[data-rp]").forEach((b) => b.addEventListener("click", () => play(b.dataset.rp)));
    }
    render();
  }

  OS.registerApp("mines", { title: "💣 GregMines.exe", w: 400 }, mountMines);
  OS.registerApp("ttt", { title: "🦎 TicTacToe.exe", w: 380 }, mountTTT);
  OS.registerApp("rps", { title: "🔨 RPSArena.exe", w: 420 }, mountRPS);
  OS.addRunAlias("mines", "mines");
  OS.addRunAlias("minesweeper", "mines");
  OS.addRunAlias("ttt", "ttt");
  OS.addRunAlias("rps", "rps");
})();

// ==========================================
// 12. COLORMATCH.EXE (Stroop Reflex Game!)
// 13. VCROULETTE.EXE (Risk-Tier Spin Game!)
// ==========================================
(function () {
  const OS = window.GoonOS;
  const API = window.GoonAPI;
  const WALLET = window.GoonWallet;
  if (!OS || !OS.registerApp || !API) return;

  function mountColorMatch(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "colormatch" } }));
    const COLORS = [
      { name: "LIME", hex: "#a8ff35" },
      { name: "CYAN", hex: "#38bdf8" },
      { name: "PINK", hex: "#f472b6" },
      { name: "GOLD", hex: "#facc15" }
    ];
    let score = 0;
    let best = Number(localStorage.getItem("goonos_cm_best") || "0") || 0;
    let word = COLORS[0];
    let ink = COLORS[1];
    let msg = "Tap the button matching the INK COLOR (ignore the word)!";

    function roll() {
      word = COLORS[Math.floor(Math.random() * COLORS.length)];
      ink = COLORS[Math.floor(Math.random() * COLORS.length)];
    }

    function render() {
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats">
              <span>Streak: <strong>${score}</strong></span>
              <span>Best: <strong class="osg-badge-best">${best}</strong></span>
            </div>
            <button class="osg-btn-sec cm-rst">↻ Reset</button>
          </div>
          <div style="padding:26px;border-radius:14px;background:#020617;border:2px solid rgba(56,189,248,0.4);text-align:center;">
            <div style="font-size:2.4rem;font-weight:900;letter-spacing:0.14em;color:${ink.hex};">${word.name}</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
            ${COLORS.map((c) => `
              <button data-cm="${c.name}" style="padding:12px;border-radius:10px;border:2px solid ${c.hex};background:rgba(15,23,42,0.88);color:${c.hex};font-weight:900;cursor:pointer;">
                ${c.name}
              </button>
            `).join("")}
          </div>
          <div class="osg-controls-row"><span>${msg}</span><span class="osg-reward-tag">Every 3 streak = +15 🪙</span></div>
        </div>
      `;
      body.querySelector(".cm-rst").addEventListener("click", () => { score = 0; roll(); render(); });
      body.querySelectorAll("[data-cm]").forEach((b) => {
        b.addEventListener("click", () => {
          if (b.dataset.cm === ink.name) {
            score += 1;
            if (score > best) {
              best = score;
              try { localStorage.setItem("goonos_cm_best", String(best)); } catch { /* ignore */ }
            }
            if (score % 3 === 0 && WALLET) { WALLET.add("coins", 15); API.playSound("win"); }
            else API.playSound("chaching");
            msg = `✅ Sharp eyes! Streak ${score}!`;
          } else {
            score = 0;
            API.playSound("trombone");
            msg = `❌ Fooled by the word! That ink was ${ink.name}.`;
          }
          roll();
          render();
        });
      });
    }
    roll();
    render();
  }

  function mountRoulette(body) {
    window.dispatchEvent(new CustomEvent("goon:event", { detail: { type: "exe_launched", app: "vcroulette" } }));
    const TIERS = [
      { id: "safe", label: "Seed Check (20 🪙)", cost: 20, winChance: 0.65, mult: 1.75 },
      { id: "mid", label: "Series B (50 🪙)", cost: 50, winChance: 0.45, mult: 2.6 },
      { id: "wild", label: "YOLO Ω (100 🪙)", cost: 100, winChance: 0.3, mult: 4.2 }
    ];
    let out = "Pick a funding tier and pitch the spinning investor roulette!";
    let wins = 0;

    function render() {
      body.innerHTML = `
        <div class="osg-shell">
          <div class="osg-hud">
            <div class="osg-hud-stats"><span>Wins: <strong>${wins}</strong></span></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr;gap:8px;">
            ${TIERS.map((t) => `
              <button data-tr="${t.id}" class="osg-btn-sec" style="padding:12px;display:flex;justify-content:space-between;align-items:center;">
                <strong>${t.label}</strong>
                <span style="color:#a8ff35;">${Math.round(t.winChance * 100)}% → ${t.mult}× Payout</span>
              </button>
            `).join("")}
          </div>
          <div class="pd-result">${out}</div>
        </div>
      `;
      body.querySelectorAll("[data-tr]").forEach((b) => {
        b.addEventListener("click", () => {
          const t = TIERS.find((x) => x.id === b.dataset.tr);
          if (!t || !WALLET || !WALLET.spend("coins", t.cost)) {
            API.playSound("tuba");
            out = `Need ${t.cost} 🪙 to spin ${t.label}!`;
            render();
            return;
          }
          if (Math.random() < t.winChance) {
            const pay = Math.round(t.cost * t.mult);
            WALLET.add("coins", pay);
            WALLET.add("equity", Math.round(t.cost / 10));
            wins += 1;
            out = `🎉 FUNDED! Won +${pay} 🪙 & +${Math.round(t.cost / 10)} 💎!`;
            API.playSound("win");
          } else {
            out = "📉 Ghosted by the partner! ('Let's circle back in Q12.')";
            API.playSound("trombone");
          }
          render();
        });
      });
    }
    render();
  }

  OS.registerApp("colormatch", { title: "🎨 ColorMatch.exe", w: 420 }, mountColorMatch);
  OS.registerApp("vcroulette", { title: "🎲 VCRoulette.exe", w: 430 }, mountRoulette);
  OS.addRunAlias("colormatch", "colormatch");
  OS.addRunAlias("roulette", "vcroulette");
})();
