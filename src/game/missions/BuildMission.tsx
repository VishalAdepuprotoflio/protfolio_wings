// Mission 01 — wire up the architecture of a web application.
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { sfx } from "../audio";
import { Feedback, type MissionProps } from "./shared";

const PARTS = [
  { id: "react", label: "React", role: "User interface", x: 12, y: 50 },
  { id: "rest", label: "REST API", role: "Contract between UI and server", x: 37, y: 50 },
  { id: "spring", label: "Spring Boot", role: "Application server", x: 62, y: 50 },
  { id: "mongo", label: "MongoDB", role: "Document data", x: 88, y: 22 },
  { id: "mysql", label: "MySQL", role: "Relational data", x: 88, y: 78 },
  { id: "ec2", label: "AWS EC2", role: "Where the server runs", x: 62, y: 90 },
] as const;
type PartId = (typeof PARTS)[number]["id"];
const REQUIRED: [PartId, PartId][] = [["react", "rest"], ["rest", "spring"], ["spring", "mongo"], ["spring", "mysql"], ["spring", "ec2"]];
const key = (a: string, b: string) => [a, b].sort().join("+");
const NEEDED = new Set(REQUIRED.map(([a, b]) => key(a, b)));
const HINTS: Record<PartId, string> = {
  react: "React runs in the browser. It only talks to the server through the REST API.",
  rest: "The REST API sits between the React front end and the Spring Boot server.",
  spring: "Spring Boot implements the API, reads and writes both databases, and runs on the host.",
  mongo: "Only the server should reach the database — never the browser.",
  mysql: "Only the server should reach the database — never the browser.",
  ec2: "AWS EC2 is the machine the Spring Boot server is deployed on.",
};
const part = (id: PartId) => PARTS.find((p) => p.id === id)!;

export function BuildMission({ onComplete }: MissionProps) {
  const [from, setFrom] = useState<PartId | null>(null);
  const [links, setLinks] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ tone: "ok" | "bad" | "info"; text: string }>({
    tone: "info", text: "Select a component, then the component it connects to. Five connections complete the platform.",
  });

  useEffect(() => {
    if (!(links.length === NEEDED.size)) return undefined;
    const t = window.setTimeout(() => onComplete(mistakes), 900);
    return () => window.clearTimeout(t);
  }, [links, mistakes, onComplete]);

  const pickPart = (id: PartId) => {
    if (links.length === NEEDED.size) return;
    if (!from) return setFrom(id);
    if (from === id) return setFrom(null);
    const k = key(from, id);
    if (links.includes(k)) setMsg({ tone: "info", text: "Those two are already connected." });
    else if (NEEDED.has(k)) {
      setLinks((l) => [...l, k]);
      setMsg({ tone: "ok", text: `${part(from).label} ↔ ${part(id).label} connected.` });
      sfx("arrive");
    } else {
      setMistakes((m) => m + 1);
      setMsg({ tone: "bad", text: `${part(from).label} and ${part(id).label} are not wired directly. ${HINTS[from]}` });
      sfx("error");
    }
    setFrom(null);
  };

  return (
    <div className="space-y-4">
      <div className="relative h-72 border border-rule bg-background/60 sm:h-80">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {REQUIRED.map(([a, b]) => {
            const on = links.includes(key(a, b));
            const A = part(a), B = part(b);
            return (
              <line key={a + b} x1={A.x} y1={A.y} x2={B.x} y2={B.y} vectorEffect="non-scaling-stroke"
                stroke={on ? "var(--primary)" : "currentColor"} strokeOpacity={on ? 1 : 0.07} strokeWidth={on ? 2.5 : 1}
                strokeDasharray={on ? undefined : "3 5"} />
            );
          })}
        </svg>
        {PARTS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={from === p.id}
            onClick={() => pickPart(p.id)}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={cn(
              "absolute w-[22%] min-w-[5.2rem] -translate-x-1/2 -translate-y-1/2 border bg-card px-1.5 py-2 text-center transition-colors",
              from === p.id ? "border-primary bg-primary text-primary-foreground" : "border-rule hover:border-primary",
            )}
          >
            <span className="block text-xs font-bold sm:text-sm">{p.label}</span>
            <span className={cn("hidden text-[10px] leading-tight sm:block", from === p.id ? "opacity-80" : "text-muted-foreground")}>{p.role}</span>
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between gap-4">
        <Feedback tone={msg.tone}>{msg.text}</Feedback>
        <p className="label-mono shrink-0 text-muted-foreground">{links.length}/{NEEDED.size} links</p>
      </div>
    </div>
  );
}
