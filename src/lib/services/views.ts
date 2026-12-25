import { cache } from "react";
import type { Entry, Data, Section } from "@/features/portfolio/data";
import { portfolio } from "./portfolio";
import { db } from "@/lib/prisma/client";
export const getProfile = cache(portfolio.profile);
const yes = (v: boolean) => (v ? "Yes" : "No");
type Project = Awaited<ReturnType<typeof portfolio.projects>>[number];
export function projectEntry(p: Project): Entry {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    image: p.image ?? "",
    github: p.github ?? "",
    demo: p.demo ?? "",
    featured: yes(p.featured),
    technologies: p.technologies.map((t) => t.name).join(", "),
  };
}
export async function publicData(): Promise<Omit<Data, "messages">> {
  const [profile, skills, projects, experience] = await Promise.all([
    getProfile(),
    portfolio.skills(),
    portfolio.projects(),
    portfolio.experience(),
  ]);
  const person: Entry = {};
  if (profile) {
    const {
      id,
      name,
      role,
      intro,
      about,
      background,
      summary,
      image,
      resume,
      socialLinks,
    } = profile;
    Object.assign(person, {
      id,
      name,
      role,
      intro,
      about,
      background,
      summary,
      image: image ?? "",
      resume: resume ?? "",
    });
    for (const link of socialLinks) person[link.platform] = link.url;
  }
  return {
    profile: profile ? [person] : [],
    settings: profile
      ? [{ title: profile.seoTitle, description: profile.seoDescription }]
      : [],
    skills: skills.map(({ id, name, icon, category, level }) => ({
      id,
      name,
      icon,
      category,
      level: String(level),
    })),
    projects: projects.map(projectEntry),
    experience: experience.map(
      ({ id, title, company, description, current, start, end }) => ({
        id,
        title,
        company,
        description,
        current: yes(current),
        start: start.toISOString().slice(0, 7),
        end: end?.toISOString().slice(0, 7) ?? "",
      }),
    ),
  };
}
export function messages() {
  return db().contactMessage.findMany({ orderBy: { createdAt: "desc" } });
}
export async function dashboardData(active?: Section) {
  const data = await publicData();
  const inbox =
    active === "messages"
      ? (await messages()).map(
          ({ id, name, email, subject, message, read, createdAt }) => ({
            id,
            name,
            email,
            subject,
            message,
            read: yes(read),
            date: createdAt.toISOString(),
          }),
        )
      : [];
  return {
    ...data,
    messages: inbox,
    messageCount: active ? inbox.length : await db().contactMessage.count(),
  };
}
