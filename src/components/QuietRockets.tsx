"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Pause, Play } from "lucide-react";
import { introConfig, introMode } from "@/lib/intro";
import { rocketScene } from "@/lib/rockets";

const reduced = "(prefers-reduced-motion: reduce)";

function subscribe(update: () => void) {
  const controller = new AbortController();
  const options = { signal: controller.signal };
  for (const name of ["intro-start", "intro-end", "pageshow"]) {
    window.addEventListener(name, update, options);
  }
  matchMedia(reduced).addEventListener("change", update, options);
  document.addEventListener("visibilitychange", update, options);
  // Colombo midnight is on a UTC minute boundary. Recheck even in an idle tab.
  let timer: number;
  function schedule() {
    timer = window.setTimeout(
      () => {
        update();
        schedule();
      },
      60000 - (Date.now() % 60000),
    );
  }
  schedule();
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}

export function QuietRockets() {
  const override = useSearchParams().get("intro");
  const active = useSyncExternalStore(
    subscribe,
    () =>
      !document.documentElement.dataset.opening &&
      !matchMedia(reduced).matches &&
      introMode(new Date(), override) === "newyear",
    () => false,
  );
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const position = useRef(-introConfig.rockets.delay);
  useEffect(() => {
    if (!active) position.current = -introConfig.rockets.delay;
    const canvas = ref.current;
    const home = document.querySelector<HTMLElement>(".home");
    if (!active || !canvas || !home || paused) return;
    let scene = rocketScene(canvas, home);
    if (!scene) return;
    let frame = 0;
    let elapsed = position.current;
    let last: number | undefined;
    function tick(now: number) {
      elapsed += now - (last ?? now);
      last = now;
      if (elapsed >= 0) scene?.draw(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function visibility() {
      cancelAnimationFrame(frame);
      last = undefined;
      if (!document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(() => {
      scene = rocketScene(canvas, home);
    });
    observer.observe(canvas);
    observer.observe(home);
    const scroll = () => scene?.scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      position.current = elapsed;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, paused]);
  if (!active) return null;
  const label = paused ? "Resume fireworks" : "Pause fireworks";
  return (
    <>
      {!paused && (
        <canvas className="quiet-rockets" aria-hidden="true" ref={ref} />
      )}
      <button
        type="button"
        className="rocket-toggle"
        aria-label={label}
        title={label}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </>
  );
}
