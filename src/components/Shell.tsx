"use client";
import { useHomeSection } from "./useHomeSection";
import { linkProps } from "@/lib/links";
import { useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Menu, ArrowUpRight, Mail, Download } from "lucide-react";
import { owner, github, email, linkedin, cv, pages } from "@/data/profile";

import { Copy, Modal } from "./Tools";
type Tool = "menu" | "";
export function Shell() {
  const path = usePathname();
  const [tool, open] = useState<Tool>("");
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
