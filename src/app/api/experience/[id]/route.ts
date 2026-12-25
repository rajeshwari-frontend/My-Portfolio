import { detail } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
export const GET = detail(portfolio.position);
