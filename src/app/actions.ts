"use server";
import { revalidatePath } from "next/cache";
import { getDb, type ContextRecord, type Relation } from "@/lib/db";
import { describeCycle, pathBetween } from "@/lib/dag";

export type RelationState = { error?: string; ok?: string };

export async function addRelation(_prev: RelationState, formData: FormData): Promise<RelationState> {
  const above = Number(formData.get("above"));
  const below = Number(formData.get("below"));
  if (!Number.isFinite(above) || !Number.isFinite(below)) return { error: "Both context numbers are needed." };
  if (above === below) return { error: `Context ${above} cannot be recorded above itself.` };

  const db = await getDb();
  if (!db) return { error: "No database connection, so nothing was saved." };

  const existing = await db.collection<Relation>("relations").find().toArray();
  if (existing.some((r) => r.above === above && r.below === below)) {
    return { ok: `${above} above ${below} is already recorded.` };
  }
  const path = pathBetween(existing, below, above);
  if (path) return { error: describeCycle(above, below, path) };

  const known = await db.collection<ContextRecord>("contexts").countDocuments({ no: { $in: [above, below] } });
  if (known < 2) return { error: `Context ${known === 0 ? above : below} is not in the register.` };

  await db.collection<Relation>("relations").insertOne({ above, below, note: String(formData.get("note") ?? "") });
  revalidatePath("/");
  return { ok: `${above} recorded above ${below}.` };
}

export async function addContext(formData: FormData) {
  const db = await getDb();
  if (!db) return;
  const no = Number(formData.get("no"));
  if (!Number.isFinite(no)) return;
  const exists = await db.collection<ContextRecord>("contexts").countDocuments({ no });
  if (exists) return;
  await db.collection<ContextRecord>("contexts").insertOne({
    no,
    type: String(formData.get("type") ?? "layer") as ContextRecord["type"],
    description: String(formData.get("description") ?? ""),
    phase: Number(formData.get("phase") ?? 1),
    dimensions: String(formData.get("dimensions") ?? ""),
    matrix: String(formData.get("matrix") ?? ""),
    finds: 0,
    recordedBy: String(formData.get("recordedBy") ?? "site"),
    recordedOn: new Date().toISOString().slice(0, 10),
  });
  revalidatePath("/");
}
