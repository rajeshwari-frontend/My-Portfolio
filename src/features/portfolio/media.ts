export const maxBytes = 4 * 1024 * 1024;
export const mediaPrefix = "/media/";
export function isMedia(value: string, key: string) {
  if (!value.startsWith(mediaPrefix)) return false;
  const match =
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(webp|pdf)$/.exec(
      value.slice(mediaPrefix.length),
    );
  return (
    !!match &&
    ((key === "image" && match[1] === "webp") ||
      (key === "resume" && match[1] === "pdf"))
  );
}
