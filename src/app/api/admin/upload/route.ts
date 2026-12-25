import { maxBytes } from "@/features/portfolio/media";
import { authorizeWrite } from "@/lib/mutation";
import { failure } from "@/lib/api";
import { prepareFile } from "@/lib/validations/upload";
import { storeFile } from "@/lib/services/storage";

export async function POST(req: Request) {
  const denied = await authorizeWrite(req);
  if (denied) return denied;
  const type = req.headers.get("content-type") ?? "";
  if (
    !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(type)
  )
    return failure("Use JPEG, PNG, WebP or PDF.", 415);
  const tooLarge = () => failure("Choose a file up to 4 MB.", 413);
  if (Number(req.headers.get("content-length")) > maxBytes) return tooLarge();
  const reader = req.body?.getReader();
  if (!reader) return failure("Missing file.", 400);
  let file;
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) {
        await reader.cancel();
        return tooLarge();
      }
      chunks.push(value);
    }
    file = await prepareFile(Buffer.concat(chunks), type);
  } catch {
    return failure(
      "Invalid file. Use a static image up to 25 MP or an unencrypted PDF up to 30 pages.",
      422,
    );
  }
  try {
    const url = await storeFile(file.bytes, file.kind);
    return Response.json({ data: { url }, error: null }, { status: 201 });
  } catch {
    return failure("Storage unavailable. Check the storage settings.", 503);
  }
}
