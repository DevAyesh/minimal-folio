import { linkProps } from "@/lib/links";
import Image from "next/image";
import Link from "next/link";
import { Network, Blocks, GitPullRequest, CodeXml } from "lucide-react";
import { mainStack, stackGroups } from "@/data/stack";
import { mediumPosts } from "@/data/medium";
import { projects } from "@/data/projects";
import {
  cv,
  email,
  github,
  linkedin,
  medium,
  posts,
  history,
} from "@/data/profile";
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
  if (name === "projects") return <Collection compact={compact} />;
  if (name === "contact") return <Contact />;
  if (name === "stack")
    return compact ? (
      <div className="stack">
        {mainStack.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    ) : (
      <div className="toolbox">
        {Object.entries(stackGroups).map(([category, tools]) => (
          <section key={category}>
            <h2>{category}</h2>
            <div className="stack">
              {tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  if (name === "blog") {
    const Heading = compact ? "h3" : "h2";
    const articles = [...posts, ...mediumPosts].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    return (
      <>
        {!compact && (
          <div className="links blog-source">
            <a {...linkProps(medium)}>More on Medium</a>
          </div>
        )}
        <div className="writing">
          {articles.slice(0, compact ? 3 : undefined).map((post) => (
            <article key={"url" in post ? post.url : post.slug}>
              <Heading>
                {"url" in post ? (
                  <a {...linkProps(post.url)}>
                    {post.title} <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <Link href={"/blog/" + post.slug}>{post.title}</Link>
                )}
              </Heading>
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </time>
              <p>{post.summary}</p>
            </article>
          ))}
        </div>
      </>
    );
  }
  const entries = history[name];
  return entries?.length ? (
    entries.slice(0, compact ? 4 : undefined).map((e) => (
      <div className="row" key={e.date + e.title}>
        <span>{e.date}</span>
        <div>
          {e.title}
          <p>{e.org}</p>
          {e.description && <p>{e.description}</p>}
          {e.url && <a {...linkProps(e.url)}>Verify ↗</a>}
        </div>
      </div>
    ))
  ) : (
    <p>
      No entries published yet. <Link href="/projects">Browse projects →</Link>
    </p>
  );
}
