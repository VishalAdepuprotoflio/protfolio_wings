import { ChevronLeft, ChevronRight, Play, SkipForward, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useGame } from "../engine/store";

export const TOUR_KEY = "vishal-exe.deep-signal.tour.v1";

type Step = {
  title: string;
  body: string;
  note?: string;
};

function buildSteps(isTouch: boolean): Step[] {
  return [
    {
      title: "Welcome to Operation: Deep Signal",
      body: "Your goal is to recover Adepu Vishal’s profile by completing 6 short missions across 6 sectors. Each mission unlocks a real part of the record.",
      note: "You can replay this guide anytime from the Help (?) panel.",
    },
    {
      title: "1. Select a unit",
      body: isTouch
        ? "Use the squad bar at the bottom to pick a specialist. Each unit has a role and a matching sector mission."
        : "Use the squad bar at the bottom (or press keys 1–5) to select a specialist. Each unit has a role and a matching sector mission.",
      note: "Builder, Sentinel, Deployer, Analyst, Archivist — the right unit matters for each mission.",
    },
    {
      title: "2. Move or deploy",
      body: isTouch
        ? "Tap the map to move the selected unit. Tap a sector to inspect/deploy. Units travel only along the lit routes."
        : "Right-click the map to move the selected unit. Left-click a sector/vault to inspect it, then use the panel action to deploy. Units travel only along lit routes.",
      note: "Off-route ground is blocked — orders snap to the nearest route.",
    },
    {
      title: "3. Start the objective",
      body: isTouch
        ? "When a unit reaches its sector and is ready, tap “Begin objective” in the context panel."
        : "When a unit reaches its sector and is ready, click “Begin objective” in the context panel (or press Enter when ready).",
      note: "The context panel appears on the right (desktop) or above the squad bar (mobile).",
    },
    {
      title: "4. Complete missions & recover the record",
      body: "Solve the short challenge inside each mission. After completion you’ll see a debrief with the unlocked record, XP, and rank progress.",
      note: "Contact Extraction unlocks after 2 completed missions. Archives is completed by visiting all 3 record vaults.",
    },
    {
      title: "5. Camera & help",
      body: isTouch
        ? "Drag to pan and pinch to zoom. Use the on-screen camera buttons to rotate/zoom/recentre."
        : "Drag to pan, use the mouse wheel to zoom, Q/E to rotate, and W/A/S/D or arrows to move the camera. Use + / − to zoom and the camera buttons to recentre.",
      note: "Need a reminder? Open Help (?). You can also pause with the pause button / Space.",
    },
  ];
}

export function GameTour({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const phase = useGame((s) => s.phase);
  const activeMission = useGame((s) => s.activeMission);
  const debrief = useGame((s) => s.debrief);
  const panel = useGame((s) => s.panel);
  const isTouch = useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);
  const steps = useMemo(() => buildSteps(isTouch), [isTouch]);
  const step = steps[index] ?? steps[0];
  const total = steps.length;

  useEffect(() => {
    if (!playing) return undefined;
    if (index >= total - 1) {
      setPlaying(false);
      return undefined;
    }
    const t = window.setTimeout(() => setIndex((i) => Math.min(total - 1, i + 1)), 4200);
    return () => window.clearTimeout(t);
  }, [playing, index, total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const finish = () => {
    try {
      window.localStorage.setItem(TOUR_KEY, "1");
    } catch {
      /* ignore */
    }
    onClose();
  };

  const next = () => {
    setPlaying(false);
    if (index >= total - 1) finish();
    else setIndex((i) => i + 1);
  };
  const back = () => {
    setPlaying(false);
    setIndex((i) => Math.max(0, i - 1));
  };

  // Don't show tour while blocking dialogs/menus are active.
  if (phase === "paused" || phase === "briefing" || activeMission || debrief || panel) return null;
  if (!step) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center px-3 sm:top-20 sm:px-4">
      <div
        role="dialog"
        aria-label="Guided tour"
        aria-live="polite"
        className="pointer-events-auto w-full max-w-xl border border-primary/60 bg-card/96 p-4 shadow-[0_0_0_1px_rgba(127,227,240,0.15)] backdrop-blur-md"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="label-mono text-signal">Guided tour · {index + 1}/{total}</p>
            <h2 className="mt-1 text-base font-bold uppercase tracking-wide">{step.title}</h2>
          </div>
          <button
            type="button"
            aria-label="Close tour"
            onClick={finish}
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-rule text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">{step.body}</p>
        {step.note && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{step.note}</p>}

        <div className="mt-4 flex items-center gap-1.5" aria-label="Tour progress">
          {steps.map((_, i) => (
            <span
              key={i}
              className={cn("h-1.5 flex-1 rounded-full", i === index ? "bg-primary" : i < index ? "bg-signal/60" : "bg-muted")}
              aria-hidden
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={finish}
              className="border border-rule px-3 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              Skip tour
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={cn(
                "flex items-center gap-2 border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors",
                playing ? "border-primary bg-primary/15 text-primary" : "border-rule hover:bg-accent",
              )}
              aria-pressed={playing}
            >
              {playing ? <SkipForward className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
              {playing ? "Skip demo" : "Play demo"}
            </button>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={back}
              disabled={index === 0}
              className="flex items-center gap-1 border border-rule px-3 py-2 text-xs font-bold uppercase tracking-wider hover:bg-accent disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden /> Back
            </button>
            <button
              type="button"
              onClick={next}
              className="flex items-center gap-1 bg-primary px-3 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground"
            >
              {index >= total - 1 ? "Start playing" : "Next"} <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function shouldShowTour(): boolean {
  try {
    return window.localStorage.getItem(TOUR_KEY) !== "1";
  } catch {
    return false;
  }
}
