import type { MetadataRoute } from "next";
import { canonical } from "@/lib/seo";
import { db } from "@/lib/prisma/client";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await db().project.findMany({
    select: { id: true, updatedAt: true },
  });
  return [
    { url: canonical("/") },
    ...projects.map(({ id, updatedAt }) => ({
      url: canonical("/projects/" + id),
      lastModified: updatedAt,
    })),
  ];
}
