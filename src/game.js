const { sfx, ARENA, LEVEL_CONFIGS, TOTAL_LEVELS, createSprites } = window.ShieldCircle;

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const ui = {
  level: document.getElementById("hud-level"),
  hp: document.getElementById("hud-hp"),
  objective: document.getElementById("hud-objective"),
  score: document.getElementById("hud-score"),
  timer: document.getElementById("hud-timer"),
  hint: document.getElementById("hud-hint"),
  combo: document.getElementById("hud-combo"),
  pauseBtn: document.getElementById("btn-pause"),
  muteBtn: document.getElementById("btn-mute"),
  restartBtn: document.getElementById("btn-restart"),
  popToast: document.getElementById("pop-toast"),
  popToastTitle: document.getElementById("pop-toast-title"),
  popToastSub: document.getElementById("pop-toast-sub"),
  overlay: document.getElementById("overlay"),
  overlayCard: document.querySelector(".overlay-card"),
  overlayBadge: document.getElementById("overlay-badge"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayDesc: document.getElementById("overlay-desc"),
  overlayStats: document.getElementById("overlay-stats"),
  overlayPrimaryBtn: document.getElementById("overlay-primary-btn"),
  overlaySecondaryBtn: document.getElementById("overlay-secondary-btn"),
};

const sprites = createSprites();

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(total / 60)).padStart(2, "0");
  const secs = String(total % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

class ShieldCircleGame {
  constructor() {
    this.state = "title"; // title | playing | paused | level_transition | victory | gameover
    this.levelId = 1;
    this.stageIndex = 0;

    this.shieldAngle = Math.PI;
    this.keys = { left: false, right: false };

    this.coreHp = 5;
    this.maxCoreHp = 5;
    this.score = 0;
    this.bestScore = this.loadBestScore();
    this.totalElapsed = 0;
    this.levelElapsed = 0;

    this.blocksInStage = 0;
    this.levelProgress = 0;
    this.levelTotalGoal = 20;
    this.totalBlocks = 0;
    this.perfectBlocks = 0;
    this.combo = 1;

    this.fireTimer = 0.6;
    this.shotIndex = 0;
    this.salvoFlip = false;
    this.transitionTimer = 0;

    this.projectiles = [];
    this.reflectedBolts = [];
    this.particles = [];
    this.floatingTexts = [];
    this.targets = [];
    this.hazards = [];
    this.staticObstacles = [];
    this.emitters = [];

    this.coreFlashTimer = 0;
    this.shieldFlashTimer = 0;
    this.shakeTimer = 0;
    this.bannerTimer = 0;
    this.bannerText = "";

    this.lastFrameTime = performance.now();

    this.bindEvents();
    this.setupLevel(1, false);
    this.showTitleOverlay();
    this.syncHud();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  currentLevel() {
    return LEVEL_CONFIGS[this.levelId];
  }

  currentStage() {
    return this.currentLevel().stages[this.stageIndex];
  }

  bindEvents() {
    const updatePointerAngle = (clientX, clientY) => {
      if (this.state !== "playing") return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = ARENA.width / rect.width;
      const scaleY = ARENA.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;
      this.shieldAngle = Math.atan2(y - ARENA.cy, x - ARENA.cx);
    };

    canvas.addEventListener("pointermove", (e) => {
      updatePointerAngle(e.clientX, e.clientY);
    });

    canvas.addEventListener("pointerdown", (e) => {
      sfx.ensureContext();
      updatePointerAngle(e.clientX, e.clientY);
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        this.keys.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        this.keys.right = true;
      } else if (e.key === "p" || e.key === "P") {
        this.togglePause();
      } else if (e.key === "r" || e.key === "R") {
        this.restartGame();
      } else if (e.key === "m" || e.key === "M") {
        this.toggleMute();
      } else if ((e.key === " " || e.key === "Enter") && (this.state === "title" || this.state === "paused" || this.state === "victory" || this.state === "gameover")) {
        e.preventDefault();
        ui.overlayPrimaryBtn.click();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        this.keys.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        this.keys.right = false;
      }
    });

    ui.pauseBtn.addEventListener("click", () => this.togglePause());
    ui.muteBtn.addEventListener("click", () => this.toggleMute());
    ui.restartBtn.addEventListener("click", () => this.restartGame());

    ui.overlayPrimaryBtn.addEventListener("click", () => {
      sfx.ensureContext();
      if (this.state === "title") {
        this.startPlaying(1);
      } else if (this.state === "paused") {
        this.togglePause();
      } else if (this.state === "gameover") {
        this.startPlaying(this.levelId);
      } else if (this.state === "victory") {
        this.restartGame();
      }
    });

    ui.overlaySecondaryBtn.addEventListener("click", () => {
      sfx.ensureContext();
      this.restartGame();
    });
  }

  toggleMute() {
    const muted = sfx.toggleMute();
    ui.muteBtn.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      this.keys.left = false;
      this.keys.right = false;
      this.showOverlay({
        badge: `LEVEL ${this.levelId} OF ${TOTAL_LEVELS} · PAUSED`,
        title: "GAME PAUSED",
        desc: "Take a breather. Click RESUME or press P to jump right back into the action.",
        primaryLabel: "RESUME",
        secondaryLabel: "RESTART GAME",
      });
      this.syncHud();
    } else if (this.state === "paused") {
      this.state = "playing";
      this.lastFrameTime = performance.now();
      ui.overlay.classList.add("hidden");
      this.syncHud();
    }
  }

  restartGame() {
    this.score = 0;
    this.totalElapsed = 0;
    this.totalBlocks = 0;
    this.perfectBlocks = 0;
    this.combo = 1;
    this.hidePopToast();
    this.startPlaying(1);
  }

  setupLevel(levelId, resetAngle = true) {
    this.levelId = levelId;
    const cfg = this.currentLevel();
    this.coreHp = cfg.coreHp;
    this.maxCoreHp = cfg.coreHp;
    this.levelElapsed = 0;
    this.levelProgress = 0;
    this.levelTotalGoal = cfg.stages.reduce((sum, s) => {
      if (s.mode === "blocks") return sum + s.goalBlocks;
      return sum + (s.targets || []).reduce((tSum, t) => tSum + t.maxHp, 0);
    }, 0);
    this.combo = 1;
    this.transitionTimer = 0;

    this.particles = [];
    this.floatingTexts = [];
    this.coreFlashTimer = 0;
    this.shieldFlashTimer = 0;
    this.shakeTimer = 0;

    if (resetAngle) {
      this.shieldAngle = Math.PI;
    }

    this.loadStage(0, true);
  }

  loadStage(stageIndex, showLevelBanner = false) {
    this.stageIndex = stageIndex;
    const stage = this.currentStage();

    this.blocksInStage = 0;
    this.shotIndex = 0;
    this.salvoFlip = false;
    this.fireTimer = 0.55;
    this.projectiles = [];
    this.reflectedBolts = [];

    this.staticObstacles = (stage.staticObstacles || []).map((o) => ({ ...o, pulse: 0 }));
    this.emitters = (stage.emitters || []).map((e) => ({
      ...e,
      angle: Math.atan2(ARENA.cy - e.y, ARENA.cx - e.x),
      flash: 0,
    }));
    this.targets = (stage.targets || []).map((t) => ({
      ...t,
      hp: t.maxHp,
      flash: 0,
      alive: true,
      angle: Math.atan2(ARENA.cy - t.y, ARENA.cx - t.x),
    }));
    this.hazards = (stage.dynamicHazards || []).map((h) => ({
      ...h,
      x: ARENA.cx + Math.cos(h.angle) * h.orbitRadius,
      y: ARENA.cy + Math.sin(h.angle) * h.orbitRadius,
      flash: 0,
    }));

    if (showLevelBanner) {
      this.showBanner(this.currentLevel().name, 2.2);
    } else {
      this.showBanner(stage.title, 1.6);
    }
  }

  showPopToast(title, subtitle) {
    ui.popToastTitle.textContent = title;
    ui.popToastSub.textContent = subtitle;
    ui.popToast.classList.remove("active");
    void ui.popToast.offsetWidth;
    ui.popToast.classList.add("active");
  }

  hidePopToast() {
    ui.popToast.classList.remove("active");
  }

  advanceStageOrLevel() {
    const cfg = this.currentLevel();
    if (this.stageIndex + 1 < cfg.stages.length) {
      sfx.stepClear();
      this.loadStage(this.stageIndex + 1, false);
      this.syncHud();
      return;
    }

    if (this.levelId < TOTAL_LEVELS) {
      this.startLevelTransition();
    } else {
      this.syncHud();
      this.showVictoryOverlay();
    }
  }

  startLevelTransition() {
    this.state = "level_transition";
    this.transitionTimer = 2.1;
    this.projectiles = [];
    this.reflectedBolts = [];
    sfx.stepClear();

    const nextLevel = this.levelId + 1;
    this.spawnParticles(ARENA.cx, ARENA.cy, "#34d399", 26, 220);
    this.spawnParticles(ARENA.cx, ARENA.cy, "#38bdf8", 22, 190);
    this.showPopToast(
      `LEVEL ${this.levelId} COMPLETE!`,
      `CHANGING TO LEVEL ${nextLevel}...`
    );
    this.syncHud();
  }

  startPlaying(levelId) {
    this.hidePopToast();
    this.setupLevel(levelId, true);
    this.state = "playing";
    ui.overlay.classList.add("hidden");
    this.syncHud();
  }

  showBanner(text, duration = 1.8) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  showOverlay({ badge, badgeClass = "", title, desc, primaryLabel, secondaryLabel = null, stats = null }) {
    ui.overlayBadge.textContent = badge;
    ui.overlayBadge.className = `overlay-badge ${badgeClass}`.trim();
    ui.overlayTitle.textContent = title;
    ui.overlayDesc.textContent = desc;
    ui.overlayPrimaryBtn.textContent = primaryLabel;

    if (secondaryLabel) {
      ui.overlaySecondaryBtn.textContent = secondaryLabel;
      ui.overlaySecondaryBtn.classList.remove("hidden");
    } else {
      ui.overlaySecondaryBtn.classList.add("hidden");
    }

    if (stats && stats.length > 0) {
      ui.overlayStats.innerHTML = stats
        .map(
          (s) =>
            `<div class="stat-box"><span>${s.label}</span><strong>${s.value}</strong></div>`
        )
        .join("");
      ui.overlayStats.classList.remove("hidden");
    } else {
      ui.overlayStats.classList.add("hidden");
    }

    ui.overlayCard.classList.remove("pop");
    void ui.overlayCard.offsetWidth;
    ui.overlayCard.classList.add("pop");
    ui.overlay.classList.remove("hidden");
  }

  showTitleOverlay() {
    this.state = "title";
    this.hidePopToast();
    this.showOverlay({
      badge: `ARCADE · ${TOTAL_LEVELS} LEVELS`,
      title: "SHIELD CIRCLE",
      desc: "Rotate your orbital shield around the central core to block incoming projectiles across 5 escalating levels.",
      primaryLabel: "START LEVEL 1",
    });
  }

  loadBestScore() {
    try {
      return Math.max(0, Number(localStorage.getItem("shield_circle_best_score")) || 0);
    } catch {
      return 0;
    }
  }

  updateBestScore() {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem("shield_circle_best_score", String(this.bestScore));
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  showVictoryOverlay() {
    this.state = "victory";
    this.hidePopToast();
    this.updateBestScore();
    sfx.win();
    this.showOverlay({
      badge: `ALL ${TOTAL_LEVELS} LEVELS COMPLETE`,
      badgeClass: "win",
      title: "OMEGA CORE SECURED",
      desc: "You conquered all 5 levels of Shield Circle — mastering static obstacles, dynamic hazards, and multi-target salvos.",
      primaryLabel: "PLAY AGAIN",
      stats: [
        { label: "FINAL SCORE", value: String(this.score).padStart(4, "0") },
        { label: "BEST SCORE", value: String(this.bestScore).padStart(4, "0") },
        { label: "TOTAL TIME", value: formatTime(this.totalElapsed) },
      ],
    });
  }

  showGameOverOverlay() {
    this.state = "gameover";
    this.hidePopToast();
    this.updateBestScore();
    sfx.lose();
    this.showOverlay({
      badge: `CORE BREACHED · LEVEL ${this.levelId}`,
      badgeClass: "lose",
      title: "SHIELD OVERWHELMED",
      desc: `The central core lost integrity on Level ${this.levelId}. Rotate early into incoming trajectories and retry!`,
      primaryLabel: `RETRY LEVEL ${this.levelId}`,
      secondaryLabel: this.levelId > 1 ? "RESTART FROM LEVEL 1" : null,
      stats: [
        { label: "SCORE", value: String(this.score).padStart(4, "0") },
        { label: "BEST SCORE", value: String(this.bestScore).padStart(4, "0") },
        { label: "BLOCKS", value: String(this.totalBlocks) },
      ],
    });
  }

  spawnParticles(x, y, color, count = 10, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 2.5 + Math.random() * 3,
        color,
      });
    }
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.8,
      maxLife: 0.8,
    });
  }

  pickNearestDeflector(x, y) {
    const deflectors = this.staticObstacles.filter((o) => o.role === "deflector");
    if (deflectors.length === 0) return null;
    let best = deflectors[0];
    let bestD = dist(x, y, best.x, best.y);
    for (let i = 1; i < deflectors.length; i++) {
      const d = dist(x, y, deflectors[i].x, deflectors[i].y);
      if (d < bestD) {
        best = deflectors[i];
        bestD = d;
      }
    }
    return best;
  }

  fireWave() {
    const stage = this.currentStage();

    if (stage.mode === "blocks") {
      const n = this.emitters.length;
      let emitterIdx = 0;

      if (stage.pattern === "two_step_lr") {
        emitterIdx = this.shotIndex < 2 ? 0 : this.shotIndex < 4 ? 1 : this.shotIndex % 2;
      } else if (stage.pattern === "zigzag_direct") {
        const half = Math.max(1, Math.floor(n / 2));
        const base = Math.floor(this.shotIndex / 2);
        emitterIdx = (this.shotIndex % 2 === 0 ? base : base + half) % n;
      } else {
        emitterIdx = this.shotIndex % n;
      }

      const emitter = this.emitters[emitterIdx];
      emitter.flash = 0.25;

      let aimTarget = { x: ARENA.cx, y: ARENA.cy };
      let kind = "normal";
      const wantDeflect =
        stage.pattern === "deflector_all" ||
        (stage.pattern === "deflector_mix" && this.shotIndex % 2 === 0);

      if (wantDeflect) {
        const deflector = this.pickNearestDeflector(emitter.x, emitter.y);
        if (deflector) {
          aimTarget = deflector;
          kind = "fast";
        }
      }

      const ang = Math.atan2(aimTarget.y - emitter.y, aimTarget.x - emitter.x);
      emitter.angle = ang;

      this.projectiles.push({
        x: emitter.x + Math.cos(ang) * 24,
        y: emitter.y + Math.sin(ang) * 24,
        vx: Math.cos(ang) * stage.projectileSpeed,
        vy: Math.sin(ang) * stage.projectileSpeed,
        speed: stage.projectileSpeed,
        radius: 8,
        kind,
        bounces: 0,
        hazardDeflected: false,
        sourceTargetId: null,
      });

      this.shotIndex += 1;
      return;
    }

    const aliveTargets = this.targets.filter((t) => t.alive);
    if (aliveTargets.length === 0) return;

    const firingList = [];
    if (aliveTargets.length === 1) {
      firingList.push(aliveTargets[0]);
    } else {
      const idxA = this.shotIndex % aliveTargets.length;
      const idxB = (this.shotIndex + Math.floor(aliveTargets.length / 2)) % aliveTargets.length;
      firingList.push(aliveTargets[idxA]);
      if (idxB !== idxA) firingList.push(aliveTargets[idxB]);
    }

    firingList.forEach((target, idx) => {
      target.flash = 0.28;
      const ang = Math.atan2(ARENA.cy - target.y, ARENA.cx - target.x);
      target.angle = ang;
      const isFast = firingList.length === 1 ? true : (idx === 0) !== this.salvoFlip;
      const speed = isFast ? stage.projectileSpeedA : stage.projectileSpeedB;
      this.projectiles.push({
        x: target.x + Math.cos(ang) * 28,
        y: target.y + Math.sin(ang) * 28,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        speed,
        radius: 8,
        kind: isFast ? "fast" : "normal",
        bounces: 0,
        hazardDeflected: false,
        sourceTargetId: target.id,
      });
    });

    this.salvoFlip = !this.salvoFlip;
    this.shotIndex += 1;
  }

  updateParticlesAndText(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  update(dt) {
    this.coreFlashTimer = Math.max(0, this.coreFlashTimer - dt);
    this.shieldFlashTimer = Math.max(0, this.shieldFlashTimer - dt);
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    this.bannerTimer = Math.max(0, this.bannerTimer - dt);

    if (this.state === "level_transition") {
      this.updateParticlesAndText(dt);
      this.transitionTimer -= dt;
      if (this.transitionTimer <= 0) {
        this.startPlaying(this.levelId + 1);
      }
      return;
    }

    if (this.state !== "playing") return;

    this.totalElapsed += dt;
    this.levelElapsed += dt;

    const rotSpeed = 4.3;
    if (this.keys.left) this.shieldAngle = normalizeAngle(this.shieldAngle - rotSpeed * dt);
    if (this.keys.right) this.shieldAngle = normalizeAngle(this.shieldAngle + rotSpeed * dt);

    const cfg = this.currentLevel();
    const stage = this.currentStage();

    this.emitters.forEach((e) => {
      e.flash = Math.max(0, e.flash - dt);
    });
    this.staticObstacles.forEach((o) => {
      o.pulse = Math.max(0, o.pulse - dt);
    });
    this.targets.forEach((t) => {
      t.flash = Math.max(0, t.flash - dt);
    });
    this.hazards.forEach((h) => {
      h.angle = normalizeAngle(h.angle + h.angularSpeed * dt);
      h.x = ARENA.cx + Math.cos(h.angle) * h.orbitRadius;
      h.y = ARENA.cy + Math.sin(h.angle) * h.orbitRadius;
      h.flash = Math.max(0, h.flash - dt);
    });

    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireWave();
      if (stage.mode === "targets") {
        const aliveCount = this.targets.filter((t) => t.alive).length;
        this.fireTimer = aliveCount === 1 ? stage.fireInterval * 0.72 : stage.fireInterval;
      } else {
        this.fireTimer = stage.fireInterval;
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      for (const obs of this.staticObstacles) {
        if (obs.role === "deflector" && p.bounces === 0) {
          if (dist(p.x, p.y, obs.x, obs.y) <= obs.radius + p.radius) {
            p.bounces += 1;
            obs.pulse = 0.35;
            const bounceAngle = Math.atan2(ARENA.cy - obs.y, ARENA.cx - obs.x);
            p.x = obs.x + Math.cos(bounceAngle) * (obs.radius + p.radius + 2);
            p.y = obs.y + Math.sin(bounceAngle) * (obs.radius + p.radius + 2);
            p.vx = Math.cos(bounceAngle) * p.speed;
            p.vy = Math.sin(bounceAngle) * p.speed;
            sfx.bounce();
            this.spawnParticles(obs.x, obs.y, "#38bdf8", 8, 120);
            break;
          }
        }
      }

      if (!p.hazardDeflected) {
        for (const h of this.hazards) {
          if (dist(p.x, p.y, h.x, h.y) <= h.radius + p.radius) {
            p.hazardDeflected = true;
            h.flash = 0.35;
            const toCore = Math.atan2(ARENA.cy - p.y, ARENA.cx - p.x);
            const boostedSpeed = p.speed + 16;
            p.speed = boostedSpeed;
            p.vx = Math.cos(toCore) * boostedSpeed;
            p.vy = Math.sin(toCore) * boostedSpeed;
            sfx.bounce();
            this.spawnParticles(h.x, h.y, "#fb7185", 10, 140);
            this.addFloatingText(h.x, h.y - 22, "DEFLECT!", "#fb7185");
            break;
          }
        }
      }

      const dx = p.x - ARENA.cx;
      const dy = p.y - ARENA.cy;
      const dCore = Math.hypot(dx, dy);
      const movingTowardCore = dx * p.vx + dy * p.vy < 0;

      const minShieldR = ARENA.shieldRadius - ARENA.shieldThickness * 0.5 - p.radius;
      const maxShieldR = ARENA.shieldRadius + ARENA.shieldThickness * 0.5 + p.radius;

      if (movingTowardCore && dCore >= minShieldR && dCore <= maxShieldR) {
        const projAngle = Math.atan2(dy, dx);
        const angleDiff = Math.abs(normalizeAngle(projAngle - this.shieldAngle));
        if (angleDiff <= cfg.shieldArc * 0.5 + 0.05) {
          const isPerfect = angleDiff <= cfg.sweetArc * 0.5;
          this.handleBlock(p, isPerfect);
          this.projectiles.splice(i, 1);
          if (this.state !== "playing") return;
          continue;
        }
      }

      if (dCore <= ARENA.coreRadius + p.radius) {
        this.handleCoreHit(p);
        this.projectiles.splice(i, 1);
        if (this.state !== "playing") return;
        continue;
      }

      if (p.x < -60 || p.x > ARENA.width + 60 || p.y < -60 || p.y > ARENA.height + 60) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.reflectedBolts.length - 1; i >= 0; i--) {
      const bolt = this.reflectedBolts[i];
      const target =
        this.targets.find((t) => t.id === bolt.targetId && t.alive) ||
        this.targets.find((t) => t.alive);

      if (!target) {
        this.reflectedBolts.splice(i, 1);
        continue;
      }

      const ang = Math.atan2(target.y - bolt.y, target.x - bolt.x);
      const spd = 500;
      bolt.vx = Math.cos(ang) * spd;
      bolt.vy = Math.sin(ang) * spd;
      bolt.x += bolt.vx * dt;
      bolt.y += bolt.vy * dt;

      if (dist(bolt.x, bolt.y, target.x, target.y) <= target.radius + bolt.radius) {
        const applied = Math.min(target.hp, bolt.damage);
        target.hp = Math.max(0, target.hp - applied);
        this.levelProgress = Math.min(this.levelTotalGoal, this.levelProgress + applied);
        target.flash = 0.3;
        sfx.targetHit();
        this.spawnParticles(target.x, target.y, "#34d399", 14, 180);
        this.addFloatingText(
          target.x,
          target.y - 30,
          `${target.id} HIT!`,
          "#34d399"
        );

        if (target.hp <= 0) {
          target.alive = false;
          this.score += 250;
          this.spawnParticles(target.x, target.y, "#fbbf24", 24, 230);
          this.addFloatingText(target.x, target.y - 46, `${target.id} DOWN!`, "#fbbf24");
        }

        this.reflectedBolts.splice(i, 1);

        if (this.targets.every((t) => !t.alive)) {
          this.advanceStageOrLevel();
          return;
        }
      }
    }

    this.updateParticlesAndText(dt);
    this.syncHud();
  }

  handleBlock(proj, isPerfect) {
    this.totalBlocks += 1;
    this.blocksInStage += 1;
    if (isPerfect) {
      this.perfectBlocks += 1;
      this.combo = Math.min(5, this.combo + 1);
    }
    const gained = (isPerfect ? 150 : 100) * this.combo;
    this.score += gained;
    this.shieldFlashTimer = 0.16;

    sfx.block(isPerfect);
    this.spawnParticles(
      proj.x,
      proj.y,
      isPerfect ? "#34d399" : "#38bdf8",
      isPerfect ? 14 : 9,
      165
    );
    this.addFloatingText(
      proj.x,
      proj.y - 16,
      isPerfect ? `PERFECT +${gained}` : `BLOCK +${gained}`,
      isPerfect ? "#34d399" : "#7dd3fc"
    );

    const stage = this.currentStage();
    if (stage.mode === "blocks") {
      this.levelProgress = Math.min(this.levelTotalGoal, this.levelProgress + 1);
      if (this.blocksInStage >= stage.goalBlocks) {
        this.advanceStageOrLevel();
      }
    } else {
      this.reflectedBolts.push({
        x: proj.x,
        y: proj.y,
        vx: 0,
        vy: 0,
        radius: 8,
        damage: 1,
        targetId: proj.sourceTargetId,
      });
    }
  }

  handleCoreHit(proj) {
    this.coreHp = Math.max(0, this.coreHp - 1);
    this.combo = 1;
    this.coreFlashTimer = 0.35;
    this.shakeTimer = 0.25;
    sfx.coreHit();
    this.spawnParticles(proj.x, proj.y, "#fb7185", 16, 180);
    this.addFloatingText(ARENA.cx, ARENA.cy - 34, "CORE HIT!", "#fb7185");

    if (this.coreHp <= 0) {
      this.syncHud();
      this.showGameOverOverlay();
    }
  }

  syncHud() {
    const stage = this.currentStage();
    ui.level.textContent = `${this.levelId} / ${TOTAL_LEVELS}`;
    ui.score.textContent = String(this.score).padStart(4, "0");
    ui.timer.textContent = formatTime(this.totalElapsed);
    ui.combo.textContent = `PRECISION BONUS: x${this.combo}`;
    ui.hint.textContent = stage.hint;

    let hpHtml = "";
    for (let i = 0; i < this.maxCoreHp; i++) {
      hpHtml += `<span class="hp-pip ${i >= this.coreHp ? "lost" : ""}"></span>`;
    }
    ui.hp.innerHTML = hpHtml;

    ui.objective.textContent = `${this.levelProgress} / ${this.levelTotalGoal}`;
    ui.pauseBtn.textContent = this.state === "paused" ? "RESUME" : "PAUSE";
    ui.pauseBtn.disabled = this.state !== "playing" && this.state !== "paused";
  }

  render() {
    ctx.save();

    if (this.shakeTimer > 0) {
      const mag = (this.shakeTimer / 0.25) * 6;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    ctx.fillStyle = "#080d1a";
    ctx.fillRect(0, 0, ARENA.width, ARENA.height);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    const gridSize = 45;
    for (let x = 0; x <= ARENA.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ARENA.height);
      ctx.stroke();
    }
    for (let y = 0; y <= ARENA.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(ARENA.width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, 0, Math.PI * 2);
    ctx.stroke();

    if (this.hazards.length > 0) {
      const uniqueRadii = [...new Set(this.hazards.map((h) => h.orbitRadius))];
      ctx.strokeStyle = "rgba(251, 113, 133, 0.14)";
      for (const r of uniqueRadii) {
        ctx.beginPath();
        ctx.arc(ARENA.cx, ARENA.cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    const stage = this.currentStage();
    if (stage.previewLine && this.projectiles.length > 0) {
      const p = this.projectiles[0];
      const ang = Math.atan2(p.y - ARENA.cy, p.x - ARENA.cx);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(
        ARENA.cx + Math.cos(ang) * ARENA.shieldRadius,
        ARENA.cy + Math.sin(ang) * ARENA.shieldRadius
      );
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for (const obs of this.staticObstacles) {
      if (obs.pulse > 0) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${obs.pulse * 2})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius + 10 * (1 - obs.pulse), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.drawImage(sprites.staticObstacle, obs.x - 36, obs.y - 36);
      if (obs.role === "deflector") {
        ctx.fillStyle = "rgba(125, 211, 252, 0.75)";
        ctx.font = "700 10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("BOUNCE", obs.x, obs.y + 38);
      }
    }

    for (const em of this.emitters) {
      ctx.save();
      ctx.translate(em.x, em.y);
      ctx.rotate(em.angle);
      if (em.flash > 0) {
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 14;
      }
      ctx.drawImage(sprites.emitter, -32, -32);
      ctx.restore();
    }

    for (const t of this.targets) {
      if (!t.alive) {
        ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.font = "700 11px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${t.id} OFFLINE`, t.x, t.y + 4);
        continue;
      }

      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(this.levelElapsed * (t.id === "ALPHA" || t.id === "GAMMA" ? 0.9 : -0.9));
      if (t.flash > 0) {
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 18;
      }
      ctx.drawImage(sprites.targetNode, -38, -38);
      ctx.restore();

      ctx.fillStyle = "#fde68a";
      ctx.font = "700 11px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`TARGET ${t.id}`, t.x, t.y - 36);

      const barW = 54;
      const barH = 6;
      const bx = t.x - barW / 2;
      const by = t.y + 32;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(bx, by, barW, barH);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(bx, by, (barW * t.hp) / t.maxHp, barH);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, barW, barH);
    }

    for (const h of this.hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(this.levelElapsed * 2.2);
      if (h.flash > 0) {
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 18;
      }
      ctx.drawImage(sprites.dynamicHazard, -32, -32);
      ctx.restore();

      ctx.fillStyle = "rgba(253, 164, 175, 0.85)";
      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText("HAZARD", h.x, h.y + 34);
    }

    for (const bolt of this.reflectedBolts) {
      ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x - bolt.vx * 0.045, bolt.y - bolt.vy * 0.045);
      ctx.stroke();
      ctx.drawImage(sprites.projectileReflected, bolt.x - 18, bolt.y - 18);
    }

    for (const p of this.projectiles) {
      ctx.strokeStyle = p.kind === "fast" ? "rgba(251, 191, 36, 0.38)" : "rgba(251, 113, 133, 0.38)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06);
      ctx.stroke();
      const sprite = p.kind === "fast" ? sprites.projectileFast : sprites.projectileNormal;
      ctx.drawImage(sprite, p.x - 18, p.y - 18);
    }

    const coreSprite = this.coreFlashTimer > 0 ? sprites.coreDamaged : sprites.core;
    ctx.drawImage(coreSprite, ARENA.cx - 48, ARENA.cy - 48);

    const cfg = this.currentLevel();
    const halfArc = cfg.shieldArc * 0.5;
    const halfSweet = cfg.sweetArc * 0.5;

    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle =
      this.shieldFlashTimer > 0 ? "rgba(52, 211, 153, 0.95)" : "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = ARENA.shieldThickness + 8;
    ctx.beginPath();
    ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, this.shieldAngle - halfArc, this.shieldAngle + halfArc);
    ctx.stroke();

    ctx.strokeStyle = this.shieldFlashTimer > 0 ? "#a7f3d0" : "#38bdf8";
    ctx.lineWidth = ARENA.shieldThickness;
    ctx.beginPath();
    ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, this.shieldAngle - halfArc, this.shieldAngle + halfArc);
    ctx.stroke();

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = ARENA.shieldThickness - 3;
    ctx.beginPath();
    ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, this.shieldAngle - halfSweet, this.shieldAngle + halfSweet);
    ctx.stroke();
    ctx.restore();

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.font = "800 13px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    if (this.bannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.bannerTimer * 1.5);
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 1.5;
      const bw = 340;
      const bh = 34;
      const bx = ARENA.cx - bw / 2;
      const by = 18;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "800 13px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.bannerText, ARENA.cx, by + bh / 2);
      ctx.restore();
    }

    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastFrameTime) / 1000));
    this.lastFrameTime = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame((ts) => this.loop(ts));
  }
}

window.ShieldCircle.game = new ShieldCircleGame();
