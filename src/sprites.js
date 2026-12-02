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
    });

    const coreDamaged = makeCanvas(96, 96, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = "#2b0c16";
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    return { core, coreDamaged };
  }

  window.ShieldCircle.createSprites = createSprites;
})();