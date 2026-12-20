import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MISSION_IDS, MISSIONS, rankFor } from "@/game/engine/missions";
import { EDGES, NODES, node, SECTOR_IDS } from "@/game/engine/nav";
import { completion, loadSave, type SaveData } from "@/game/engine/progress";
import { UNIT_IDS, UNITS } from "@/game/engine/units";

export function OperationTeaser() {
  const [save, setSave] = useState<SaveData | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setSave(loadSave()), []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const prog = save ? completion(save.missions) : null;
  const sx = (x: number) => 200 + x * 5;
  const sz = (z: number) => 200 + z * 5;

  return (
    <section id="operation" className="game-root border-t border-rule">
      <div
        ref={ref}
        onPointerMove={onMove}
        className="relative overflow-hidden px-4 py-24 md:px-8 md:py-32"
        style={{ backgroundImage: "radial-gradient(520px circle at var(--mx, 70%) var(--my, 40%), color-mix(in oklab, var(--signal) 14%, transparent), transparent 70%)" }}
      >
        <div className="mx-auto grid max-w-[1500px] items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="label-mono mb-4 text-signal">05 — Playable resume</p>
            <h2 className="font-display text-[clamp(2.6rem,7vw,6.5rem)] font-bold uppercase leading-[0.85] tracking-tight">
              Operation:<br />Deep Signal
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">
              Command a five-unit squad across six sectors of a 3D world. Each sector holds a short, different
              challenge — wire an architecture, triage security alerts, order a deployment — and unlocks a real part
              of the record. Everything in it is also available above, without playing.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/operation" className="group flex items-center gap-3 bg-primary px-6 py-4 text-sm font-semibold uppercase tracking-wider text-primary-foreground">
                {prog && save?.started ? "Resume operation" : "Start operation"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              {prog && save?.started && (
                <p className="label-mono text-muted-foreground">
                  {prog.done}/{prog.total} missions · {save.xp} XP · {rankFor(save.xp)}
                </p>
              )}
            </div>
            <ul className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {UNIT_IDS.map((id) => (
                <li key={id} className="flex items-center gap-2 text-sm">
                  <span aria-hidden className="h-2 w-2 rotate-45" style={{ backgroundColor: UNITS[id].color }} />
                  {UNITS[id].name}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-6">
            <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-xl" role="img" aria-label="Map of the six sectors in Operation: Deep Signal">
              <circle cx={200} cy={200} r={185} fill="none" stroke="currentColor" strokeOpacity={0.12} />
              <circle cx={200} cy={200} r={120} fill="none" stroke="currentColor" strokeOpacity={0.08} strokeDasharray="3 6" />
              {EDGES.map(([a, b]) => (
                <line key={a + b} x1={sx(node(a).x)} y1={sz(node(a).z)} x2={sx(node(b).x)} y2={sz(node(b).z)} stroke="currentColor" strokeOpacity={0.3} />
              ))}
              {Object.entries(NODES).map(([id, n]) =>
                (SECTOR_IDS as readonly string[]).includes(id) ? null : (
                  <circle key={id} cx={sx(n.x)} cy={sz(n.z)} r={2.5} fill="currentColor" fillOpacity={0.5} />
                ),
              )}
              {MISSION_IDS.map((id) => {
                const m = MISSIONS[id];
                const n = node(m.sector);
                const done = save?.missions[id] === "complete";
                return (
                  <g key={id}>
                    <rect x={sx(n.x) - 8} y={sz(n.z) - 8} width={16} height={16} transform={`rotate(45 ${sx(n.x)} ${sz(n.z)})`}
                      fill={done ? m.color : "transparent"} stroke={m.color} strokeWidth={1.5} />
                    <text x={sx(n.x)} y={sz(n.z) + (n.z > 0 ? 28 : -18)} textAnchor="middle" className="fill-current font-mono text-[9px] uppercase tracking-widest">
                      {m.sector}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
