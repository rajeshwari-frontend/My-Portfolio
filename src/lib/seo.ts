import type { Metadata } from "next";
export function canonical(path: string) {
  const origin = process.env.NEXTAUTH_URL;
  if (!origin) throw new Error("Set NEXTAUTH_URL to the site origin");
  return new URL(path, origin).href;
}
export function metadataFor(
  title: string,
  text: string,
  path: string,
  image?: string | null,
): Metadata {
  const description = text.replace(/\s+/g, " ").trim().slice(0, 160);
  const url = canonical(path);
  const images = image ? [canonical(image)] : undefined;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images,
    },
  };
}
