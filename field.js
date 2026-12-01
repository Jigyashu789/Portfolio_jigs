// Interactive dot field background.
// A jittered grid of short dashes. Each dash leans toward the cursor; near the
// cursor they grow, brighten and take a colour from the site palette based on
// their angle around it, with a slow ripple moving outward. Far away they stay
// faint. When the pointer is idle, a virtual cursor drifts on its own.
(() => {
  const canvas = document.getElementById("field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPACING = 26;          // grid spacing in CSS px
  const RADIUS = 340;          // influence radius around the cursor
  let w = 0, h = 0, dpr = 1, dots = [], palette = [], faint = "";
  let mouse = { x: -9999, y: -9999, active: false, last: 0 };
  let cur = { x: 0, y: 0 }, t0 = performance.now(), raf = 0, visible = true;

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n) => cs.getPropertyValue(n).trim();
    palette = [v("--cobalt"), v("--teal"), v("--amber"), v("--rose")].map(toRGB);
    faint = toRGB(v("--slate"));
  }
  function toRGB(c) {
    const el = document.createElement("span");
    el.style.color = c; document.body.appendChild(el);
    const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g).map(Number);
    el.remove();
    return m.slice(0, 3);
  }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function colorAt(angle) {
    // Map angle (0..2π) smoothly around the four palette colours.
    const p = ((angle / (Math.PI * 2)) % 1 + 1) % 1 * palette.length;
    const i = Math.floor(p), k = p - i;
    return mix(palette[i], palette[(i + 1) % palette.length], k);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Seeded jitter so the pattern is stable between resizes.
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    dots = [];
    for (let y = SPACING / 2; y < h + SPACING; y += SPACING) {
      for (let x = SPACING / 2; x < w + SPACING; x += SPACING) {
        dots.push({ x: x + (rnd() - 0.5) * 14, y: y + (rnd() - 0.5) * 14, phase: rnd() * Math.PI * 2 });
      }
    }
    if (!mouse.active) { cur.x = w * 0.62; cur.y = h * 0.42; }
  }

  function frame(now) {
    raf = 0;
    if (!visible) return;
    const t = (now - t0) / 1000;
    // Target: the real pointer, or a slow idle orbit when it hasn't moved for a while.
    const idle = !mouse.active || now - mouse.last > 4000;
    const tx = idle ? w * (0.6 + 0.18 * Math.cos(t * 0.25)) : mouse.x;
    const ty = idle ? h * (0.42 + 0.16 * Math.sin(t * 0.33)) : mouse.y;
    cur.x += (tx - cur.x) * (idle ? 0.02 : 0.12);
    cur.y += (ty - cur.y) * (idle ? 0.02 : 0.12);

    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (const d of dots) {
      const dx = d.x - cur.x, dy = d.y - cur.y;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      // Gentle drift so the field never looks frozen.
      const ox = Math.sin(t * 0.6 + d.phase) * 1.2, oy = Math.cos(t * 0.5 + d.phase) * 1.2;
      let len, alpha, rgb, width;
      if (dist < RADIUS) {
        const k = 1 - dist / RADIUS;                       // 0 at edge, 1 at centre
        const ripple = 0.5 + 0.5 * Math.sin(dist * 0.045 - t * 2.4);
        len = 2.5 + 14 * k * (0.5 + 0.5 * ripple);
        alpha = 0.22 + 0.78 * Math.min(1, k * 1.3);
        width = 1.5 + 1.6 * k;
        rgb = mix(faint, colorAt(angle + t * 0.15), Math.min(1, k * 2.4));
        // Push dots slightly outward, like a soft force field.
        const push = 16 * k * k;
        d.rx = d.x + Math.cos(angle) * push + ox; d.ry = d.y + Math.sin(angle) * push + oy;
      } else {
        len = 1.4; alpha = 0.2; width = 1.4; rgb = faint;
        d.rx = d.x + ox; d.ry = d.y + oy;
      }
      const cx = Math.cos(angle) * len / 2, cy = Math.sin(angle) * len / 2;
      ctx.strokeStyle = `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${alpha})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(d.rx - cx, d.ry - cy);
      ctx.lineTo(d.rx + cx, d.ry + cy);
      ctx.stroke();
    }
    if (!reduce) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; mouse.last = performance.now();
    if (reduce) kick();
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.active = false; });
  addEventListener("resize", () => { resize(); kick(); });
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; kick(); });
  // Re-read colours when the theme changes.
  new MutationObserver(() => { readPalette(); kick(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  readPalette();
  resize();
  kick();
})();
