"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { claimIntro, introConfig as config, introMode } from "@/lib/intro";
import { drawIntro } from "@/lib/drawIntro";
import { handle } from "@/data/profile";

function PreviewButton({ play }: { play: () => void }) {
  const mode = useSearchParams().get("intro");
  if (mode !== "newyear" && mode !== "standard") return null;
  return (
    <button type="button" className="intro-replay" onClick={play}>
      {mode === "newyear" ? "Replay New Year 2027" : "Replay standard intro"}
    </button>
  );
}

export function Intro() {
  const [replay, setReplay] = useState(0);
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.opening) return;
    const dialog = ref.current!;
    const canvas = dialog.querySelector("canvas")!;
    const legend = dialog.querySelector<HTMLElement>(".intensity")!;
    const greeting = dialog.querySelector<HTMLElement>(".greeting")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let frame = 0,
      elapsed = 0,
      last: number | undefined;
    function stop() {
      controller.abort();
      cancelAnimationFrame(frame);
      dialog.close();
      delete root.dataset.opening;
      window.dispatchEvent(new Event("intro-end"));
    }
    function start() {
      if (path !== "/" || (motion.matches && !replay) || !root.dataset.opening)
        return stop();
      const override = new URLSearchParams(location.search).get("intro");
      const mode = introMode(new Date(), override);
      const ctx = canvas.getContext("2d");
      if (!mode || !ctx || !claimIntro(mode, override)) return stop();
      dialog.showModal();
      root.dataset.opening = "playing";
      const duration = config.duration[mode];
      const render = (now: number) => {
        try {
          elapsed += now - (last ?? now);
          last = now;
          if (elapsed >= duration) return stop();
          const w = canvas.clientWidth,
            h = canvas.clientHeight;
          const ratio = Math.min(
            devicePixelRatio,
            w < 600 ? 2.5 : 2,
            Math.sqrt(4000000 / (w * h)),
          );
          const width = Math.round(w * ratio),
            height = Math.round(h * ratio);
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          }
          drawIntro(ctx, mode, elapsed, w, h, root.dataset.theme === "dark");
          const fade = Math.min(1, (duration - elapsed) / config.fade);
          const greetingAlpha =
            mode === "newyear"
              ? Math.max(
                  0,
                  Math.min(
                    1,
                    ((elapsed - config.greetingStart) / config.morph) * 2,
                  ),
                )
              : 0;
          dialog.style.opacity = String(fade * fade * (3 - 2 * fade));
          legend.style.opacity = String((1 - greetingAlpha) * fade);
          greeting.style.opacity = String(greetingAlpha);
          frame = requestAnimationFrame(render);
        } catch {
          stop();
        }
      };
      document.addEventListener(
        "visibilitychange",
        () => {
          cancelAnimationFrame(frame);
          last = undefined;
          if (!document.hidden) frame = requestAnimationFrame(render);
        },
        options,
      );
      window.addEventListener("pagehide", stop, options);
      motion.addEventListener("change", stop, options);
      dialog.addEventListener("click", stop, options);
      dialog.addEventListener("cancel", stop, options);
      window.addEventListener(
        "keydown",
        (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            stop();
          } else if (event.altKey || event.ctrlKey || event.metaKey) stop();
        },
        options,
      );
      render(performance.now());
    }
    // Defer the session claim until after React's development effect check.
    frame = requestAnimationFrame(() => {
      try {
        start();
      } catch {
        stop();
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      if (dialog.open) stop();
    };
  }, [path, replay]);
  return (
    <>
      {process.env.NODE_ENV === "development" && path === "/" && (
        <Suspense fallback={null}>
          <PreviewButton
            play={() => {
              document.documentElement.dataset.opening = "pending";
              window.dispatchEvent(new Event("intro-start"));
              setReplay((n) => n + 1);
            }}
          />
        </Suspense>
      )}
      <dialog className="opening" aria-label="Portfolio intro" ref={ref}>
        <canvas aria-hidden="true" />
        <div className="intensity" aria-hidden="true">
          <span>@{handle}</span>
          <span>
            Less{" "}
            {[0.08, 0.28, 0.48, 0.72, 1].map((opacity) => (
              <i key={opacity} style={{ opacity }} />
            ))}{" "}
            More
          </span>
        </div>
        <div className="greeting" aria-hidden="true">
          Happy New Year<small>@{handle}</small>
        </div>
        <button type="button">Skip intro</button>
      </dialog>
    </>
  );
}
