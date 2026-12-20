// Navigation graph for the tactical world. Pure TypeScript: no React, no three.js.
export type Vec = { x: number; z: number };

export const SECTOR_IDS = [
  "development",
  "security",
  "cloud",
  "intelligence",
  "education",
  "communications",
] as const;
export type SectorId = (typeof SECTOR_IDS)[number];
export const VAULT_IDS = ["vault-a", "vault-b", "vault-c"] as const;
export type VaultId = (typeof VAULT_IDS)[number];

const R_IN = 13;
const R_OUT = 27;
const polar = (r: number, deg: number): Vec => ({
  x: Math.round(Math.sin((deg * Math.PI) / 180) * r * 100) / 100,
  z: Math.round(-Math.cos((deg * Math.PI) / 180) * r * 100) / 100,
});
const sectorAngle = (i: number) => i * 60 + 30;

export const NODES: Record<string, Vec> = { hub: { x: 0, z: 0 } };
export const EDGES: [string, string][] = [];

SECTOR_IDS.forEach((id, i) => {
  NODES[`in${i}`] = polar(R_IN, sectorAngle(i));
  NODES[id] = polar(R_OUT, sectorAngle(i));
  EDGES.push(["hub", `in${i}`], [`in${i}`, id], [`in${i}`, `in${(i + 1) % 6}`]);
});
EDGES.push(["development", "security"], ["cloud", "intelligence"], ["communications", "development"]);

const eduAngle = sectorAngle(4);
const vaultSpread = [-42, 0, 42] as const;
VAULT_IDS.forEach((id, i) => {
  const base = polar(R_OUT, eduAngle);
  const off = polar(9, eduAngle + (vaultSpread[i] ?? 0));
  NODES[id] = { x: Math.round((base.x + off.x) * 100) / 100, z: Math.round((base.z + off.z) * 100) / 100 };
  EDGES.push(["education", id]);
});

export const node = (id: string): Vec => {
  const n = NODES[id];
  if (!n) throw new Error(`Unknown nav node ${id}`);
  return n;
};
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);

// All-pairs shortest paths (Floyd–Warshall) — the graph is tiny and static.
const ids = Object.keys(NODES);
const D: Record<string, Record<string, number>> = {};
const NEXT: Record<string, Record<string, string | null>> = {};
for (const a of ids) {
  D[a] = {};
  NEXT[a] = {};
  for (const b of ids) {
    D[a]![b] = a === b ? 0 : Infinity;
    NEXT[a]![b] = a === b ? b : null;
  }
}
for (const [a, b] of EDGES) {
  const w = dist(node(a), node(b));
  D[a]![b] = w;
  D[b]![a] = w;
  NEXT[a]![b] = b;
  NEXT[b]![a] = a;
}
for (const k of ids)
  for (const i of ids)
    for (const j of ids) {
      const via = D[i]![k]! + D[k]![j]!;
      if (via < D[i]![j]!) {
        D[i]![j] = via;
        NEXT[i]![j] = NEXT[i]![k]!;
      }
    }

export type Projection = { point: Vec; a: string; b: string; d: number };

/** Closest walkable point to p. Everything off the graph is blocked terrain. */
export function projectToGraph(p: Vec): Projection {
  let best: Projection | null = null;
  for (const [a, b] of EDGES) {
    const A = node(a);
    const B = node(b);
    const abx = B.x - A.x;
    const abz = B.z - A.z;
    const len2 = abx * abx + abz * abz;
    const t = Math.max(0, Math.min(1, ((p.x - A.x) * abx + (p.z - A.z) * abz) / len2));
    const point = { x: A.x + abx * t, z: A.z + abz * t };
    const d = dist(p, point);
    if (!best || d < best.d) best = { point, a, b, d };
  }
  if (!best) throw new Error("Empty nav graph");
  return best;
}

function nodeChain(from: string, to: string): string[] {
  const out = [from];
  let cur = from;
  let guard = 0;
  while (cur !== to && guard++ < 64) {
    const nx = NEXT[cur]?.[to];
    if (!nx) break;
    out.push(nx);
    cur = nx;
  }
  return out;
}

/** Waypoints from `from` to the walkable point nearest `to`, along the graph. */
export function findPath(from: Vec, to: Vec): Vec[] {
  const s = projectToGraph(from);
  const e = projectToGraph(to);
  const pts: Vec[] = [];
  if (s.d > 0.01) pts.push(s.point);
  const sameEdge = (s.a === e.a && s.b === e.b) || (s.a === e.b && s.b === e.a);
  if (!sameEdge) {
    let best: { cost: number; sn: string; en: string } | null = null;
    for (const sn of [s.a, s.b])
      for (const en of [e.a, e.b]) {
        const cost = dist(s.point, node(sn)) + (D[sn]?.[en] ?? Infinity) + dist(node(en), e.point);
        if (!best || cost < best.cost) best = { cost, sn, en };
      }
    if (best) for (const id of nodeChain(best.sn, best.en)) pts.push(node(id));
  }
  pts.push(e.point);
  // Drop zero-length legs.
  const out: Vec[] = [];
  let prev = from;
  for (const p of pts) {
    if (dist(prev, p) > 0.01) {
      out.push({ x: p.x, z: p.z });
      prev = p;
    }
  }
  return out;
}

export function pathLength(from: Vec, path: Vec[]): number {
  let total = 0;
  let prev = from;
  for (const p of path) {
    total += dist(prev, p);
    prev = p;
  }
  return total;
}
