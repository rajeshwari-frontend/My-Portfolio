"use client";
import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard,
  User,
  Layers,
  Folder,
  Briefcase,
  Mail,
  Settings,
  ArrowUpRight,
} from "lucide-react";
import {
  labels,
  sections,
  type Section,
  type Data,
} from "@/features/preview/data";
import { usePreview, save } from "@/features/preview/store";
import { Editor } from "@/components/ui/Editor";
import { PageHeader } from "@/components/layout/PageHeader";
import { Records } from "./Records";
const icons = {
  profile: User,
  skills: Layers,
  projects: Folder,
  experience: Briefcase,
  messages: Mail,
  settings: Settings,
};
export default function Dashboard({ active }: { active?: Section }) {
  const data = usePreview();
  const [notice, setNotice] = useState("");
  function update(next: Data) {
    try {
      save(next);
      setNotice("Preview updated.");
    } catch {
      setNotice("Save failed. Check browser storage.");
    }
    window.setTimeout(() => setNotice(""), 3500);
  }
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-r border-line bg-surface p-5">
        <h2 className="mb-6 text-xl font-bold">
          Portfolio <span className="text-accent">/ Admin</span>
        </h2>
        <nav className="flex flex-wrap gap-1 md:grid">
          <Link href="/admin" aria-current={!active ? "page" : undefined}>
            <LayoutDashboard />
            Overview
          </Link>
          {sections.map((s) => {
            const Icon = icons[s];
            return (
              <Link
                key={s}
                href={"/admin/" + s}
                aria-current={s === active ? "page" : undefined}
              >
                <Icon />
                {labels[s]}
              </Link>
            );
          })}
          <Link href="/">
            <ArrowUpRight />
            View portfolio
          </Link>
        </nav>
      </aside>
      <main
        id="main"
        className="mx-auto w-full max-w-5xl min-w-0 px-5 py-10 lg:p-14"
      >
        <PageHeader
          title={active ? labels[active] : "Overview"}
          description="Open demo · Changes stay in this tab. Use test data only."
        />
        <div className="mt-9">
          {!active ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {sections.map((s) => {
                const Icon = icons[s];
                return (
                  <Link
                    key={s}
                    href={"/admin/" + s}
                    className="panel flex items-center gap-4"
                  >
                    <Icon className="text-accent" />
                    {labels[s]}
                    <span className="ml-auto text-xl">
                      {s === "profile" || s === "settings"
                        ? "↗"
                        : data[s].length}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : active === "profile" || active === "settings" ? (
            <div className="panel">
              <Editor
                key={active}
                section={active}
                entry={data[active][0]}
                onSave={(entry) => update({ ...data, [active]: [entry] })}
              />
              {active === "settings" && (
                <p className="mt-5 text-muted">
                  Preview only. Published metadata will use these fields after
                  database integration.
                </p>
              )}
            </div>
          ) : (
            <Records
              key={active}
              section={active}
              entries={data[active]}
              commit={(rows) => update({ ...data, [active]: rows })}
            />
          )}
        </div>
        <div
          role="status"
          className="fixed right-5 bottom-6 rounded-xl bg-card shadow-xl empty:hidden"
        >
          {notice && <div className="p-5">{notice}</div>}
        </div>
      </main>
    </div>
  );
}
