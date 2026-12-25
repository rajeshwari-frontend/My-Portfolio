import { z } from "zod";
const required = z.string().trim().min(1).max(150);
export const contactSchema = z.strictObject({
  name: required,
  email: required.pipe(z.email()),
  subject: required,
  message: z.string().trim().min(1).max(4000),
});
export type ContactInput = z.infer<typeof contactSchema>;
