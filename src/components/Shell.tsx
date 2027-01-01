"use client";
import { useHomeSection } from "./useHomeSection";
import { linkProps } from "@/lib/links";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { QuietRockets } from "./QuietRockets";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import {
  Monitor,
  Sun,
  Moon,
  Menu,
  ArrowUpRight,
  Mail,
  Download,
  MousePointer2,
} from "lucide-react";
import { owner, github, email, linkedin, cv, pages } from "@/data/profile";
import { projects } from "@/data/projects";
import { Copy, Modal, copyEmail } from "./Tools";
const Typing = dynamic(() => import("./Typing"));
const themes = [
  ["system", Monitor],
  ["light", Sun],
  ["dark", Moon],
] as const;
const steps = [
  ["intro", "Introduction", "Start with a little about me and what I build."],
  [
    "projects",
    "Featured projects",
    "Open a project to explore its design and code.",
  ],
  [
    "stack",
    "Technology stack",
    "Explore the languages, frameworks and tools I use most.",
  ],
  [
    "github",
    "GitHub activity",
    "Explore my recent contributions and public repositories.",
  ],
  ["contact", "Contact", "Copy my email or reach me on LinkedIn."],
];
const noop = () => () => {};
function subscribeIntro(update: () => void) {
  window.addEventListener("intro-end", update);
  return () => window.removeEventListener("intro-end", update);
}
const stored = () => {
  try {
    if (
      process.env.NODE_ENV === "development" &&
      ["newyear", "standard"].includes(
        new URLSearchParams(location.search).get("intro") ?? "",
      )
    )
      return false;
    return (
      !document.documentElement.dataset.opening &&
      !localStorage.getItem("tour-v1")
    );
  } catch {
    return false;
  }
};
type Tool = "menu" | "search" | "typing" | "tour" | "";
export function Shell() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  // A rewritten request can have a different server pathname. Keep the
  // active link and fireworks boundary out of both initial renders.
  const path = useSyncExternalStore(
    noop,
    () => pathname,
    () => "",
  );
  const [tool, open] = useState<Tool>(""),
    [step, go] = useState(0),
    [dismissed, dismiss] = useState(false),
    [message, notify] = useState("");
  const first = useSyncExternalStore(subscribeIntro, stored, () => false);
  // The server cannot read next-themes' saved preference. Keep the first
  // browser render in sync, then expose the selected button after hydration.
  const selectedTheme = useSyncExternalStore(
    noop,
    () => theme,
    () => undefined,
  );
  const offer = first && !dismissed && path === "/" && !tool;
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
  function remember() {
    dismiss(true);
    try {
      localStorage.setItem("tour-v1", "done");
    } catch {}
  }
  function close() {
    if (offer) remember();
    open("");
  }
  function tour() {
    remember();
    go(0);
    if (path !== "/") router.push("/");
    open("tour");
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLElement &&
        (e.target.closest("input,textarea,select") ||
          e.target.isContentEditable)
      )
        return;
      const key = e.key.toLowerCase();
      if (
        (key === "k" && (e.altKey || e.ctrlKey || e.metaKey)) ||
        (key === "j" && e.altKey)
      ) {
        e.preventDefault();
        open(key === "k" ? "search" : "typing");
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (tool !== "tour" || path !== "/") return;
    const el = document.getElementById(steps[step][0]);
    el?.classList.add("spot");
    el?.scrollIntoView({ block: "center" });
    return () => el?.classList.remove("spot");
  }, [tool, step, path]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => notify(""), 2200);
      return () => clearTimeout(t);
    }
  }, [message]);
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
      <div className="actions">
        <button onClick={() => open("search")}>
          Quick search <kbd>Alt</kbd> + <kbd>K</kbd>
        </button>
        <button onClick={() => open("typing")}>
          Typing test <kbd>Alt</kbd> + <kbd>J</kbd>
        </button>
        <button onClick={tour}>
          Take a tour <MousePointer2 />
        </button>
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
  const commands: [string, () => void][] = [
    ...pages.map((p): [string, () => void] => [
      p || "Home",
      () => router.push("/" + p),
    ]),
    ...projects.map((p): [string, () => void] => [
      p.title,
      () => router.push("/projects/" + p.slug),
    ]),
    ["Copy email", async () => notify(await copyEmail())],
    ["Open GitHub", () => window.open(github, "_blank", "noopener,noreferrer")],
    ...themes.map(([t]): [string, () => void] => [
      t + " theme",
      () => changeTheme(t),
    ]),
    ["Typing test", () => open("typing")],
    ["Portfolio tour", tour],
  ];
  if (cv) commands.push(["Download CV", () => location.assign(cv)]);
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
      {path === "/" && (
        <Suspense fallback={null}>
          <QuietRockets />
        </Suspense>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      {tool === "menu" && (
        <Modal label="Navigation" kind="menu" close={close}>
          {nav}
        </Modal>
      )}
      {tool === "search" && (
        <Modal label="Quick search" close={close}>
          <Palette commands={commands} close={close} />
        </Modal>
      )}
      {tool === "typing" && (
        <Modal label="Typing test" close={close}>
          <Typing />
        </Modal>
      )}
      {offer && (
        <Modal label="Want a quick tour?" kind="offer" close={close}>
          <MousePointer2 />
          <h2>Want a quick tour?</h2>
          <p>Explore my projects, stack and GitHub activity.</p>
          <button className="primary" data-first onClick={tour}>
            Show me around
          </button>
          <button onClick={close}>No thanks</button>
        </Modal>
      )}
      {tool === "tour" && path === "/" && (
        <Modal
          kind={step >= 3 ? "tour upper" : "tour"}
          label="Portfolio tour"
          close={close}
        >
          <h2>
            {step + 1}/5 · {steps[step][1]}
          </h2>
          <p>{steps[step][2]}</p>
          <button onClick={close}>Skip</button>
          <button disabled={!step} onClick={() => go(step - 1)}>
            Previous
          </button>
          <button
            data-first
            className="primary"
            onClick={() => (step === steps.length - 1 ? close() : go(step + 1))}
          >
            {step === steps.length - 1 ? "Finish" : "Next"}
          </button>
        </Modal>
      )}
    </>
  );
}
function Palette({
  commands,
  close,
}: {
  commands: [string, () => void][];
  close: () => void;
}) {
  const [q, search] = useState(""),
    [i, select] = useState(0);
  const items = commands.filter(([s]) =>
    s.toLowerCase().includes(q.trim().toLowerCase()),
  );
  function run(index: number) {
    if (items[index]) {
      close();
      items[index][1]();
    }
  }
  useEffect(() => {
    document.getElementById("item" + i)?.scrollIntoView({ block: "nearest" });
  }, [i, q]);
  return (
    <>
      <h2>Quick search</h2>
      <input
        name="search"
        aria-label="Search pages and actions"
        role="combobox"
        aria-expanded
        aria-controls="results"
        aria-activedescendant={items.length ? "item" + i : undefined}
        autoComplete="off"
        placeholder="Find a page or action…"
        value={q}
        onChange={(e) => {
          search(e.target.value);
          select(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") run(i);
          if (items.length && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            select(
              (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                items.length,
            );
          }
        }}
      />
      <div id="results" role="listbox" aria-label="Actions">
        {items.map(([label], j) => (
          <button
            key={label}
            role="option"
            tabIndex={-1}
            aria-selected={i === j}
            id={"item" + j}
            onClick={() => run(j)}
          >
            {label}
          </button>
        ))}
      </div>
      {!items.length && <p>No matching actions</p>}
    </>
  );
}
