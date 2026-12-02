const { ARENA, LEVEL_CONFIGS, createSprites } = window.ShieldCircle;
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const sprites = createSprites();

let shieldAngle = Math.PI;

function updatePointerAngle(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = ARENA.width / rect.width;
  const scaleY = ARENA.height / rect.height;
  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;
  shieldAngle = Math.atan2(y - ARENA.cy, x - ARENA.cx);
}

canvas.addEventListener("pointermove", (e) => updatePointerAngle(e.clientX, e.clientY));
canvas.addEventListener("pointerdown", (e) => updatePointerAngle(e.clientX, e.clientY));

function renderLoop() {
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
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

  requestAnimationFrame(renderLoop);
}

requestAnimationFrame(renderLoop);