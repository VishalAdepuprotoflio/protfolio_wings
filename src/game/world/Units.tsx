// The squad: five distinct units drawn from the simulation state.
import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { Object3D, type Group, type InstancedMesh, type Mesh } from "three";
import { dist, type Vec } from "../engine/nav";
import { runtime, useGame } from "../engine/store";
import { UNIT_IDS, UNITS, type UnitId } from "../engine/units";
import { Glow, GROUND_Y, Hull } from "./Structures";

const Builder = ({ c }: { c: string }) => (
  <group>
    <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.72, 0.85, 0.6, 6]} /><Hull tone="#4a5a6c" /></mesh>
    {[-0.75, 0.75].map((x) => (
      <mesh key={x} position={[x, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.22, 1.1, 3, 8]} /><Hull tone="#1c2733" /></mesh>
    ))}
    <mesh position={[0, 1.02, -0.1]} castShadow><boxGeometry args={[0.7, 0.5, 0.7]} /><Glow color={c} k={1.1} /></mesh>
    <mesh position={[0, 1.35, 0.45]} rotation={[0.9, 0, 0]} castShadow><boxGeometry args={[0.14, 0.14, 1.2]} /><Hull tone="#5d7189" /></mesh>
    <mesh position={[0, 1.2, 1.05]} castShadow><boxGeometry args={[0.5, 0.12, 0.3]} /><Glow color={c} /></mesh>
  </group>
);
const Sentinel = ({ c }: { c: string }) => (
  <group position={[0, 1.25, 0]}>
    <mesh castShadow><octahedronGeometry args={[0.62, 0]} /><Glow color={c} k={1.2} /></mesh>
    <mesh rotation={[Math.PI / 2.4, 0, 0]} castShadow><torusGeometry args={[0.98, 0.07, 6, 6]} /><Hull tone="#5d7189" /></mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]} position={[0, -0.1, 0]} castShadow>
        <cylinderGeometry args={[1.05, 0.9, 0.8, 4, 1, true, 0, 0.9]} /><Hull tone="#3d4f63" />
      </mesh>
    ))}
  </group>
);
const Deployer = ({ c }: { c: string }) => (
  <group position={[0, 1.3, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.36, 1.1, 4, 10]} /><Hull tone="#4a5a6c" /></mesh>
    {[-0.85, 0.85].map((z) => (
      <mesh key={z} position={[0, 0.12, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.6, 0.06, 6, 18]} /><Glow color={c} k={1.6} /></mesh>
    ))}
    <mesh position={[0, -0.55, 0]} castShadow><boxGeometry args={[0.6, 0.45, 0.8]} /><Glow color={c} k={0.8} /></mesh>
  </group>
);
const Analyst = ({ c }: { c: string }) => (
  <group>
    {[0, 1, 2].map((i) => {
      const a = (i * Math.PI * 2) / 3;
      return (
        <mesh key={i} position={[Math.sin(a) * 0.4, 0.5, Math.cos(a) * 0.4]} rotation={[Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 1.1, 5]} /><Hull tone="#5d7189" />
        </mesh>
      );
    })}
    <mesh position={[0, 1.35, 0]} castShadow><sphereGeometry args={[0.52, 14, 10]} /><Hull tone="#4a5a6c" /></mesh>
    <mesh position={[0, 1.38, 0.42]}><sphereGeometry args={[0.22, 10, 8]} /><Glow color={c} k={3} /></mesh>
    <mesh position={[0, 1.35, 0]} rotation={[1.2, 0.3, 0]}><torusGeometry args={[0.85, 0.04, 6, 28]} /><Glow color={c} /></mesh>
  </group>
);
const Archivist = ({ c }: { c: string }) => (
  <group>
    <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.6, 0.75, 0.4, 6]} /><Hull tone="#3d4f63" /></mesh>
    <mesh position={[0, 1.3, 0]} castShadow><cylinderGeometry args={[0.16, 0.5, 2, 4]} /><Hull tone="#4a5a6c" /></mesh>
    <mesh position={[0, 2.45, 0]}><octahedronGeometry args={[0.24, 0]} /><Glow color={c} k={3} /></mesh>
    {[0, 1, 2].map((i) => {
      const a = (i * Math.PI * 2) / 3;
      return (
        <mesh key={i} position={[Math.sin(a) * 0.85, 1.4 + i * 0.22, Math.cos(a) * 0.85]} rotation={[0, a, 0]} castShadow>
          <boxGeometry args={[0.42, 0.56, 0.05]} /><Glow color={c} k={1.3} />
        </mesh>
      );
    })}
  </group>
);

