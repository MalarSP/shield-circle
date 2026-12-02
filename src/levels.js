window.ShieldCircle = window.ShieldCircle || {};

window.ShieldCircle.ARENA = {
  width: 900,
  height: 600,
  cx: 450,
  cy: 300,
  coreRadius: 24,
  shieldRadius: 72,
  shieldThickness: 12,
};

function ringPositions(count, rx, ry, offsetAngle = 0) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const a = offsetAngle + (i * Math.PI * 2) / count;
    list.push({
      x: Math.round(450 + Math.cos(a) * rx),
      y: Math.round(300 + Math.sin(a) * ry),
    });
  }
  return list;
}

window.ShieldCircle.TOTAL_LEVELS = 1;
window.ShieldCircle.LEVEL_CONFIGS = {
  1: {
    id: 1,
    name: "LEVEL 1 · CORE CALIBRATION",
    introDesc: "Rotate your shield around the central core to block direct projectiles.",
    coreHp: 5,
    shieldArc: Math.PI * 0.52,
    sweetArc: Math.PI * 0.22,
    stages: [
      {
        title: "DIRECT ORBIT",
        hint: "Rotate shield with Mouse or A/D (←/→) to block incoming shots.",
        mode: "blocks",
        goalBlocks: 4,
        fireInterval: 1.5,
        projectileSpeed: 175,
        previewLine: true,
        emitters: [
          { x: 140, y: 300 },
          { x: 760, y: 300 },
        ],
        staticObstacles: [
          { x: 450, y: 150, radius: 24, role: "pillar" },
          { x: 450, y: 450, radius: 24, role: "pillar" },
        ],
        pattern: "two_step_lr",
      },
    ],
  },
};