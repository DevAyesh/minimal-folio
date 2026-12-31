import { notFound } from "next/navigation";
import { Content } from "@/components/Content";
import { sections, pages } from "@/data/profile";
import { meta } from "@/lib/meta";
const routes = [...sections, "contact"];
type Props = { params: Promise<{ section: string }> };
export function generateStaticParams() {
  return routes.map((section) => ({ section }));
}
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return {
    ...meta(
      section,
      section,
      section === "blog"
        ? "Articles by Ayesh Madhuranga on backend development, AWS, machine learning and Linux."
        : section === "stack"
          ? "The languages, frameworks, databases and tools I use most."
          : undefined,
    ),
    robots: { index: pages.includes(section) },
  };
}
export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!routes.includes(section)) notFound();
  return (
    <>
      <h1>{section}</h1>
      {section === "projects" && (
        <p className="lead">
          A Linux media player, a neural network debugger and tools for planning
          and reviewing software.
        </p>
      )}
      <Content name={section} />
    </>
  );
}
