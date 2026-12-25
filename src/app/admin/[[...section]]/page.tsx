import Dashboard from "@/components/admin/Dashboard";
import { Login } from "@/components/admin/Login";
import { admin } from "@/lib/admin";
import { sections } from "@/features/portfolio/data";
import { dashboardData } from "@/lib/services/views";
import { notFound } from "next/navigation";
export const metadata = { title: "Portfolio admin", robots: { index: false } };
export default async function Page({
  params,
}: {
  params: Promise<{ section?: string[] }>;
}) {
  const { section } = await params;
  const active = sections.find((s) => s === section?.[0]);
  if (section && (!active || section.length !== 1)) notFound();
  if (!(await admin())) return <Login />;
  return <Dashboard active={active} data={await dashboardData(active)} />;
}
