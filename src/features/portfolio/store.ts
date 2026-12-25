import type { Entry } from "./data";
export async function submit(path: string, method: string, values?: Entry) {
  const result = await fetch("/api/" + path, {
    method,
    headers: {
      "content-type": "application/json",
      "x-portfolio-action": "edit",
    },
    body: values ? JSON.stringify(values) : undefined,
  });
  if (!result.ok) {
    const payload = await result.json().catch(() => null);
    throw new Error(payload?.error ?? "Unable to save. Please try again.");
  }
}
