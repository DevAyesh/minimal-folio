import Link from "next/link";
import Image from "next/image";
import { Collection, Contact, Social } from "@/components/Content";
import { owner, github, linkedin, intro } from "@/data/profile";
export default function Home() {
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
      <section id="projects">
        <div className="heading">
          <h2>01 — projects</h2>
          <Link href="/projects">all projects →</Link>
        </div>
        <Collection compact />
      </section>{" "}
      <footer>
        <Contact />
      </footer>
    </div>
  );
}
