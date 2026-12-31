import { test, expect, vi } from "vitest";
import { score } from "../src/lib/score";
import { activity, parseActivity } from "../src/lib/github";
test("correct characters per five-letter word", () => {
  expect(score("hello world", "hello worlx", 30000)).toEqual({
    wpm: 4,
    accuracy: 91,
  });
  expect(score("abc", "", 0).wpm).toBe(0);
});
test("annual count and incomplete calendar", () =>
  expect(parseActivity("1,032 contributions in the last year")).toEqual({
    count: "1,032",
    days: [],
  }));
test("network and quota failures", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(Error())
      .mockResolvedValueOnce(new Response("", { status: 429 })),
  );
  try {
    expect(await activity()).toEqual({
      days: [],
      count: undefined,
      repos: undefined,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});

import { introMode } from "../src/lib/intro";
test.each([
  ["2026-12-31T18:29:59.999Z", "standard"],
  ["2026-12-31T18:30:00.000Z", "newyear"],
  ["2027-01-04T18:29:59.999Z", "newyear"],
  ["2027-01-04T18:30:00.000Z", "standard"],
])("Colombo intro at %s", (date, expected) => {
  expect(introMode(new Date(date), null)).toBe(expected);
});
