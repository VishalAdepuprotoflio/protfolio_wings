import { Link } from "@tanstack/react-router";
import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { certifications, configuredLinks, education, experience, profile, projects } from "@/data/profile";
import { cn } from "@/lib/utils";
import { Portrait } from "@/profile/Portrait";
import { sfx, syncAudio, useAudio } from "../audio";
import { MISSIONS, rankFor, XP_CLEAN_BONUS, XP_PER_MISSION, type MissionId } from "../engine/missions";
import { clearSave, completion } from "../engine/progress";
import { useGame } from "../engine/store";
import { UNIT_IDS, UNITS } from "../engine/units";
import { ArchivesMission } from "../missions/ArchivesMission";
import { BuildMission } from "../missions/BuildMission";
import { ContactMission } from "../missions/ContactMission";
import { DeployMission } from "../missions/DeployMission";
import { DetectMission } from "../missions/DetectMission";
import { SecureMission } from "../missions/SecureMission";
import { xrStore, type XRSupport } from "../xr/xr";
import { MissionList } from "./Hud";
import { UNIT_ICONS } from "./icons";

function Dialog({ title, kicker, onClose, children, wide, color }: { title: string; kicker?: string; onClose?: () => void; children: ReactNode; wide?: boolean; color?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center bg-background/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className={cn("max-h-[92svh] w-full overflow-y-auto border border-rule bg-card p-4 outline-hidden sm:p-6", wide ? "sm:max-w-3xl" : "sm:max-w-xl")}>
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b border-rule pb-3">
          <div className="min-w-0">
            {kicker && <p className="label-mono mb-1" style={{ color: color ?? "var(--signal)" }}>{kicker}</p>}
            <h2 className="text-xl font-bold uppercase tracking-wide sm:text-2xl">{title}</h2>
          </div>
          {onClose && (
            <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 items-center justify-center border border-rule hover:bg-accent">
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

const Btn = ({ children, primary, ...rest }: { children: ReactNode; primary?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...rest}
    className={cn("px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-40", primary ? "bg-primary text-primary-foreground" : "border border-rule hover:bg-accent", rest.className)}>
    {children}
  </button>
);

const coarse = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

function ControlsList() {
  const rows: [string, string][] = coarse()
    ? [
      ["Tap a unit", "Select it"], ["Tap the map", "Move the selected unit there"], ["Tap a sector", "Deploy the selected unit and inspect it"],
      ["Drag", "Move the camera"], ["Pinch", "Zoom"], ["On-screen buttons", "Rotate, zoom, recentre"], ["Squad bar", "Select units"],
    ]
    : [
      ["Left click", "Select a unit, sector or vault"], ["Right click", "Move the selected unit"], ["Left drag", "Pan the camera"],
      ["Mouse wheel", "Zoom"], ["Double click unit", "Focus camera on it"], ["W A S D / arrows", "Move camera"], ["Q / E", "Rotate camera"],
      ["+ / −", "Zoom"], ["1 – 5", "Select Builder, Sentinel, Deployer, Analyst, Archivist"], ["Enter", "Begin the ready objective"],
      ["Space", "Pause / resume"], ["Esc", "Close panel / pause"],
    ];
  return (
    <dl className="grid grid-cols-[9.5rem_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-mono text-xs text-primary">{k}</dt>
          <dd className="text-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Briefing() {
  const started = useGame((s) => s.started);
  const missions = useGame((s) => s.missions);
  const xp = useGame((s) => s.xp);
  const c = completion(missions);
  return (
    <Dialog title="Operation: Deep Signal" kicker={started ? "Operation in progress" : "Commander briefing"} wide>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            An unknown signal has been detected across this world. Six sectors each hold part of the engineering
            profile behind <strong>VISHAL Adepu</strong>. You command five specialists — send the right one to each
            sector and complete its objective to recover the record.
          </p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {UNIT_IDS.map((id) => {
              const Icon = UNIT_ICONS[id];
              return (
                <li key={id} className="flex items-center gap-2 text-xs">
                  <Icon className="h-4 w-4 shrink-0" style={{ color: UNITS[id].color }} aria-hidden />
                  <span><strong>{UNITS[id].name}</strong> <span className="text-muted-foreground">— {UNITS[id].ability.toLowerCase()}</span></span>
                </li>
              );
            })}
          </ul>
          {started && <p className="label-mono text-primary">Saved progress — {c.done}/{c.total} missions · {xp} XP · {rankFor(xp)}</p>}
        </div>
        <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-3 border border-rule p-2 sm:block sm:space-y-2">
          <Portrait className="aspect-[3/4] w-full" caption={false} />
          <div>
            <p className="label-mono text-muted-foreground">Signal origin</p>
            <p className="text-sm font-bold">{profile.name}</p>
            <p className="text-xs text-muted-foreground">{profile.location}</p>
          </div>
        </div>
      </div>
      <details className="mt-4 border border-rule p-3">
        <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider">Controls</summary>
        <div className="mt-3"><ControlsList /></div>
      </details>
      <div className="mt-5 flex flex-wrap gap-2">
        <Btn primary autoFocus onClick={() => { useGame.getState().begin(); sfx("ui"); }}>{started ? "Resume operation" : "Begin operation"}</Btn>
        <Link to="/" className="border border-rule px-4 py-3 text-xs font-bold uppercase tracking-wider hover:bg-accent">Skip to Direct Mode</Link>
      </div>
    </Dialog>
  );
}

function MissionDialog({ id }: { id: MissionId }) {
  const m = MISSIONS[id];
  const run = useGame((s) => s.missionRun);
  const close = useGame((s) => s.closeMission);
  const complete = (mistakes: number) => useGame.getState().completeMission(id, mistakes);
  const body = {
    build: <BuildMission key={run} onComplete={complete} />,
    secure: <SecureMission key={run} onComplete={complete} />,
    deploy: <DeployMission key={run} onComplete={complete} />,
    detect: <DetectMission key={run} onComplete={complete} />,
    archives: <ArchivesMission key={run} />,
    contact: <ContactMission key={run} onComplete={complete} />,
  }[id];
  return (
    <Dialog title={m.title} kicker={`Mission ${String(m.index).padStart(2, "0")} · ${m.division}`} color={m.color} onClose={close} wide>
      <p className="mb-4 text-sm text-muted-foreground">{m.objective}</p>
      {body}
      <div className="mt-5 flex flex-wrap gap-2 border-t border-rule pt-4">
        <Btn onClick={() => useGame.getState().restartMission(id)}>Restart mission</Btn>
        <Btn onClick={close}>Back to map</Btn>
      </div>
    </Dialog>
  );
}

const Tags = ({ items }: { items: readonly string[] }) => (
  <ul className="mt-3 flex flex-wrap gap-1.5">
    {items.map((s) => <li key={s} className="border border-rule px-2 py-1 font-mono text-[11px]">{s}</li>)}
  </ul>
);

function Reveal({ id }: { id: MissionId }) {
  const ott = projects[0];
  const nids = projects[3];
  const job = experience[0];
  switch (id) {
    case "build":
      return ott ? (<><h3 className="text-lg font-bold">{ott.title}</h3><p className="mt-1 text-sm text-muted-foreground">{ott.description}</p><Tags items={ott.stack} /></>) : null;
    case "secure":
      return job ? (
        <>
          <h3 className="text-lg font-bold">{job.role} — {job.company}</h3>
          <p className="text-xs text-muted-foreground">{job.when}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <Tags items={job.tools} />
        </>
      ) : null;
    case "deploy":
      return (
        <>
          <h3 className="text-lg font-bold">{ott?.title} — deployment</h3>
          <p className="mt-1 text-sm text-muted-foreground">The application is containerised with Docker and deployed on an AWS EC2 instance, with the source managed in Git and GitHub.</p>
          <Tags items={["AWS EC2", "Docker", "Git", "GitHub"]} />
        </>
      );
    case "detect":
      return nids ? (<><h3 className="text-lg font-bold">{nids.title}</h3><p className="mt-1 text-sm text-muted-foreground">{nids.description}</p><Tags items={nids.stack} /></>) : null;
    case "archives":
      return (
        <ul className="space-y-3 text-sm">
          {education.map((e) => (
            <li key={e.degree}><p className="font-bold">{e.degree} — {e.when}{e.detail ? ` · ${e.detail}` : ""}</p><p className="text-muted-foreground">{e.school}</p></li>
          ))}
          {job && <li><p className="font-bold">{job.role} — {job.company}</p><p className="text-muted-foreground">{job.when} · 12 vulnerability assessments</p></li>}
          {certifications.map((c) => <li key={c.title}><p className="font-bold">{c.title}</p><p className="text-muted-foreground">{c.issuer}</p></li>)}
        </ul>
      );
    case "contact":
      return (
        <>
          <h3 className="text-lg font-bold">{profile.name}</h3>
          <p className="text-sm text-muted-foreground">{profile.location}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {configuredLinks().map((l) => (
              <a key={l.id} href={l.href} {...(l.id === "email" ? {} : { target: "_blank", rel: "noreferrer" })}
                className="flex items-center justify-between gap-2 border border-rule px-3 py-2.5 text-sm font-bold hover:bg-accent">
                <span className="truncate">{l.id === "email" ? profile.email : l.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
              </a>
            ))}
          </div>
        </>
      );
  }
}

function Debrief({ id }: { id: MissionId }) {
  const m = MISSIONS[id];
  const award = useGame((s) => s.lastAward);
  const xp = useGame((s) => s.xp);
  const missions = useGame((s) => s.missions);
  const close = useGame((s) => s.closeDebrief);
  const c = completion(missions);
  const all = c.done === c.total;
  return (
    <Dialog title="Mission debrief" kicker={`${m.title} — complete`} color={m.color} onClose={close}>
      <div className="mb-4 grid grid-cols-3 divide-x divide-rule border border-rule text-center">
        <div className="p-2.5"><p className="text-lg font-bold text-primary">+{award}</p><p className="label-mono text-muted-foreground">XP{award > XP_PER_MISSION ? ` (clean +${XP_CLEAN_BONUS})` : ""}</p></div>
        <div className="p-2.5"><p className="text-lg font-bold">{c.done}/{c.total}</p><p className="label-mono text-muted-foreground">Missions</p></div>
        <div className="p-2.5"><p className="truncate text-sm font-bold leading-7">{rankFor(xp)}</p><p className="label-mono text-muted-foreground">Rank · {xp} XP</p></div>
      </div>
      <p className="label-mono mb-2 text-muted-foreground">Recovered record</p>
      <div className="border-l-2 pl-4" style={{ borderColor: m.color }}><Reveal id={id} /></div>
      {all && <p className="mt-4 text-sm font-bold text-signal">All six sectors secured. The full profile is recovered.</p>}
      {id !== "contact" && c.done === MISSIONS.contact.requires && <p className="mt-4 text-sm text-primary">Communications Division is now open — any unit can run Contact Extraction.</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Btn primary autoFocus onClick={close}>{all ? "Keep exploring" : "Continue operation"}</Btn>
        {all && <Link to="/" className="border border-rule px-4 py-3 text-xs font-bold uppercase tracking-wider hover:bg-accent">Exit to Direct Mode</Link>}
      </div>
    </Dialog>
  );
}

function PauseMenu() {
  const g = useGame.getState;
  const current = useGame((s) => (Object.keys(s.missions) as MissionId[]).find((id) => s.missions[id] === "active" || s.missions[id] === "ready"));
  const reset = (wipe: boolean) => {
    if (!window.confirm(wipe ? "Erase saved progress on this device and start over?" : "Restart the operation from the beginning?")) return;
    clearSave();
    g().restartGame();
  };
  return (
    <Dialog title="Operation paused" kicker="Pause menu" onClose={() => g().togglePause()}>
      <div className="grid gap-2">
        <Btn primary autoFocus onClick={() => g().togglePause()}>Resume operation</Btn>
        {current && <Btn onClick={() => g().restartMission(current)}>Restart mission — {MISSIONS[current].title}</Btn>}
        <Btn onClick={() => reset(false)}>Restart game</Btn>
        <Btn onClick={() => reset(true)}>Reset saved progress</Btn>
        <Btn onClick={() => g().setPanel("help")}>Controls</Btn>
        <Link to="/" className="border border-rule px-4 py-3 text-center text-xs font-bold uppercase tracking-wider hover:bg-accent">Exit to Direct Mode</Link>
      </div>
    </Dialog>
  );
}

function AudioPanel() {
  const a = useAudio();
  const set = (p: Parameters<typeof a.set>[0]) => {
    a.set(p);
    syncAudio();
  };
  const Row = ({ label, checked, onChange, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
    <label className="flex items-center justify-between gap-4 border-b border-rule py-3 text-sm font-medium">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled ?? false} />
    </label>
  );
  return (
    <Dialog title="Sound" kicker="Optional — off by default" onClose={() => useGame.getState().setPanel(null)}>
      <Row label="Sound on" checked={a.enabled} onChange={(v) => set({ enabled: v })} />
      <Row label="Ambient music" checked={a.music} onChange={(v) => set({ music: v })} disabled={!a.enabled} />
      <Row label="Effects" checked={a.effects} onChange={(v) => set({ effects: v })} disabled={!a.enabled} />
      <div className="py-4">
        <p className="mb-3 flex justify-between text-sm font-medium"><span>Master volume</span><span className="font-mono text-xs text-muted-foreground">{Math.round(a.volume * 100)}%</span></p>
        <Slider aria-label="Master volume" min={0} max={100} step={5} value={[Math.round(a.volume * 100)]} disabled={!a.enabled} onValueChange={(v) => set({ volume: (v[0] ?? 0) / 100 })} />
      </div>
      <p className="text-xs text-muted-foreground">Sound is never needed to play: every event also appears on screen.</p>
    </Dialog>
  );
}

function XRPanel({ xr }: { xr: XRSupport }) {
  const g = useGame.getState;
  const enter = (kind: "vr" | "ar") => {
    g().setPanel(null);
    const p = kind === "vr" ? xrStore.enterVR() : xrStore.enterAR();
    void Promise.resolve(p).catch(() => g().notify(`Could not start ${kind.toUpperCase()} on this device. The normal 3D view is still available.`));
  };
  return (
    <Dialog title="AR / VR mode" kicker="WebXR — optional" onClose={() => g().setPanel(null)}>
      <p className="text-sm text-muted-foreground">
        This device reports WebXR support. The operation appears as a tabletop map in front of you. Point with a
        controller or your hand and pull the trigger to select a unit, then a route or sector to send it. An EXIT sign
        floats above the map; your headset's own exit also works. Mission challenges open on the normal screen.
      </p>
      <div className="mt-4 grid gap-2">
        {xr.vr && <Btn primary onClick={() => enter("vr")}>Enter VR</Btn>}
        {xr.ar && (
          <>
            <Btn primary={!xr.vr} onClick={() => enter("ar")}>Enter AR</Btn>
            <p className="text-xs text-muted-foreground">AR shows the map over your surroundings, so your browser will ask for camera access when you press Enter AR. Nothing is recorded or sent.</p>
          </>
        )}
      </div>
    </Dialog>
  );
}

export function Dialogs({ xr }: { xr: XRSupport }) {
  const phase = useGame((s) => s.phase);
  const active = useGame((s) => s.activeMission);
  const debrief = useGame((s) => s.debrief);
  const panel = useGame((s) => s.panel);
  const setPanel = useGame((s) => s.setPanel);

  if (panel === "help")
    return (
      <Dialog title="Controls" kicker="Help" onClose={() => setPanel(null)}>
        <ControlsList />
        <p className="mt-4 text-xs text-muted-foreground">
          Units only travel along the lit routes; orders on rough ground snap to the nearest route.{" "}
          {xr.checked && !xr.vr && !xr.ar && "AR and VR are not available in this browser, so they are not offered — the Immersive view gives the same missions in 3D."}
        </p>
        <div className="mt-4 border-t border-rule pt-4">
          <Btn
            onClick={() => {
              setPanel(null);
              window.dispatchEvent(new Event("vishal-exe:replay-tour"));
            }}
          >
            Replay guided tour
          </Btn>
        </div>
      </Dialog>
    );
  if (panel === "audio") return <AudioPanel />;
  if (panel === "xr") return <XRPanel xr={xr} />;
  if (panel === "missions")
    return (
      <Dialog title="Missions" onClose={() => setPanel(null)}>
        <MissionList onPick={() => setPanel(null)} />
      </Dialog>
    );
  if (phase === "briefing") return <Briefing />;
  if (debrief) return <Debrief id={debrief} />;
  if (active) return <MissionDialog id={active} />;
  if (phase === "paused") return <PauseMenu />;
  return null;
}
