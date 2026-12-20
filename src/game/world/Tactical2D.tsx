// 2D tactical fallback for devices without WebGL. Same engine, same missions.
import { useEffect, useRef } from "react";
import { MISSIONS, missionForSector } from "../engine/missions";
import { EDGES, node, SECTOR_IDS, VAULT_IDS } from "../engine/nav";
import { runtime, useGame } from "../engine/store";
import { tick } from "../engine/tick";
import { UNIT_IDS, UNITS } from "../engine/units";

export default function Tactical2D({ onReady }: { onReady: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const unitRefs = useRef<Record<string, SVGGElement | null>>({});
  const pathRefs = useRef<Record<string, SVGPolylineElement | null>>({});
  const selected = useGame((s) => s.selectedUnit);
  const missions = useGame((s) => s.missions);
  const vaults = useGame((s) => s.vaults);

  useEffect(() => {
    onReady();
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      tick((now - last) / 1000);
      last = now;
      for (const id of UNIT_IDS) {
        const u = runtime.units[id];
        unitRefs.current[id]?.setAttribute("transform", `translate(${u.pos.x} ${u.pos.z})`);
        pathRefs.current[id]?.setAttribute("points", [u.pos, ...u.path].map((p) => `${p.x},${p.z}`).join(" "));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onReady]);

  const toWorld = (e: React.MouseEvent) => {
    const el = svg.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, z: p.y };
  };
  const order = (e: React.MouseEvent) => {
    e.preventDefault();
    const g = useGame.getState();
    const at = toWorld(e);
    if (!at) return;
    if (!g.selectedUnit) return g.notify("Select a unit first, then choose a destination.");
    g.moveUnit(g.selectedUnit, at);
  };

  return (
    <svg ref={svg} viewBox="-50 -50 100 100" className="absolute inset-0 h-full w-full cursor-crosshair" role="application"
      aria-label="Operation: Deep Signal tactical map (2D)" onClick={order} onContextMenu={order}>
      <circle r={47} fill="none" stroke="currentColor" strokeOpacity={0.15} strokeWidth={0.2} />
      {EDGES.map(([a, b]) => (
        <line key={a + b} x1={node(a).x} y1={node(a).z} x2={node(b).x} y2={node(b).z} stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.5} />
      ))}
      {VAULT_IDS.map((id) => (
        <rect key={id} x={node(id).x - 1} y={node(id).z - 1} width={2} height={2} fill={vaults.includes(id) ? MISSIONS.archives.color : "none"} stroke={MISSIONS.archives.color} strokeWidth={0.3} />
      ))}
      {SECTOR_IDS.map((id) => {
        const m = missionForSector(id);
        const n = node(id);
        return (
          <g key={id} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); useGame.getState().select({ kind: "sector", id }); }}>
            <rect x={n.x - 2.6} y={n.z - 2.6} width={5.2} height={5.2} transform={`rotate(45 ${n.x} ${n.z})`}
              fill={missions[m.id] === "complete" ? m.color : "transparent"} stroke={m.color} strokeWidth={0.4} strokeOpacity={missions[m.id] === "locked" ? 0.3 : 1} />
            <text x={n.x} y={n.z + (n.z > 0 ? 8 : -6)} textAnchor="middle" fontSize={2.2} className="fill-current font-mono uppercase">{id}</text>
          </g>
        );
      })}
      {UNIT_IDS.map((id) => (
        <polyline key={id} ref={(el) => { pathRefs.current[id] = el; }} fill="none" stroke={UNITS[id].color} strokeWidth={0.4} strokeDasharray="1 1" />
      ))}
      {UNIT_IDS.map((id) => (
        <g key={id} ref={(el) => { unitRefs.current[id] = el; }} className="cursor-pointer"
          onClick={(e) => { e.stopPropagation(); useGame.getState().selectUnit(id); }}>
          <circle r={3.4} fill="transparent" />
          <circle r={selected === id ? 2.3 : 1.7} fill={UNITS[id].color} stroke="#fff" strokeWidth={selected === id ? 0.5 : 0} />
          <text y={0.8} textAnchor="middle" fontSize={2.2} fontWeight={700} fill="#0b1118" className="font-mono">{UNITS[id].index}</text>
        </g>
      ))}
    </svg>
  );
}
