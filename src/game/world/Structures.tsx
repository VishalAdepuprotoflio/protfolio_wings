// Sector architecture. Every sector has its own silhouette, built from shared parts.
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group, Mesh, MeshBasicMaterial } from "three";
import { AdditiveBlending, DoubleSide } from "three";
import { MISSIONS, missionForSector } from "../engine/missions";
import { node, SECTOR_IDS, VAULT_IDS, type SectorId } from "../engine/nav";
import { runtime, useGame } from "../engine/store";

export const GROUND_Y = 0.3;
export const STRUCTURE_OFFSET = 7;

export const Hull = ({ tone = "#26384b" }: { tone?: string }) => (
  <meshStandardMaterial color={tone} metalness={0.6} roughness={0.38} flatShading />
);
export const Glow = ({ color, k = 2.2 }: { color: string; k?: number }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={k} toneMapped={false} />
);

function Spin({ speed, axis = "y", children, ...rest }: { speed: number; axis?: "x" | "y" | "z"; children: ReactNode; position?: [number, number, number]; rotation?: [number, number, number] }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation[axis] += speed * Math.min(dt, 0.05);
  });
  return <group ref={ref} {...rest}>{children}</group>;
}

function Development({ c }: { c: string }) {
  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0.7 + i * 1.5, 0]} rotation={[0, i * 0.32, 0]} castShadow>
          <boxGeometry args={[3.6 - i * 0.5, 1.2, 3.6 - i * 0.5]} />
          <Hull tone={i % 2 ? "#2d4258" : "#22344a"} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 1.45 + i * 1.5, 0]} rotation={[0, i * 0.32 + 0.16, 0]}>
          <boxGeometry args={[3.3 - i * 0.5, 0.12, 3.3 - i * 0.5]} />
          <Glow color={c} />
        </mesh>
      ))}
      <group position={[0, 7.6, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.12, 0.12, 2.4, 6]} /><Hull /></mesh>
        <Spin speed={0.35} position={[0, 1.2, 0]}>
          <mesh position={[1.3, 0, 0]} castShadow><boxGeometry args={[4, 0.16, 0.22]} /><Hull tone="#3a536e" /></mesh>
          <mesh position={[3.1, -0.5, 0]}><boxGeometry args={[0.3, 0.3, 0.3]} /><Glow color={c} /></mesh>
        </Spin>
      </group>
    </group>
  );
}

function Security({ c }: { c: string }) {
  return (
    <group>
      <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[2.4, 3.5, 3.2, 8]} /><Hull /></mesh>
      <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[2.5, 2.5, 0.14, 8]} /><Glow color={c} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 2 + 0.4, 0]} position={[0, 2.8, 0]} castShadow>
          <cylinderGeometry args={[4, 4.3, 5.2, 5, 1, true, 0, 0.9]} />
          <meshStandardMaterial color="#2d4258" metalness={0.6} roughness={0.38} flatShading side={DoubleSide} />
        </mesh>
      ))}
      <Spin speed={0.6} position={[0, 5.9, 0]}>
        <mesh castShadow><octahedronGeometry args={[1.5, 0]} /><Glow color={c} k={1.5} /></mesh>
      </Spin>
    </group>
  );
}

function Cloud({ c }: { c: string }) {
  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow><cylinderGeometry args={[2.6, 3.2, 0.8, 10]} /><Hull /></mesh>
      <mesh position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.55, 0.9, 6.4, 8]} /><Hull tone="#2d4258" /></mesh>
      {[2.2, 4, 5.8].map((y, i) => (
        <Spin key={y} speed={0.4 * (i % 2 ? -1 : 1)} position={[0, y, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[2.6 - i * 0.55, 0.14, 6, 28]} /><Glow color={c} k={i === 1 ? 2.6 : 1.4} /></mesh>
          <mesh position={[2.6 - i * 0.55, 0, 0]} castShadow><capsuleGeometry args={[0.32, 0.7, 3, 8]} /><Hull tone="#3a536e" /></mesh>
        </Spin>
      ))}
      <mesh position={[0, 7.3, 0]}><sphereGeometry args={[0.55, 12, 10]} /><Glow color={c} /></mesh>
    </group>
  );
}

