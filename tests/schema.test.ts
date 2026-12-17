import { describe, expect, it } from "vitest";
import { fieldErrors, leadSchema } from "@/lib/schema";
import { discoveryQuestions } from "@/lib/brief";

const valid = {
  service: "AI automation", stage: "Just an idea",
  description: "We want to automate appointment booking for our clinic.",
  budget: "₹1–5 lakh", timeline: "1–3 months",
  name: "Test User", email: "test@example.com", company: "",
};

describe("leadSchema", () => {
  it("accepts a complete lead", () => expect(leadSchema.safeParse(valid).success).toBe(true));
  it.each([
    ["service", "Crypto"], ["stage", ""], ["description", "too short"], ["description", " ".repeat(50)],
    ["description", "a".repeat(2001)], ["budget", "free"], ["timeline", null], ["name", "A"], ["email", "nope"],
  ])("rejects %s = %j", (field, value) => {
    const r = leadSchema.safeParse({ ...valid, [field as string]: value });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)).toHaveProperty(field as string);
  });
  it("normalizes email", () => {
    expect(leadSchema.parse({ ...valid, email: "  Test@Example.COM " }).email).toBe("test@example.com");
  });
  it("strips unknown keys", () => {
    expect(leadSchema.parse({ ...valid, isAdmin: true })).not.toHaveProperty("isAdmin");
  });
});

describe("discoveryQuestions", () => {
  it("is service-specific", () => {
    expect(discoveryQuestions({ service: "Cloud infrastructure", budget: "₹1–5 lakh", timeline: "Flexible" })[0]).toMatch(/hosted/);
  });
  it("adds follow-ups for unknown budget and urgent timeline", () => {
    expect(discoveryQuestions({ service: "AI automation", budget: "Need help estimating", timeline: "Within 1 month" })).toHaveLength(4);
  });
});
