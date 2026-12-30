import Link from "next/link";
import { notFound } from "next/navigation";
import { allRelations, contextByNo } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Context({ params }: { params: Promise<{ no: string }> }) {
  const { no } = await params;
  const c = await contextByNo(Number(no));
  if (!c) notFound();
  const relations = await allRelations();
  const above = relations.filter((r) => r.above === c.no).map((r) => r.below);
  const below = relations.filter((r) => r.below === c.no).map((r) => r.above);

  return (
    <main className="shell" style={{ maxWidth: 720 }}>
      <div style={{ margin: "22px 0 10px", display: "flex", alignItems: "baseline", gap: 10 }}>
        <h1 className="num" style={{ fontSize: 32, margin: 0 }}>{c.no}</h1>
        <span className="tag">{c.type}</span>
        <span className="num" style={{ fontSize: 12, color: "var(--muted)" }}>phase {c.phase}</span>
        <span style={{ flex: 1 }} />
        <Link href={`/?no=${c.no}`} style={{ fontSize: 13 }}>Back to the matrix</Link>
      </div>
      <div className="panel" style={{ padding: 18 }}>
        <p style={{ fontSize: 15, lineHeight: 1.6, marginTop: 0 }}>{c.description}</p>
        <dl className="kv">
          <dt>Dimensions</dt><dd className="num">{c.dimensions}</dd>
          <dt>Matrix</dt><dd>{c.matrix}</dd>
          <dt>Finds</dt><dd className="num">{c.finds}</dd>
          <dt>Recorded by</dt><dd>{c.recordedBy}</dd>
          <dt>Recorded on</dt><dd className="num">{c.recordedOn}</dd>
          <dt>Stratigraphically above</dt><dd className="num">{above.length ? above.join(", ") : "nothing recorded"}</dd>
          <dt>Stratigraphically below</dt><dd className="num">{below.length ? below.join(", ") : "nothing recorded"}</dd>
        </dl>
      </div>
    </main>
  );
}
