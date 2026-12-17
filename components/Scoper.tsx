"use client";

import { useEffect, useRef, useState } from "react";
import { discoveryQuestions } from "@/lib/brief";
import { BUDGETS, SERVICES, STAGES, TIMELINES, fieldErrors, leadSchema, steps, type Lead } from "@/lib/schema";

const titles = ["What do you need?", "Tell us about it", "Budget and timeline", "Where do we reach you?"];
const empty = { service: "", stage: "", description: "", budget: "", timeline: "", name: "", email: "", company: "", website: "" };
type Form = typeof empty;

export default function Scoper() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [done, setDone] = useState<Lead | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
  }, [step, done]);

  const set = (k: keyof Form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function next(e: React.FormEvent) {
    e.preventDefault();
    setFailure("");
    const result = steps[step].safeParse(form);
    if (!result.success) return setErrors(fieldErrors(result.error));
    if (step < steps.length - 1) return setStep(step + 1);

    setBusy(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error);
      const lead = leadSchema.safeParse(form);
      if (lead.success) setDone(lead.data);
    } catch (err) {
      setFailure(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const choices = (k: keyof Form, label: string, options: readonly string[]) => (
    <fieldset aria-describedby={errors[k] ? `${k}-error` : undefined}>
      <legend>{label}</legend>
      <div className="choices">
        {options.map((o) => (
          <label key={o} className={form[k] === o ? "choice on" : "choice"}>
            <input type="radio" name={k} checked={form[k] === o} onChange={() => set(k)(o)} />
            {o}
          </label>
        ))}
      </div>
      {errors[k] && <p className="error" id={`${k}-error`} role="alert">{errors[k]}</p>}
    </fieldset>
  );

  const text = (k: keyof Form, label: string, type = "text", autoComplete = "off") => (
    <div className="field">
      <label htmlFor={k}>{label}</label>
      <input id={k} type={type} autoComplete={autoComplete} value={form[k]}
        onChange={(e) => set(k)(e.target.value)} aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${k}-error` : undefined} />
      {errors[k] && <p className="error" id={`${k}-error`} role="alert">{errors[k]}</p>}
    </div>
  );

  if (done)
    return (
      <section className="card">
        <p className="eyebrow">Brief received</p>
        <h2 ref={heading} tabIndex={-1}>Thanks, {done.name.split(" ")[0]}. Here is your project brief.</h2>
        <dl>
          {([["Service", done.service], ["Stage", done.stage], ["Budget", done.budget], ["Timeline", done.timeline], ["Description", done.description]] as const).map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <h3>To make the discovery call useful, think about:</h3>
        <ul>{discoveryQuestions(done).map((q) => <li key={q}>{q}</li>)}</ul>
        <div className="actions">
          <button type="button" className="ghost" onClick={() => { setForm(empty); setStep(0); setDone(null); }}>Scope another project</button>
          <button type="button" onClick={() => window.print()}>Print or save as PDF</button>
        </div>
      </section>
    );

  return (
    <form className="card" onSubmit={next} noValidate>
      <p className="eyebrow">Step {step + 1} of {steps.length}</p>
      <div className="progress" aria-hidden="true"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <h2 ref={heading} tabIndex={-1}>{titles[step]}</h2>

      {step === 0 && choices("service", "Pick the closest match", SERVICES)}
      {step === 1 && (<>
        {choices("stage", "How far along are you?", STAGES)}
        <div className="field">
          <label htmlFor="description">What problem should this solve?</label>
          <textarea id="description" rows={5} maxLength={2000} value={form.description}
            placeholder="e.g. Patients call after hours to book and we lose about half of them."
            onChange={(e) => set("description")(e.target.value)} aria-invalid={!!errors.description}
            aria-describedby={errors.description ? "description-error" : undefined} />
          {errors.description && <p className="error" id="description-error" role="alert">{errors.description}</p>}
        </div>
      </>)}
      {step === 2 && (<>{choices("budget", "Approximate budget", BUDGETS)}{choices("timeline", "When do you want to launch?", TIMELINES)}</>)}
      {step === 3 && (<>
        {text("name", "Full name", "text", "name")}
        {text("email", "Work email", "email", "email")}
        {text("company", "Company (optional)", "text", "organization")}
        <div className="hp" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website")(e.target.value)} /></label>
        </div>
      </>)}

      {failure && <p className="error" role="alert">{failure}</p>}
      <div className="actions">
        {step > 0 && <button type="button" className="ghost" disabled={busy} onClick={() => { setErrors({}); setStep(step - 1); }}>Back</button>}
        <button type="submit" disabled={busy}>{step < steps.length - 1 ? "Continue" : busy ? "Sending…" : "Get my project brief"}</button>
      </div>
    </form>
  );
}
