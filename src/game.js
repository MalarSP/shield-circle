const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

function renderCoreScene() {
  ctx.fillStyle = "#080d1a";
  ctx.fillRect(0, 0, 900, 600);
  if (window.ShieldCircle && window.ShieldCircle.createSprites) {
    const sprites = window.ShieldCircle.createSprites();
    ctx.drawImage(sprites.core, 450 - 48, 300 - 48);
  }
}

renderCoreScene();