import { isMedia, mediaPrefix } from "@/features/portfolio/media";
import { db } from "@/lib/prisma/client";
import { readFileBytes } from "@/lib/services/storage";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const url = mediaPrefix + name;
  const pdf = isMedia(url, "resume");
  const missing = () => new Response(null, { status: 404 });
  if (!pdf && !isMedia(url, "image")) return missing();
  const published =
    (await db().profile.findFirst({
      where: pdf ? { resume: url } : { image: url },
      select: { id: true },
    })) ||
    (!pdf &&
      (await db().project.findFirst({
        where: { image: url },
        select: { id: true },
      })));
  if (!published) return missing();
  try {
    return new Response(await readFileBytes(name), {
      headers: {
        "Content-Type": pdf ? "application/pdf" : "image/webp",
        "Content-Disposition": pdf
          ? 'attachment; filename="resume.pdf"'
          : "inline",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
