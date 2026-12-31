import { linkProps } from "@/lib/links";
import Image from "next/image";
import Link from "next/link";
import { Network, Blocks, GitPullRequest, CodeXml } from "lucide-react";
import { projects } from "@/data/projects";
import { cv, email, github, linkedin } from "@/data/profile";
import { Copy } from "./Tools";

export function Social() {
  return (
    <div className="links">
      <a {...linkProps(github)}>github</a>
      <a {...linkProps(linkedin)}>linkedin</a>
      <a href={"mailto:" + email}>email</a>
      {cv && (
        <a download href={cv}>
          résumé
        </a>
      )}
    </div>
  );
}
export function Contact() {
  return (
    <div id="contact">
      <p>Get in touch</p>
      <a href={"mailto:" + email}>{email}</a> <Copy />
      <Social />
    </div>
  );
}
export function Mark({ slug }: { slug: string }) {
  const Icon =
    slug === "neuroscope"
      ? Network
      : slug === "app-struct"
        ? Blocks
        : slug === "reviewpilot"
          ? GitPullRequest
          : CodeXml;
  return slug === "popcorn" ? (
    <Image alt="" width={40} height={40} src="/popcorn.webp" className="mark" />
  ) : (
    <span className={"mark " + slug}>
      <Icon size={22} />
    </span>
  );
}
export function Collection({
  compact = false,
  except,
}: {
  compact?: boolean;
  except?: string;
}) {
  const Heading = compact ? "h3" : "h2";
  return (
    <div className={compact ? "compact" : "collection"}>
      {projects
        .filter((p) => p.slug !== except)

        .map((p) => (
          <article key={p.slug}>
            <div className="title">
              <Mark slug={p.slug} />
              <div>
                <small>{p.status || p.type}</small>
                <Heading>
                  <Link href={"/projects/" + p.slug}>{p.title}</Link>
                </Heading>
              </div>
            </div>
            <p>{p.summary}</p>
            <div className="tech">{p.tech.join(" · ")}</div>
            <div className="links">
              <Link href={"/projects/" + p.slug}>details →</Link>
              {p.repo && <a {...linkProps(p.repo)}>github</a>}
              {p.live && <a {...linkProps(p.live)}>demo</a>}
            </div>
          </article>
        ))}
    </div>
  );
}
export function Content({
  name,
  compact = false,
}: {
  name: string;
  compact?: boolean;
}) {
  return name === "projects" ? <Collection compact={compact} /> : <Contact />;
}
