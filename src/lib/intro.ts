export const introConfig = {
  enabled: true,
  zone: "Asia/Colombo",
  start: "2027-01-01",
  end: "2027-01-05",
  duration: { standard: 2850, newyear: 4750 },
  waveEnd: 1650,
  greetingStart: 2220,
  morph: 580,
  fade: 600,
  accent: { light: "#008568", dark: "#34d399" },
  particles: 36,
  rockets: {
    delay: 500,
    cycle: 8000,
    ascent: 980,
    burst: 1480,
    particles: 48,
    gold: { light: "#ad7926", dark: "#e9bd66" },
  },
};

export type IntroMode = keyof typeof introConfig.duration;

export function introMode(
  now: Date,
  override: string | null,
): IntroMode | null {
  if (process.env.NODE_ENV === "development") {
    if (override === "off") return null;
    if (override === "standard" || override === "newyear") return override;
  }
  if (!introConfig.enabled) return null;
  const day = new Intl.DateTimeFormat("sv-SE", {
    timeZone: introConfig.zone,
  }).format(now);
  return day >= introConfig.start && day < introConfig.end
    ? "newyear"
    : "standard";
}

export function claimIntro(mode: IntroMode, override: string | null) {
  if (process.env.NODE_ENV === "development" && mode === override) return true;
  const key = "portfolio-intro:" + mode;
  try {
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (navigation?.type !== "reload" && sessionStorage.getItem(key))
      return false;
    sessionStorage.setItem(key, "1");
  } catch {
    // The persistent root layout still prevents replay on client navigation.
  }
  return true;
}
