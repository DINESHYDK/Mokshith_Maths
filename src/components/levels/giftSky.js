/** The moving backdrop of the gift (FX-29): flowing silk, chocolate bubbles and gold sparkles on a canvas. */

const POP = 0.42; // seconds after the last tap when the lid flies off
const SILK = 1.7;
const TAU = Math.PI * 2;

const RIBBONS = [
  { y: 0.3, tall: 0.1, wide: 1.5, speed: 0.5, shift: 0, thick: 0.13, from: [104, 44, 176], to: [214, 158, 236] },
  { y: 0.47, tall: 0.13, wide: 1.15, speed: -0.38, shift: 2.1, thick: 0.17, from: [84, 30, 150], to: [226, 150, 205] },
  { y: 0.62, tall: 0.08, wide: 1.8, speed: 0.6, shift: 4.2, thick: 0.1, from: [92, 48, 30], to: [206, 142, 104] },
];
const STRANDS = 40;

/** One shiny chocolate ball, painted once and then stamped. */
function makeBubble() {
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  const body = g.createRadialGradient(36, 32, 4, 48, 48, 46);
  body.addColorStop(0, '#D89B72');
  body.addColorStop(0.35, '#8A4B2B');
  body.addColorStop(0.8, '#4E2312');
  body.addColorStop(1, '#7A4226');
  g.fillStyle = body;
  g.beginPath();
  g.arc(48, 48, 46, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,244,230,0.85)';
  g.beginPath();
  g.ellipse(34, 27, 9, 5.5, -0.6, 0, TAU);
  g.fill();
  return c;
}

function star(g, x, y, r, alpha) {
  g.globalAlpha = alpha;
  g.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    const d = i % 2 ? r * 0.26 : r;
    g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d);
  }
  g.fill();
}

const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

/** Starts drawing. `getOpenedAt` gives the time of the last tap, or 0 before it. Returns a stop function. */
export function drawGiftSky(canvas, getOpenedAt) {
  const g = canvas.getContext('2d');
  const bubble = makeBubble();
  const rnd = Math.random;
  const burst = Array.from({ length: 44 }, () => ({ a: (rnd() - 0.5) * 1.5, v: 0.75 + rnd() * 0.75, r: 5 + rnd() * 14, d: rnd() * 0.55 }));
  const floats = Array.from({ length: 16 }, () => ({ x: rnd(), y: rnd(), r: 4 + rnd() * 13, v: 0.03 + rnd() * 0.05, s: rnd() * TAU }));
  const sparkles = Array.from({ length: 26 }, () => ({ a: rnd() * TAU, d: 0.6 + rnd() * 0.75, r: 4 + rnd() * 8, s: rnd() * TAU, v: 1.4 + rnd() * 1.6 }));
  let w = 0;
  let h = 0;
  let frame = 0;

  const fit = () => {
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * sharp;
    canvas.height = h * sharp;
    g.setTransform(sharp, 0, 0, sharp, 0, 0);
  };

  const silk = (t, show) => {
    g.lineWidth = Math.max(2, h * 0.011);
    for (const b of RIBBONS) {
      const reach = w * 1.1 * show; // each ribbon flows in from one side
      const fromLeft = b.speed > 0;
      for (let s = 0; s < STRANDS; s += 1) {
        const k = s / (STRANDS - 1);
        const fold = 0.5 + 0.5 * Math.sin(k * 7 + t * b.speed * 1.6 + b.shift);
        const c = b.from.map((v, i) => Math.round(v + (b.to[i] - v) * fold));
        g.strokeStyle = `rgba(${c},${0.5 * Math.sin(Math.PI * (0.08 + k * 0.84))})`;
        g.beginPath();
        for (let i = 0; i <= 26; i += 1) {
          const u = (i / 26) * reach;
          const x = fromLeft ? u - w * 0.05 : w * 1.05 - u;
          const p = (x / w) * Math.PI * b.wide + b.shift;
          const twist = Math.sin(p * 0.9 - t * b.speed + b.shift); // the ribbon narrows and opens as it turns
          const tip = Math.min(1, Math.max((26 - i) / 7, (show - 0.8) * 5)); // a soft point while it flows in
          const y = h * (b.y + b.tall * Math.sin(p + t * b.speed) + (k - 0.5) * b.thick * tip * (0.35 + 0.65 * twist));
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }
  };

  const draw = (now) => {
    frame = requestAnimationFrame(draw);
    const openedAt = getOpenedAt();
    g.clearRect(0, 0, w, h);
    const t = now / 1000;

    if (!openedAt) { // gold dust drifts in the light while the box waits
      g.fillStyle = '#FFE58A';
      for (const s of sparkles) star(g, w * (0.5 + Math.cos(s.a + t * 0.12) * s.d * 0.42), h * (0.52 + Math.sin(s.a + t * 0.12) * s.d * 0.3), s.r * 0.6, 0.55 * Math.max(0, Math.sin(t * s.v + s.s)));
      g.globalAlpha = 1;
      return;
    }

    const at = (now - openedAt) / 1000;
    const show = ease((at - SILK) / 1.6);
    if (show > 0) silk(t, show);

    for (const b of burst) { // out of the box, up and back down
      const life = at - POP - b.d;
      if (life < 0 || life > 2.6) continue;
      const x = w / 2 + Math.sin(b.a) * b.v * h * 0.5 * life;
      const y = h * 0.56 - Math.cos(b.a) * b.v * h * 0.95 * life + h * 0.62 * life * life;
      const r = b.r * Math.min(1, life * 6);
      g.drawImage(bubble, x - r, y - r, r * 2, r * 2);
    }

    const calm = ease((at - 2.6) / 1.2);
    if (calm > 0) {
      for (const b of floats) {
        const y = ((b.y - at * b.v) % 1 + 1) % 1;
        const x = b.x * w + Math.sin(t * 0.8 + b.s) * 14;
        g.globalAlpha = calm * Math.min(1, y * 6, (1 - y) * 6);
        g.drawImage(bubble, x - b.r, y * h - b.r, b.r * 2, b.r * 2);
      }
      g.fillStyle = '#FFE58A';
      const reach = h * 0.3;
      for (const s of sparkles) star(g, w / 2 + Math.cos(s.a + t * 0.1) * reach * 0.62 * s.d, h * 0.4 + Math.sin(s.a + t * 0.1) * reach * s.d, s.r, calm * Math.max(0, Math.sin(t * s.v + s.s)));
      g.globalAlpha = 1;
    }
  };

  fit();
  window.addEventListener('resize', fit);
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', fit);
  };
}
