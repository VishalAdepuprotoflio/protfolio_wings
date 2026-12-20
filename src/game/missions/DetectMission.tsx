// Mission 04 — triage simulated network events into KDD-style traffic classes.
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { sfx } from "../audio";
import { type MissionProps } from "./shared";

const CLASSES = ["Normal", "DoS", "Probe", "R2L"] as const;
const EVENTS = [
  { text: "One source sends ~10,000 SYN packets per second to port 80; no handshake completes.", answer: 1, why: "A flood that exhausts the service: denial of service." },
  { text: "A host connects to ports 1–1024 on one server, in order, within two seconds.", answer: 2, why: "Sweeping ports to map what is exposed: probing." },
  { text: "HTTP GET /index.html, 200 OK, 4 KB transferred, one short session.", answer: 0, why: "An ordinary page request." },
  { text: "40 failed FTP logins from a remote host, then one successful login.", answer: 3, why: "Password guessing to gain access from outside: remote-to-local." },
  { text: "A DNS lookup followed by a two-minute HTTPS session with typical byte counts.", answer: 0, why: "Ordinary browsing." },
] as const;

export function DetectMission({ onComplete }: MissionProps) {
  const [solved, setSolved] = useState<boolean[]>(EVENTS.map(() => false));
  const [wrong, setWrong] = useState<Record<string, true>>({});
  const [mistakes, setMistakes] = useState(0);
  const done = solved.filter(Boolean).length;

  useEffect(() => {
    if (!(done === EVENTS.length)) return undefined;
    const t = window.setTimeout(() => onComplete(mistakes), 1100);
    return () => window.clearTimeout(t);
  }, [done, mistakes, onComplete]);

  const classify = (row: number, c: number) => {
    const ev = EVENTS[row];
    if (!ev || solved[row]) return;
    if (ev.answer === c) {
      setSolved((s) => s.map((v, i) => (i === row ? true : v)));
      sfx("arrive");
    } else {
      setWrong((w) => ({ ...w, [`${row}-${c}`]: true }));
      setMistakes((m) => m + 1);
      sfx("error");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Label each event. These are simulated samples, not live traffic.</p>
        <p className="label-mono shrink-0 text-muted-foreground">{done}/{EVENTS.length}</p>
      </div>
      <ul className="divide-y divide-rule border border-rule">
        {EVENTS.map((ev, row) => (
          <li key={ev.text} className={cn("grid gap-2 p-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center", solved[row] && "bg-signal/10")}>
            <div className="min-w-0">
              <p className="font-mono text-xs leading-relaxed">
                <span className="text-muted-foreground">EVT-{String(row + 1).padStart(2, "0")}</span> {ev.text}
              </p>
              {solved[row] && <p className="mt-1 text-xs text-signal">{CLASSES[ev.answer]} — {ev.why}</p>}
            </div>
            <div className="flex gap-1" role="group" aria-label={`Classify event ${row + 1}`}>
              {CLASSES.map((c, ci) => {
                const isWrong = wrong[`${row}-${ci}`];
                const right = solved[row] && ev.answer === ci;
                return (
                  <button key={c} type="button" disabled={solved[row] || isWrong} onClick={() => classify(row, ci)}
                    className={cn(
                      "min-w-14 border border-rule px-2 py-1.5 text-xs font-bold transition-colors hover:border-primary disabled:hover:border-rule",
                      right && "border-signal bg-signal text-background",
                      isWrong && "border-destructive text-destructive line-through",
                      solved[row] && !right && "opacity-25",
                    )}>
                    {c}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
