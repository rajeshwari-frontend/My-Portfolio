import { detail } from "@/lib/api";
import { portfolio } from "@/lib/services/portfolio";
export const GET = detail(portfolio.skill);
import { change } from "@/lib/mutation";
export const PATCH = change("skills");
export const DELETE = change("skills");
