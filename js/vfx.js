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

  function startAmbientBg(canvas) {
    if (!canvas) return;
    stopAmbientBg();
    const ctx = canvas.getContext("2d");
    let t = 0;
    function loop() {
      const w = canvas.width = canvas.offsetWidth || 480;
      const h = canvas.height = canvas.offsetHeight || 228;
      ctx.clearRect(0, 0, w, h);

      // Subtle Ukiyo-e rotating compass rings
      ctx.save();
      ctx.translate(w / 2, h * 0.45);
      ctx.rotate(t * 0.004);
      ctx.strokeStyle = "rgba(241, 207, 122, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60);
        ctx.lineTo(Math.cos(a) * 82, Math.sin(a) * 82);
        ctx.stroke();
      }
      ctx.restore();

      // Hokusai wave ribbons at bottom
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 20) {
        const y = h - 22 + Math.sin(x * 0.03 + t * 0.04) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      t++;
      bgAnimId = requestAnimationFrame(loop);
    }
    loop();
  }

  function stopAmbientBg() {
    if (bgAnimId) {
      cancelAnimationFrame(bgAnimId);
      bgAnimId = null;
    }
  }

  function playAttackVFX(canvas, style, color) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width = canvas.offsetWidth || 480;
    const h = canvas.height = canvas.offsetHeight || 228;
    const mainColor = color || "#f1cf7a";
    let frame = 0;
    const maxFrames = 26;

    const particles = [];
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 6;
      particles.push({
        x: w / 2, y: h * 0.45,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 4
      });
    }

    function step() {
      ctx.clearRect(0, 0, w, h);
      const p = frame / maxFrames;
      const alpha = Math.max(0, 1 - p);

      // Diagonal ink/energy slash
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#ffffff";
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 10 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 0.8);
      ctx.lineTo(w * 0.8, h * 0.15);
      ctx.stroke();

      if (style === "dual" || style === "grand" || style === "holy") {
        ctx.strokeStyle = mainColor;
        ctx.beginPath();
        ctx.moveTo(w * 0.8, h * 0.8);
        ctx.lineTo(w * 0.2, h * 0.15);
        ctx.stroke();
      }
      if (style === "lightning") {
        ctx.strokeStyle = "#e9d5ff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, 0);
        ctx.lineTo(w * 0.45, h * 0.3);
        ctx.lineTo(w * 0.55, h * 0.48);
        ctx.lineTo(w * 0.48, h * 0.82);
        ctx.stroke();
      }
      if (style === "wave") {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.5, 20 + p * 110, Math.PI, 0);
        ctx.stroke();
      }

      // Particles
      ctx.fillStyle = mainColor;
      particles.forEach(pt => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * alpha, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      frame++;
      if (frame <= maxFrames) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    }
    step();
  }

  function setMuted(val) { muted = !!val; }
  function isMuted() { return muted; }

  return { playSFX, startAmbientBg, stopAmbientBg, playAttackVFX, setMuted, isMuted };
})();
