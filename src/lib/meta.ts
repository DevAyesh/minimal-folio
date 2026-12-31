import { site, owner, intro } from "../data/profile";
export function meta(path: string, title: string, description = intro[0]) {
  const url = site ? new URL("/" + path, site) : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      siteName: owner,
      url,
      images: site ? ["/opengraph-image"] : undefined,
    },
  };
}
