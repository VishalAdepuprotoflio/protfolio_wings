// Hex terrain: flat routes and plazas are walkable, raised cells are blocked ground.
import { useLayoutEffect, useMemo, useRef } from "react";
import { Color, Object3D, type InstancedMesh } from "three";
import { missionForSector } from "../engine/missions";
import { dist, EDGES, node, projectToGraph, SECTOR_IDS, VAULT_IDS } from "../engine/nav";
import { GROUND_Y, STRUCTURE_OFFSET } from "./Structures";

const S = 1.55;
const RADIUS = 47;

const hash = (x: number, z: number) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
function noise(x: number, z: number) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const fx = smooth(x - xi), fz = smooth(z - zi);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

type Tile = { x: number; z: number; h: number; color: Color };

function buildTiles(): Tile[] {
  const tiles: Tile[] = [];
  const low = new Color("#0e1a26");
  const high = new Color("#27455a");
  const road = new Color("#34495d");
  const structures = SECTOR_IDS.map((id) => {
    const n = node(id);
    const r = Math.hypot(n.x, n.z);
    return { x: n.x + (n.x / r) * STRUCTURE_OFFSET, z: n.z + (n.z / r) * STRUCTURE_OFFSET };
  });
  const span = Math.ceil(RADIUS / S);
  for (let r = -span; r <= span; r++)
    for (let q = -span; q <= span; q++) {
      const x = S * Math.sqrt(3) * (q + r / 2);
      const z = S * 1.5 * r;
      const rad = Math.hypot(x, z);
      if (rad > RADIUS) continue;
      const p = { x, z };
      const d = projectToGraph(p).d;
      let flat = d < 2.2 || rad < 6;
      let tint: Color | null = null;
      for (const id of SECTOR_IDS) {
        if (dist(p, node(id)) < 5.4) {
          flat = true;
          tint = new Color(missionForSector(id).color);
        }
      }
      for (const s of structures) if (dist(p, s) < 4.6) flat = true;
      for (const id of VAULT_IDS) if (dist(p, node(id)) < 2.8) flat = true;

      const n = noise(x * 0.11 + 9, z * 0.11 + 4) * 0.7 + noise(x * 0.31, z * 0.31) * 0.3;
      const jitter = hash(q, r);
      let h = GROUND_Y;
      const color = new Color();
      if (flat) {
        color.copy(road).multiplyScalar(0.82 + jitter * 0.3);
        if (tint) color.lerp(tint, 0.16);
        if (d < 0.75) color.multiplyScalar(1.25);
      } else {
        const rise = smooth(Math.min(1, (d - 2.2) / 7));
        const rim = smooth(Math.max(0, (rad - 38) / 9));
        h = GROUND_Y + 0.25 + rise * (0.3 + n * 3.4) + rim * n * 3;
        color.copy(low).lerp(high, Math.min(1, (h - GROUND_Y) / 4)).multiplyScalar(0.8 + jitter * 0.4);
      }
      tiles.push({ x, z, h, color });
    }
  return tiles;
}

export function Terrain({ shadows }: { shadows: boolean }) {
  const ref = useRef<InstancedMesh>(null);
  const tiles = useMemo(buildTiles, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new Object3D();
    tiles.forEach((t, i) => {
      o.position.set(t.x, t.h / 2, t.z);
      o.scale.set(1, t.h, 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, t.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [tiles]);

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, tiles.length]} castShadow={shadows} receiveShadow={shadows}>
        <cylinderGeometry args={[S * 0.965, S * 0.965, 1, 6]} />
        <meshStandardMaterial roughness={0.78} metalness={0.2} flatShading />
      </instancedMesh>
      {/* Lit route centre-lines */}
      {EDGES.map(([a, b]) => {
        const A = node(a), B = node(b);
        const len = dist(A, B);
        return (
          <mesh key={a + b} position={[(A.x + B.x) / 2, GROUND_Y + 0.03, (A.z + B.z) / 2]} rotation={[0, Math.atan2(B.x - A.x, B.z - A.z), 0]}>
            <boxGeometry args={[0.14, 0.03, len]} />
            <meshBasicMaterial color="#58c7dc" transparent opacity={0.55} toneMapped={false} />
          </mesh>
        );
      })}
      {/* Deep base under the tiles, so gaps read as depth rather than void */}
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[RADIUS + 2, 48]} />
        <meshBasicMaterial color="#04070b" />
      </mesh>
    </group>
  );
}
