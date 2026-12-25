import { z } from "zod";
import { admin } from "./admin";
import { failure, respond } from "./api";
import { schema } from "@/features/portfolio/fields";
import type { Section } from "@/features/portfolio/data";
import { write, remove, type Collection } from "./services/mutations";
type Context = { params: Promise<{ id: string }> };

export async function authorizeWrite(req: Request) {
  if (!(await admin())) return failure("Sign in again", 401);
  if (
    req.headers.get("x-portfolio-action") !== "edit" ||
    req.headers.get("sec-fetch-site") === "cross-site" ||
    (req.headers.has("origin") &&
      req.headers.get("origin") !==
        process.env.NEXTAUTH_URL?.replace(/\/$/, ""))
  )
    return failure("Invalid request", 403);
}
async function mutate(section: Section, req: Request, context?: Context) {
  const denied = await authorizeWrite(req);
  if (denied) return denied;
  const id = context ? (await context.params).id : undefined;
  if (context && !z.cuid().safeParse(id).success)
    return failure("Invalid ID", 400);
  if (
    req.method === "DELETE" &&
    id &&
    section !== "profile" &&
    section !== "settings"
  )
    return respond(async () => ({ id: (await remove(section, id)).id }));
  if (req.headers.get("content-type") !== "application/json")
    return failure("Expected JSON", 415);
  const body: unknown = await req.json().catch(() => null);
  if (!body) return failure("Malformed JSON", 400);
  const validator =
    section === "messages"
      ? z.strictObject({ read: z.enum(["Yes", "No"]) })
      : schema(section);
  const parsed = validator.safeParse(body);
  if (!parsed.success) return failure(parsed.error.issues[0].message, 422);
  return respond(
    async () => ({ id: (await write(section, parsed.data, id)).id }),
    req.method === "POST" ? 201 : 200,
  );
}
export function save(section: Section) {
  return (request: Request) => mutate(section, request);
}
export function change(section: Collection) {
  return (request: Request, context: Context) =>
    mutate(section, request, context);
}
