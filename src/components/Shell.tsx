"use client";
import { useHomeSection } from "./useHomeSection";
import { linkProps } from "@/lib/links";
import { useState, useSyncExternalStore } from "react";

import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Monitor,
  Sun,
  Moon,
  Menu,
  ArrowUpRight,
  Mail,
  Download,
} from "lucide-react";
import { owner, github, email, linkedin, cv, pages } from "@/data/profile";

import { Copy, Modal } from "./Tools";
const themes = [
  ["system", Monitor],
  ["light", Sun],
  ["dark", Moon],
] as const;
const noop = () => () => {};
type Tool = "menu" | "";
export function Shell() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useTheme(),
    path = usePathname();
  const [tool, open] = useState<Tool>("");
  // The server cannot read next-themes' saved preference. Keep the first
  // browser render in sync, then expose the selected button after hydration.
  const selectedTheme = useSyncExternalStore(
    noop,
    () => theme,
    () => undefined,
  );
  function changeTheme(next: string, button?: HTMLButtonElement) {
    const target = next === "system" ? systemTheme : next;
    if (
      target === resolvedTheme ||
      !document.startViewTransition ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(next);
      return;
    }

    const root = document.documentElement;
    const bounds = button?.getBoundingClientRect();
    const x = bounds ? bounds.left + bounds.width / 2 : innerWidth / 2;
    const y = bounds ? bounds.top + bounds.height / 2 : innerHeight / 2;
    const origin = `${x}px ${y}px`;
    // End the easing curve exactly as the circle reaches the last corner.
    const radius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    root.style.setProperty("--theme-origin", origin);
    root.style.setProperty("--theme-radius", `${Math.ceil(radius)}px`);
    const transition = document.startViewTransition(() => {
      // Commit the new palette before the browser captures the second frame.
      flushSync(() => setTheme(next));
    });
    transition.finished.finally(() => {
      if (root.style.getPropertyValue("--theme-origin") === origin) {
        root.style.removeProperty("--theme-origin");
        root.style.removeProperty("--theme-radius");
      }
    });
  }
  function close() {
    open("");
  }
  const section = useHomeSection(path === "/");
  function current(slug: string) {
    if (path === "/" && tool !== "menu")
      return section === slug ? "location" : undefined;
    return path === "/" + slug || (slug && path.startsWith("/" + slug + "/"))
      ? "page"
      : undefined;
  }
  const nav = (
    <nav aria-label="Portfolio">
      <Link className="brand" href="/" onClick={close}>
        {owner}
      </Link>
      <div className="routes">
        {pages
          .filter((s) => s !== "contact")
          .map((s) => (
            <Link
              key={s}
              onClick={close}
              href={"/" + s}
              aria-current={current(s)}
            >
              {s || "home"}
            </Link>
          ))}
        <hr />
        <a {...linkProps(github)} aria-current={current("github")}>
          GitHub <ArrowUpRight />
        </a>
        <a {...linkProps(linkedin)}>
          LinkedIn <ArrowUpRight />
        </a>
        {cv && (
          <a href={cv} download>
            Download CV <Download />
          </a>
        )}
        <Link href="/contact" aria-current={current("contact")} onClick={close}>
          Contact <Mail />
        </Link>
      </div>
      <div className="themes" role="group" aria-label="Theme">
        {themes.map(([t, Icon]) => (
          <button
            aria-pressed={selectedTheme === t}
            key={t}
            onClick={(event) => changeTheme(t, event.currentTarget)}
            aria-label={t + " theme"}
            title={t + " theme"}
          >
            <Icon />
          </button>
        ))}
      </div>
      <div className="reach">
        Get in touch
        <br />
        <a href={"mailto:" + email}>{email}</a>
        <Copy />
      </div>
    </nav>
  );
  return (
    <>
      <aside>{nav}</aside>
      <header>
        <Link href="/">{owner}</Link>
        <button
          className="mobile-theme"
          aria-label="Toggle light and dark mode"
          onClick={(event) =>
            changeTheme(
              resolvedTheme === "dark" ? "light" : "dark",
              event.currentTarget,
            )
          }
        >
          <Moon aria-hidden="true" />
          <Sun aria-hidden="true" />
        </button>
        <button aria-label="Open menu" onClick={() => open("menu")}>
          <Menu />
        </button>
      </header>
      {tool === "menu" && (
        <Modal label="Navigation" kind="menu" close={close}>
          {nav}
        </Modal>
      )}
    </>
  );
}
