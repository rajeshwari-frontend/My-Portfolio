import sharp from "sharp";
import { PDFDocument, PDFDict, PDFName } from "pdf-lib";
import { maxBytes } from "@/features/portfolio/media";

export async function prepareFile(bytes: Buffer, type: string) {
  if (type === "application/pdf") {
    if (
      !bytes.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
      !bytes.subarray(-1024).includes("%%EOF")
    )
      throw Error();
    const doc = await PDFDocument.load(bytes, {
      throwOnInvalidObject: true,
      updateMetadata: false,
    });
    if (!doc.getPageCount() || doc.getPageCount() > 30) throw Error();
    for (const [, object] of doc.context.enumerateIndirectObjects()) {
      if (
        object instanceof PDFDict &&
        [
          "JavaScript",
          "JS",
          "AA",
          "OpenAction",
          "EmbeddedFiles",
          "RichMedia",
          "XFA",
        ].some((k) => object.has(PDFName.of(k)))
      )
        throw Error();
    }
    return { bytes, kind: "pdf" as const };
  }
  const format = type.split("/")[1];
  const valid =
    format === "jpeg"
      ? bytes[0] === 255 && bytes[1] === 216
      : format === "png"
        ? bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
        : format === "webp" &&
          bytes.subarray(8, 12).equals(Buffer.from("WEBP"));
  if (!valid) throw Error();
  const image = sharp(bytes, { limitInputPixels: 25000000, failOn: "warning" });
  const metadata = await image.metadata();
  if (metadata.format !== format || (metadata.pages ?? 1) > 1) throw Error();
  const output = await image
    .rotate()
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
  if (output.length > maxBytes) throw Error();
  return { bytes: output, kind: "webp" as const };
}
