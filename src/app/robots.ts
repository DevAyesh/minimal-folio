import { site } from "@/data/profile";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: site ? new URL("/sitemap.xml", site).href : undefined,
  };
}
