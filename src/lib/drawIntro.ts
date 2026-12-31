import { introConfig as config, type IntroMode } from "./intro";

// Each row is a five-bit mask, most significant pixel on the left.
const glyphs: Record<string, number[]> = {
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  V: [17, 17, 17, 17, 17, 10, 4],
  A: [14, 17, 17, 31, 17, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  S: [15, 16, 16, 14, 1, 1, 30],
  H: [17, 17, 17, 31, 17, 17, 17],
  2: [14, 17, 1, 2, 4, 8, 31],
  0: [14, 17, 17, 17, 17, 17, 14],
  7: [31, 1, 2, 4, 8, 8, 8],
};

function pixel(text: string, col: number, row: number) {
  const x = col - (27 - text.length * 3);
  if (x < 0 || x >= text.length * 6 || x % 6 === 5) return false;
  return Boolean(glyphs[text[Math.floor(x / 6)]][row] & (16 >> (x % 6)));
}

function noise(i: number) {
  const n = Math.sin(i * 134.7 + 17) * 43851;
  return n - Math.floor(n);
}
const cells = Array.from({ length: 371 }, (_, i) => {
  // Right to left, back to front for correct occlusion.
  const col = 52 - (i % 53),
    row = Math.floor(i / 53);
  return {
    col,
    row,
    level: noise(i) ** 2,
    name: pixel("DEVAYESH", col, row),
    year: pixel("2027", col, row),
  };
});
function ease(n: number) {
  const t = Math.max(0, Math.min(1, n));
  return t * t * (3 - 2 * t);
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function drawIntro(
  ctx: CanvasRenderingContext2D,
  mode: IntroMode,
  time: number,
  width: number,
  height: number,
  dark: boolean,
) {
  const seasonal = mode === "newyear";
  const wave = time / config.waveEnd;
  const tilt = 1 - ease((wave - 0.56) / 0.44);
  const morph = seasonal
    ? ease((time - config.greetingStart) / config.morph)
    : 0;
  const exit = ease(1 - (config.duration[mode] - time) / config.fade);
  const pitch = Math.min(
    (width * (width < 800 ? 0.91 : 0.66)) / 53,
    20,
    height / 24,
  );
  const step = pitch * (1 + 0.36 * morph);
  const ink = dark ? "#fafafa" : "#0a0a0a";
  const accent = dark ? config.accent.dark : config.accent.light;
  const faint = dark ? 0.088 : 0.052;
  const cx = width / 2,
    cy = height / 2;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.translate(
    cx,
    cy + pitch * 2 * tilt + (seasonal ? 0 : exit * height * 0.28),
  );
  if (!seasonal && exit)
    ctx.transform(1, -0.07 * exit, -0.34 * exit, 1 - 0.9 * exit, 0, 0);
  const dx = step * 0.82,
    dy = dx * (1 - 0.48 * tilt),
    skew = 0.46 * tilt * dx,
    slope = -0.095 * tilt * dx;
  function face(
    x: number,
    y: number,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    alpha: number,
  ) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ax, y + ay);
    ctx.lineTo(x + ax + bx, y + ay + by);
    ctx.lineTo(x + bx, y + by);
    ctx.closePath();
    ctx.fill();
  }
  for (const { col, row, level, name, year } of cells) {
    const u = col / 52;
    const x =
      (col - 26) * step + (row - 3) * step * 0.46 * tilt - dx / 2 - skew / 2;
    const y =
      (row - 3) * step * (1 - 0.48 * tilt) -
      (col - 26) * step * 0.095 * tilt -
      dy / 2;
    const crest = wave * 1.92 - u;
    const rise = ease(crest / 0.29) * (1 - ease((crest - 0.32) / 0.82));
    const lift =
      tilt *
      (0.28 + level * 3.1 + rise * (2.8 + level * 5)) *
      step *
      ease(crest / 0.24);
    const light = faint + (0.24 * level + 0.64 * rise) * ease(crest / 0.2);
    const settle = ease((wave - 0.73 - u * 0.1) / 0.17);
    const change = ease((morph - 0.28 * u) / 0.72);
    const value = mix(
      light,
      mix(name ? 1 : faint, year ? 1 : faint, change),
      settle,
    );
    ctx.fillStyle = year && col >= 33 && change > 0 ? accent : ink;
    if (tilt) {
      if (lift > 0.01) {
        face(x, y - lift, skew, dy, 0, lift, Math.min(1, light * 1.18));
        face(x + skew, y + dy - lift, dx, slope, 0, lift, light * 0.78);
      }
      face(x, y - lift, dx, slope, skew, dy, value);
    } else {
      ctx.globalAlpha = value;
      ctx.fillRect(x, y, dx, dy);
    }
  }
  ctx.restore();
  if (!morph) return;
  const radius = Math.min(width * 0.115, height * 0.15, 140);
  const count = Math.round(config.particles * (width < 600 ? 0.6 : 1));
  for (let burst = 0; burst < 6; burst++) {
    const age = (time - config.greetingStart - 120 - burst * 265) / 1100;
    if (age <= 0 || age > 1) continue;
    const side = burst % 2 ? 1 : -1;
    const bx = cx + side * width * (0.29 + noise(burst) * 0.092);
    const by =
      cy +
      (burst === 2 || burst === 3 ? 1 : -1) *
        Math.min(
          height * 0.31,
          step * 5 +
            radius * ((width < 600 ? 1.82 : 0.52) + noise(burst + 5) * 0.6),
        );
    for (let i = 0; i < count; i++) {
      const seed = i + burst * count;
      const angle = (Math.PI * 2 * (i + noise(seed) * 0.6)) / count;
      const speed = radius * (0.58 + 0.54 * noise(seed + 9));
      const size =
        Math.max(1.5, radius * 0.035) * (0.65 + noise(seed + 3) * 0.7);
      ctx.fillStyle = i % 3 === 0 ? ink : accent;
      for (let tail = 0; tail < 4; tail++) {
        const t = Math.max(0, age - tail * 0.024);
        const distance = speed * (1 - (1 - t) ** 3);
        const x = bx + Math.cos(angle) * distance,
          y = by + Math.sin(angle) * distance + radius * 0.57 * t * t;
        const clearance = Math.max(
          Math.abs(x - cx) - step * 12,
          Math.abs(y - cy) - step * 4.2 - 48,
        );
        if (clearance <= 0) continue;
        ctx.globalAlpha =
          (1 - ease((age - 0.24) / 0.76)) *
          (1 - tail * 0.26) *
          ease(clearance / 12);
        ctx.fillRect(x, y, size * (1 - tail * 0.16), size * (1 - tail * 0.16));
      }
    }
  }
  ctx.globalAlpha = 1;
}
