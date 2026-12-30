import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { dedupeAndIndex } from "@/lib/seed-guard";

export async function GET() {
  const db = await getDb();
  if (!db) return NextResponse.json({ ok: false, reason: "no db" });
  await dedupeAndIndex(db);
  const contexts = await db.collection("contexts").countDocuments();
  const relations = await db.collection("relations").countDocuments();
  return NextResponse.json({ ok: true, contexts, relations });
}
