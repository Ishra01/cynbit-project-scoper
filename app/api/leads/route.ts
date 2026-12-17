import { NextResponse } from "next/server";
import { insertLead } from "@/lib/db";
import { fieldErrors, leadSchema } from "@/lib/schema";

const MAX_BYTES = 10_000;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return NextResponse.json({ error: "Expected JSON" }, { status: 415 });

  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BYTES)
    return NextResponse.json({ error: "Request too large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Malformed JSON" }, { status: 400 });
  }

  // Honeypot: hidden from people, often filled in by bots. Accept silently, store nothing.
  if (body && typeof body === "object" && (body as { website?: unknown }).website)
    return NextResponse.json({ ok: true }, { status: 201 });

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "Validation failed", fields: fieldErrors(parsed.error) }, { status: 422 });

  try {
    await insertLead(parsed.data);
  } catch (e) {
    console.error("insertLead failed:", e);
    return NextResponse.json({ error: "Could not save your brief. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
