export const sections = [
  "profile",
  "skills",
  "projects",
  "experience",
  "messages",
  "settings",
] as const;
export type Section = (typeof sections)[number];
export type Entry = Record<string, string>;
export type Data = Record<Section, Entry[]>;
export const labels: Record<Section, string> = {
  profile: "Profile",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  messages: "Messages",
  settings: "Settings",
};
