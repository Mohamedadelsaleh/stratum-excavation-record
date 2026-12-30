import Link from "next/link";
import { allContexts, allRelations } from "@/lib/data";
import { Matrix } from "./matrix";
import { RelationForm } from "./relation-form";

export const dynamic = "force-dynamic";

export default async function Trench({ searchParams }: { searchParams: Promise<{ no?: string }> }) {
  const { no } = await searchParams;
  const [contexts, relations] = await Promise.all([allContexts(), allRelations()]);
  const selected = contexts.find((c) => c.no === Number(no)) ?? contexts[0];
  const above = relations.filter((r) => r.above === selected?.no).map((r) => r.below);
  const below = relations.filter((r) => r.below === selected?.no).map((r) => r.above);

  return (
    <main className="shell">
      <div className="panes">
        <section>
          <div className="panel record" style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <h1 className="num">{selected?.no}</h1>
              <span className="tag">{selected?.type}</span>
              <span style={{ flex: 1 }} />
              <span className="num" style={{ fontSize: 12, color: "var(--muted)" }}>phase {selected?.phase}</span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.5, margin: "6px 0 14px" }}>{selected?.description}</p>
            <dl className="kv">
              <dt>Dimensions</dt><dd className="num">{selected?.dimensions}</dd>
              <dt>Matrix</dt><dd>{selected?.matrix}</dd>
              <dt>Finds</dt><dd className="num">{selected?.finds}</dd>
              <dt>Recorded by</dt><dd>{selected?.recordedBy}, {selected?.recordedOn}</dd>
              <dt>Above</dt><dd className="num">{above.length ? above.join(", ") : "—"}</dd>
              <dt>Below</dt><dd className="num">{below.length ? below.join(", ") : "—"}</dd>
            </dl>
            <div style={{ marginTop: 12, fontSize: 13 }}>
              <Link href={`/context/${selected?.no}`}>Open the full record →</Link>
            </div>
          </div>
          <RelationForm />
        </section>
        <section>
          <Matrix contexts={contexts} relations={relations} selected={selected?.no} />
        </section>
      </div>
    </main>
  );
}
