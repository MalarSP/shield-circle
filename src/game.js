const { ARENA, LEVEL_CONFIGS, createSprites } = window.ShieldCircle;
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const sprites = createSprites();

let shieldAngle = Math.PI;

function renderShieldScene() {
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.drawImage(sprites.core, ARENA.cx - 48, ARENA.cy - 48);

  const cfg = LEVEL_CONFIGS[1];
  const halfArc = cfg.shieldArc * 0.5;
  const halfSweet = cfg.sweetArc * 0.5;

  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = ARENA.shieldThickness;
  ctx.beginPath();
  ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, shieldAngle - halfArc, shieldAngle + halfArc);
  ctx.stroke();

  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = ARENA.shieldThickness - 3;
  ctx.beginPath();
  ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, shieldAngle - halfSweet, shieldAngle + halfSweet);
  ctx.stroke();
  ctx.restore();
}

renderShieldScene();