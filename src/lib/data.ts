import { getDb, type ContextRecord, type Relation } from "./db";

const DESCRIPTIONS: Record<string, string[]> = {
  layer: [
    "Firm mid brown silty loam, occasional charcoal flecks, 0.18m deep.",
    "Loose dark grey silt with mortar fragments and CBM, heavily root disturbed.",
    "Compact orange-brown clay with gravel inclusions, truncated to the north.",
    "Pale yellow sand, clean, no finds, likely a bedding layer for the flagstones.",
    "Greasy dark earth over the yard surface, charcoal and burnt bone.",
  ],
  cut: [
    "Vertical-sided cut, flat base, 0.42m deep, filled by 118.",
    "Shallow scoop, 0.12m deep, edges indistinct at the east.",
    "Sub-circular pit, 0.9m across, near-vertical sides.",
    "Linear cut running north-east, 0.35m wide, truncated by 142.",
    "Post hole with a stone packing ring, 0.28m diameter.",
  ],
  fill: [
    "Single fill of the cut, mid grey silt with occasional pebbles.",
    "Lower fill, olive-brown clay, waterlogged at the base.",
    "Upper fill, loose dark earth with domestic refuse.",
    "Redeposited natural clay, deliberate backfill.",
  ],
  wall: [
    "Coursed limestone rubble, two courses surviving, bonded with pale mortar.",
    "Single skin brick wall, English bond, heavily robbed.",
    "Flint and mortar foundation, no surviving elevation.",
  ],
  surface: [
    "Compact gravel metalling, worn in the centre of the yard.",
    "Flagstone surface, three stones in situ, bedded on 116.",
    "Cobbled surface, rounded stones set on edge.",
  ],
  skeleton: [
    "Extended inhumation, supine, east-west, arms at sides.",
    "Cremation deposit in a shallow scoop, no vessel surviving.",
    "Disarticulated bone group, redeposited.",
  ],
};
const TYPES = Object.keys(DESCRIPTIONS) as (keyof typeof DESCRIPTIONS)[];
const PEOPLE = ["A. Hargreaves", "M. Okonkwo", "S. Pryce", "L. Fenwick", "R. Adeyemi", "J. Thorne"];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function seedContexts(): ContextRecord[] {
  const r = rng(20261228);
  const out: ContextRecord[] = [];
  for (let i = 0; i < 62; i++) {
    const type = TYPES[Math.floor(r() * TYPES.length)];
    const list = DESCRIPTIONS[type];
    const phase = 1 + Math.floor((i / 62) * 6);
    out.push({
      no: 100 + i,
      type: type as ContextRecord["type"],
      description: list[Math.floor(r() * list.length)],
      phase,
      dimensions: `${(0.4 + r() * 2.4).toFixed(2)}m x ${(0.3 + r() * 2.1).toFixed(2)}m, ${(0.05 + r() * 0.5).toFixed(2)}m deep`,
      matrix: r() > 0.5 ? "Silty clay" : "Sandy silt",
      finds: r() > 0.55 ? Math.floor(r() * 24) : 0,
      recordedBy: PEOPLE[Math.floor(r() * PEOPLE.length)],
      recordedOn: `2026-11-${String(3 + Math.floor(r() * 24)).padStart(2, "0")}`,
    });
  }
  return out;
}

/** Relations built by construction so the sequence is acyclic: each context sits above one or two earlier ones. */
export function seedRelations(contexts: ContextRecord[]): Relation[] {
  const r = rng(77113);
  const rels: Relation[] = [];
  const seen = new Set<string>();
  const push = (above: number, below: number) => {
    const k = `${above}>${below}`;
    if (above === below || seen.has(k)) return;
    seen.add(k);
    rels.push({ above, below });
  };
  for (let i = 1; i < contexts.length; i++) {
    const above = contexts[i].no;
    const first = contexts[Math.max(0, i - 1 - Math.floor(r() * 3))].no;
    push(above, first);
    if (r() > 0.55) {
      const second = contexts[Math.max(0, i - 2 - Math.floor(r() * 6))].no;
      push(above, second);
    }
  }
  return rels;
}

export async function ensureSeed() {
  const db = await getDb();
  if (!db) return;
  const count = await db.collection("contexts").countDocuments();
  if (count > 0) return;
  const contexts = seedContexts();
  await db.collection<ContextRecord>("contexts").insertMany(contexts);
  await db.collection<Relation>("relations").insertMany(seedRelations(contexts));
}

export async function allContexts(): Promise<ContextRecord[]> {
  const db = await getDb();
  if (!db) return seedContexts();
  await ensureSeed();
  return db.collection<ContextRecord>("contexts").find().sort({ no: 1 }).toArray();
}

export async function allRelations(): Promise<Relation[]> {
  const db = await getDb();
  if (!db) return seedRelations(seedContexts());
  await ensureSeed();
  return db.collection<Relation>("relations").find().toArray();
}

export async function contextByNo(no: number): Promise<ContextRecord | null> {
  const db = await getDb();
  if (!db) return seedContexts().find((c) => c.no === no) ?? null;
  await ensureSeed();
  return db.collection<ContextRecord>("contexts").findOne({ no });
}
