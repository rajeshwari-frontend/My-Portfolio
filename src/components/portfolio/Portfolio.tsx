"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Code,
  Braces,
  Layers,
  Server,
  Database,
  Terminal,
  Menu,
  X,
  CodeXml,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Editor } from "@/components/ui/Editor";
import { Empty } from "@/components/ui/Empty";
import { Avatar } from "./Avatar";
import { Project } from "./Projects";
import { usePreview, save } from "@/features/preview/store";
import type { Entry } from "@/features/preview/data";
const icons: Record<string, typeof Code> = {
  Code,
  Braces,
  Layers,
  Server,
  Database,
  Terminal,
};
const links = ["About", "Skills", "Projects", "Experience", "Contact"];
function Navigation({ close }: { close?: () => void }) {
  return (
    <>
      {links.map((label) => (
        <a key={label} href={"#" + label.toLowerCase()} onClick={close}>
          {label}
        </a>
      ))}
    </>
  );
}
function Social({ profile: p }: { profile: Entry }) {
  return (
    <div className="flex flex-wrap gap-5 text-sm text-muted">
      {["GitHub", "LinkedIn", "Website"].map(
        (name) =>
          p[name.toLowerCase()] && (
            <a key={name} href={p[name.toLowerCase()]}>
              {name} ↗
            </a>
          ),
      )}
    </div>
  );
}
function Skills({ skills }: { skills: Entry[] }) {
  return skills.length ? (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from(new Set(skills.map((s) => s.category))).map((category) => (
        <article key={category} className="panel">
          <h3>{category}</h3>
          {skills
            .filter((s) => s.category === category)
            .map((s) => {
              const Icon = icons[s.icon] ?? Code;
              return (
                <div key={s.id} className="mt-5">
                  <div className="flex items-center gap-3">
                    <Icon className="text-accent" size={18} />
                    {s.name}
                    <span className="ml-auto text-muted">{s.level}%</span>
                  </div>
                  <div className="mt-3 h-1 rounded bg-line">
                    <div
                      className="h-full rounded bg-primary"
                      style={{ width: s.level + "%" }}
                    />
                  </div>
                </div>
              );
            })}
        </article>
      ))}
    </div>
  ) : (
    <Empty>Skills will appear here.</Empty>
  );
}
export default function Portfolio() {
  const data = usePreview();
  const p = data.profile[0];
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <div className="portfolio">
      <header className="border-b border-line">
        <Container>
          <div className="relative flex h-20 items-center justify-between">
            <a className="flex items-center gap-2 text-xl font-bold" href="#">
              <CodeXml className="text-accent" />
              {p.name.split(" ")[0]}
            </a>
            <nav className="hidden gap-8 text-sm text-muted md:flex">
              <Navigation />
            </nav>
            <button
              className="md:hidden"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
            {open && (
              <nav className="panel absolute top-full z-10 grid w-full gap-5 md:hidden">
                <Navigation close={() => setOpen(false)} />
              </nav>
            )}
          </div>
        </Container>
      </header>
      <Container>
        <div className="grid min-h-[79svh] items-center gap-6 py-12 md:grid-cols-[1.15fr_1fr] md:py-20">
          <div>
            <div className="mb-6 flex items-center gap-3 font-mono text-sm tracking-widest text-accent">
              <span className="h-px w-9 bg-accent" />
              HELLO, I’M
            </div>
            <h1 className="text-6xl font-bold tracking-tighter sm:text-8xl">
              {p.name}
              <span className="text-neon">.</span>
            </h1>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
              {p.role}
            </p>
            <p className="my-7 max-w-md text-lg leading-relaxed">{p.intro}</p>
            <div className="mb-6 flex flex-wrap gap-3">
              <a className="btn primary" href="#projects">
                View projects <ArrowUpRight size={18} />
              </a>
              {p.resume ? (
                <a className="btn" href={p.resume} download>
                  <Download size={17} />
                  Download résumé
                </a>
              ) : (
                <a className="btn" href="#contact">
                  Get in touch
                </a>
              )}
            </div>
            <Social profile={p} />
          </div>
          <Avatar image={p.image} name={p.name} />
        </div>
        <section id="about">
          <h2>About me</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <p>{p.about}</p>
            <div>
              <p>{p.background}</p>
              <div className="mt-4 text-accent">{p.summary}</div>
            </div>
          </div>
        </section>
        <section id="skills">
          <h2>Skills</h2>
          <Skills skills={data.skills} />
        </section>
        <section id="projects">
          <h2>Projects</h2>
          {data.projects.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {data.projects
                .toSorted((a, b) => b.featured.localeCompare(a.featured))
                .map((item) => (
                  <Project key={item.id} item={item} />
                ))}
            </div>
          ) : (
            <Empty>
              Case studies will appear here as projects are published.
            </Empty>
          )}
        </section>
        <section id="experience">
          <h2>Experience</h2>
          {data.experience.length ? (
            data.experience.map((e) => (
              <article key={e.id} className="panel mb-4">
                <h3>
                  {e.title} · {e.company}
                </h3>
                <div className="my-3 text-accent">
                  {e.start} — {e.current === "Yes" ? "Present" : e.end}
                </div>
                <p>{e.description}</p>
              </article>
            ))
          ) : (
            <Empty>Work history hasn’t been added yet.</Empty>
          )}
        </section>
        <section id="contact" className="grid gap-8 md:grid-cols-[2fr_3fr]">
          <div>
            <h2>Get in touch</h2>
            <p>
              Preview only. Use test data. Messages stay in this tab and aren’t
              delivered.
            </p>
            <Link
              className="mt-4 inline-block text-accent"
              href="/admin/messages"
            >
              Preview inbox ↗
            </Link>
          </div>
          <div className="panel">
            <Editor
              section="messages"
              onSave={(values) => {
                try {
                  save({
                    ...data,
                    messages: [
                      {
                        ...values,
                        id: crypto.randomUUID(),
                        read: "No",
                        date: new Date().toLocaleString(),
                      },
                      ...data.messages,
                    ],
                  });
                  setNotice("Saved to the preview inbox.");
                } catch {
                  setNotice("Could not save. Check browser storage settings.");
                }
              }}
            />
            <div role="status">{notice}</div>
          </div>
        </section>
        <footer className="flex flex-wrap justify-between gap-6 border-t border-line py-10 text-sm text-muted">
          <span>
            © {new Date().getFullYear()} {p.name}
          </span>
          <nav className="flex flex-wrap gap-4">
            <Navigation />
          </nav>
          <Social profile={p} />
        </footer>
      </Container>
    </div>
  );
}
