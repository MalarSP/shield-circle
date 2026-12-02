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

window.ShieldCircle.TOTAL_LEVELS = 5;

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
  },

  3: {
    id: 3,
    name: "LEVEL 3 · TRI-VECTOR SIEGE",
    introDesc:
      "Three-way triangular vectors, counter-orbiting hazards, and triple target relays push your reaction speed.",
    coreHp: 5,
    shieldArc: Math.PI * 0.38,
    sweetArc: Math.PI * 0.16,
    stages: [
      {
        title: "TRIANGLE LOCK",
        hint: "Three emitters encircle the core. Block rapid shots!",
        mode: "blocks",
        goalBlocks: 7,
        fireInterval: 1.15,
        projectileSpeed: 220,
        emitters: ringPositions(3, 290, 210, -Math.PI / 2),
        staticObstacles: ringPositions(3, 150, 150, Math.PI / 6).map((p) => ({
          ...p,
          radius: 18,
          role: "pillar",
        })),
        pattern: "sequential_direct",
      },
      {
        title: "PINBALL ARENA",
        hint: "Static bounce prisms combined with an orbiting hazard!",
        mode: "blocks",
        goalBlocks: 7,
        fireInterval: 1.18,
        projectileSpeed: 225,
        emitters: [
          { x: 150, y: 130 },
          { x: 750, y: 130 },
          { x: 150, y: 470 },
          { x: 750, y: 470 },
        ],
        staticObstacles: [
          { x: 315, y: 205, radius: 22, role: "deflector" },
          { x: 585, y: 205, radius: 22, role: "deflector" },
          { x: 315, y: 395, radius: 22, role: "deflector" },
          { x: 585, y: 395, radius: 22, role: "deflector" },
        ],
        dynamicHazards: [{ orbitRadius: 162, angle: 0, angularSpeed: 1.05, radius: 19 }],
        pattern: "deflector_mix",
      },
      {
        title: "COUNTER ORBIT",
        hint: "Dual vertical targets with counter-rotating hazards!",
        mode: "targets",
        fireInterval: 2.1,
        projectileSpeedA: 270,
        projectileSpeedB: 180,
        targets: makeTargets(
          [
            { x: 245, y: 135 },
            { x: 655, y: 465 },
          ],
          4
        ),
        dynamicHazards: [
          { orbitRadius: 172, angle: 0.2, angularSpeed: 1.0, radius: 19 },
          { orbitRadius: 205, angle: 2.8, angularSpeed: -0.9, radius: 19 },
        ],
      },
      {
        title: "TRIPLE TARGETS",
        hint: "Three active targets (ALPHA, BETA, GAMMA)! Neutralize all 3.",
        mode: "targets",
        fireInterval: 2.35,
        projectileSpeedA: 275,
        projectileSpeedB: 185,
        targets: makeTargets(ringPositions(3, 290, 200, -Math.PI / 2), 3),
        dynamicHazards: [{ orbitRadius: 180, angle: 0.5, angularSpeed: 0.95, radius: 19 }],
      },
    ],
  },

  4: {
    id: 4,
    name: "LEVEL 4 · PRECISION GAUNTLET",
    introDesc:
      "Tighter shield arc, hexagonal emitter rings, and high-speed dual/triple target volleys.",
    coreHp: 5,
    shieldArc: Math.PI * 0.34,
    sweetArc: Math.PI * 0.14,
    stages: [
      {
        title: "RAPID PULSE",
        hint: "6-emitter hex ring firing fast pulses. Rotate cleanly!",
        mode: "blocks",
        goalBlocks: 8,
        fireInterval: 1.02,
        projectileSpeed: 245,
        emitters: ringPositions(6, 305, 210, 0),
        pattern: "zigzag_direct",
      },
      {
        title: "DOUBLE RING",
        hint: "3 hazards + static deflectors. Stay sharp!",
        mode: "blocks",
        goalBlocks: 8,
        fireInterval: 1.08,
        projectileSpeed: 245,
        emitters: [
          { x: 145, y: 125 },
          { x: 755, y: 125 },
          { x: 145, y: 475 },
          { x: 755, y: 475 },
        ],
        staticObstacles: [
          { x: 315, y: 205, radius: 22, role: "deflector" },
          { x: 585, y: 395, radius: 22, role: "deflector" },
        ],
        dynamicHazards: [
          { orbitRadius: 175, angle: 0, angularSpeed: 1.05, radius: 18 },
          { orbitRadius: 175, angle: (Math.PI * 2) / 3, angularSpeed: 1.05, radius: 18 },
          { orbitRadius: 175, angle: (Math.PI * 4) / 3, angularSpeed: 1.05, radius: 18 },
        ],
        pattern: "deflector_mix",
      },
      {
        title: "SPLIT STRIKE",
        hint: "Reinforced dual targets (5 HP each) + fast counter hazards!",
        mode: "targets",
        fireInterval: 2.0,
        projectileSpeedA: 280,
        projectileSpeedB: 185,
        targets: makeTargets(
          [
            { x: 150, y: 300 },
            { x: 750, y: 300 },
          ],
          5
        ),
        staticObstacles: [
          { x: 450, y: 150, radius: 21, role: "deflector" },
          { x: 450, y: 450, radius: 21, role: "deflector" },
        ],
        dynamicHazards: [
          { orbitRadius: 182, angle: 0.8, angularSpeed: -1.15, radius: 19 },
          { orbitRadius: 182, angle: Math.PI + 0.8, angularSpeed: -1.15, radius: 19 },
        ],
      },
      {
        title: "HEX BARRAGE",
        hint: "3 targets + dual hazards. Hit center green for bonus score!",
        mode: "targets",
        fireInterval: 2.15,
        projectileSpeedA: 285,
        projectileSpeedB: 190,
        targets: makeTargets(ringPositions(3, 295, 200, Math.PI / 6), 4),
        dynamicHazards: [
          { orbitRadius: 178, angle: 0, angularSpeed: 1.1, radius: 18 },
          { orbitRadius: 178, angle: Math.PI, angularSpeed: 1.1, radius: 18 },
        ],
      },
    ],
  },

  5: {
    id: 5,
    name: "LEVEL 5 · OMEGA CORE FINALE",
    introDesc:
      "The ultimate Shield Circle test: 6-way hex barrages, mirror prisms, and quad simultaneous targets.",
    coreHp: 5,
    shieldArc: Math.PI * 0.32,
    sweetArc: Math.PI * 0.14,
    stages: [
      {
        title: "OMEGA RING",
        hint: "Hex emitters + 3 dynamic hazards. Block precision bolts!",
        mode: "blocks",
        goalBlocks: 9,
        fireInterval: 0.96,
        projectileSpeed: 260,
        emitters: ringPositions(6, 305, 210, Math.PI / 6),
        dynamicHazards: [
          { orbitRadius: 180, angle: 0, angularSpeed: 1.2, radius: 18 },
          { orbitRadius: 180, angle: (Math.PI * 2) / 3, angularSpeed: 1.2, radius: 18 },
          { orbitRadius: 180, angle: (Math.PI * 4) / 3, angularSpeed: 1.2, radius: 18 },
        ],
        pattern: "zigzag_direct",
      },
      {
        title: "MIRROR MAZE",
        hint: "4 static bounce prisms + 3 orbiting hazards!",
        mode: "blocks",
        goalBlocks: 9,
        fireInterval: 0.98,
        projectileSpeed: 260,
        emitters: [
          { x: 145, y: 125 },
          { x: 755, y: 125 },
          { x: 145, y: 475 },
          { x: 755, y: 475 },
        ],
        staticObstacles: [
          { x: 315, y: 205, radius: 22, role: "deflector" },
          { x: 585, y: 205, radius: 22, role: "deflector" },
          { x: 315, y: 395, radius: 22, role: "deflector" },
          { x: 585, y: 395, radius: 22, role: "deflector" },
        ],
        dynamicHazards: [
          { orbitRadius: 162, angle: 0.5, angularSpeed: -1.2, radius: 18 },
          { orbitRadius: 162, angle: 2.6, angularSpeed: -1.2, radius: 18 },
          { orbitRadius: 162, angle: 4.7, angularSpeed: -1.2, radius: 18 },
        ],
        pattern: "deflector_mix",
      },
      {
        title: "QUAD TARGETS",
        hint: "4 target nodes online! Reflect bolts to shut down ALPHA–DELTA.",
        mode: "targets",
        fireInterval: 2.05,
        projectileSpeedA: 290,
        projectileSpeedB: 192,
        targets: makeTargets(
          [
            { x: 160, y: 145 },
            { x: 740, y: 145 },
            { x: 740, y: 455 },
            { x: 160, y: 455 },
          ],
          3
        ),
        dynamicHazards: [
          { orbitRadius: 182, angle: 0.3, angularSpeed: 1.15, radius: 18 },
          { orbitRadius: 182, angle: Math.PI + 0.3, angularSpeed: 1.15, radius: 18 },
        ],
      },
      {
        title: "FINAL PROTOCOL",
        hint: "FINAL STAND! Destroy all 4 Omega Targets to beat Shield Circle!",
        mode: "targets",
        fireInterval: 1.95,
        projectileSpeedA: 295,
        projectileSpeedB: 195,
        targets: makeTargets(
          [
            { x: 150, y: 155 },
            { x: 750, y: 155 },
            { x: 750, y: 445 },
            { x: 150, y: 445 },
          ],
          4
        ),
        staticObstacles: [
          { x: 450, y: 170, radius: 20, role: "deflector" },
          { x: 450, y: 430, radius: 20, role: "deflector" },
        ],
        dynamicHazards: [
          { orbitRadius: 205, angle: 0, angularSpeed: 1.25, radius: 18 },
          { orbitRadius: 205, angle: (Math.PI * 2) / 3, angularSpeed: 1.25, radius: 18 },
          { orbitRadius: 205, angle: (Math.PI * 4) / 3, angularSpeed: 1.25, radius: 18 },
        ],
      },
    ],
  },
};
