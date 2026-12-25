import { respond } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
export function GET() {
  return respond(portfolio.experience);
}
