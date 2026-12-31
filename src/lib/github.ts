import { handle, github } from "../data/profile";
export function parseActivity(html: string) {
  const count = html.match(
    /([\d,]+)\s+contributions?\s+in the last year/i,
  )?.[1];
  const days = Array.from(
    html.matchAll(/data-date="([\d-]+)"[^>]*data-level="([0-4])"/g),
    (m) => ({ date: m[1], level: Number(m[2]) }),
  ).sort((a, b) => a.date.localeCompare(b.date));
  return { count, days: days.length >= 365 ? days : [] };
}
async function read(url: string) {
  try {
    const res = await fetch(url, {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(6000),
      headers: { "User-Agent": "Portfolio-" + handle },
    });
    if (res.ok) return await res.text();
  } catch {}
  return "";
}
export async function activity() {
  const [profile, calendar] = await Promise.all([
    read("https://api.github.com/users/" + handle),
    read(github.replace(".com/", ".com/users/") + "/contributions"),
  ]);
  let repos: unknown;
  try {
    repos = JSON.parse(profile).public_repos;
  } catch {}
  return {
    repos: typeof repos === "number" ? repos : undefined,
    ...parseActivity(calendar),
  };
}
