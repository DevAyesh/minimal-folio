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
};
export type IntroMode = keyof typeof introConfig.duration;

export function introMode(
  _now: Date,
  override: string | null,
): IntroMode | null {
  if (process.env.NODE_ENV === "development" && override === "off") return null;
  return introConfig.enabled ? "standard" : null;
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
