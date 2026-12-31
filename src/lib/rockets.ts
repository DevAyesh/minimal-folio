import { introConfig } from "./intro";

const { rockets } = introConfig;
const launches = [
  { at: 0, height: 0.25, drift: 0.46 },
  { at: 1810, height: 0.44, drift: 0.55 },
  { at: 4050, height: 0.48, drift: 0.53 },
  { at: 5880, height: 0.25, drift: 0.43 },
];

function random(index: number) {
  const x = Math.sin(93.41 * index + 11.5) * 32147;
  return x - Math.floor(x);
}

// Fixed trajectories let a burst finish across a cycle boundary without a particle queue.
const sparks = Array.from(
  { length: Math.min(64, rockets.particles) },
  (_, i) => {
    const angle = i * 2.39996 + random(i) * 0.13;
    const radius = 0.44 + 0.55 * random(i + 75);
    return {
      dx: Math.cos(angle) * radius,
      dy: Math.sin(angle) * radius,
      life: 0.68 + 0.32 * random(i + 150),
      size: 0.62 + 0.48 * random(i + 225),
      color: i % 5 < 3 ? 0 : i % 5 === 3 ? 1 : 2,
    };
  },
);

export function rocketScene(canvas: HTMLCanvasElement, home: HTMLElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const sidebar = document.querySelector("aside");
  const replay = document.querySelector(".intro-replay");
  const portrait = home.querySelector(".portrait");
  const width = canvas.clientWidth,
    height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const bounds = home.getBoundingClientRect();
  const left = sidebar?.getBoundingClientRect().left || bounds.left;
  const right = width - bounds.right;
  const bottom =
    replay && getComputedStyle(replay).position === "fixed"
      ? replay.getBoundingClientRect().top - 8
      : height;
  const narrow = width < 720;
  const top = 64;
  const theme = getComputedStyle(canvas);
  let portraitBox = portrait?.getBoundingClientRect();
  function scroll() {
    if (narrow) portraitBox = portrait?.getBoundingClientRect();
  }
  const draw = (elapsed: number) => {
    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.dataset.theme === "dark";
    const palette = [
      dark ? introConfig.accent.dark : introConfig.accent.light,
      dark ? rockets.gold.dark : rockets.gold.light,
      theme.color,
    ];
    for (const [index, launch] of launches.entries()) {
      const since = elapsed - launch.at;
      if (since < 0) continue;
      const age = since % rockets.cycle;
      if (age > rockets.ascent + rockets.burst) continue;
      const rightSide = index % 2 === 0;
      const gutter = rightSide ? right : left;
      if (gutter < 20 || bottom - top < 100) continue;
      const sign = rightSide ? -1 : 1;
      const edge = rightSide ? width : 0;
      const base = edge + sign * gutter * 0.5;
      const startY = rightSide ? bottom : height;
      let cy = height * launch.height;
      let space = gutter;
      // The mobile portrait has wider clear margins than the text below it.
      if (
        narrow &&
        portraitBox &&
        portraitBox.top >= top &&
        portraitBox.bottom < bottom
      ) {
        space = rightSide ? width - portraitBox.right : portraitBox.left;
        cy = portraitBox.top + portraitBox.height * (index < 2 ? 0.39 : 0.59);
      }
      const radius = Math.min(
        space * 0.38,
        height * 0.125,
        125,
        cy - top - 6,
        (startY - cy) * 0.55,
      );
      if (radius < 7) continue;
      const cx = edge + sign * space * launch.drift;
      const size = Math.max(2.2, Math.min(4.8, radius * 0.045));
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        rightSide ? width - gutter + 4 : 0,
        top,
        gutter - 4,
        startY - top,
      );
      if (space > gutter && portraitBox) {
        ctx.rect(
          rightSide ? width - space + 4 : 0,
          portraitBox.top,
          space - 4,
          portraitBox.height,
        );
      }
      ctx.clip();
      // The tail samples progressively older positions along the launch arc.
      for (let j = 0; j < 30; j++) {
        const t = age / rockets.ascent - j * 0.005;
        if (t < 0 || t > 1) continue;
        const u = 1 - (1 - t) ** 1.55;
        const y = startY + (cy - startY) * u;
        const turn =
          space > gutter
            ? Math.max(0, 1 - (y - cy) / (cy - (portraitBox?.top ?? 0)))
            : u;
        const x =
          base +
          (cx - base) * turn +
          sign * Math.sin(t * Math.PI) * Math.min(gutter * 0.13, 30);
        ctx.globalAlpha = (1 - j / 30) ** 2 * 0.88;
        ctx.fillStyle = j === 0 ? palette[1] : palette[0];
        const side = j < 3 ? size : Math.max(1, size * 0.48);
        ctx.fillRect(x - side / 2, y, side, side);
      }
      const t = (age - rockets.ascent) / rockets.burst;
      if (t >= 0) {
        const count = Math.min(sparks.length, Math.round(8 + radius * 0.39));
        for (let i = 0; i < count; i++) {
          const p = sparks[i];
          if (t >= p.life) continue;
          const reach = radius * (1 - (1 - t) ** 4);
          const side = size * p.size * (1 - 0.36 * t);
          ctx.fillStyle = palette[p.color];
          ctx.globalAlpha = 0.96 * (1 - (t / p.life) ** 1.65);
          ctx.fillRect(
            cx + p.dx * reach,
            cy + p.dy * reach + radius * 0.61 * t * t,
            side,
            side,
          );
        }
      }
      ctx.restore();
    }
  };
  return { draw, scroll };
}
