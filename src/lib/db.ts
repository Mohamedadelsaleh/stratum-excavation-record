import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "stratum";

declare global {
  // eslint-disable-next-line no-var
  var _stratum: MongoClient | undefined;
}

export async function getDb(): Promise<Db | null> {
  if (!uri) return null;
  if (!global._stratum) global._stratum = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 });
  return global._stratum.db(dbName);
}

export type ContextType = "layer" | "cut" | "fill" | "wall" | "surface" | "skeleton";

export type ContextRecord = {
  no: number;
  type: ContextType;
  description: string;
  phase: number;
  dimensions: string;
  matrix: string;
  finds: number;
  recordedBy: string;
  recordedOn: string;
};

/** above is stratigraphically later (higher) than below */
export type Relation = { above: number; below: number; note?: string };
