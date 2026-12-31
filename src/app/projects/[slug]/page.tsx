import { linkProps } from "@/lib/links";
import { notFound } from "next/navigation";
import Link from "next/link";
import { projects } from "@/data/projects";
import { Mark, Collection } from "@/components/Content";
import { Preview } from "@/components/Tools";
import { meta } from "@/lib/meta";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
async function project({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await project(props);
  return meta("projects/" + p.slug, p.title, p.summary);
}
export default async function Detail(props: Props) {
  const p = await project(props);
  return (
    <div className="detail">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareSourceCode",
            name: p.title,
            description: p.summary,
            codeRepository: p.repo,
          }),
        }}
      />
      <Link href="/projects">← all projects</Link>
      <h1>
        <Mark slug={p.slug} />
        {p.title}
      </h1>
      <small>{[p.type, p.status].filter(Boolean).join(" · ")}</small>
      <p>{p.summary}</p>
      <div className="links">
        {p.repo && <a {...linkProps(p.repo)}>github</a>}
        {p.live && <a {...linkProps(p.live)}>demo</a>}
      </div>
      {p.image && <Preview src={p.image} alt={p.alt || p.title} />}
      {p.notes?.map((note, i) => (
        <section key={i}>
          <h2>{i ? "implementation" : "overview"}</h2>
          <p>{note}</p>
        </section>
      ))}
      <section>
        <h2>stack</h2>
        <div className="stack">
          {p.tech.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </section>
      <section>
        <h2>other projects</h2>
        <Collection compact except={p.slug} />
      </section>
    </div>
  );
}
