import Link from "next/link";
import { allContexts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Finds() {
  const contexts = await allContexts();
  const withFinds = contexts.filter((c) => c.finds > 0).sort((a, b) => b.finds - a.finds);
  const total = withFinds.reduce((a, c) => a + c.finds, 0);

  return (
    <main className="shell" style={{ maxWidth: 860 }}>
      <h1 style={{ margin: "22px 0 2px", fontSize: 28 }}>Finds register</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 0 }}>
        {total} finds from {withFinds.length} contexts. Counts are per context, as recorded on the sheet.
      </p>
      <div className="panel">
        {withFinds.map((c) => (
          <div key={c.no} style={{ display: "grid", gridTemplateColumns: "72px 1fr 90px", gap: 10, padding: "10px 14px", borderTop: "1px solid var(--line)", fontSize: 13 }}>
            <Link href={`/?no=${c.no}`} className="num" style={{ fontWeight: 600 }}>{c.no}</Link>
            <span>{c.description}</span>
            <span className="num" style={{ textAlign: "right" }}>{c.finds} finds</span>
          </div>
        ))}
      </div>
    </main>
  );
}
