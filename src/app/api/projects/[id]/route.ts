import { detail } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
export const GET = detail(portfolio.project);
import { change } from "@/lib/mutation";
export const PATCH = change("projects");
export const DELETE = change("projects");
