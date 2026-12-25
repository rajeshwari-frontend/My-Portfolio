import { isMedia } from "./media";
import { z } from "zod";
import type { Section } from "./data";
export const icons = [
  "Code",
  "Braces",
  "Layers",
  "Server",
  "Database",
  "Terminal",
];
type Field = [
  key: string,
  label: string,
  type?: string | string[],
  optional?: boolean,
];
export const fields: Record<Section, Field[]> = {
  profile: [
    ["name", "Name"],
    ["role", "Professional role"],
    ["intro", "Introduction", "area"],
    ["about", "About me", "area"],
    ["background", "Background", "area"],
    ["summary", "Experience summary"],
    ["image", "Profile image URL", "url", true],
    ["resume", "Résumé URL", "url", true],
    ["github", "GitHub URL", "url", true],
    ["linkedin", "LinkedIn URL", "url", true],
    ["website", "Website URL", "url", true],
  ],
  skills: [
    ["name", "Skill"],
    ["category", "Category", ["Frontend", "Backend", "Database", "Tools"]],
    ["icon", "Icon", icons],
    ["level", "Proficiency (%)", "number"],
  ],
  projects: [
    ["title", "Project title"],
    ["description", "Description", "area"],
    ["technologies", "Technologies (comma separated)"],
    ["image", "Image URL", "url", true],
    ["github", "GitHub URL", "url", true],
    ["demo", "Live demo URL", "url", true],
    ["featured", "Featured", ["No", "Yes"]],
  ],
  experience: [
    ["title", "Job title"],
    ["company", "Company"],
    ["start", "Start date", "month"],
    ["current", "Currently working", ["Yes", "No"]],
    ["end", "End date (if past role)", "month", true],
    ["description", "Description", "area"],
  ],
  messages: [
    ["name", "Name"],
    ["email", "Email", "email"],
    ["subject", "Subject"],
    ["message", "Message", "area"],
  ],
  settings: [
    ["title", "SEO title"],
    ["description", "Meta description", "area"],
  ],
};
export function schema(section: Section) {
  const normalized = z
    .record(z.string(), z.string().trim())
    .transform((values) => {
      for (const [key, , type] of fields[section]) {
        const value = values[key];
        if (
          type === "url" &&
          value &&
          /^www\.[a-z0-9-]+\.[a-z0-9-]+/i.test(value)
        ) {
          values[key] = "https://" + value;
        }
      }
      return values;
    });
  return normalized.superRefine((values, ctx) => {
    for (const [key, label, type, optional] of fields[section]) {
      const value = values[key];
      function error(message: string) {
        ctx.addIssue({ code: "custom", path: [key], message });
      }
      if (!value) {
        if (!optional) error(label + " is required");
        continue;
      }
      if (Array.isArray(type) && !type.includes(value)) error("Invalid option");
      if (type === "month" && !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value))
        error("Use YYYY-MM");
      if (key === "technologies" && !value.split(",").some((t) => t.trim()))
        error("Enter a technology");
      if (value.length > (type === "area" ? 4000 : type === "url" ? 2048 : 150))
        error("Please shorten this field");
      if (
        type === "url" &&
        !isMedia(value, key) &&
        !z.url({ protocol: /^https$/ }).safeParse(value).success
      )
        error("Enter a valid HTTPS URL");
      if (type === "email" && !z.email().safeParse(value).success)
        error("Enter a valid email");
      if (type === "number" && (!/^\d+$/.test(value) || Number(value) > 100))
        error("Use a whole number from 0 to 100");
      if (key === "end" && values.current === "No" && value < values.start)
        error("End date must follow start date");
    }
    if (section === "experience" && values.current === "No" && !values.end)
      ctx.addIssue({
        code: "custom",
        path: ["end"],
        message: "Enter an end date",
      });
  });
}
