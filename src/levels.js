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

const TARGET_NAMES = ["ALPHA", "BETA", "GAMMA", "DELTA"];

function makeTargets(positions, maxHp) {
  return positions.map((pos, idx) => ({
    id: TARGET_NAMES[idx],
    x: pos.x,
    y: pos.y,
    radius: 25,
    maxHp,
  }));
}

window.ShieldCircle.TOTAL_LEVELS = 2;

window.ShieldCircle.LEVEL_CONFIGS = {
  1: {
    id: 1,
    name: "LEVEL 1 · CORE CALIBRATION",
    introDesc:
      "Rotate your shield around the central core to block direct projectiles and static obstacle bounces.",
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
      {
        title: "CARDINAL SWEEP",
        hint: "Track all 4 cardinal emitters around the core.",
        mode: "blocks",
        goalBlocks: 5,
        fireInterval: 1.35,
        projectileSpeed: 185,
        emitters: ringPositions(4, 290, 215, 0),
        staticObstacles: [
          { x: 325, y: 195, radius: 20, role: "pillar" },
          { x: 575, y: 195, radius: 20, role: "pillar" },
          { x: 325, y: 405, radius: 20, role: "pillar" },
          { x: 575, y: 405, radius: 20, role: "pillar" },
        ],
        pattern: "sequential_direct",
      },
      {
        title: "STATIC BOUNCE",
        hint: "Shots bounce off static BOUNCE obstacles! Watch the redirected angle.",
        mode: "blocks",
        goalBlocks: 5,
        fireInterval: 1.45,
        projectileSpeed: 190,
        emitters: [
          { x: 150, y: 130 },
          { x: 750, y: 130 },
          { x: 150, y: 470 },
          { x: 750, y: 470 },
        ],
        staticObstacles: [
          { x: 315, y: 205, radius: 24, role: "deflector" },
          { x: 585, y: 205, radius: 24, role: "deflector" },
          { x: 315, y: 395, radius: 24, role: "deflector" },
          { x: 585, y: 395, radius: 24, role: "deflector" },
        ],
        pattern: "deflector_all",
      },
      {
        title: "PRISM CROSS",
        hint: "Block both direct lane shots and static obstacle bounces to clear Level 1!",
        mode: "blocks",
        goalBlocks: 6,
        fireInterval: 1.35,
        projectileSpeed: 200,
        emitters: [
          { x: 150, y: 130 },
          { x: 750, y: 130 },
          { x: 150, y: 470 },
          { x: 750, y: 470 },
        ],
        staticObstacles: [
          { x: 315, y: 205, radius: 24, role: "deflector" },
          { x: 585, y: 205, radius: 24, role: "deflector" },
          { x: 315, y: 395, radius: 24, role: "deflector" },
          { x: 585, y: 395, radius: 24, role: "deflector" },
        ],
        pattern: "deflector_mix",
      },
    ],
  },

  2: {
    id: 2,
    name: "LEVEL 2 · DUAL TARGETS & HAZARDS",
    introDesc:
      "Dual simultaneous targets fire paired salvos while orbiting dynamic hazards bend trajectories mid-flight.",
    coreHp: 5,
    shieldArc: Math.PI * 0.42,
    sweetArc: Math.PI * 0.18,
    stages: [
      {
        title: "TWIN SIGNALS",
        hint: "Block dual simultaneous shots to reflect bolts into ALPHA & BETA!",
        mode: "targets",
        fireInterval: 2.25,
        projectileSpeedA: 245,
        projectileSpeedB: 168,
        targets: makeTargets(
          [
            { x: 155, y: 215 },
            { x: 745, y: 385 },
          ],
          3
        ),
        staticObstacles: [
          { x: 450, y: 120, radius: 20, role: "pillar" },
          { x: 450, y: 480, radius: 20, role: "pillar" },
        ],
      },
      {
        title: "ORBITING HAZARD",
        hint: "Watch the moving HAZARD drone — it deflects shots mid-flight!",
        mode: "blocks",
        goalBlocks: 6,
        fireInterval: 1.28,
        projectileSpeed: 205,
        emitters: ringPositions(4, 295, 200, Math.PI / 4),
        dynamicHazards: [{ orbitRadius: 178, angle: 0.3, angularSpeed: 0.9, radius: 20 }],
        pattern: "sequential_direct",
      },
      {
        title: "DUAL DEFLECTORS",
        hint: "Neutralize both targets while dodging orbiting hazard deflections!",
        mode: "targets",
        fireInterval: 2.25,
        projectileSpeedA: 255,
        projectileSpeedB: 172,
        targets: makeTargets(
          [
            { x: 155, y: 215 },
            { x: 745, y: 385 },
          ],
          3
        ),
        dynamicHazards: [
          { orbitRadius: 182, angle: 0.4, angularSpeed: 0.85, radius: 20 },
          { orbitRadius: 182, angle: Math.PI + 0.4, angularSpeed: 0.85, radius: 20 },
        ],
      },
      {
        title: "TWIN OVERDRIVE",
        hint: "Center green blocks earn bonus score and combo!",
        mode: "targets",
        fireInterval: 2.15,
        projectileSpeedA: 265,
        projectileSpeedB: 175,
        targets: makeTargets(
          [
            { x: 165, y: 390 },
            { x: 735, y: 210 },
          ],
          4
        ),
        staticObstacles: [
          { x: 450, y: 120, radius: 20, role: "pillar" },
          { x: 450, y: 480, radius: 20, role: "pillar" },
        ],
        dynamicHazards: [
          { orbitRadius: 184, angle: 1.0, angularSpeed: -0.95, radius: 20 },
          { orbitRadius: 184, angle: Math.PI + 1.0, angularSpeed: -0.95, radius: 20 },
        ],
      },
    ],
  }
};
