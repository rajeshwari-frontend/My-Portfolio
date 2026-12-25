import { ProjectDetail } from "@/components/portfolio/Projects";
export const metadata = { robots: { index: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main id="main" className="mx-auto max-w-3xl px-6 py-20">
      <ProjectDetail id={(await params).id} />
    </main>
  );
}
