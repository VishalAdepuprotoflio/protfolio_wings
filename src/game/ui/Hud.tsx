import { Link } from "@tanstack/react-router";
import {
  Box, Check, CircleHelp, Glasses, Layers, ListChecks, Lock, LogOut, Minus, Pause, Play, Plus, RotateCcw, RotateCw,
  ScanEye, Target, Volume2, VolumeX, X,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { sfx, useAudio } from "../audio";
import { resetCamera, rotateBy, zoomBy } from "../controls/camera";
import { MISSION_IDS, MISSIONS, missionForSector, rankFor, type MissionId } from "../engine/missions";
import { node } from "../engine/nav";
import { completion } from "../engine/progress";
import { canRun, runtime, useGame } from "../engine/store";
import { UNIT_IDS, UNITS, type UnitId } from "../engine/units";
import type { XRSupport } from "../xr/xr";
import { UNIT_ICONS } from "./icons";

const IconBtn = ({ label, children, active, ...rest }: { label: string; children: ReactNode; active?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    {...rest}
    className={cn(
      "flex h-9 w-9 shrink-0 items-center justify-center border border-rule bg-card text-foreground transition-colors hover:bg-accent",
      active && "border-primary bg-primary text-primary-foreground hover:bg-primary",
      rest.className,
    )}
  >
    {children}
  </button>
);

const STATUS_TEXT = { locked: "Locked", available: "Available", ready: "Objective ready", active: "In progress", complete: "Complete" } as const;

function TopBar({ xr, is3D }: { xr: XRSupport; is3D: boolean }) {
  const missions = useGame((s) => s.missions);
  const xp = useGame((s) => s.xp);
  const phase = useGame((s) => s.phase);
  const mode = useGame((s) => s.cameraMode);
  const setMode = useGame((s) => s.setCameraMode);
  const setPanel = useGame((s) => s.setPanel);
  const togglePause = useGame((s) => s.togglePause);
  const audioOn = useAudio((s) => s.enabled);
  const c = completion(missions);

  return (
    <header className="pointer-events-auto flex items-center gap-2 border-b border-rule bg-background/85 px-2 py-2 backdrop-blur-md sm:px-3">
      <div className="mr-1 hidden min-w-0 md:block">
        <p className="label-mono text-signal">Operation</p>
        <p className="truncate text-sm font-bold uppercase tracking-wider">Deep Signal</p>
      </div>
      <div className="min-w-0 flex-1 md:mx-4 md:max-w-sm">
        <div className="label-mono flex justify-between gap-2 text-muted-foreground">
          <span className="truncate">{c.done}/{c.total} missions · {c.percent}%</span>
          <span className="shrink-0 text-foreground">{xp} XP</span>
        </div>
        <div className="mt-1 h-1 bg-muted" role="progressbar" aria-label="Mission completion" aria-valuenow={c.percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-[width] duration-700" style={{ width: `${c.percent}%` }} />
        </div>
        <p className="label-mono mt-1 hidden truncate text-muted-foreground sm:block">Rank — {rankFor(xp)}</p>
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        {is3D && (
          <div role="radiogroup" aria-label="View" className="flex">
            <IconBtn label="Tactical view (isometric)" role="radio" aria-checked={mode === "tactical"} active={mode === "tactical"} onClick={() => setMode("tactical")}>
              <Layers className="h-4 w-4" aria-hidden />
            </IconBtn>
            <IconBtn label="Immersive view (close 3D)" role="radio" aria-checked={mode === "immersive"} active={mode === "immersive"} onClick={() => setMode("immersive")} className="-ml-px">
              <ScanEye className="h-4 w-4" aria-hidden />
            </IconBtn>
          </div>
        )}
        {is3D && (xr.vr || xr.ar) && (
          <IconBtn label="AR / VR mode" onClick={() => setPanel("xr")}><Glasses className="h-4 w-4" aria-hidden /></IconBtn>
        )}
        <IconBtn label="Missions" onClick={() => setPanel("missions")} className="lg:hidden"><ListChecks className="h-4 w-4" aria-hidden /></IconBtn>
        <IconBtn label={audioOn ? "Sound settings (on)" : "Sound settings (off)"} onClick={() => setPanel("audio")}>
          {audioOn ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
        </IconBtn>
        <IconBtn label="Controls and help" onClick={() => setPanel("help")}><CircleHelp className="h-4 w-4" aria-hidden /></IconBtn>
        <IconBtn label={phase === "paused" ? "Resume operation" : "Pause operation"} onClick={togglePause}>
          {phase === "paused" ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </IconBtn>
        <Link to="/" aria-label="Exit to Direct Mode" title="Exit to Direct Mode"
          className="flex h-9 shrink-0 items-center gap-2 border border-rule bg-card px-2.5 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-accent">
          <LogOut className="h-4 w-4" aria-hidden /><span className="hidden xl:inline">Direct Mode</span>
        </Link>
      </div>
    </header>
  );
}

export function MissionList({ onPick }: { onPick?: () => void }) {
  const missions = useGame((s) => s.missions);
  const selection = useGame((s) => s.selection);
  return (
    <ol className="space-y-1">
      {MISSION_IDS.map((id) => {
        const m = MISSIONS[id];
        const st = missions[id];
        const on = selection?.kind === "sector" && selection.id === m.sector;
        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => {
                const g = useGame.getState();
                g.select({ kind: "sector", id: m.sector });
                runtime.focus = { ...node(m.sector) };
                sfx("ui");
                onPick?.();
              }}
              className={cn(
                "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 border px-2.5 py-2 text-left transition-colors hover:bg-accent",
                on ? "border-primary" : "border-transparent",
                st === "locked" && "opacity-55",
              )}
            >
              <span className="h-2.5 w-2.5 rotate-45" style={{ backgroundColor: st === "complete" ? m.color : "transparent", outline: `1.5px solid ${m.color}` }} aria-hidden />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{String(m.index).padStart(2, "0")} {m.title}</span>
                <span className="label-mono block truncate text-muted-foreground">{STATUS_TEXT[st]}</span>
              </span>
              {st === "complete" ? <Check className="h-4 w-4 text-signal" aria-hidden /> : st === "locked" ? <Lock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden /> : st === "ready" ? <Target className="h-4 w-4 text-primary" aria-hidden /> : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SquadBar() {
  const selected = useGame((s) => s.selectedUnit);
  const status = useGame((s) => s.unitStatus);
  return (
    <div role="toolbar" aria-label="Squad" className="pointer-events-auto flex gap-1 border border-rule bg-background/85 p-1 backdrop-blur-md">
      {UNIT_IDS.map((id) => {
        const u = UNITS[id];
        const Icon = UNIT_ICONS[id];
        const on = selected === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            aria-label={`${u.name}, ${status[id]}. Key ${u.index}`}
            onClick={() => { useGame.getState().selectUnit(on ? null : id); sfx("select"); }}
            onDoubleClick={() => { runtime.focus = { ...runtime.units[id].pos }; }}
            className={cn("relative flex w-[3.7rem] flex-col items-center gap-1 border px-1 py-1.5 transition-colors sm:w-24", on ? "border-transparent text-background" : "border-transparent hover:bg-accent")}
            style={on ? { backgroundColor: u.color } : undefined}
          >
            <span className="label-mono absolute left-1 top-0.5 hidden opacity-70 sm:block">{u.index}</span>
            <Icon className="h-5 w-5" style={on ? undefined : { color: u.color }} aria-hidden />
            <span className="w-full truncate text-center text-[11px] font-bold leading-none">{u.name}</span>
            <span className={cn("h-0.5 w-6", status[id] === "moving" ? "animate-pulse bg-current" : status[id] === "on-site" ? "bg-current" : "bg-current opacity-20")} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

const Action = ({ children, primary, ...rest }: { children: ReactNode; primary?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...rest}
    className={cn("flex w-full items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-40",
      primary ? "bg-primary text-primary-foreground" : "border border-rule hover:bg-accent")}>
    {children}
  </button>
);

function ContextPanel() {
  const unitId = useGame((s) => s.selectedUnit);
  const selection = useGame((s) => s.selection);
  const missions = useGame((s) => s.missions);
  const status = useGame((s) => s.unitStatus);
  const g = useGame.getState;

  const begin = (id: MissionId) => { if (g().openMission(id)) sfx("ui"); };

  if (selection?.kind === "sector" || selection?.kind === "vault") {
    const m = selection.kind === "sector" ? missionForSector(selection.id) : MISSIONS.archives;
    const st = missions[m.id];
    const need: UnitId | null = m.unit === "any" ? unitId ?? "builder" : m.unit;
    return (
      <Shell title={selection.kind === "vault" ? "Record vault" : m.division} kicker={`Mission ${String(m.index).padStart(2, "0")} · ${STATUS_TEXT[st]}`} color={m.color} onClose={() => g().select(null)}>
        <p className="text-sm font-bold">{m.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{m.objective}</p>
        <p className="label-mono mt-3 text-muted-foreground">Needs — {m.unit === "any" ? "any unit" : UNITS[m.unit].name}</p>
        <div className="mt-3 space-y-1.5">
          {(st === "ready" || st === "active") && <Action primary onClick={() => begin(m.id)}>{st === "active" ? "Continue objective" : "Begin objective"}</Action>}
          {st !== "complete" && st !== "locked" && need && (
            <Action onClick={() => {
              g().selectUnit(need);
              const ok = selection.kind === "vault" ? !!g().moveUnit("archivist", node(selection.id)) : g().deploy(need, m.id);
              if (ok) sfx("move");
            }}>
              Send {UNITS[selection.kind === "vault" ? "archivist" : need].name}
            </Action>
          )}
          {st === "locked" && <p className="text-xs text-muted-foreground">Opens after {m.requires} completed missions.</p>}
          {st === "complete" && <p className="flex items-center gap-1.5 text-xs font-bold text-signal"><Check className="h-3.5 w-3.5" aria-hidden /> Sector secured</p>}
        </div>
      </Shell>
    );
  }

  if (unitId) {
    const u = UNITS[unitId];
    const Icon = UNIT_ICONS[unitId];
    const compatible = MISSION_IDS.filter((id) => canRun(unitId, id) && MISSIONS[id].unit !== "any");
    const own = compatible[0];
    const ownStatus = own ? missions[own] : null;
    const contactOpen = missions.contact !== "locked" && missions.contact !== "complete";
    return (
      <Shell title={u.name} kicker={`Unit 0${u.index} · ${status[unitId] === "on-site" ? "On site" : status[unitId] === "moving" ? "Moving" : "Idle"}`} color={u.color} onClose={() => g().selectUnit(null)}
        icon={<Icon className="h-5 w-5" aria-hidden />}>
        <p className="text-sm">{u.role}. {u.ability}.</p>
        <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted-foreground">{u.skills.join(" · ")}</p>
        <div className="mt-3 space-y-1.5">
          {own && (ownStatus === "ready" || ownStatus === "active") && status[unitId] === "on-site" && (
            <Action primary onClick={() => begin(own)}>{ownStatus === "active" ? "Continue objective" : "Begin objective"} ⏎</Action>
          )}
          {own && ownStatus !== "complete" && status[unitId] !== "on-site" && (
            <Action primary={ownStatus === "available"} onClick={() => { if (g().deploy(unitId, own)) sfx("move"); }}>
              Deploy to {MISSIONS[own].division.replace(" Division", "")}
            </Action>
          )}
          {contactOpen && (missions.contact === "ready" || missions.contact === "active" ? (
            <Action onClick={() => begin("contact")}>Open uplink objective</Action>
          ) : (
            <Action onClick={() => { if (g().deploy(unitId, "contact")) sfx("move"); }}>Deploy to Communications</Action>
          ))}
          <Action onClick={() => { runtime.focus = { ...runtime.units[unitId].pos }; }}>Focus camera</Action>
        </div>
        <p className="mt-3 hidden text-[11px] text-muted-foreground lg:block">Right-click the map to move. Double-click the unit to focus.</p>
        <p className="mt-3 text-[11px] text-muted-foreground lg:hidden">Tap the map to move this unit.</p>
      </Shell>
    );
  }
  return null;
}

function Shell({ title, kicker, color, icon, onClose, children }: { title: string; kicker: string; color: string; icon?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <section aria-label={title} className="pointer-events-auto max-h-[46vh] w-full overflow-y-auto border border-rule bg-card p-3 backdrop-blur-md sm:w-72 lg:max-h-none">
      <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 border-b border-rule pb-2">
        <div className="flex min-w-0 items-center gap-2.5">
          {icon && <span className="flex h-9 w-9 shrink-0 items-center justify-center text-background" style={{ backgroundColor: color }}>{icon}</span>}
          <div className="min-w-0">
            <p className="label-mono truncate" style={{ color }}>{kicker}</p>
            <h2 className="truncate text-base font-bold">{title}</h2>
          </div>
        </div>
        <button type="button" aria-label="Close panel" onClick={onClose} className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {children}
    </section>
  );
}

function CameraPad() {
  return (
    <div className="pointer-events-auto flex gap-1 lg:flex-col" role="group" aria-label="Camera">
      <IconBtn label="Rotate left (Q)" onClick={() => rotateBy(-Math.PI / 6)}><RotateCcw className="h-4 w-4" aria-hidden /></IconBtn>
      <IconBtn label="Rotate right (E)" onClick={() => rotateBy(Math.PI / 6)}><RotateCw className="h-4 w-4" aria-hidden /></IconBtn>
      <IconBtn label="Zoom in (+)" onClick={() => zoomBy(0.8)}><Plus className="h-4 w-4" aria-hidden /></IconBtn>
      <IconBtn label="Zoom out (-)" onClick={() => zoomBy(1.25)}><Minus className="h-4 w-4" aria-hidden /></IconBtn>
      <IconBtn label="Recentre camera" onClick={resetCamera}><Box className="h-4 w-4" aria-hidden /></IconBtn>
    </div>
  );
}

function Notice() {
  const notice = useGame((s) => s.notice);
  return (
    <div aria-live="polite" className="pointer-events-none flex min-h-7 justify-center">
      {notice && (
        <p key={notice.id} className="animate-[scan-in_0.3s_ease-out] border border-rule bg-background/90 px-3 py-1.5 text-center text-xs font-medium backdrop-blur-md">
          {notice.text}
        </p>
      )}
    </div>
  );
}

export function Hud({ xr, is3D }: { xr: XRSupport; is3D: boolean }) {
  const paused = useGame((s) => s.phase === "paused");
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
      <TopBar xr={xr} is3D={is3D} />
      <div className="relative flex min-h-0 flex-1">
        <aside aria-label="Missions" className="pointer-events-auto m-3 hidden w-64 self-start border border-rule bg-background/80 p-2 backdrop-blur-md lg:block">
          <p className="label-mono mb-1.5 px-2.5 pt-1 text-muted-foreground">Missions</p>
          <MissionList />
        </aside>
        <div className="ml-auto hidden flex-col items-end gap-3 p-3 lg:flex">
          <ContextPanel />
          {is3D && <div className="mt-auto"><CameraPad /></div>}
        </div>
        {paused && (
          <p className="label-mono absolute left-1/2 top-4 -translate-x-1/2 border border-primary bg-background/90 px-3 py-1.5 text-primary">Paused — Space to resume</p>
        )}
      </div>
      <div className="flex flex-col items-center gap-2 p-2 sm:p-3">
        <div className="flex w-full flex-col items-stretch gap-2 lg:hidden">
          <ContextPanel />
          {is3D && <div className="flex justify-center"><CameraPad /></div>}
        </div>
        <Notice />
        <SquadBar />
      </div>
      <div id="game-hover-label" aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap border border-rule bg-background/95 px-2 py-1 font-mono text-[11px] opacity-0 transition-opacity duration-100" />
    </div>
  );
}
