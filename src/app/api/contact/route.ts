import { throttle } from "@/lib/rate-limit";
import { respond, failure } from "@/lib/api";
import { contactSchema } from "@/lib/validations/contact";
import { portfolio } from "@/lib/services/portfolio";
export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return failure("Expected JSON", 415);
  const reader = request.body?.getReader();
  if (!reader) return failure("Missing body", 400);
  const decoder = new TextDecoder();
  let bytes = 0,
    body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 32768) {
        await reader.cancel();
        return failure("Message too large", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const parsed = contactSchema.safeParse(JSON.parse(body + decoder.decode()));
    if (!parsed.success)
      return failure("Check name, email, subject and message", 422);
    const retry = await throttle("contact", parsed.data.email).catch(
      () => null,
    );
    if (retry === null) return failure("Contact service unavailable", 503);
    if (retry)
      return Response.json(
        { data: null, error: "Too many messages. Please try again later." },
        { status: 429, headers: { "Retry-After": String(retry) } },
      );
    return respond(() => portfolio.contact(parsed.data), 201);
  } catch {
    return failure("Malformed JSON", 400);
  }
}