function Intelligence({ c }: { c: string }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow><icosahedronGeometry args={[3.3, 1]} /><Hull /></mesh>
      <mesh position={[0, 0.25, 0]} scale={1.015}>
        <icosahedronGeometry args={[3.3, 1]} />
        <meshBasicMaterial color={c} wireframe transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 4.6, 0]} castShadow><cylinderGeometry args={[0.14, 0.2, 3, 6]} /><Hull /></mesh>
      <Spin speed={0.7} position={[0, 6.1, 0]}>
        <mesh rotation={[Math.PI / 2.6, 0, 0]} castShadow>
          <sphereGeometry args={[1.5, 16, 8, 0, Math.PI * 2, 0, 0.9]} />
          <meshStandardMaterial color="#3a536e" metalness={0.6} roughness={0.35} flatShading side={DoubleSide} />
        </mesh>
        <mesh position={[0, 0.5, 0.8]}><sphereGeometry args={[0.2, 8, 8]} /><Glow color={c} k={3} /></mesh>
      </Spin>
    </group>
  );
}

function Education({ c }: { c: string }) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.5 + i * 1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[3.6 - i * 0.9, 3.9 - i * 0.9, 1, 6]} />
          <Hull tone={i === 1 ? "#2d4258" : "#26384b"} />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.5, 4.4, Math.cos(a) * 1.5]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 2.8, 6]} /><Hull tone="#3a536e" />
          </mesh>
        );
      })}
      <mesh position={[0, 5.95, 0]} castShadow><cylinderGeometry args={[2, 2.1, 0.3, 6]} /><Hull /></mesh>
      <mesh position={[0, 7, 0]} castShadow><coneGeometry args={[1.6, 1.8, 4]} /><Glow color={c} k={1.3} /></mesh>
      <mesh position={[0, 4.2, 0]}><octahedronGeometry args={[0.6, 0]} /><Glow color={c} k={3} /></mesh>
    </group>
  );
}

function Communications({ c }: { c: string }) {
  const rings = useRef<Group>(null);
  useFrame(() => {
    const g = rings.current;
    if (!g) return;
    g.children.forEach((child, i) => {
      const t = (runtime.clock * 0.35 + i / 3) % 1;
      child.scale.setScalar(0.4 + t * 2.4);
      ((child as Mesh).material as MeshBasicMaterial).opacity = (1 - t) * 0.7;
    });
  });
  return (
    <group>
      <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[1.6, 2.6, 1, 4]} /><Hull /></mesh>
      <mesh position={[0, 5.4, 0]} castShadow><cylinderGeometry args={[0.1, 0.75, 9, 4]} /><Hull tone="#3a536e" /></mesh>
      {[2.6, 4.4, 6.2].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[0, i * 0.8, 0]} castShadow>
          <boxGeometry args={[1.9 - i * 0.5, 0.1, 0.1]} /><Hull />
        </mesh>
      ))}
      <mesh position={[0.9, 6.6, 0]} rotation={[0, 0, -1.1]} castShadow>
        <sphereGeometry args={[1.1, 14, 6, 0, Math.PI * 2, 0, 0.85]} />
        <meshStandardMaterial color="#3a536e" metalness={0.6} roughness={0.35} flatShading side={DoubleSide} />
      </mesh>
      <mesh position={[0, 10.1, 0]}><sphereGeometry args={[0.28, 10, 10]} /><Glow color={c} k={3.5} /></mesh>
      <group ref={rings} position={[0, 10.1, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1, 0.035, 6, 40]} />
            <meshBasicMaterial color={c} transparent opacity={0.5} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const DESIGNS: Record<SectorId, (p: { c: string }) => ReactNode> = {
  development: Development, security: Security, cloud: Cloud,
  intelligence: Intelligence, education: Education, communications: Communications,
};

