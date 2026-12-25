import { respond } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
import { save } from "@/lib/mutation";
export function GET() {
  return respond(portfolio.profile);
}
export const PATCH = save("profile");
