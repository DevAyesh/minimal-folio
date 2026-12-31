import { posts } from "@/data/profile";
import { notFound } from "next/navigation";
import { meta } from "@/lib/meta";
async function article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return posts.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Parameters<typeof article>[0]) {
  const p = await article(props);
  return meta("blog/" + p.slug, p.title, p.summary);
}
export default async function Blog(props: Parameters<typeof article>[0]) {
  const p = await article(props);
  return (
    <article>
      <h1>{p.title}</h1>
      <time>{p.date}</time>
      <p style={{ whiteSpace: "pre-wrap" }}>{p.body}</p>
    </article>
  );
}
