import type { Db } from "mongodb";

let done: Promise<void> | null = null;

export async function dedupeAndIndex(db: Db) {
  if (!done) done = run(db).finally(() => { done = null; });
  return done;
}

async function run(db: Db) {
  const ctx = db.collection("contexts");
  const rel = db.collection("relations");
  const cd = await ctx.aggregate([{ $group: { _id: "$no", ids: { $push: "$_id" }, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }]).toArray();
  for (const d of cd) await ctx.deleteMany({ _id: { $in: (d.ids as unknown[]).slice(1) } });
  const rd = await rel.aggregate([{ $group: { _id: { a: "$above", b: "$below" }, ids: { $push: "$_id" }, n: { $sum: 1 } } }, { $match: { n: { $gt: 1 } } }]).toArray();
  for (const d of rd) await rel.deleteMany({ _id: { $in: (d.ids as unknown[]).slice(1) } });
  await ctx.createIndex({ no: 1 }, { unique: true }).catch(() => undefined);
  await rel.createIndex({ above: 1, below: 1 }, { unique: true }).catch(() => undefined);
}
