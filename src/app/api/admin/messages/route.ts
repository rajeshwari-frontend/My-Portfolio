import { admin } from "@/lib/admin";
import { failure, respond } from "@/lib/api";
import { messages } from "@/lib/services/views";
export async function GET() {
  return (await admin())
    ? respond(messages)
    : failure("Admin sign-in required", 401);
}
