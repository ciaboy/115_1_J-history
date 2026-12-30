/* =========================================================
   和風 Web Audio 合成音效 + Canvas 奧義特效引擎
   ========================================================= */
window.VFX_ENGINE = (function() {
  let audioCtx = null;
  let muted = false;
  let bgAnimId = null;

  function ensureAudio() {
    if (muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, dur, type, vol, slideTo) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    }
    gain.gain.setValueAtTime(vol || 0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function playSFX(kind) {
    if (muted) return;
    if (kind === "hit") {
      playTone(520, 0.12, "sawtooth", 0.14, 180);
      setTimeout(() => playTone(660, 0.16, "triangle", 0.12, 880), 60);
    } else if (kind === "ult") {
      playTone(220, 0.35, "sawtooth", 0.18, 880);
      setTimeout(() => playTone(440, 0.32, "square", 0.14, 110), 120);
      setTimeout(() => playTone(587.33, 0.35, "triangle", 0.15), 220);
    } else if (kind === "wrong") {
      playTone(180, 0.22, "sawtooth", 0.14, 110);
    } else if (kind === "shield_break") {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => playTone(f, 0.18, "triangle", 0.13), i * 70);
      });
    } else if (kind === "win") {
      [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playTone(f, 0.28, "triangle", 0.15), i * 95);
      });
    }
  }

  const attacks = new WeakMap();
  const motionPreference = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Keep the backing canvas stable between frames and cap pixel density on phones.
  function fitCanvas(canvas, ctx) {
    const w = canvas.offsetWidth || 360;
    const h = canvas.offsetHeight || 260;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pw = Math.round(w * ratio), ph = Math.round(h * ratio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { w, h };
  }

  function startAmbientBg(canvas) {
    if (!canvas) return;
    stopAmbientBg();
    const ctx = canvas.getContext("2d");
    let start;
    function draw(time) {
      if (start === undefined) start = time || 0;
      const t = ((time || 0) - start) / 1000;
      const { w, h } = fitCanvas(canvas, ctx);
      ctx.clearRect(0, 0, w, h);
      // Slow carved wave bands with a curled crest and fine foam lines.
      for (let layer = 0; layer < 3; layer++) {
        const y = h * (0.68 + layer * 0.105);
        const drift = Math.sin(t * 0.32 + layer * 1.7) * (7 + layer * 3);
        ctx.save();
        ctx.translate(drift, 0);
        ctx.beginPath();
        ctx.moveTo(-28, h + 4);
        ctx.lineTo(-28, y + 12);
        for (let x = -28; x < w + 40; x += 76) {
          ctx.bezierCurveTo(x + 20, y + 18, x + 33, y - 22, x + 48, y - 14);
          ctx.bezierCurveTo(x + 63, y - 7, x + 51, y + 1, x + 46, y - 4);
          ctx.bezierCurveTo(x + 55, y + 4, x + 63, y + 14, x + 76, y + 12);
        }
        ctx.lineTo(w + 110, h + 4);
        ctx.closePath();
        ctx.fillStyle = ["rgba(32,75,105,.30)", "rgba(37,88,119,.36)", "rgba(44,101,132,.42)"][layer];
        ctx.fill();
        ctx.strokeStyle = "rgba(185,218,219," + (0.18 + layer * 0.04) + ")";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        for (let x = -15; x < w + 35; x += 76) {
          ctx.beginPath();
          ctx.moveTo(x, y + 17);
          ctx.quadraticCurveTo(x + 21, y + 19, x + 35, y + 1);
          ctx.quadraticCurveTo(x + 43, y - 8, x + 49, y - 5);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (let i = 0; i < 20; i++) {
        const x = ((i * 73.7 + t * (3 + i % 4)) % (w + 16)) - 8;
        const y = ((i * 41.3 + t * (2 + i % 3)) % h);
        ctx.fillStyle = i % 3 ? "rgba(224,194,121,.32)" : "rgba(11,18,29,.35)";
        ctx.beginPath();
        ctx.ellipse(x, y, 1.2 + i % 2, .8 + i % 3 * .3, -.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!motionPreference()) bgAnimId = requestAnimationFrame(draw);
    }
    draw(performance.now());
  }

  function stopAmbientBg() {
    if (bgAnimId !== null) {
      cancelAnimationFrame(bgAnimId);
      bgAnimId = null;
    }
  }

  function playAttackVFX(canvas, style, color) {
    if (!canvas) return;
    const previous = attacks.get(canvas);
    if (previous) cancelAnimationFrame(previous);
    const ctx = canvas.getContext("2d");
    const main = color || "#c89b3c";
    const reduced = motionPreference();
    const particles = Array.from({length: 28}, (_, i) => {
      const angle = i * 2.39996;
      const speed = 0.45 + (i % 7) * .12;
      return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed, size: 1 + i % 4 };
    });
    let start;
    function step(time) {
      if (start === undefined) start = time || 0;
      const p = reduced ? 1 : Math.min(1, ((time || 0) - start) / 420);
      const { w, h } = fitCanvas(canvas, ctx);
      ctx.clearRect(0, 0, w, h);
      if (p >= 1) {
        attacks.delete(canvas);
        return;
      }
      ctx.save();
      // A single soft flash, followed by tapered dry-brush strokes.
      if (p < .22) {
        ctx.fillStyle = "rgba(255,239,192," + (.19 * (1 - p / .22)) + ")";
        ctx.fillRect(0, 0, w, h);
      }
      const alpha = 1 - p;
      ctx.globalAlpha = alpha;
      function slash(reverse, offset, width, fill) {
        const x1 = reverse ? w * .84 : w * .13;
        const x2 = reverse ? w * .16 : w * .87;
        const y1 = h * .77 + offset, y2 = h * .17 + offset;
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1+x2)/2, (y1+y2)/2 - width * 2, x2, y2);
        ctx.quadraticCurveTo((x1+x2)/2, (y1+y2)/2 + width, x1, y1);
        ctx.fill();
      }
      slash(false, 0, 13 * (1 - p * .55), main);
      slash(false, -2, 5, "#fff4d5");
      for (let i = 0; i < 5; i++) slash(false, (i - 2) * 4.2, 1.1, i % 2 ? "#f5e6bd" : main);
      if (["dual", "grand", "holy"].includes(style)) slash(true, 0, 8, main);
      if (style === "wave" || style === "lightning") {
        ctx.strokeStyle = style === "wave" ? "#9ad9e2" : "#f5db9b";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w * .5, h * .47, 12 + p * Math.min(w, h) * .65, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = main;
      for (const particle of particles) {
        const x = w * .5 + particle.x * w * p * .45;
        const y = h * .45 + particle.y * h * p * .45 + p * p * 12;
        ctx.beginPath();
        ctx.ellipse(x, y, particle.size * alpha * 1.8, particle.size * alpha * .65, -.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      attacks.set(canvas, requestAnimationFrame(step));
    }
    step(performance.now());
  }

  function setMuted(val) { muted = !!val; }
  function isMuted() { return muted; }

  return { playSFX, startAmbientBg, stopAmbientBg, playAttackVFX, setMuted, isMuted };
})();
