"use client";
import { useEffect, useRef, useState } from "react";
import { score } from "@/lib/score";
const passage =
  "The first line draws a window. The next lets the light in. By evening the little game has a world of its own.";
export default function Typing() {
  const input = useRef<HTMLInputElement>(null);
  const [value, set] = useState(""),
    [start, begin] = useState(0),
    [ms, tick] = useState(0);
  const done = value.length === passage.length;
  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    if (start && !done) {
      const timer = setInterval(() => tick(performance.now() - start), 150);
      return () => clearInterval(timer);
    }
  }, [start, done]);
  const { accuracy, wpm } = score(passage, value, ms);
  return (
    <>
      <h2>{done ? "Results" : "Typing test"}</h2>
      <p role="status">
        {wpm} WPM · {accuracy}% accuracy · {(ms / 1000).toFixed(1)}s
      </p>
      <p className="passage">
        {Array.from(passage).map((ch, i) => (
          <span
            className={
              i === value.length
                ? "cursor"
                : i >= value.length
                  ? ""
                  : ch === value[i]
                    ? "right"
                    : "wrong"
            }
            key={i}
          >
            {ch}
          </span>
        ))}
      </p>
      <input
        ref={input}
        name="typing"
        readOnly={done}
        aria-label="Type the passage"
        autoComplete="off"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="Start typing…"
        value={value}
        maxLength={passage.length}
        onChange={(e) => {
          const now = performance.now();
          if (!start) begin(now);
          else tick(now - start);
          set(e.target.value);
        }}
      />
      <button
        className="primary"
        onClick={() => {
          set("");
          begin(0);
          tick(0);
          input.current?.focus();
        }}
      >
        {done ? "Try again" : "Restart"}
      </button>
    </>
  );
}
