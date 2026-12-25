"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePreview } from "@/features/preview/store";
import type { Entry } from "@/features/preview/data";
import { Empty } from "@/components/ui/Empty";
export function Project({
  item,
  detail = false,
}: {
  item: Entry;
  detail?: boolean;
}) {
  const Heading = detail ? "h1" : "h3";
  return (
    <article className="panel">
      {item.image && (
        <Image
          unoptimized
          src={item.image}
          alt={item.title}
          width={900}
          height={500}
          className="mb-5 w-full rounded-xl"
        />
      )}
      {item.featured === "Yes" && <span className="badge">Featured</span>}
      <Heading className="my-3 text-2xl font-semibold">{item.title}</Heading>
      <p className={detail ? "whitespace-pre-wrap" : "line-clamp-3"}>
        {item.description}
      </p>
      <div className="my-5 flex flex-wrap gap-2">
        {item.technologies.split(",").map((t, i) => (
          <span className="badge" key={i}>
            {t.trim()}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-5 text-accent">
        {!detail && (
          <Link className="flex" href={"/projects/" + item.id}>
            View project <ArrowUpRight />
          </Link>
        )}
        {item.github && <a href={item.github}>GitHub</a>}
        {item.demo && <a href={item.demo}>Live demo</a>}
      </div>
    </article>
  );
}
export function ProjectDetail({ id }: { id: string }) {
  const item = usePreview().projects.find((p) => p.id === id);
  return (
    <>
      <Link className="mb-6 inline-block text-accent" href="/#projects">
        ← All projects
      </Link>
      {item ? (
        <Project item={item} detail />
      ) : (
        <Empty>This project is unavailable in this preview.</Empty>
      )}
    </>
  );
}
