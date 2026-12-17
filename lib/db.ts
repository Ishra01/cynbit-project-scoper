import { Pool } from "pg";
import type { Lead } from "./schema";

const globalRef = globalThis as unknown as { pool?: Pool };

function pool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  return (globalRef.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3 }));
}

export async function insertLead(l: Lead): Promise<string> {
  const { rows } = await pool().query<{ id: string }>(
    `INSERT INTO leads (service, stage, description, budget, timeline, name, email, company)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [l.service, l.stage, l.description, l.budget, l.timeline, l.name, l.email, l.company],
  );
  return rows[0].id;
}
