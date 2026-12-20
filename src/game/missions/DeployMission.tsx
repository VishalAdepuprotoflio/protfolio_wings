// Mission 03 — put the deployment stages in order.
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { sfx } from "../audio";
import { Feedback, type MissionProps } from "./shared";

const STAGES = [
  { id: "app", label: "Application", note: "Build the application" },
  { id: "container", label: "Container", note: "Package it as a Docker image" },
  { id: "env", label: "Deployment environment", note: "Run the container on AWS EC2" },
  { id: "verify", label: "Verification", note: "Check the running application" },
] as const;
const SHELF = [2, 0, 3, 1] as const; // fixed, deliberately out of order

export function DeployMission({ onComplete }: MissionProps) {
  const [placed, setPlaced] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [bad, setBad] = useState<string | null>(null);

  useEffect(() => {
    if (!(placed === STAGES.length)) return undefined;
    const t = window.setTimeout(() => onComplete(mistakes), 900);
    return () => window.clearTimeout(t);
  }, [placed, mistakes, onComplete]);

  const choose = (idx: number) => {
    const stage = STAGES[idx];
    if (!stage || idx < placed) return;
    if (idx === placed) {
      setPlaced(placed + 1);
      setBad(null);
      sfx("arrive");
    } else {
      setMistakes((m) => m + 1);
      setBad(stage.label);
      sfx("error");
    }
  };
  const want = STAGES[placed];

  return (
    <div className="space-y-5">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Pipeline">
        {STAGES.map((s, i) => (
          <li key={s.id} className={cn("relative flex min-h-24 flex-col justify-between border p-3", i < placed ? "border-primary bg-primary/10" : "border-dashed border-rule")}>
            <span className="label-mono text-muted-foreground">Stage {i + 1}</span>
            {i < placed ? (
              <span>
                <span className="block text-sm font-bold">{s.label}</span>
                <span className="block text-xs text-muted-foreground">{s.note}</span>
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">{i === placed ? "Next — choose below" : "Empty"}</span>
            )}
            {i < STAGES.length - 1 && <ArrowRight aria-hidden className="absolute -right-2.5 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 bg-card text-muted-foreground sm:block" />}
          </li>
        ))}
      </ol>
      <div>
        <p className="label-mono mb-2 text-muted-foreground">Available stages</p>
        <div className="flex flex-wrap gap-2">
          {SHELF.map((idx) => {
            const s = STAGES[idx];
            return (
              <button key={s.id} type="button" disabled={idx < placed} onClick={() => choose(idx)}
                className="border border-rule px-3 py-2 text-sm font-medium transition-colors hover:border-primary disabled:opacity-25">
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
      {bad ? (
        <Feedback tone="bad">{bad} cannot come yet — {want ? `stage ${placed + 1} is where you ${want.note.toLowerCase()}.` : ""}</Feedback>
      ) : (
        <Feedback tone={placed === STAGES.length ? "ok" : "info"}>
          {placed === STAGES.length ? "Pipeline verified. Deployment complete." : "Choose the stages in the order a build travels from code to a running system."}
        </Feedback>
      )}
    </div>
  );
}
