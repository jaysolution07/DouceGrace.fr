(function () {
  const root = document.getElementById("hero-logo");
  const canvas = document.getElementById("logo-intro");
  const hero = document.querySelector(".hero");
  if (!root || !canvas || !hero) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const ctx = canvas.getContext("2d");
  const SIZE = 832;
  const CIRCLE = { x: 396.66, y: 412.38, r: 358.36 };
  const sources = {
    paper: "assets/logo-paper.jpg",
    stork: "assets/logo-stork.png",
    text: "assets/logo-text.png",
    logo: "dglog.jpg",
  };

  function load(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function clamp(t) {
    return Math.max(0, Math.min(1, t));
  }

  function drawStork(img, x, y, flap) {
    ctx.save();
    ctx.translate(x + SIZE / 2, y + SIZE / 2);
    ctx.rotate(flap * 0.045);
    ctx.drawImage(img, -SIZE / 2, -SIZE / 2, SIZE, SIZE);
    ctx.restore();
  }

  function drawCircle(progress) {
    if (progress <= 0) return;
    const start = -Math.PI * 0.72;
    const sweep = Math.PI * 1.86;
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.shadowColor = "rgba(255,255,255,0.95)";
    ctx.shadowBlur = 22;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(CIRCLE.x, CIRCLE.y, CIRCLE.r, start, start + sweep * progress, false);
    ctx.stroke();
    ctx.shadowBlur = 8;
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.restore();
  }

  function drawDots(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#fff";
    ctx.shadowColor = "rgba(255,255,255,0.9)";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4;
    [[752, 270, 16], [773, 345, 18]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  Promise.all([
    load(sources.paper),
    load(sources.stork),
    load(sources.text),
    load(sources.logo),
  ]).then(([paper, stork, text, logo]) => {
    root.classList.add("is-playing");
    hero.classList.add("logo-intro");
    const start = performance.now();

    function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(paper, 0, 0, SIZE, SIZE);

      const fly = easeOut(clamp(t / 1250));
      const settled = t > 1250;
      const flap = settled ? 0 : Math.sin(t / 70) * (1 - fly * 0.35);
      const x = -340 + fly * 340;
      const y = -36 + fly * 36 + (settled ? 0 : Math.sin(t / 90) * 10);
      drawStork(stork, x, y, flap);

      drawCircle(clamp((t - 1180) / 1200));
      const finish = clamp((t - 2300) / 280);
      drawDots(finish);
      if (finish > 0) {
        ctx.save();
        ctx.globalAlpha = finish;
        ctx.drawImage(text, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      const reveal = clamp((t - 2620) / 420);
      if (reveal > 0) {
        ctx.save();
        ctx.globalAlpha = reveal;
        ctx.drawImage(logo, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      if (t < 3200) {
        requestAnimationFrame(frame);
      } else {
        root.classList.remove("is-playing");
      }
    }

    requestAnimationFrame(frame);
  }).catch(() => {
    root.classList.remove("is-playing");
    hero.classList.remove("logo-intro");
  });
})();
