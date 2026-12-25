"use client";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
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
  type Entry,
} from "@/features/portfolio/data";
import { submit } from "@/features/portfolio/store";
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
export default function Dashboard({
  active,
  data,
}: {
  active?: Section;
  data: Data & { messageCount: number };
}) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  async function update(entry?: Entry, id?: string) {
    if (!active) return false;
    const path =
      (active === "messages" ? "admin/messages" : active) +
      (id ? "/" + id : "");
    try {
      await submit(
        path,
        !entry
          ? "DELETE"
          : id || active === "settings" || active === "profile"
            ? "PATCH"
            : "POST",
        entry,
      );
      router.refresh();
      setNotice(entry ? "Changes saved." : "Record deleted.");
      window.setTimeout(() => setNotice(""), 3500);
      return true;
    } catch (error) {
      if (active !== "settings" && active !== "profile") throw error;
      setNotice(error instanceof Error ? error.message : "Could not save.");
      return false;
    }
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
        <button
          className="btn mt-6"
          onClick={() => signOut({ callbackUrl: "/admin" })}
        >
          Sign out
        </button>
      </aside>
      <main
        id="main"
        className="mx-auto w-full max-w-5xl min-w-0 px-5 py-10 lg:p-14"
      >
        <PageHeader
          title={active ? labels[active] : "Overview"}
          description="Changes are published when you save."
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
                        : s === "messages"
                          ? data.messageCount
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
                onSave={update}
              />
            </div>
          ) : (
            <Records
              key={active}
              section={active}
              entries={data[active]}
              commit={update}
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
