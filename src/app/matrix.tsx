"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { layout, layers } from "@/lib/dag";
import type { ContextRecord, Relation } from "@/lib/db";

const W = 132, H = 46;

export function Matrix({ contexts, relations, selected }: { contexts: ContextRecord[]; relations: Relation[]; selected?: number }) {
  const nodes = useMemo(() => contexts.map((c) => c.no), [contexts]);
  const edges = useMemo(() => relations.map((r) => ({ above: r.above, below: r.below })), [relations]);
  const geo = useMemo(() => layout(nodes, edges, { colW: 150, rowH: 78, pad: 30 }), [nodes, edges]);
  const level = useMemo(() => layers(nodes, edges), [nodes, edges]);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [query, setQuery] = useState("");
  const [hit, setHit] = useState<number | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const byNo = useMemo(() => new Map(contexts.map((c) => [c.no, c])), [contexts]);
  const pos = useMemo(() => new Map(geo.placed.map((p) => [p.no, p])), [geo]);

  function jump() {
    const n = Number(query.trim());
    if (!Number.isFinite(n) || !pos.has(n)) return setHit(null);
    const p = pos.get(n)!;
    setHit(n);
    setPan({ x: -(p.x * zoom) + 260, y: -(p.y * zoom) + 160 });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 8 }}>
        <strong style={{ fontFamily: "var(--font-display)", fontSize: 14 }}>Harris matrix</strong>
        <span className="num" style={{ fontSize: 12, color: "var(--muted)" }}>
          {contexts.length} contexts · {relations.length} relationships
        </span>
        <span style={{ flex: 1 }} />
        <input
          aria-label="Find a context"
          placeholder="Find context no."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && jump()}
          className="num"
          style={{ width: 130, padding: "5px 7px", border: "1px solid var(--line)", background: "var(--ground)", color: "var(--ink)", borderRadius: 2, fontSize: 13 }}
        />
        <button onClick={jump} className="primary" style={{ padding: "5px 9px" }}>Go</button>
        <button onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))} style={{ border: "1px solid var(--line)", background: "var(--ground)", color: "var(--ink)", padding: "4px 8px", borderRadius: 2 }}>+</button>
        <button onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.15).toFixed(2)))} style={{ border: "1px solid var(--line)", background: "var(--ground)", color: "var(--ink)", padding: "4px 8px", borderRadius: 2 }}>−</button>
        <button onClick={() => { setZoom(0.85); setPan({ x: 0, y: 0 }); setHit(null); }} style={{ border: "1px solid var(--line)", background: "var(--ground)", color: "var(--ink)", padding: "4px 8px", borderRadius: 2 }}>Reset</button>
      </div>

      <div
        className="matrix-canvas panel"
        style={{ overflow: "hidden", cursor: "grab", height: 560, position: "relative" }}
        onPointerDown={(e) => { drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }; }}
        onPointerMove={(e) => { if (drag.current) setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerLeave={() => { drag.current = null; }}
      >
        <svg width="100%" height="100%" role="img" aria-label="Stratigraphic matrix of the trench">
          <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
            {edges.map((e, i) => {
              const a = pos.get(e.above), b = pos.get(e.below);
              if (!a || !b) return null;
              const x1 = a.x, y1 = a.y + H / 2, x2 = b.x, y2 = b.y - H / 2;
              const mid = (y1 + y2) / 2;
              return (
                <path
                  key={i}
                  d={`M ${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}`}
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth={1.2}
                />
              );
            })}
            {geo.placed.map((p) => {
              const c = byNo.get(p.no);
              const isSel = selected === p.no;
              const isHit = hit === p.no;
              return (
                <g key={p.no} transform={`translate(${p.x - W / 2},${p.y - H / 2})`}>
                  <Link href={`/?no=${p.no}`}>
                    <rect
                      width={W}
                      height={H}
                      rx={2}
                      fill={isSel ? "var(--ochre)" : "var(--panel)"}
                      stroke={isHit ? "var(--ochre)" : isSel ? "var(--ochre)" : "var(--line)"}
                      strokeWidth={isHit ? 2.5 : 1}
                    />
                    <text x={8} y={19} fontSize={15} fontFamily="var(--font-display)" fill={isSel ? "var(--panel)" : "var(--ink)"} className="num">
                      {p.no}
                    </text>
                    <text x={8} y={34} fontSize={10.5} fill={isSel ? "var(--panel)" : "var(--muted)"} style={{ textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      {c?.type ?? ""} · ph {c?.phase ?? ""}
                    </text>
                  </Link>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="ladder panel" style={{ padding: "4px 12px 12px", marginTop: 6 }}>
        <div style={{ fontSize: 12, color: "var(--muted)", padding: "8px 0" }}>
          On a phone the matrix becomes the sequence ladder: the same order, top of the sequence first, indented by depth.
        </div>
        <ol>
          {contexts.map((c) => (
            <li key={c.no} style={{ ["--indent" as string]: level.get(c.no) ?? 0 }}>
              <Link href={`/?no=${c.no}`}>
                <span className="no num">{c.no}</span>{" "}
                <span className="tag">{c.type}</span>{" "}
                <span style={{ color: "var(--muted)" }}>phase {c.phase}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
