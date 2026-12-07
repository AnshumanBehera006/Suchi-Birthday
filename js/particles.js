/**
 * Ambient Starfield, Floating Sparkles, Confetti & Floating Hearts
 * Uses two lightweight fixed canvases with DPR scaling.
 */
(function () {
  const starCanvas = document.getElementById("starfield-canvas");
  const celebCanvas = document.getElementById("celebration-canvas");
  if (!starCanvas || !celebCanvas) return;

  const sCtx = starCanvas.getContext("2d");
  const cCtx = celebCanvas.getContext("2d");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const stars = [];
  const sparkles = [];
  const confetti = [];
  const hearts = [];

  function resizeCanvases() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [starCanvas, celebCanvas].forEach((canvas) => {
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = vw + "px";
      canvas.style.height = vh + "px";
    });
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(130, Math.max(55, Math.floor((vw * vh) / 14000)));
    const colors = ["#fff4e0", "#f5d393", "#f48fb1", "#d4c2ff"];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        r: 0.6 + Math.random() * 1.8,
        alpha: 0.25 + Math.random() * 0.65,
        speed: 0.008 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        driftY: -0.08 - Math.random() * 0.16,
        color: colors[i % colors.length],
      });
    }

    sparkles.length = 0;
    for (let i = 0; i < 18; i++) {
      sparkles.push({
        x: Math.random() * vw,
        y: Math.random() * vh,
        size: 3 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02,
        driftX: (Math.random() - 0.5) * 0.18,
        driftY: -0.15 - Math.random() * 0.22,
      });
    }
  }

  function drawStar(x, y, size, alpha) {
    sCtx.save();
    sCtx.translate(x, y);
    sCtx.globalAlpha = alpha;
    sCtx.fillStyle = "#ffe8c7";
    sCtx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      sCtx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
      sCtx.lineTo(
        Math.cos(angle + Math.PI / 4) * (size * 0.28),
        Math.sin(angle + Math.PI / 4) * (size * 0.28)
      );
    }
    sCtx.closePath();
    sCtx.fill();
    sCtx.restore();
  }

  function drawHeart(ctx, x, y, size, rot, alpha, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.2, -s, s * 0.25, 0, s);
    ctx.bezierCurveTo(s, s * 0.25, s * 0.5, -s * 0.2, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function spawnConfetti(count = 110, originY = vh * 0.45) {
    const palette = ["#ffe6c7", "#f5c882", "#f48fb1", "#b596ff", "#ffffff", "#ff9ebd"];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 4 + Math.random() * 10;
      confetti.push({
        x: vw * (0.2 + Math.random() * 0.6),
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        gravity: 0.16 + Math.random() * 0.08,
      });
    }
  }

  function spawnHearts(count = 24) {
    const palette = ["#f48fb1", "#ff9ebd", "#ffe6c7", "#e084b8"];
    for (let i = 0; i < count; i++) {
      hearts.push({
        x: vw * (0.1 + Math.random() * 0.8),
        y: vh + 20 + Math.random() * 80,
        vy: -(1.4 + Math.random() * 2.2),
        vx: (Math.random() - 0.5) * 0.9,
        size: 10 + Math.random() * 13,
        rot: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.88,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
  }

  function renderFrame() {
    // 1. Background starfield
    sCtx.clearRect(0, 0, vw, vh);
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.phase += st.speed;
      st.y += st.driftY;
      if (st.y < -4) {
        st.y = vh + 4;
        st.x = Math.random() * vw;
      }
      const a = st.alpha * (0.55 + 0.45 * Math.sin(st.phase));
      sCtx.globalAlpha = a;
      sCtx.fillStyle = st.color;
      sCtx.beginPath();
      sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      sCtx.fill();
    }

    for (let i = 0; i < sparkles.length; i++) {
      const sp = sparkles[i];
      sp.phase += sp.speed;
      sp.x += sp.driftX;
      sp.y += sp.driftY;
      if (sp.y < -12) sp.y = vh + 12;
      if (sp.x < -12) sp.x = vw + 12;
      if (sp.x > vw + 12) sp.x = -12;
      const a = 0.25 + 0.6 * Math.abs(Math.sin(sp.phase));
      drawStar(sp.x, sp.y, sp.size, a);
    }
    sCtx.globalAlpha = 1;

    // 2. Celebration overlay (confetti + floating hearts)
    cCtx.clearRect(0, 0, vw, vh);

    for (let i = confetti.length - 1; i >= 0; i--) {
      const p = confetti[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rot += p.vRot;
      if (p.y > vh - 80) p.alpha -= 0.025;

      if (p.alpha <= 0 || p.y > vh + 40) {
        confetti.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.globalAlpha = Math.max(0, p.alpha);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cCtx.restore();
    }

    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.phase += 0.04;
      h.x += h.vx + Math.sin(h.phase) * 0.55;
      h.y += h.vy;
      if (h.y < vh * 0.28) h.alpha -= 0.012;

      if (h.alpha <= 0 || h.y < -40) {
        hearts.splice(i, 1);
        continue;
      }
      drawHeart(cCtx, h.x, h.y, h.size, h.rot, Math.max(0, h.alpha), h.color);
    }

    requestAnimationFrame(renderFrame);
  }

  resizeCanvases();
  initStars();
  renderFrame();

  window.addEventListener("resize", () => {
    resizeCanvases();
    initStars();
  });

  window.BirthdayParticles = {
    launchConfetti: spawnConfetti,
    launchHearts: spawnHearts,
    celebrateBurst: function () {
      spawnConfetti(135, vh * 0.48);
      spawnHearts(28);
    },
  };
})();
