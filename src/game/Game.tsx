import { Link } from "@tanstack/react-router";
import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { disposeAudio, sfx } from "./audio";
import { bindKeys } from "./controls/keys";
import { loadSave, writeSave } from "./engine/progress";
import { useGame } from "./engine/store";
import { Dialogs } from "./ui/Dialogs";
import { GameTour, shouldShowTour, TOUR_KEY } from "./ui/GameTour";
import { Hud } from "./ui/Hud";
import Tactical2D from "./world/Tactical2D";
import { useXRSupport } from "./xr/xr";

const Scene = lazy(() => import("./world/Scene"));

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFail();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}
function pickQuality(): "high" | "low" {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  const small = window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 600;
  return weak || small ? "low" : "high";
}

export default function Game() {
  const [view, setView] = useState<"3d" | "2d" | null>(null);
  const [failed, setFailed] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const phase = useGame((s) => s.phase);
  const quality = useGame((s) => s.quality);
  const xr = useXRSupport();

  useEffect(() => {
    const g = useGame.getState();
    g.hydrate(loadSave());
    g.setQuality(pickQuality());
    const force2d = new URLSearchParams(window.location.search).get("view") === "2d";
    setView(!force2d && hasWebGL() ? "3d" : "2d");

    const unbind = bindKeys();
    const save = () => {
      const s = useGame.getState();
      if (s.started) writeSave(s.snapshot());
    };
    const unsub = useGame.subscribe((s, p) => {
      if (s.missions !== p.missions || s.xp !== p.xp || s.vaults !== p.vaults || s.unitStatus !== p.unitStatus || s.cameraMode !== p.cameraMode || s.started !== p.started) save();
      if (s.debrief && s.debrief !== p.debrief) sfx("complete");
      else if (s.unitStatus !== p.unitStatus && Object.entries(s.unitStatus).some(([k, v]) => v === "on-site" && p.unitStatus[k as keyof typeof p.unitStatus] !== "on-site")) sfx("arrive");
      // First-time users: show the guided tour once the briefing is dismissed.
      if (p.phase === "briefing" && (s.phase === "ready" || s.phase === "active") && shouldShowTour()) {
        setTourOpen(true);
      }
    });
    const onReplayTour = () => {
      try { window.localStorage.removeItem(TOUR_KEY); } catch { /* ignore */ }
      setTourOpen(true);
    };
    window.addEventListener("vishal-exe:replay-tour", onReplayTour);
    window.addEventListener("pagehide", save);
    return () => {
      save();
      unbind();
      unsub();
      window.removeEventListener("vishal-exe:replay-tour", onReplayTour);
      window.removeEventListener("pagehide", save);
      disposeAudio();
    };
  }, []);

  const onReady = useCallback(() => useGame.getState().sceneReady(), []);
  const onFail = useCallback(() => {
    setFailed(true);
    setView("2d");
  }, []);

  return (
    <div className="game-root fixed inset-0 select-none overflow-hidden" {...(phase !== "initializing" ? { "data-scene-ready": "" } : {})}>
      {view === "3d" && (
        <SceneBoundary onFail={onFail}>
          <Suspense fallback={null}>
            <Scene quality={quality} onReady={onReady} onFail={onFail} />
          </Suspense>
        </SceneBoundary>
      )}
      {view === "2d" && <Tactical2D onReady={onReady} />}

      {phase === "initializing" ? (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-background p-6 text-center" role="status">
          <p className="label-mono text-signal">Operation: Deep Signal</p>
          <p className="text-lg font-bold uppercase tracking-widest">Establishing uplink…</p>
          <div className="h-px w-48 overflow-hidden bg-muted"><div className="h-full w-1/3 animate-pulse bg-primary" /></div>
          <Link to="/" className="text-xs text-muted-foreground underline underline-offset-4">Skip to Direct Mode</Link>
        </div>
      ) : (
        <>
          <Hud xr={xr} is3D={view === "3d"} />
          <Dialogs xr={xr} />
          {tourOpen && phase !== "briefing" && (
            <GameTour onClose={() => setTourOpen(false)} />
          )}
          {view === "2d" && (
            <p className="label-mono pointer-events-none absolute bottom-24 left-3 z-10 max-w-[60%] text-muted-foreground">
              {failed ? "3D view stopped — continuing on the 2D tactical map." : "2D tactical map (3D is unavailable on this device)."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
