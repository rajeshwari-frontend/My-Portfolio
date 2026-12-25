import { detail } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
export const GET = detail(portfolio.position);
import { change } from "@/lib/mutation";
export const PATCH = change("experience");
export const DELETE = change("experience");
