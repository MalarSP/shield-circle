const { ARENA, LEVEL_CONFIGS, createSprites } = window.ShieldCircle;
const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const sprites = createSprites();

let shieldAngle = Math.PI;
const keys = { left: false, right: false };

function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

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

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  if (keys.left) shieldAngle = normalizeAngle(shieldAngle - 4.3 * dt);
  if (keys.right) shieldAngle = normalizeAngle(shieldAngle + 4.3 * dt);

  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.drawImage(sprites.core, ARENA.cx - 48, ARENA.cy - 48);

  const cfg = LEVEL_CONFIGS[1];
  const halfArc = cfg.shieldArc * 0.5;
  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = ARENA.shieldThickness;
  ctx.beginPath();
  ctx.arc(ARENA.cx, ARENA.cy, ARENA.shieldRadius, shieldAngle - halfArc, shieldAngle + halfArc);
  ctx.stroke();
  ctx.restore();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);