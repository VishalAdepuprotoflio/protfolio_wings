import { useMemo, useState } from "react";
import { skillGroups } from "@/data/profile";
import { cn } from "@/lib/utils";

// Relationships that are true of the listed skills, drawn as cross-links.
const LINKS: [string, string][] = [
  ["React", "REST APIs"], ["REST APIs", "Spring Boot"], ["Java", "Spring Boot"], ["Python", "Flask"],
  ["Spring Boot", "MySQL"], ["Flask", "MongoDB"], ["Docker", "AWS EC2"], ["Git", "GitHub"],
  ["Python", "Random Forest"], ["Python", "LSTM"], ["JavaScript", "React"], ["React", "Redux"],
  ["REST APIs", "Postman"], ["REST APIs", "Swagger"], ["Burp Suite", "REST APIs"],
];

const W = 1100;
const H = 640;

export function Skills() {
  const [active, setActive] = useState<string | null>(null);

  const layout = useMemo(() => {
    const pos: Record<string, { x: number; y: number; group: string }> = {};
    const hubs = skillGroups.map((g, i) => {
      const a = (i / skillGroups.length) * Math.PI * 2 - Math.PI / 2;
      const hx = W / 2 + Math.cos(a) * 400;
      const hy = H / 2 + Math.sin(a) * 215;
      g.skills.forEach((s, j) => {
        const spread = 0.62;
        const b = a + (j - (g.skills.length - 1) / 2) * spread;
        pos[s] = { x: hx + Math.cos(b) * 92, y: hy + Math.sin(b) * 74, group: g.id };
      });
      return { ...g, x: hx, y: hy };
    });
    return { hubs, pos };
  }, []);

  const dim = (group: string) => active !== null && active !== group;

  return (
    <section id="skills" className="border-t border-rule bg-surface px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label-mono mb-4 text-muted-foreground">02 — Skills</p>
            <h2 className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.9] tracking-tight">
              A working <span className="font-serif font-normal italic">constellation</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">
            <span className="hidden md:inline">Point at a cluster to isolate it. Lines mark tools that work together.</span>
            <span className="md:hidden">Grouped by discipline.</span>
          </p>
        </div>

        {/* Wide screens: the constellation */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="hidden w-full select-none md:block"
          role="img"
          aria-label="Diagram of technical skills grouped by discipline"
          onPointerLeave={() => setActive(null)}
        >
          {LINKS.map(([a, b]) => {
            const A = layout.pos[a];
            const B = layout.pos[b];
            if (!A || !B) return null;
            const on = active === null || A.group === active || B.group === active;
            return (
              <line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="currentColor"
                strokeWidth={1} strokeDasharray="2 5"
                className={cn("transition-opacity duration-300", on ? "opacity-40" : "opacity-5")} />
            );
          })}
          {layout.hubs.map((g) => (
            <g
              key={g.id}
              tabIndex={0}
              role="button"
              aria-label={`${g.label}: ${g.skills.join(", ")}`}
              aria-pressed={active === g.id}
              onPointerEnter={() => setActive(g.id)}
              onFocus={() => setActive(g.id)}
              onBlur={() => setActive(null)}
              onClick={() => setActive((v) => (v === g.id ? null : g.id))}
              className={cn("cursor-pointer outline-hidden transition-opacity duration-300", dim(g.id) && "opacity-20")}
            >
              <circle cx={g.x} cy={g.y} r={120} fill="transparent" />
              {g.skills.map((s) => {
                const p = layout.pos[s];
                if (!p) return null;
                return <line key={s} x1={g.x} y1={g.y} x2={p.x} y2={p.y} stroke="currentColor" strokeWidth={1} className="opacity-30" />;
              })}
              <circle cx={g.x} cy={g.y} r={active === g.id ? 9 : 6} fill="currentColor" className="transition-all duration-300" />
              <text x={g.x} y={g.y - 16} textAnchor="middle" className="fill-current font-mono text-[11px] uppercase tracking-[0.16em]">
                {g.label}
              </text>
              {g.skills.map((s) => {
                const p = layout.pos[s];
                if (!p) return null;
                return (
                  <g key={s}>
                    <circle cx={p.x} cy={p.y} r={3} className="fill-background stroke-current" strokeWidth={1.2} />
                    <text x={p.x} y={p.y + (p.y >= g.y ? 20 : -11)} textAnchor="middle" className="fill-current font-display text-[15px] font-medium">
                      {s}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>

        {/* Phones: the same data as a ledger */}
        <dl className="divide-y divide-rule border-y border-rule md:hidden">
          {skillGroups.map((g) => (
            <div key={g.id} className="py-4">
              <dt className="label-mono mb-2 text-muted-foreground">{g.label}</dt>
              <dd className="font-display text-lg leading-snug">{g.skills.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
