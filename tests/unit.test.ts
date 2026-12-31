import { test, expect, vi } from "vitest";
import { score } from "../src/lib/score";
import { activity, parseActivity } from "../src/lib/github";
import { claimIntro, introMode } from "../src/lib/intro";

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

test.each([
  ["2026-12-31T18:29:59.999Z", "standard"],
  ["2026-12-31T18:30:00.000Z", "newyear"],
  ["2027-01-04T18:29:59.999Z", "newyear"],
  ["2027-01-04T18:30:00.000Z", "standard"],
])("Colombo intro at %s", (date, expected) => {
  expect(introMode(new Date(date), null)).toBe(expected);
});

test("each intro plays once per tab unless the page is refreshed", () => {
  const storage = new Map<string, string>();
  const navigation = { type: "navigate" };
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  vi.stubGlobal("performance", { getEntriesByType: () => [navigation] });
  try {
    expect(claimIntro("standard", null)).toBe(true);
    expect(claimIntro("standard", null)).toBe(false);
    expect(claimIntro("newyear", null)).toBe(true);
    expect(claimIntro("newyear", null)).toBe(false);
    navigation.type = "reload";
    expect(claimIntro("standard", null)).toBe(true);
    expect(claimIntro("newyear", null)).toBe(true);
  } finally {
    vi.unstubAllGlobals();
  }
});

test("preview links override seasonal dates only in development", () => {
  const june = new Date("2027-06-01T12:00:00Z");
  const january = new Date("2027-01-02T12:00:00Z");
  try {
    vi.stubEnv("NODE_ENV", "development");
    expect(introMode(june, "newyear")).toBe("newyear");
    expect(introMode(january, "standard")).toBe("standard");
    expect(introMode(january, "off")).toBeNull();
    vi.stubEnv("NODE_ENV", "production");
    expect(introMode(june, "newyear")).toBe("standard");
    expect(introMode(january, "standard")).toBe("newyear");
    expect(introMode(january, "off")).toBe("newyear");
  } finally {
    vi.unstubAllEnvs();
  }
});
