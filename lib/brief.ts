import type { Lead } from "./schema";

const questions: Record<Lead["service"], string[]> = {
  "AI automation": ["Which manual task takes the most hours today?", "Which tools must the automation connect to?"],
  "Web or mobile app": ["Who are the primary users?", "Web, Android, iOS, or a combination?"],
  "Cloud infrastructure": ["Where is the system hosted today?", "How much downtime is acceptable during migration?"],
  "SEO and digital marketing": ["Which channel brings most customers today?", "What counts as a conversion?"],
  "Not sure yet": ["What is the business problem, in one sentence?", "What have you already tried?"],
};

export function discoveryQuestions(lead: Pick<Lead, "service" | "budget" | "timeline">): string[] {
  const out = [...questions[lead.service]];
  if (lead.budget === "Need help estimating") out.push("Which features are essential for a first release?");
  if (lead.timeline === "Within 1 month") out.push("Is there a fixed launch date, and what is driving it?");
  return out;
}
