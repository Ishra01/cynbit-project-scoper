import { z } from "zod";

export const SERVICES = [
  "AI automation",
  "Web or mobile app",
  "Cloud infrastructure",
  "SEO and digital marketing",
  "Not sure yet",
] as const;
export const STAGES = ["Just an idea", "Designs or specs ready", "Improving a live product"] as const;
export const BUDGETS = ["Under ₹1 lakh", "₹1–5 lakh", "₹5–15 lakh", "Over ₹15 lakh", "Need help estimating"] as const;
export const TIMELINES = ["Within 1 month", "1–3 months", "3–6 months", "Flexible"] as const;

const choose = { errorMap: () => ({ message: "Please choose an option" }) };

export const steps = [
  z.object({ service: z.enum(SERVICES, choose) }),
  z.object({
    stage: z.enum(STAGES, choose),
    description: z.string().trim()
      .min(30, "Give us at least 30 characters so the team has something to work with")
      .max(2000, "Please keep this under 2000 characters"),
  }),
  z.object({
    budget: z.enum(BUDGETS, choose),
    timeline: z.enum(TIMELINES, choose),
  }),
  z.object({
    name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
    email: z.string().trim().toLowerCase().email("Please enter a valid email").max(254),
    company: z.string().trim().max(150, "Company name is too long").default(""),
  }),
] as const;

export const leadSchema = steps[0].merge(steps[1]).merge(steps[2]).merge(steps[3]);
export type Lead = z.infer<typeof leadSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}
