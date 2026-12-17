# Technical report: Project Scoper for Cynbit

Ishra Khan · Full Stack Developer Intern assessment · December 2026

## 1. Problem statement
Cynbit's main call to action, "Start discovery", leads to a contact page with a general form: name, email, optional company, optional industry and a message. It does not ask which service the visitor needs, how far along they are, their budget or their timeline.

This costs both sides. A visitor has to work out what to write in a blank box, and the team likely has to send follow-up emails before it can judge or prepare for a lead. (This is inferred from the public form. I do not have Cynbit's analytics or inbox data.)

## 2. Proposed improvement
A four-step guided intake:

1. Service needed
2. Project stage and problem description
3. Budget range and timeline
4. Contact details

On submit, the lead is stored in a structured form and the visitor sees a project brief with discovery questions tailored to their service, budget and timeline. They can print it or save it as a PDF.

![Generated project brief](docs/project-brief.png)

## 3. Technical choices
| Choice | Reason |
| --- | --- |
| Next.js 16 App Router | UI and API endpoint in one deployable project |
| TypeScript + Zod 4 | One schema drives client validation, server validation and types |
| PostgreSQL with `pg` | Leads are structured records; one table does not need an ORM |
| Rule-based questions | Predictable, free to run, unit-testable; an LLM is unnecessary here |
| Plain CSS | A single screen does not justify a UI framework |

## 4. Implementation
- Each step is validated before the user can continue. The API validates the complete payload again, because client checks can be bypassed.
- SQL uses parameterized queries to prevent SQL injection. React escapes user text when rendering the brief.
- The endpoint rejects non-JSON requests and bodies over 10 KB, and drops submissions that fill a hidden honeypot field.
- Database errors are logged on the server and replaced with a generic message for the client.
- There is no endpoint for reading leads, so stored contact details are not exposed by the app.
- Form controls are labelled, work from the keyboard, and focus moves to the heading on each step change.

## 5. Results
| Check | Result |
| --- | --- |
| Unit tests (Vitest) | 14 / 14 passing |
| Full submission in headless Chromium against PostgreSQL 16 | Brief displayed, one row stored |
| Malformed JSON | 400 |
| Invalid fields | 422 |
| Wrong content type | 415 |
| Body over 10 KB | 413 |
| Honeypot filled | 201 returned, nothing stored |
| 375 px mobile viewport, first step | No horizontal overflow |
| `npm audit --omit=dev` | 0 known vulnerabilities (17 Dec 2026, after upgrades) |

I have not measured any effect on conversion; that needs real traffic. A sensible test would be an A/B comparison with the current form on completion rate and the share of leads needing no clarification email.

## 6. Limitations and next steps
- No rate limiting yet. Production use should add per-IP limits and a challenge such as Cloudflare Turnstile, since a honeypot only stops naive bots.
- No admin view. The next step would be an authenticated dashboard with lead status.
- No notifications. A webhook to email or Slack would let the team reply faster.
- Production use needs a consent notice and data retention policy, in line with India's DPDP Act, 2023.

## 7. Tools used
## 7. Tools used
I used Claude, an AI assistant, to help plan the feature and to write most of the code, tests and documentation. I set up the Neon database, published the repository, deployed the app on Vercel and am responsible for the final submission.
