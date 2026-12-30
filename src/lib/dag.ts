import type { Relation } from "./db";

export type Edge = { above: number; below: number };

/** Nodes ordered by longest path from the top of the sequence. */
export function layers(nodes: number[], edges: Edge[]): Map<number, number> {
  const parents = new Map<number, number[]>();
  nodes.forEach((n) => parents.set(n, []));
  edges.forEach((e) => {
    if (parents.has(e.below)) parents.get(e.below)!.push(e.above);
  });
  const level = new Map<number, number>();
  const visiting = new Set<number>();
  const resolve = (n: number): number => {
    if (level.has(n)) return level.get(n)!;
    if (visiting.has(n)) return 0; // cycle guard; cycles are refused before insert
    visiting.add(n);
    const ps = parents.get(n) ?? [];
    const v = ps.length === 0 ? 0 : Math.max(...ps.map(resolve)) + 1;
    visiting.delete(n);
    level.set(n, v);
    return v;
  };
  nodes.forEach(resolve);
  return level;
}

/** Returns the path from `to` down to `from` if it exists, i.e. a cycle when adding above->below. */
export function pathBetween(edges: Edge[], from: number, to: number): number[] | null {
  const down = new Map<number, number[]>();
  edges.forEach((e) => {
    if (!down.has(e.above)) down.set(e.above, []);
    down.get(e.above)!.push(e.below);
  });
  const stack: { n: number; path: number[] }[] = [{ n: from, path: [from] }];
  const seen = new Set<number>();
  while (stack.length) {
    const { n, path } = stack.pop()!;
    if (n === to) return path;
    if (seen.has(n)) continue;
    seen.add(n);
    for (const nxt of down.get(n) ?? []) stack.push({ n: nxt, path: [...path, nxt] });
  }
  return null;
}

export function describeCycle(above: number, below: number, path: number[]): string {
  const chain = path.join(" above ");
  return `Context ${above} is recorded above ${below}, and ${below} is already recorded above ${above} (${chain}), so the sequence would contain a loop.`;
}

export type Placed = { no: number; x: number; y: number; level: number };

export function layout(nodes: number[], edges: Edge[], opts = { colW: 168, rowH: 86, pad: 40 }) {
  const level = layers(nodes, edges);
  const maxLevel = Math.max(0, ...Array.from(level.values()));
  const byLevel: number[][] = Array.from({ length: maxLevel + 1 }, () => []);
  nodes.forEach((n) => byLevel[level.get(n) ?? 0].push(n));

  // order within a level by the mean position of parents, then a second pass by children
  const pos = new Map<number, number>();
  byLevel.forEach((row) => row.sort((a, b) => a - b).forEach((n, i) => pos.set(n, i)));
  for (let pass = 0; pass < 2; pass++) {
    byLevel.forEach((row, li) => {
      if (li === 0) return;
      const score = (n: number) => {
        const ps = edges.filter((e) => e.below === n).map((e) => pos.get(e.above) ?? 0);
        return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : pos.get(n) ?? 0;
      };
      row.sort((a, b) => score(a) - score(b));
      row.forEach((n, i) => pos.set(n, i));
    });
  }

  const width = Math.max(...byLevel.map((r) => r.length));
  const placed: Placed[] = [];
  byLevel.forEach((row, li) => {
    const offset = (width - row.length) / 2;
    row.forEach((n, i) => {
      placed.push({
        no: n,
        level: li,
        x: opts.pad + (i + offset) * opts.colW + opts.colW / 2,
        y: opts.pad + li * opts.rowH,
      });
    });
  });
  return { placed, width: opts.pad * 2 + width * opts.colW, height: opts.pad * 2 + (maxLevel + 1) * opts.rowH };
}