function Sector({ id, labels }: { id: SectorId; labels: boolean }) {
  const m = missionForSector(id);
  const n = node(id);
  const r = Math.hypot(n.x, n.z);
  const ox = (n.x / r) * STRUCTURE_OFFSET;
  const oz = (n.z / r) * STRUCTURE_OFFSET;
  const Design = DESIGNS[id];
  const status = useGame((s) => s.missions[m.id]);
  const beam = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);
  const burst = useRef<Mesh>(null);

  useFrame(() => {
    const t = runtime.clock;
    const open = status === "available" || status === "ready" || status === "active";
    if (beam.current) {
      const mat = beam.current.material as MeshBasicMaterial;
      mat.opacity = status === "locked" ? 0.03 : status === "complete" ? 0.1 : 0.16 + Math.sin(t * 2.2) * 0.07 + (status === "ready" ? 0.12 : 0);
    }
    if (ring.current) {
      const k = open ? 1 + ((t * 0.5) % 1) * 0.5 : 1;
      ring.current.scale.setScalar(k);
      (ring.current.material as MeshBasicMaterial).opacity = open ? 0.9 - ((t * 0.5) % 1) * 0.8 : status === "complete" ? 0.9 : 0.15;
    }
    if (burst.current) {
      const at = runtime.pulse[id];
      const age = at === undefined ? 99 : t - at;
      burst.current.visible = age < 1.6;
      if (age < 1.6) {
        burst.current.scale.setScalar(1 + age * 9);
        (burst.current.material as MeshBasicMaterial).opacity = 1 - age / 1.6;
      }
    }
  });

  return (
    <group>
      <group position={[n.x, GROUND_Y, n.z]}>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
          <ringGeometry args={[3.0, 3.25, 6]} />
          <meshBasicMaterial color={m.color} transparent opacity={0.8} toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh ref={burst} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} visible={false}>
          <ringGeometry args={[1.6, 1.9, 48]} />
          <meshBasicMaterial color={m.color} transparent toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh ref={beam} position={[0, 15, 0]}>
          <cylinderGeometry args={[0.28, 0.6, 30, 10, 1, true]} />
          <meshBasicMaterial color={m.color} transparent opacity={0.2} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
        </mesh>
      </group>
      <group position={[n.x + ox, GROUND_Y, n.z + oz]} rotation={[0, Math.atan2(-n.x, -n.z), 0]}>
        <Design c={m.color} />
        {labels && (
          <Html position={[0, 12.5, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <div className="whitespace-nowrap border border-rule bg-background/80 px-2 py-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-foreground">
              <span style={{ color: m.color }}>{String(m.index).padStart(2, "0")}</span> {m.division.replace(" Division", "")}
              {status === "complete" && <span className="ml-1.5 text-signal">✓</span>}
              {status === "locked" && <span className="ml-1.5 text-muted-foreground">locked</span>}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

function Vault({ id }: { id: (typeof VAULT_IDS)[number] }) {
  const n = node(id);
  const found = useGame((s) => s.vaults.includes(id));
  const c = MISSIONS.archives.color;
  return (
    <group position={[n.x, GROUND_Y, n.z]}>
      <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[1.5, 1.8, 0.4, 6]} /><Hull /></mesh>
      <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.2, 0.7, 2.6, 4]} /><Hull tone="#3a536e" /></mesh>
      <Spin speed={found ? 1.2 : 0.3} position={[0, 3.6, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 1.2, 0.08]} />
          {found ? <Glow color={c} k={3} /> : <Hull tone="#4a637e" />}
        </mesh>
      </Spin>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.45, 0]}>
        <ringGeometry args={[1.9, 2.05, 6]} />
        <meshBasicMaterial color={c} transparent opacity={found ? 0.9 : 0.3} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Hub() {
  return (
    <group position={[0, GROUND_Y, 0]}>
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow><cylinderGeometry args={[3.2, 3.6, 0.3, 6]} /><Hull /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.32, 0]}>
        <ringGeometry args={[2.5, 2.62, 6]} />
        <meshBasicMaterial color="#7fe3f0" toneMapped={false} />
      </mesh>
      <Spin speed={0.25} position={[0, 3.4, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshBasicMaterial color="#7fe3f0" wireframe transparent opacity={0.75} toneMapped={false} />
        </mesh>
        <mesh><octahedronGeometry args={[0.45, 0]} /><Glow color="#f2b441" k={3} /></mesh>
      </Spin>
    </group>
  );
}

export function Structures({ labels }: { labels: boolean }) {
  return (
    <group>
      <Hub />
      {SECTOR_IDS.map((id) => <Sector key={id} id={id} labels={labels} />)}
      {VAULT_IDS.map((id) => <Vault key={id} id={id} />)}
    </group>
  );
}
