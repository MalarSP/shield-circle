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

window.ShieldCircle.TOTAL_LEVELS = 1;
window.ShieldCircle.LEVEL_CONFIGS = {
  1: {
    id: 1,
    name: "LEVEL 1 · CORE CALIBRATION",
    introDesc: "Rotate your shield around the central core.",
    coreHp: 5,
    shieldArc: Math.PI * 0.52,
    sweetArc: Math.PI * 0.22,
    stages: [],
  },
};