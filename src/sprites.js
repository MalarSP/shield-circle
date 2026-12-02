window.ShieldCircle = window.ShieldCircle || {};

(function () {
  function makeCanvas(width, height, drawFn) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  drawFn(ctx, width, height);
  return c;
}

  function createSprites() {
  const core = makeCanvas(96, 96, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;

    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 46);
    halo.addColorStop(0, "rgba(56, 189, 248, 0.95)");
    halo.addColorStop(0.5, "rgba(14, 165, 233, 0.35)");
    halo.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const inner = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 16);
    inner.addColorStop(0, "#e0f2fe");
    inner.addColorStop(0.55, "#38bdf8");
    inner.addColorStop(1, "#0284c7");
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(224, 242, 254, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 19, -0.5, 1.2);
    ctx.stroke();
  });

  const coreDamaged = makeCanvas(96, 96, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 46);
    halo.addColorStop(0, "rgba(251, 113, 133, 0.95)");
    halo.addColorStop(0.5, "rgba(244, 63, 94, 0.35)");
    halo.addColorStop(1, "rgba(244, 63, 94, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2b0c16";
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
  });

  const projectileNormal = makeCanvas(36, 36, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17);
    glow.addColorStop(0, "#fff7ed");
    glow.addColorStop(0.35, "#fb7185");
    glow.addColorStop(1, "rgba(251, 113, 133, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff1f2";
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const projectileFast = makeCanvas(36, 36, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17);
    glow.addColorStop(0, "#fefce8");
    glow.addColorStop(0.4, "#fbbf24");
    glow.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#fef3c7";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.fillRect(-6, -6, 12, 12);
    ctx.strokeRect(-6, -6, 12, 12);
    ctx.restore();
  });

  const projectileReflected = makeCanvas(36, 36, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17);
    glow.addColorStop(0, "#ecfeff");
    glow.addColorStop(0.45, "#34d399");
    glow.addColorStop(1, "rgba(52, 211, 153, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d1fae5";
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const emitter = makeCanvas(64, 64, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const r = 20;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // Barrel pointer facing +X
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.8;
    ctx.fillRect(10, -5, 14, 10);
    ctx.strokeRect(10, -5, 14, 10);
    ctx.restore();
  });

  const targetNode = makeCanvas(76, 76, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const aura = ctx.createRadialGradient(cx, cy, 6, cx, cy, 35);
    aura.addColorStop(0, "rgba(251, 191, 36, 0.45)");
    aura.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 35, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const r = 22;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const staticObstacle = makeCanvas(72, 72, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const dynamicHazard = makeCanvas(64, 64, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 30);
    glow.addColorStop(0, "rgba(244, 63, 94, 0.45)");
    glow.addColorStop(1, "rgba(244, 63, 94, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#311022";
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 21 : 12;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fda4af";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

    return {
      core,
      coreDamaged,
      projectileNormal,
      projectileFast,
      projectileReflected,
      emitter,
      targetNode,
      staticObstacle,
      dynamicHazard,
    };
  }

  window.ShieldCircle.createSprites = function () {
    return createSprites();
  };
})();
