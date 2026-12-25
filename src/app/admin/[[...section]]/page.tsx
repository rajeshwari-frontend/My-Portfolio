import Dashboard from "@/components/admin/Dashboard";
import { sections } from "@/features/preview/data";
import { notFound } from "next/navigation";
export const metadata = {
  title: "Portfolio admin preview",
  robots: { index: false },
};
export default async function Page({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  const { section } = await params;
  const active = sections.find((s) => s === section?.[0]);
  if (section && (!active || section.length !== 1)) notFound();
  return <Dashboard active={active} />;
}
