import { pages, site, posts } from "@/data/profile";
import { projects } from "@/data/projects";
export default function sitemap() {
  return site
    ? [
        ...pages,
        ...posts.map((p) => "blog/" + p.slug),
        ...projects.map((p) => "projects/" + p.slug),
      ].map((s) => ({ url: new URL("/" + s, site).href }))
    : [];
}
