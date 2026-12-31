import { useEffect, useState } from "react";

export function useHomeSection(onHome: boolean) {
  const [active, setActive] = useState("");
  useEffect(() => {
    if (!onHome) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!desktop.matches) return;
      const sections = document.querySelectorAll<HTMLElement>(
        ".home > section[id], .home #contact",
      );
      const end = document.documentElement.scrollHeight - innerHeight;
      // Leave each short section a turn at the end of a tall viewport.
      const interval = Math.min(100, end / (sections.length + 1));
      let current = "";
      sections.forEach((section, i) => {
        const top = section.getBoundingClientRect().top + scrollY;
        const start = Math.min(
          top - Math.min(200, innerHeight * 0.25),
          end - (sections.length - i - 1) * interval,
        );
        if (scrollY > 0 && scrollY + 1 >= start) current = section.id;
      });
      setActive(current);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [onHome]);
  return active;
}
