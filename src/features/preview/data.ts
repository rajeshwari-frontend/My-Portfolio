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
export const initial: Data = {
  profile: [
    {
      id: "profile",
      name: "Raji",
      role: "Frontend Developer",
      intro:
        "I build responsive, accessible interfaces with React and TypeScript. I'm exploring the backend, one API at a time.",
      about:
        "I enjoy turning designs into clean, usable web experiences. My focus is on reusable components, thoughtful interactions and layouts that work on every screen.",
      background:
        "My background is in frontend development. I'm currently learning how APIs and databases connect to the interfaces I build.",
      summary: "Frontend development · Learning full-stack development",
    },
  ],
  skills: [
    ["React", "Frontend", "Code", "80"],
    ["TypeScript", "Frontend", "Braces", "75"],
    ["Tailwind CSS", "Frontend", "Layers", "80"],
    ["Node.js", "Backend", "Server", "40"],
    ["PostgreSQL", "Database", "Database", "30"],
    ["Git", "Tools", "Terminal", "70"],
  ].map(([name, category, icon, level]) => ({
    id: name,
    name,
    category,
    icon,
    level,
  })),
  projects: [],
  experience: [],
  messages: [],
  settings: [
    {
      id: "settings",
      title: "Raji | Frontend Developer",
      description: "Frontend development portfolio and contact information.",
    },
  ],
};
export const labels: Record<Section, string> = {
  profile: "Profile",
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  messages: "Messages",
  settings: "Settings",
};
