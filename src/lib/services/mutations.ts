import { db } from "@/lib/prisma/client";
import type { Entry, Section } from "@/features/portfolio/data";

export function write(section: Section, v: Entry, id?: string) {
  const client = db();
  const where = { id };
  switch (section) {
    case "profile": {
      const { name, role, intro, about, background, summary } = v;
      const links = ["github", "linkedin", "website"]
        .filter((platform) => v[platform])
        .map((platform) => ({ platform, url: v[platform] }));
      const data = {
        name,
        role,
        intro,
        about,
        background,
        summary,
        image: v.image || null,
        resume: v.resume || null,
      };
      return client.profile.upsert({
        where: { id: "profile" },
        create: {
          ...data,
          seoTitle: name,
          seoDescription: intro,
          socialLinks: { create: links },
        },
        update: { ...data, socialLinks: { deleteMany: {}, create: links } },
      });
    }
    case "settings":
      return client.profile.update({
        where: { id: "profile" },
        data: { seoTitle: v.title, seoDescription: v.description },
      });
    case "skills": {
      const data = {
        name: v.name,
        category: v.category,
        icon: v.icon,
        level: Number(v.level),
      };
      return id
        ? client.skill.update({ where, data })
        : client.skill.create({ data });
    }
    case "projects": {
      const names = new Set(
        v.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      );
      const create = Array.from(names, (name) => ({ name }));
      const data = {
        title: v.title,
        description: v.description,
        featured: v.featured === "Yes",
        image: v.image || null,
        github: v.github || null,
        demo: v.demo || null,
      };
      return id
        ? client.project.update({
            where,
            data: { ...data, technologies: { deleteMany: {}, create } },
          })
        : client.project.create({
            data: { ...data, technologies: { create } },
          });
    }
    case "experience": {
      const current = v.current === "Yes";
      const data = {
        title: v.title,
        company: v.company,
        description: v.description,
        current,
        start: new Date(v.start + "-01T00:00:00Z"),
        end: current ? null : new Date(v.end + "-01T00:00:00Z"),
      };
      return id
        ? client.experience.update({ where, data })
        : client.experience.create({ data });
    }
    case "messages":
      return client.contactMessage.update({
        where,
        data: { read: v.read === "Yes" },
      });
  }
}
export type Collection = Exclude<Section, "profile" | "settings">;
export function remove(section: Collection, id: string) {
  const where = { id };
  switch (section) {
    case "skills":
      return db().skill.delete({ where });
    case "experience":
      return db().experience.delete({ where });
    case "projects":
      return db().project.delete({ where });
    case "messages":
      return db().contactMessage.delete({ where });
  }
}
