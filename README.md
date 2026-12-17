# Cynbit Project Scoper

A guided project intake for [cynbit.in](https://www.cynbit.in/contact), built as a Full Stack Developer Intern assessment. It is a prototype and is not affiliated with the live site.

**Live demo:** https://cynbit-project-scoper-sage.vercel.app/ · **Report:** [REPORT.md](REPORT.md)

![First step of the Project Scoper](docs/step-1.png)

## Stack
Next.js 16 (App Router), React 19, TypeScript, Zod 4, PostgreSQL, Vitest

## Run locally
Needs Node 20.9+ and a Postgres database (a free [Neon](https://neon.tech) one works).

```bash
npm install
cp .env.example .env.local      # paste your connection string into .env.local
# create the table: run db/schema.sql in Neon's SQL Editor, or:
# psql "<connection string>" -f db/schema.sql
npm run dev                     # http://localhost:3000
npm test
```

## Deploy
1. Create a Neon project and run `db/schema.sql` in its SQL Editor.
2. Import this repo at vercel.com/new.
3. Add `DATABASE_URL` under Environment Variables, then deploy.

## Where things live
| File | What it does |
| --- | --- |
| `lib/schema.ts` | Validation rules, shared by the form and the API |
| `lib/brief.ts` | Picks the discovery questions shown in the brief |
| `lib/db.ts` | Parameterized insert into Postgres |
| `app/api/leads/route.ts` | POST endpoint: size check, honeypot, validation, save |
| `components/Scoper.tsx` | The four-step form and result screen |
| `tests/schema.test.ts` | Unit tests |