const BODIES: Record<UnitId, (p: { c: string }) => ReactNode> = {
  builder: Builder, sentinel: Sentinel, deployer: Deployer, analyst: Analyst, archivist: Archivist,
};
const HOVERS: Partial<Record<UnitId, number>> = { sentinel: 0.18, deployer: 0.14 };

const PATH_DOTS = 44;
const DOT_GAP = 1.5;
const dummy = new Object3D();

function writePath(mesh: InstancedMesh, from: Vec, path: Vec[], phase: number) {
  let n = 0;
  let prev = from;
  let carry = DOT_GAP * (1 - (phase % 1));
  for (const p of path) {
    const len = dist(prev, p);
    let at = carry;
    while (at < len && n < PATH_DOTS) {
      const k = at / len;
      dummy.position.set(prev.x + (p.x - prev.x) * k, GROUND_Y + 0.07, prev.z + (p.z - prev.z) * k);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(n++, dummy.matrix);
      at += DOT_GAP;
    }
    carry = at - len;
    prev = p;
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
}

function Unit({ id, labels, interactive }: { id: UnitId; labels: boolean; interactive: boolean }) {
  const def = UNITS[id];
  const Body = BODIES[id];
  const selected = useGame((s) => s.selectedUnit === id);
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const dots = useRef<InstancedMesh>(null);
  const marker = useRef<Group>(null);

  useFrame(() => {
    const u = runtime.units[id];
    const t = runtime.clock;
    if (root.current) root.current.position.set(u.pos.x, GROUND_Y, u.pos.z);
    if (body.current) {
      let d = u.heading - body.current.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      body.current.rotation.y += d * 0.18;
      body.current.position.y = Math.sin(t * 2.4 + def.index) * (HOVERS[id] ?? 0.03);
    }
    if (ring.current) ring.current.rotation.z = t * 0.9;
    const moving = u.path.length > 0;
    if (dots.current) {
      if (moving) writePath(dots.current, u.pos, u.path, t * 1.4);
      else if (dots.current.count !== 0) dots.current.count = 0;
    }
    if (marker.current) {
      marker.current.visible = moving;
      const end = u.path[u.path.length - 1];
      if (end) {
        marker.current.position.set(end.x, GROUND_Y + 0.08, end.z);
        marker.current.scale.setScalar(1 + Math.sin(t * 5) * 0.12);
      }
    }
  });

  const onClick = interactive
    ? (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        useGame.getState().selectUnit(id);
      }
    : undefined;

  return (
    <>
      <group ref={root} {...(onClick ? { onClick } : {})}>
        <group ref={body}><Body c={def.color} /></group>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]} visible={selected}>
          <ringGeometry args={[1.35, 1.55, 6]} />
          <meshBasicMaterial color={def.color} toneMapped={false} transparent opacity={0.95} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <circleGeometry args={[1.1, 20]} />
          <meshBasicMaterial color={def.color} transparent opacity={selected ? 0.28 : 0.12} depthWrite={false} />
        </mesh>
        {labels && (
          <Html position={[0, 3.3, 0]} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
            <div
              className="flex h-5 min-w-5 items-center justify-center px-1 font-mono text-[10px] font-bold"
              style={{ backgroundColor: def.color, color: "#0b1118", outline: selected ? "2px solid #fff" : "none", outlineOffset: 2 }}
            >
              {def.index}
            </div>
          </Html>
        )}
      </group>
      <instancedMesh ref={dots} args={[undefined, undefined, PATH_DOTS]} frustumCulled={false}>
        <circleGeometry args={[0.2, 6]} />
        <meshBasicMaterial color={def.color} toneMapped={false} transparent opacity={0.9} depthWrite={false} />
      </instancedMesh>
      <group ref={marker} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.75, 0.95, 24]} />
          <meshBasicMaterial color={def.color} toneMapped={false} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 1.5, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.32, 0.9, 4]} />
          <meshBasicMaterial color={def.color} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

export function Units({ labels, interactive }: { labels: boolean; interactive: boolean }) {
  return <>{UNIT_IDS.map((id) => <Unit key={id} id={id} labels={labels} interactive={interactive} />)}</>;
}
