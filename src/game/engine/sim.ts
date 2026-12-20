// Unit movement simulation. Pure TypeScript, delta-time based.
import { dist, findPath, node, type Vec } from "./nav";
import { UNIT_IDS, type UnitId } from "./units";

export const UNIT_SPEED = 7.5; // world units per second
export const ARRIVE_RADIUS = 3.2;
export const VAULT_RADIUS = 2.2;

export type UnitRuntime = { id: UnitId; pos: Vec; path: Vec[]; heading: number };

export function startPositions(): Record<UnitId, Vec> {
  const out = {} as Record<UnitId, Vec>;
  UNIT_IDS.forEach((id, i) => {
    const n = node(`in${i}`);
    const k = 4.5 / Math.hypot(n.x, n.z);
    out[id] = { x: n.x * k, z: n.z * k };
  });
  return out;
}

export function createUnits(positions?: Partial<Record<UnitId, Vec>>): Record<UnitId, UnitRuntime> {
  const start = startPositions();
  const out = {} as Record<UnitId, UnitRuntime>;
  for (const id of UNIT_IDS) {
    const p = positions?.[id] ?? start[id];
    out[id] = { id, pos: { x: p.x, z: p.z }, path: [], heading: Math.atan2(p.x, p.z) };
  }
  return out;
}

/** Replaces any previous order. Returns the destination, or null if already there. */
export function commandMove(u: UnitRuntime, target: Vec): Vec | null {
  const path = findPath(u.pos, target);
  u.path = path;
  return path[path.length - 1] ?? null;
}

/** Advances one unit. Returns true on the step it reaches its destination. */
export function stepUnit(u: UnitRuntime, dt: number, speed = UNIT_SPEED): boolean {
  if (u.path.length === 0) return false;
  let budget = speed * Math.max(0, dt);
  while (budget > 0 && u.path.length > 0) {
    const next = u.path[0]!;
    const d = dist(u.pos, next);
    if (d > 1e-6) u.heading = Math.atan2(next.x - u.pos.x, next.z - u.pos.z);
    if (d <= budget) {
      u.pos = { x: next.x, z: next.z };
      u.path.shift();
      budget -= d;
    } else {
      const k = budget / d;
      u.pos = { x: u.pos.x + (next.x - u.pos.x) * k, z: u.pos.z + (next.z - u.pos.z) * k };
      budget = 0;
    }
  }
  return u.path.length === 0;
}
