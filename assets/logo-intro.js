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
    body: "assets/logo-body.png",
    white: "assets/logo-wing-white.png",
    blue: "assets/logo-wing-blue.png",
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

  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function clamp(t) {
    return Math.max(0, Math.min(1, t));
  }

  function drawCircle(progress) {
    if (progress <= 0) return;
    const start = -Math.PI * 0.72;
    const sweep = Math.PI * 1.86;
    const drawn = easeOut(progress);
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.shadowColor = "rgba(255,255,255,0.9)";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(CIRCLE.x, CIRCLE.y, CIRCLE.r, start, start + sweep * drawn, false);
    ctx.stroke();
    ctx.shadowBlur = 7;
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.restore();
  }

  function drawDots(alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = easeOut(alpha);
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

  function drawWing(img, pivot, angle) {
    ctx.save();
    ctx.translate(pivot[0], pivot[1]);
    ctx.rotate(angle);
    ctx.translate(-pivot[0], -pivot[1]);
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    ctx.restore();
  }

  Promise.all([
    load(sources.paper),
    load(sources.body),
    load(sources.white),
    load(sources.blue),
    load(sources.stork),
    load(sources.text),
    load(sources.logo),
  ]).then(([paper, body, white, blue, stork, text, logo]) => {
    root.classList.add("is-playing");
    const start = performance.now();

    function drawStork(t, x, y, flap) {
      ctx.save();
      ctx.translate(x, y);
      if (flap <= 0.02) {
        ctx.drawImage(stork, 0, 0, SIZE, SIZE);
      } else {
        const beat = Math.sin(t / 210);
        ctx.drawImage(body, 0, 0, SIZE, SIZE);
        drawWing(white, [410, 272], -beat * 0.16 * flap);
        drawWing(blue, [558, 312], beat * 0.18 * flap);
      }
      ctx.restore();
    }

    function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(paper, 0, 0, SIZE, SIZE);

      const fly = easeInOut(clamp(t / 2600));
      const flap = 1 - easeInOut(clamp((t - 2100) / 700));
      // The stork faces left, so it enters from the right, beak first.
      const x = 540 * (1 - fly);
      const arc = Math.sin(fly * Math.PI) * 22;
      const bob = Math.sin(t / 210) * 6 * flap;
      const y = -18 + fly * 18 - arc + bob;
      drawStork(t, x, y, flap);

      drawCircle(clamp((t - 2300) / 1400));
      const finish = clamp((t - 3500) / 520);
      drawDots(finish);
      if (finish > 0) {
        ctx.save();
        ctx.globalAlpha = easeOut(finish);
        ctx.drawImage(text, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      const reveal = clamp((t - 3920) / 520);
      if (reveal > 0) {
        ctx.save();
        ctx.globalAlpha = easeInOut(reveal);
        ctx.drawImage(logo, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      if (t < 4560) requestAnimationFrame(frame);
      else root.classList.remove("is-playing");
    }

    requestAnimationFrame(frame);
  }).catch(() => {
    root.classList.remove("is-playing");
  });
})();
