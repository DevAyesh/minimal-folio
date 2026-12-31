export function linkProps(href: string) {
  return /^https?:\/\//i.test(href)
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href };
}
