import { db } from "@/lib/prisma/client";
import type { ContactInput } from "@/lib/validations/contact";
const technologies = {
  technologies: { select: { name: true }, orderBy: { name: "asc" as const } },
};
export const portfolio = {
  profile: () =>
    db().profile.findUnique({
      where: { id: "profile" },
      include: { socialLinks: { select: { platform: true, url: true } } },
    }),
  skills: () =>
    db().skill.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
  skill: (id: string) => db().skill.findUnique({ where: { id } }),
  projects: () =>
    db().project.findMany({
      include: technologies,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
  project: (id: string) =>
    db().project.findUnique({ where: { id }, include: technologies }),
  experience: () => db().experience.findMany({ orderBy: { start: "desc" } }),
  position: (id: string) => db().experience.findUnique({ where: { id } }),
  contact: (data: ContactInput) =>
    db().contactMessage.create({ data, select: { id: true } }),
};
