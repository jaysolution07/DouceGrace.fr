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
    torso: "assets/logo-torso.png",
    head: "assets/logo-head.png",
    bundle: "assets/logo-bundle.png",
    legs: "assets/logo-legs.png",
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

  function drawPart(img, pivot, angle) {
    ctx.save();
    ctx.translate(pivot[0], pivot[1]);
    ctx.rotate(angle);
    ctx.translate(-pivot[0], -pivot[1]);
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    ctx.restore();
  }

  Promise.all([
    load(sources.paper),
    load(sources.torso),
    load(sources.head),
    load(sources.bundle),
    load(sources.legs),
    load(sources.white),
    load(sources.blue),
    load(sources.stork),
    load(sources.text),
    load(sources.logo),
  ]).then(([paper, torso, head, bundle, legs, white, blue, stork, text, logo]) => {
    root.classList.add("is-playing");
    const start = performance.now();

    function drawStork(t, x, y, flap, fly) {
      const beat = Math.sin(t / 280);
      const lag = Math.sin(t / 280 - 0.9);
      const settle = flap;
      // She faces left, so a clockwise tilt lowers the beak on the approach.
      const pitch = ((1 - fly) * 0.055 + beat * 0.04) * settle;
      const bob = beat * 18 * settle;
      const surge = Math.max(0, -beat) * 7 * settle;

      ctx.save();
      ctx.translate(x - surge, y + bob);
      ctx.translate(470, 360);
      ctx.rotate(pitch);
      ctx.translate(-470, -360);

      if (flap <= 0.02) {
        ctx.drawImage(stork, 0, 0, SIZE, SIZE);
      } else {
        drawPart(legs, [575, 432], lag * 0.1 * settle);
        ctx.drawImage(torso, 0, 0, SIZE, SIZE);
        drawPart(white, [410, 272], -beat * 0.2 * flap);
        drawPart(blue, [558, 312], beat * 0.22 * flap);

        ctx.save();
        ctx.translate(392, 368);
        ctx.rotate((-pitch * 0.65 + lag * 0.028) * settle);
        ctx.translate(-392, -368);
        ctx.drawImage(head, 0, 0, SIZE, SIZE);
        drawPart(bundle, [188, 318], lag * 0.14 * settle);
        ctx.restore();
      }
      ctx.restore();
    }

    function frame(now) {
      const t = now - start;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.drawImage(paper, 0, 0, SIZE, SIZE);

      const fly = easeInOut(clamp(t / 2800));
      const flap = 1 - easeInOut(clamp((t - 2300) / 800));
      // The stork faces left, so it enters from the right, beak first.
      const x = 560 * (1 - fly);
      const arc = Math.sin(fly * Math.PI) * 30;
      const y = -22 + fly * 22 - arc;
      drawStork(t, x, y, flap, fly);

      drawCircle(clamp((t - 2500) / 1400));
      const finish = clamp((t - 3700) / 520);
      drawDots(finish);
      if (finish > 0) {
        ctx.save();
        ctx.globalAlpha = easeOut(finish);
        ctx.drawImage(text, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      const reveal = clamp((t - 4120) / 520);
      if (reveal > 0) {
        ctx.save();
        ctx.globalAlpha = easeInOut(reveal);
        ctx.drawImage(logo, 0, 0, SIZE, SIZE);
        ctx.restore();
      }

      if (t < 4760) requestAnimationFrame(frame);
      else root.classList.remove("is-playing");
    }

    requestAnimationFrame(frame);
  }).catch(() => {
    root.classList.remove("is-playing");
  });
})();
