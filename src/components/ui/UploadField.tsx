import { useState } from "react";
import { maxBytes } from "@/features/portfolio/media";

type Props = {
  field: "image" | "resume";
  disabled: boolean;
  setBusy: (busy: boolean) => void;
  onReady: (url: string) => void;
};
export function UploadField({ field, disabled, setBusy, onReady }: Props) {
  const [notice, setNotice] = useState("");
  const pdf = field === "resume";
  const accept = pdf ? "application/pdf" : "image/jpeg,image/png,image/webp";
  async function upload(file: File) {
    if (!accept.split(",").includes(file.type) || file.size > maxBytes) {
      setNotice("Choose a supported file up to 4 MB.");
      return;
    }
    setBusy(true);
    setNotice("Uploading…");
    try {
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: file,
        headers: { "x-portfolio-action": "edit" },
      });
      const result = await response.json();
      if (!response.ok) {
        setNotice(result.error);
        return;
      }
      onReady(result.data.url);
      setNotice("Uploaded " + file.name + ". Save changes to publish.");
    } catch {
      setNotice("Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-3">
      <label>
        Upload {pdf ? "résumé PDF" : "image"}
        <input
          type="file"
          accept={accept}
          disabled={disabled}
          aria-describedby={field + "-help"}
          className="text-xs file:mr-3 file:cursor-pointer file:font-semibold file:text-accent"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
      </label>
      <p id={field + "-help"} className="mt-1 text-xs text-muted">
        {pdf ? "PDF, up to 30 pages" : "JPEG, PNG or WebP"} · 4 MB max
      </p>
      <p role="status" className="mt-1 text-sm text-accent">
        {notice}
      </p>
    </div>
  );
}
