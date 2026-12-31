"use client";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Check, Copy as Icon, X } from "lucide-react";

import { email } from "@/data/profile";
export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email);
    return "Copied";
  } catch {
    return "Copy failed. Select the address manually.";
  }
}
export function Copy() {
  const [status, set] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      className="copy"
      title="Copy email"
      aria-label="Copy email"
      onClick={async () => {
        set(await copyEmail());
        clearTimeout(timer.current);
        timer.current = setTimeout(() => set(""), 2000);
      }}
    >
      {status === "Copied" ? <Check /> : <Icon />}
      <span role="status">{status}</span>
    </button>
  );
}
export function Modal({
  label,
  close,
  children,
  kind = "",
}: {
  label: string;
  close: () => void;
  children: React.ReactNode;
  kind?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector<HTMLElement>("input, [data-first]")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={kind}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
