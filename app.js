(() => {
  const snowCanvas = document.getElementById("snowCanvas");
  const sparkleCanvas = document.getElementById("sparkleCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  const sparkleCtx = sparkleCanvas.getContext("2d");

  const musicBtn = document.getElementById("musicBtn");
  const burstBtn = document.getElementById("burstBtn");
  const replayBtn = document.getElementById("replayBtn");
  const welcomeOverlay = document.getElementById("welcomeOverlay");
  const openGiftBtn = document.getElementById("openGiftBtn");

  const modal = document.getElementById("photoModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalClose = document.getElementById("modalClose");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    for (const canvas of [snowCanvas, sparkleCanvas]) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sparkleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  // ---------------- Realistic High-DPI Procedural Tree Canvas ----------------
  const treeCanvas = document.getElementById("treeCanvas");
  const treeCtx = treeCanvas ? treeCanvas.getContext("2d") : null;
  const TREE_W = 840;
  const TREE_H = 1040;

  // Deterministic PRNG so pine needles & decorations stay rock-solid
  function makeRng(seed = 2026) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Pre-render lush pine boughs, thousands of needles, snow dusting & bark trunk
  const foliageCanvas = document.createElement("canvas");
  foliageCanvas.width = TREE_W;
  foliageCanvas.height = TREE_H;
  const foliageCtx = foliageCanvas.getContext("2d");

  function bakeRealisticTreeFoliage() {
    const ctx = foliageCtx;
    const rand = makeRng(1225);
    const cx = TREE_W / 2;

    // Soft snowy ground mound & shadow
    const groundGrad = ctx.createRadialGradient(cx, 965, 20, cx, 965, 250);
    groundGrad.addColorStop(0, "rgba(232, 244, 255, 0.38)");
    groundGrad.addColorStop(0.65, "rgba(190, 215, 245, 0.16)");
    groundGrad.addColorStop(1, "rgba(190, 215, 245, 0)");
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.ellipse(cx, 965, 250, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Realistic bark trunk
    const trunkGrad = ctx.createLinearGradient(cx - 46, 820, cx + 46, 820);
    trunkGrad.addColorStop(0, "#3b2114");
    trunkGrad.addColorStop(0.35, "#6b3e26");
    trunkGrad.addColorStop(0.65, "#54301d");
    trunkGrad.addColorStop(1, "#2a160c");
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 34, 810);
    ctx.lineTo(cx + 34, 810);
    ctx.quadraticCurveTo(cx + 42, 930, cx + 52, 956);
    ctx.quadraticCurveTo(cx, 968, cx - 52, 956);
    ctx.quadraticCurveTo(cx - 42, 930, cx - 34, 810);
    ctx.closePath();
    ctx.fill();

    // Subtle bark ridges
    ctx.strokeStyle = "rgba(25, 12, 6, 0.45)";
    ctx.lineWidth = 2.5;
    for (let i = -24; i <= 24; i += 9) {
      ctx.beginPath();
      ctx.moveTo(cx + i, 830);
      ctx.quadraticCurveTo(cx + i * 1.15, 895, cx + i * 1.35, 950);
      ctx.stroke();
    }

    // Pine foliage cone: dense overlapping boughs from top (y=90) to bottom (y=875)
    const layers = 26;
    for (let layer = 0; layer < layers; layer++) {
      const t = layer / (layers - 1); // 0 = top, 1 = bottom
      const y = 96 + t * 775;
      const halfSpan = 26 + Math.pow(t, 0.92) * 335;
      const branchCount = Math.floor(5 + t * 14);

      for (let b = 0; b < branchCount; b++) {
        const u = branchCount === 1 ? 0.5 : b / (branchCount - 1); // 0..1 left to right
        const bx = cx + (u - 0.5) * 2 * halfSpan + (rand() - 0.5) * 18;
        const distFromCenter = Math.abs(u - 0.5) * 2;
        const by = y + distFromCenter * distFromCenter * 34 + (rand() - 0.5) * 14;
        const boughLen = 28 + t * 38 + (1 - distFromCenter) * 16;
        const baseAngle = Math.PI * 0.5 + (u - 0.5) * 1.45;

        // Draw pine needles fanning along this bough
        const needleCount = Math.floor(24 + t * 24);
        for (let n = 0; n < needleCount; n++) {
          const nt = n / needleCount;
          const originX = bx + Math.cos(baseAngle) * boughLen * 0.42 * nt;
          const originY = by + Math.sin(baseAngle) * boughLen * 0.35 * nt;
          const spread = (rand() - 0.5) * 1.55;
          const angle = baseAngle + spread;
          const len = (14 + rand() * 18) * (0.65 + 0.45 * t);

          const tipX = originX + Math.cos(angle) * len;
          const tipY = originY + Math.sin(angle) * len;

          // Lighting: inner/bottom needles darker, outer/upper needles brighter emerald
          const lightMix = (1 - nt * 0.35) * (0.45 + 0.55 * rand()) * (0.65 + 0.35 * (1 - t * 0.3));
          const r = Math.round(7 + lightMix * 24);
          const g = Math.round(38 + lightMix * 96);
          const bl = Math.round(22 + lightMix * 46);

          ctx.strokeStyle = `rgb(${r}, ${g}, ${bl})`;
          ctx.lineWidth = 2.4 + rand() * 1.6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          // Soft snow dusting on upper/outer needle tips
          if (rand() < 0.22 && (spread < 0.2 || distFromCenter > 0.55)) {
            ctx.strokeStyle = `rgba(232, 245, 255, ${0.35 + rand() * 0.42})`;
            ctx.lineWidth = 2.0 + rand() * 1.4;
            ctx.beginPath();
            ctx.moveTo(originX + (tipX - originX) * 0.55, originY + (tipY - originY) * 0.55);
            ctx.lineTo(tipX, tipY);
            ctx.stroke();
          }
        }
      }
    }
  }
  bakeRealisticTreeFoliage();

  // Precomputed garlands, 3D metallic baubles, glowing fairy lights & 3D gifts
  const GARLAND_CURVES = [
    { x1: 295, y1: 255, cx: 420, cy: 335, x2: 550, y2: 265 },
    { x1: 215, y1: 425, cx: 420, cy: 525, x2: 630, y2: 430 },
    { x1: 155, y1: 615, cx: 420, cy: 730, x2: 690, y2: 620 },
    { x1: 100, y1: 805, cx: 420, cy: 925, x2: 744, y2: 802 },
  ];

  const BAUBLES = [
    { x: 356, y: 222, r: 15, c1: "#fff2f6", c2: "#e63956", c3: "#7a1026" },
    { x: 486, y: 242, r: 16, c1: "#fffbe0", c2: "#f5b82e", c3: "#8a5c08" },
    { x: 418, y: 368, r: 18, c1: "#fff0f5", c2: "#ff6b9d", c3: "#8f1d47" },
    { x: 308, y: 405, r: 16, c1: "#eefcff", c2: "#56cfe1", c3: "#165b6e" },
    { x: 540, y: 402, r: 17, c1: "#fffbe0", c2: "#f5b82e", c3: "#8a5c08" },
    { x: 355, y: 530, r: 18, c1: "#fff2f6", c2: "#e63956", c3: "#7a1026" },
    { x: 482, y: 525, r: 18, c1: "#f5f7ff", c2: "#c8d6e5", c3: "#576574" },
    { x: 255, y: 580, r: 17, c1: "#fffbe0", c2: "#f5b82e", c3: "#8a5c08" },
    { x: 585, y: 575, r: 17, c1: "#fff0f5", c2: "#ff6b9d", c3: "#8f1d47" },
    { x: 420, y: 695, r: 20, c1: "#fff2f6", c2: "#e63956", c3: "#7a1026" },
    { x: 310, y: 745, r: 18, c1: "#eefcff", c2: "#56cfe1", c3: "#165b6e" },
    { x: 535, y: 742, r: 19, c1: "#fffbe0", c2: "#f5b82e", c3: "#8a5c08" },
    { x: 182, y: 808, r: 18, c1: "#fff0f5", c2: "#ff6b9d", c3: "#8f1d47" },
    { x: 660, y: 805, r: 18, c1: "#fff2f6", c2: "#e63956", c3: "#7a1026" },
    { x: 416, y: 850, r: 19, c1: "#fffbe0", c2: "#f5b82e", c3: "#8a5c08" },
  ];

  const FAIRY_LIGHTS = (() => {
    const colors = [
      [255, 224, 120],
      [255, 168, 200],
      [255, 240, 195],
      [145, 238, 255],
      [255, 205, 95],
    ];
    const pts = [
      [388, 175], [452, 182], [350, 240], [420, 232], [492, 248],
      [310, 315], [385, 305], [455, 310], [532, 322],
      [268, 385], [348, 396], [422, 384], [496, 395], [575, 405],
      [226, 468], [312, 462], [392, 482], [468, 470], [548, 482], [618, 492],
      [196, 560], [282, 570], [368, 558], [452, 572], [538, 558], [625, 570],
      [166, 650], [250, 646], [338, 665], [420, 652], [505, 668], [595, 650], [674, 674],
      [135, 742], [220, 755], [308, 742], [395, 762], [485, 750], [575, 764], [662, 748], [718, 782],
      [165, 838], [268, 845], [368, 836], [472, 848], [578, 838], [678, 844],
    ];
    return pts.map(([x, y], idx) => ({
      x,
      y,
      rgb: colors[idx % colors.length],
      phase: idx * 0.65,
    }));
  })();

  const GIFT_BOXES = [
    { x: 300, y: 892, w: 72, h: 58, body: "#e64980", side: "#a61e4d", top: "#ff7aa8", ribbon: "#fff3cc" },
    { x: 382, y: 878, w: 84, h: 72, body: "#f5b82e", side: "#b87a08", top: "#ffe074", ribbon: "#e63956" },
    { x: 478, y: 898, w: 66, h: 52, body: "#2ec4b6", side: "#168077", top: "#72efdd", ribbon: "#fff3cc" },
  ];

  function drawRealisticBauble(ctx, b, scale) {
    if (scale <= 0.01) return;
    const r = b.r * scale;
    ctx.save();

    // Soft cast shadow on pine needles
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.arc(b.x + 3 * scale, b.y + 5 * scale, r, 0, Math.PI * 2);
    ctx.fill();

    // Gold ornament cap & ring
    ctx.strokeStyle = "#ffe07a";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(b.x, b.y - r - 4 * scale, 3.5 * scale, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#e0a82e";
    ctx.fillRect(b.x - 4.5 * scale, b.y - r - 3 * scale, 9 * scale, 5 * scale);

    // 3D metallic sphere gradient
    const grad = ctx.createRadialGradient(
      b.x - r * 0.35,
      b.y - r * 0.35,
      r * 0.08,
      b.x,
      b.y,
      r
    );
    grad.addColorStop(0, b.c1);
    grad.addColorStop(0.32, b.c2);
    grad.addColorStop(1, b.c3);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glossy highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.beginPath();
    ctx.ellipse(b.x - r * 0.34, b.y - r * 0.34, r * 0.22, r * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawGiftBox(ctx, g, scale) {
    if (scale <= 0.01) return;
    const cx = g.x + g.w / 2;
    const cy = g.y + g.h;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
    ctx.beginPath();
    ctx.ellipse(cx + 6, cy + 4, g.w * 0.56, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front face
    ctx.fillStyle = g.body;
    ctx.fillRect(g.x, g.y, g.w, g.h);

    // 3D right side face
    const skew = 14;
    ctx.fillStyle = g.side;
    ctx.beginPath();
    ctx.moveTo(g.x + g.w, g.y);
    ctx.lineTo(g.x + g.w + skew, g.y - 10);
    ctx.lineTo(g.x + g.w + skew, g.y + g.h - 10);
    ctx.lineTo(g.x + g.w, g.y + g.h);
    ctx.closePath();
    ctx.fill();

    // 3D top lid
    ctx.fillStyle = g.top;
    ctx.beginPath();
    ctx.moveTo(g.x - 3, g.y);
    ctx.lineTo(g.x + skew - 3, g.y - 10);
    ctx.lineTo(g.x + g.w + skew + 3, g.y - 10);
    ctx.lineTo(g.x + g.w + 3, g.y);
    ctx.closePath();
    ctx.fill();

    // Satin ribbon front & top
    ctx.fillStyle = g.ribbon;
    ctx.fillRect(cx - 6, g.y, 12, g.h);
    ctx.beginPath();
    ctx.moveTo(cx - 6, g.y);
    ctx.lineTo(cx + skew - 6, g.y - 10);
    ctx.lineTo(cx + skew + 6, g.y - 10);
    ctx.lineTo(cx + 6, g.y);
    ctx.closePath();
    ctx.fill();

    // Ribbon bow on top
    ctx.strokeStyle = g.ribbon;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx - 2, g.y - 12, 10, 5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, g.y - 12, 10, 5, 0.35, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  let buildStartTime = null;
  let buildComplete = false;

  function renderTreeCanvas(nowMs) {
    if (!treeCtx) return;
    treeCtx.clearRect(0, 0, TREE_W, TREE_H);

    // Elapsed seconds since "Mở cây thông lấp lánh" / "Xem lại"
    const elapsed = buildStartTime === null ? 0 : (nowMs - buildStartTime) / 1000;
    if (buildStartTime === null) return;

    // 1. Progressive bottom-to-top foliage & trunk growth (0.1s -> 2.3s)
    const growU = Math.min(1, Math.max(0, (elapsed - 0.1) / 2.2));
    if (growU > 0) {
      const revealTop = TREE_H - growU * (TREE_H - 60);
      treeCtx.save();
      treeCtx.beginPath();
      treeCtx.rect(0, revealTop, TREE_W, TREE_H - revealTop);
      treeCtx.clip();
      treeCtx.drawImage(foliageCanvas, 0, 0);
      treeCtx.restore();

      // Glowing golden sweep line while growing
      if (growU < 1) {
        const sweepGrad = treeCtx.createLinearGradient(0, revealTop - 16, 0, revealTop + 16);
        sweepGrad.addColorStop(0, "rgba(255, 224, 120, 0)");
        sweepGrad.addColorStop(0.5, "rgba(255, 232, 150, 0.65)");
        sweepGrad.addColorStop(1, "rgba(255, 224, 120, 0)");
        treeCtx.fillStyle = sweepGrad;
        treeCtx.fillRect(80, revealTop - 16, TREE_W - 160, 32);
      }
    }

    // 2. Shimmering Tinsel Garlands (2.2s -> 3.2s)
    GARLAND_CURVES.forEach((g, idx) => {
      const gu = Math.min(1, Math.max(0, (elapsed - (2.2 + idx * 0.22)) / 0.55));
      if (gu <= 0) return;

      const beads = 28;
      const maxBead = Math.floor(beads * gu);
      for (let i = 0; i <= maxBead; i++) {
        const t = i / beads;
        const x = (1 - t) * (1 - t) * g.x1 + 2 * (1 - t) * t * g.cx + t * t * g.x2;
        const y = (1 - t) * (1 - t) * g.y1 + 2 * (1 - t) * t * g.cy + t * t * g.y2;
        const shimmer = 0.55 + 0.45 * Math.sin(nowMs * 0.004 + i * 0.7 + idx);
        treeCtx.fillStyle = i % 2 === 0
          ? `rgba(255, 226, 125, ${0.75 * shimmer + 0.2})`
          : `rgba(255, 182, 212, ${0.75 * shimmer + 0.2})`;
        treeCtx.beginPath();
        treeCtx.arc(x, y, i % 3 === 0 ? 4.4 : 3.2, 0, Math.PI * 2);
        treeCtx.fill();
      }
    });

    // 3. Realistic 3D Metallic Baubles (3.1s -> 4.1s)
    BAUBLES.forEach((b, idx) => {
      const bu = Math.min(1, Math.max(0, (elapsed - (3.1 + idx * 0.065)) / 0.35));
      if (bu <= 0) return;
      // Gentle overshoot pop
      const s = bu < 0.7 ? (bu / 0.7) * 1.15 : 1.15 - ((bu - 0.7) / 0.3) * 0.15;
      drawRealisticBauble(treeCtx, b, s);
    });

    // 4. Realistic Additive-Bloom Fairy Lights (3.8s -> 5.0s)
    treeCtx.save();
    treeCtx.globalCompositeOperation = "lighter";
    FAIRY_LIGHTS.forEach((l, idx) => {
      const lu = Math.min(1, Math.max(0, (elapsed - (3.8 + idx * 0.025)) / 0.3));
      if (lu <= 0) return;

      const pulse = 0.62 + 0.38 * Math.sin(nowMs * 0.0032 + l.phase);
      const alpha = lu * pulse;
      const [r, g, b] = l.rgb;

      const halo = treeCtx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 26 * pulse);
      halo.addColorStop(0, `rgba(255, 252, 235, ${0.95 * alpha})`);
      halo.addColorStop(0.25, `rgba(${r}, ${g}, ${b}, ${0.65 * alpha})`);
      halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      treeCtx.fillStyle = halo;
      treeCtx.beginPath();
      treeCtx.arc(l.x, l.y, 26 * pulse, 0, Math.PI * 2);
      treeCtx.fill();
    });
    treeCtx.restore();

    // 5. Realistic 3D Wrapped Gift Boxes (5.9s -> 6.5s)
    GIFT_BOXES.forEach((g, idx) => {
      const gu = Math.min(1, Math.max(0, (elapsed - (5.9 + idx * 0.16)) / 0.4));
      if (gu <= 0) return;
      const s = gu < 0.75 ? (gu / 0.75) * 1.1 : 1.1 - ((gu - 0.75) / 0.25) * 0.1;
      drawGiftBox(treeCtx, g, s);
    });
  }

  // ---------------- Snowfall Particle System ----------------
  const snowflakes = Array.from({ length: 85 }, () => createSnowflake(true));

  function createSnowflake(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.8,
      vy: 0.45 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * 0.45,
      alpha: 0.35 + Math.random() * 0.55,
      sway: Math.random() * Math.PI * 2,
    };
  }

  // ---------------- Sparkle Particle System ----------------
  const sparkles = [];
  const sparkleColors = ["#fff6b3", "#ffd269", "#ff9ec4", "#ffffff", "#9ef7e4"];

  function spawnSparkle(x, y, burst = false) {
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 1.2 + Math.random() * 3.6 : 0.2 + Math.random() * 0.7;
    sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (burst ? 0.9 : 0.3),
      size: burst ? 2.5 + Math.random() * 4.5 : 1.5 + Math.random() * 2.8,
      life: 1,
      decay: burst ? 0.014 + Math.random() * 0.015 : 0.01 + Math.random() * 0.012,
      color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      isStar: Math.random() > 0.45,
    });
  }

  function triggerSparkleBurst(cx, cy, count = 34) {
    for (let i = 0; i < count; i++) {
      spawnSparkle(cx, cy, true);
    }
  }

  function drawFourPointStar(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size);
    ctx.closePath();
    ctx.fill();
  }

  let frameCount = 0;
  function animate() {
    frameCount++;

    // Snow
    snowCtx.clearRect(0, 0, width, height);
    for (const flake of snowflakes) {
      flake.sway += 0.018;
      flake.x += flake.vx + Math.sin(flake.sway) * 0.32;
      flake.y += flake.vy;

      if (flake.y > height + 10) {
        Object.assign(flake, createSnowflake(false));
      }
      if (flake.x > width + 10) flake.x = -10;
      if (flake.x < -10) flake.x = width + 10;

      snowCtx.beginPath();
      snowCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 250, 255, ${flake.alpha})`;
      snowCtx.fill();
    }

    // Ambient sparkles around the star topper once visible
    if (frameCount % 4 === 0) {
      const starEl = document.getElementById("starTopper");
      if (starEl && starEl.classList.contains("is-visible")) {
        const rect = starEl.getBoundingClientRect();
        spawnSparkle(
          rect.left + rect.width * (0.2 + Math.random() * 0.6),
          rect.top + rect.height * (0.2 + Math.random() * 0.6),
          false
        );
      }
    }

    sparkleCtx.clearRect(0, 0, width, height);
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.018;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      sparkleCtx.save();
      sparkleCtx.globalAlpha = Math.max(0, s.life);
      sparkleCtx.fillStyle = s.color;
      sparkleCtx.shadowColor = s.color;
      sparkleCtx.shadowBlur = 10;

      if (s.isStar) {
        drawFourPointStar(sparkleCtx, s.x, s.y, s.size * 1.35);
      } else {
        sparkleCtx.beginPath();
        sparkleCtx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        sparkleCtx.fill();
      }
      sparkleCtx.restore();
    }

    // Realistic Procedural Tree Canvas
    renderTreeCanvas(performance.now());

    // 2 Striped Tabby Cats orbiting around the tree
    const runningCats = [
      { el: document.getElementById("runningCat1"), offset: 0 },
      { el: document.getElementById("runningCat2"), offset: Math.PI },
    ];
    const tSec = performance.now() * 0.001;
    const orbitRx = Math.min(185, width * 0.42);
    const orbitRy = 22;

    for (const item of runningCats) {
      if (!item.el) continue;
      const angle = tSec * 1.15 + item.offset;
      const x = Math.cos(angle) * orbitRx;
      const y = Math.sin(angle) * orbitRy;
      const facing = Math.sin(angle) >= 0 ? -1 : 1; // face left on front arc, right on back arc
      const depthScale = 0.78 + 0.24 * ((Math.sin(angle) + 1) * 0.5);

      item.el.style.zIndex = Math.sin(angle) >= 0 ? "12" : "1";
      item.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scaleX(${facing}) scale(${depthScale.toFixed(3)})`;
    }

    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // Interactive tap/click sparkles anywhere
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".modal-card") || e.target.closest(".welcome-card")) return;
    triggerSparkleBurst(e.clientX, e.clientY, 16);
  });

  burstBtn.addEventListener("click", () => {
    const starEl = document.getElementById("starTopper");
    if (starEl) {
      const rect = starEl.getBoundingClientRect();
      triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 46);
    } else {
      triggerSparkleBurst(width / 2, height * 0.3, 46);
    }
  });

  // ---------------- Photo Spotlight Modal ----------------
  function openModal(trigger) {
    modalImg.src = trigger.dataset.modalImg || "";
    modalImg.alt = trigger.dataset.modalTitle || "";
    modalTitle.textContent = trigger.dataset.modalTitle || "";
    modalDesc.textContent = trigger.dataset.modalDesc || "";
    modal.hidden = false;
  }

  function closeModal() {
    modal.hidden = true;
  }

  document.querySelectorAll("[data-modal-img]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn));
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // ---------------- Gentle Christmas Music Box (Web Audio API) ----------------
  let audioCtx = null;
  let isPlaying = false;
  let melodyTimer = null;
  let noteIndex = 0;

  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  };

  // "We Wish You a Merry Christmas" gentle music box notes: [note, beats]
  NOTE_FREQ["Fs4"] = 369.99;

  const CHRISTMAS_SONG = [
    ["D4", 1], ["G4", 1], ["G4", 0.5], ["A4", 0.5], ["G4", 0.5], ["Fs4", 0.5],
    ["E4", 1], ["E4", 1], ["E4", 1],
    ["A4", 1], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G4", 0.5],
    ["Fs4", 1], ["D4", 1], ["D4", 1],
    ["B4", 1], ["B4", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 0.5],
    ["G4", 1], ["E4", 1], ["D4", 0.5], ["D4", 0.5],
    ["E4", 1], ["A4", 1], ["Fs4", 1],
    ["G4", 2.2],
  ];

  function playMusicBoxNote(freq, durationSec) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 2, now); // music-box octave

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 4, now);

    const overtoneGain = audioCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.55, durationSec * 1.4));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.6, durationSec * 1.45));
    overtone.stop(now + 0.4);
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const [noteName, beats] = CHRISTMAS_SONG[noteIndex % CHRISTMAS_SONG.length];
    const beatMs = 460;
    const durationMs = beats * beatMs;

    playMusicBoxNote(NOTE_FREQ[noteName], durationMs / 1000);
    noteIndex = (noteIndex + 1) % CHRISTMAS_SONG.length;

    melodyTimer = window.setTimeout(scheduleNextNote, durationMs);
  }

  function startMusic() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (isPlaying) return;
    isPlaying = true;
    musicBtn.setAttribute("aria-pressed", "true");
    musicBtn.querySelector(".pill-label").textContent = "Nhạc: Bật";
    scheduleNextNote();
  }

  function stopMusic() {
    isPlaying = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    musicBtn.setAttribute("aria-pressed", "false");
    musicBtn.querySelector(".pill-label").textContent = "Nhạc: Tắt";
  }

  musicBtn.addEventListener("click", () => {
    if (isPlaying) {
      stopMusic();
    } else {
      startMusic();
    }
  });

  // ---------------- Staged Tree-Building Choreography ----------------
  let buildTimers = [];

  function clearBuildTimers() {
    buildTimers.forEach((id) => clearTimeout(id));
    buildTimers = [];
  }

  function scheduleBuild(delayMs, fn) {
    buildTimers.push(window.setTimeout(fn, delayMs));
  }

  function burstOnElement(el, count = 18) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    triggerSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, count);
  }

  function playTreeBuildSequence() {
    clearBuildTimers();
    buildStartTime = performance.now();

    const cats = Array.from(document.querySelectorAll(".cat-ornament"));
    const runningCats = Array.from(document.querySelectorAll(".running-cat"));
    const star = document.getElementById("starTopper");
    const wish = document.querySelector(".wish-card");

    const allAnimated = [
      ...cats,
      ...runningCats,
      star,
      wish,
    ].filter(Boolean);

    allAnimated.forEach((el) => el.classList.remove("is-visible"));

    // Force reflow so replaying restarts CSS transitions cleanly
    void document.body.offsetHeight;

    // Cute Cat & Girl+Cat Ornaments hang & swing in (4.8s -> 6.0s)
    cats.forEach((cat, i) => {
      scheduleBuild(4800 + i * 190, () => {
        cat.classList.add("is-visible");
        burstOnElement(cat, 18);
      });
    });

    // Brightest Star (Girl's Photo) bursts at the crown (6.6s)
    scheduleBuild(6600, () => {
      if (star) {
        star.classList.add("is-visible");
        burstOnElement(star, 60);
      }
    });

    // 2 Striped Tabby Cats start running around the tree & wish card reveals (7.0s)
    scheduleBuild(7000, () => {
      runningCats.forEach((rc) => rc.classList.add("is-visible"));
      if (wish) wish.classList.add("is-visible");
    });
  }

  replayBtn.addEventListener("click", () => {
    playTreeBuildSequence();
  });

  // Welcome Gift Overlay
  openGiftBtn.addEventListener("click", () => {
    welcomeOverlay.classList.add("is-hidden");
    window.setTimeout(() => {
      welcomeOverlay.style.display = "none";
    }, 450);

    startMusic();
    playTreeBuildSequence();
  });
})();
