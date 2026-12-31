import { linkProps } from "@/lib/links";
import Image from "next/image";
import Link from "next/link";
import { Content, Contact, Social } from "@/components/Content";
import {
  owner,
  github,
  linkedin,
  handle,
  intro,
  visible,
} from "@/data/profile";
import { projects } from "@/data/projects";
import { activity } from "@/lib/github";
import { meta } from "@/lib/meta";
export const metadata = meta("", owner + " — Software Developer");
export const revalidate = 21600;
export default async function Home() {
  const { repos, count, days } = await activity();
  const stats = [
    [repos, "public repos", github + "?tab=repositories"],
    [count, "contributions", "#github"],
    [projects.length, "featured projects", "#projects"],
  ];
  return (
    <div className="home">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: owner,
            jobTitle: "Software Developer",
            sameAs: [github, linkedin],
          }),
        }}
      />
      <div id="intro">
        <div className="portrait">
          <Image
            src="/ayesh-hands.webp"
            alt={owner}
            fill
            unoptimized
            fetchPriority="high"
            loading="eager"
          />
        </div>
        <div className="bio">
          <h1>{owner}</h1>
          {intro.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <Social />
        </div>
      </div>
      <div className="stats">
        {stats.map(
          ([n, label, url]) =>
            n !== undefined && (
              <a key={label} {...linkProps(String(url))}>
                {n}
                <sup>{String(url).startsWith("#") ? "↓" : "↗"}</sup>
                <small>{label}</small>
              </a>
            ),
        )}
      </div>
      {[...visible.filter((s) => s !== "blog"), "github"].map((s, i) => (
        <section id={s} key={s}>
          <div className="heading">
            <h2>
              {String(i + 1).padStart(2, "0")} — {s}
            </h2>
            {s === "github" ? (
              <a {...linkProps(github)}>@{handle} ↗</a>
            ) : (
              <Link href={"/" + s}>
                {s === "experience"
                  ? "full history"
                  : s === "stack" || s === "education"
                    ? "view all"
                    : "all " + s}{" "}
                →
              </Link>
            )}
          </div>
          {s === "github" ? (
            <a {...linkProps(github)}>
              {days.length > 0 && (
                <svg
                  className="graph"
                  role="img"
                  aria-label="GitHub activity over the past year"
                  viewBox={`0 0 ${Math.ceil(days.length / 7) * 10} 70`}
                  stroke="currentColor"
                  strokeLinecap="round"
                  fill="none"
                >
                  {[0.08, 0.28, 0.48, 0.72, 1].map((opacity, level) => (
                    <path
                      key={level}
                      opacity={opacity}
                      strokeWidth="7"
                      d={days
                        .map(({ level: value }, index) =>
                          value === level
                            ? `M${Math.floor(index / 7) * 10 + 5} ${(index % 7) * 10 + 5}h.01`
                            : "",
                        )
                        .join("")}
                    />
                  ))}
                </svg>
              )}
              <p>
                {count
                  ? count + " contributions in the last year"
                  : "View activity on GitHub ↗"}
              </p>
            </a>
          ) : (
            <Content name={s} compact />
          )}
        </section>
      ))}
      <footer>
        <Contact />
      </footer>
    </div>
  );
}
