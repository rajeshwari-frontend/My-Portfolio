import { respond } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
import { save } from "@/lib/mutation";
export function GET() {
  return respond(portfolio.experience);
}
export const POST = save("experience");
