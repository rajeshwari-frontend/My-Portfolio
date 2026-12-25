import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mediaPrefix } from "@/features/portfolio/media";

function storage() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_STORAGE_KEY;
  const bucket = process.env.SUPABASE_BUCKET;
  if (
    !url &&
    !key &&
    !bucket &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(
      process.env.NEXTAUTH_URL ?? "",
    )
  )
    return null;
  if (
    !url ||
    !key ||
    !bucket ||
    !/^https:\/\/[\w-]+\.supabase\.co\/?$/.test(url) ||
    !/^[-\w]+$/.test(bucket)
  )
    throw new Error("Configure private storage");
  const headers: Record<string, string> = { apikey: key };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  return { base: new URL("/storage/v1/object/", url), bucket, headers };
}
const folder = path.join(
  process.cwd(),
  ".local",
  process.env.TEST_MEDIA === "1" ? "test-media" : "media",
);
export async function storeFile(bytes: Uint8Array, kind: "pdf" | "webp") {
  const name = randomUUID() + "." + kind;
  const cloud = storage();
  if (cloud) {
    const response = await fetch(
      new URL(cloud.bucket + "/" + name, cloud.base),
      {
        method: "POST",
        redirect: "error",
        headers: {
          ...cloud.headers,
          "Content-Type": kind === "pdf" ? "application/pdf" : "image/webp",
        },
        body: new Uint8Array(bytes),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw new Error("Upload failed");
  } else {
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes, { flag: "wx" });
  }
  return mediaPrefix + name;
}
export async function readFileBytes(name: string) {
  const cloud = storage();
  if (!cloud) return new Uint8Array(await readFile(path.join(folder, name)));
  const response = await fetch(
    new URL("authenticated/" + cloud.bucket + "/" + name, cloud.base),
    {
      headers: cloud.headers,
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok) throw new Error("File unavailable");
  return new Uint8Array(await response.arrayBuffer());
}
