import { Project } from "@/components/portfolio/Projects";
import { portfolio } from "@/lib/services/portfolio";
import { projectEntry } from "@/lib/services/views";
import { notFound } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const project = await portfolio.project((await params).id);
  if (!project) notFound();
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-20">
      <Link className="mb-6 inline-block text-accent" href="/#projects">
        ← All projects
      </Link>
      <Project item={projectEntry(project)} detail />
    </main>
  );
}
