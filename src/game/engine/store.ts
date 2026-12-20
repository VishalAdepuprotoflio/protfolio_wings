// The one game-state system. UI reads it through hooks; the render loop reads
// `runtime` directly and never sets React state per frame.
import { create } from "zustand";
import { dist, node, SECTOR_IDS, VAULT_IDS, type SectorId, type VaultId, type Vec } from "./nav";
import {
  MISSION_IDS, MISSIONS, missionForSector, XP_CLEAN_BONUS, XP_PER_MISSION,
  type MissionId, type MissionStatus,
} from "./missions";
import { completion, type SaveData } from "./progress";
import { ARRIVE_RADIUS, commandMove, createUnits, VAULT_RADIUS, type UnitRuntime } from "./sim";
import { UNIT_IDS, UNITS, type UnitId, type UnitStatus } from "./units";

export type Phase =
  | "initializing" | "briefing" | "ready" | "active" | "paused"
  | "objective-complete" | "mission-complete" | "exiting";

export type PanelId = "help" | "audio" | "xr" | "missions";

export type Selection =
  | { kind: "sector"; id: SectorId }
  | { kind: "vault"; id: VaultId }
  | null;

/** Per-frame state. Mutated by the stepper, drawn by the scene. Never in React state. */
export const runtime: {
  units: Record<UnitId, UnitRuntime>;
  pulse: Partial<Record<SectorId, number>>;
  focus: Vec | null;
  clock: number;
} = { units: createUnits(), pulse: {}, focus: null, clock: 0 };

const record = <K extends string, V>(keys: readonly K[], v: (k: K) => V) => {
  const out = {} as Record<K, V>;
  for (const k of keys) out[k] = v(k);
  return out;
};
const initialMissions = () =>
  record(MISSION_IDS, (id): MissionStatus => (MISSIONS[id].requires > 0 ? "locked" : "available"));

export type GameState = {
  phase: Phase;
  resumePhase: Phase;
  started: boolean;
  selectedUnit: UnitId | null;
  selection: Selection;
  unitStatus: Record<UnitId, UnitStatus>;
  unitDest: Record<UnitId, Vec | null>;
  unitAssigned: Record<UnitId, MissionId | null>;
  missions: Record<MissionId, MissionStatus>;
  activeMission: MissionId | null;
  debrief: MissionId | null;
  missionRun: number;
  vaults: VaultId[];
  xp: number;
  unlocked: string[];
  cameraMode: "tactical" | "immersive";
  quality: "high" | "low";
  notice: { id: number; text: string } | null;
  panel: PanelId | null;
  lastAward: number;

  hydrate: (save: SaveData | null) => void;
  sceneReady: () => void;
  begin: () => void;
  selectUnit: (id: UnitId | null) => void;
  select: (s: Selection) => void;
  moveUnit: (id: UnitId, target: Vec, assigned?: MissionId | null) => Vec | null;
  deploy: (id: UnitId, mission: MissionId) => boolean;
  unitArrived: (id: UnitId) => void;
  openMission: (id: MissionId) => boolean;
  closeMission: () => void;
  completeMission: (id: MissionId, mistakes: number) => boolean;
  closeDebrief: () => void;
  restartMission: (id: MissionId) => void;
  restartGame: () => void;
  togglePause: () => void;
  setCameraMode: (m: "tactical" | "immersive") => void;
  setQuality: (q: "high" | "low") => void;
  setPanel: (p: PanelId | null) => void;
  notify: (text: string) => void;
  exit: () => void;
  snapshot: () => SaveData;
};

let noticeId = 0;
const idleRecord = () => ({
  unitStatus: record(UNIT_IDS, (): UnitStatus => "idle"),
  unitDest: record(UNIT_IDS, (): Vec | null => null),
  unitAssigned: record(UNIT_IDS, (): MissionId | null => null),
});

export function sectorNear(p: Vec, radius = ARRIVE_RADIUS): SectorId | null {
  for (const s of SECTOR_IDS) if (dist(p, node(s)) <= radius) return s;
  return null;
}
export function vaultNear(p: Vec, radius = VAULT_RADIUS): VaultId | null {
  for (const v of VAULT_IDS) if (dist(p, node(v)) <= radius) return v;
  return null;
}
export const canRun = (unit: UnitId, mission: MissionId) =>
  MISSIONS[mission].unit === "any" || MISSIONS[mission].unit === unit;

const withUnlocks = (missions: Record<MissionId, MissionStatus>) => {
  const done = completion(missions).done;
  const out = { ...missions };
  for (const id of MISSION_IDS)
    if (out[id] === "locked" && done >= MISSIONS[id].requires) out[id] = "available";
  return out;
};

export const useGame = create<GameState>((set, get) => ({
  phase: "initializing",
  resumePhase: "ready",
  started: false,
  selectedUnit: null,
  selection: null,
  ...idleRecord(),
  missions: initialMissions(),
  activeMission: null,
  debrief: null,
  missionRun: 0,
  vaults: [],
  xp: 0,
  unlocked: [],
  cameraMode: "tactical",
  quality: "high",
  notice: null,
  panel: null,
  lastAward: 0,

  hydrate: (save) => {
    runtime.units = createUnits(save?.positions);
    runtime.pulse = {};
    runtime.focus = null;
    set({
      ...idleRecord(),
      phase: "initializing",
      started: save?.started ?? false,
      selectedUnit: null,
      selection: null,
      missions: save ? withUnlocks(save.missions) : initialMissions(),
      activeMission: null,
      debrief: null,
      vaults: save?.vaults ?? [],
      xp: save?.xp ?? 0,
      unlocked: save?.unlocked ?? [],
      cameraMode: save?.cameraMode ?? "tactical",
      notice: null,
      panel: null,
    });
  },
  sceneReady: () => {
    if (get().phase === "initializing") set({ phase: "briefing" });
  },
  begin: () => set({ phase: "ready", started: true }),

  selectUnit: (id) => set({ selectedUnit: id, selection: null }),
  select: (s) => set({ selection: s }),

  moveUnit: (id, target, assigned = null) => {
    const s = get();
    if (s.phase !== "ready" && s.phase !== "active") return null;
    const dest = commandMove(runtime.units[id], target);
    if (!dest) {
      // Already standing on the destination: treat as an arrival.
      set({ unitAssigned: { ...s.unitAssigned, [id]: assigned } });
      get().unitArrived(id);
      return null;
    }
    set({
      phase: "active",
      unitStatus: { ...s.unitStatus, [id]: "moving" },
      unitDest: { ...s.unitDest, [id]: dest },
      unitAssigned: { ...s.unitAssigned, [id]: assigned },
    });
    return dest;
  },

  deploy: (id, mission) => {
    const s = get();
    const st = s.missions[mission];
    if (st === "locked") {
      get().notify(`${MISSIONS[mission].title} is locked — complete ${MISSIONS[mission].requires} missions first.`);
      return false;
    }
    if (!canRun(id, mission)) {
      const need = MISSIONS[mission].unit;
      get().notify(`${UNITS[id].name} cannot run this mission — send ${need === "any" ? "any unit" : UNITS[need].name}.`);
      return false;
    }
    get().moveUnit(id, node(MISSIONS[mission].sector), mission);
    return true;
  },

  unitArrived: (id) => {
    const s = get();
    const pos = runtime.units[id].pos;
    const sector = sectorNear(pos);
    const vault = vaultNear(pos);
    let status: UnitStatus = "idle";
    let missions = s.missions;
    let vaults = s.vaults;
    let text = `${UNITS[id].name} holding position.`;

    if (sector) {
      const m = missionForSector(sector);
      const st = missions[m.id];
      if (canRun(id, m.id) && st !== "locked" && st !== "complete") {
        status = "on-site";
        if (st === "available") missions = { ...missions, [m.id]: "ready" };
        text = `${UNITS[id].name} on site at ${m.division}. Objective ready.`;
      } else if (st === "complete") {
        text = `${UNITS[id].name} at ${m.division} — sector already secured.`;
      } else if (st === "locked") {
        text = `${m.division} is locked for now.`;
      } else {
        const need = m.unit === "any" ? "any unit" : UNITS[m.unit].name;
        text = `${UNITS[id].name} reached ${m.division}. This objective needs ${need}.`;
      }
    } else if (vault && id === "archivist" && missions.archives !== "complete") {
      if (!vaults.includes(vault)) {
        vaults = [...vaults, vault];
        text = `Record vault ${vaults.length}/${VAULT_IDS.length} recovered.`;
      }
      if (missions.archives !== "active") missions = { ...missions, archives: "active" };
    }

    set({
      unitStatus: { ...s.unitStatus, [id]: status },
      unitDest: { ...s.unitDest, [id]: null },
      missions,
      vaults,
    });
    get().notify(text);
    if (vaults.length === VAULT_IDS.length && missions.archives !== "complete") {
      get().completeMission("archives", 0);
    }
  },

  openMission: (id) => {
    const s = get();
    const st = s.missions[id];
    if (st !== "ready" && st !== "active") return false;
    if (s.phase !== "ready" && s.phase !== "active") return false;
    set({ activeMission: id, missions: { ...s.missions, [id]: "active" }, phase: "active" });
    return true;
  },
  closeMission: () => set({ activeMission: null }),

  completeMission: (id, mistakes) => {
    const s = get();
    if (s.missions[id] === "complete" || s.missions[id] === "locked") return false; // never twice
    const award = XP_PER_MISSION + (mistakes === 0 ? XP_CLEAN_BONUS : 0);
    const xp = s.xp + award;
    const key = MISSIONS[id].unlocks;
    const unlocked = s.unlocked.includes(key) ? s.unlocked : [...s.unlocked, key];
    const missions = withUnlocks({ ...s.missions, [id]: "complete" });
    const unitStatus = { ...s.unitStatus };
    for (const u of UNIT_IDS) if (unitStatus[u] === "on-site") {
      const sec = sectorNear(runtime.units[u].pos);
      if (sec === MISSIONS[id].sector) unitStatus[u] = "idle";
    }
    runtime.pulse[MISSIONS[id].sector] = runtime.clock;
    set({ xp, unlocked, missions, unitStatus, activeMission: null, debrief: id, phase: "mission-complete", lastAward: award });
    return true;
  },
  closeDebrief: () => set({ debrief: null, phase: "active" }),

  restartMission: (id) => {
    const s = get();
    if (s.missions[id] === "complete" || s.missions[id] === "locked") return;
    set({
      missionRun: s.missionRun + 1,
      vaults: id === "archives" ? [] : s.vaults,
      phase: s.phase === "paused" ? "active" : s.phase,
    });
    get().notify(`${MISSIONS[id].title} restarted.`);
  },

  restartGame: () => {
    get().hydrate(null);
    set({ phase: "briefing" });
  },

  togglePause: () => {
    const s = get();
    if (s.phase === "paused") set({ phase: s.resumePhase });
    else if (s.phase === "ready" || s.phase === "active") set({ phase: "paused", resumePhase: s.phase });
  },

  setCameraMode: (cameraMode) => set({ cameraMode }),
  setQuality: (quality) => set({ quality }),
  setPanel: (panel) => set({ panel }),
  notify: (text) => set({ notice: { id: ++noticeId, text } }),
  exit: () => set({ phase: "exiting" }),

  snapshot: () => {
    const s = get();
    return {
      v: 1,
      xp: s.xp,
      missions: s.missions,
      unlocked: s.unlocked,
      vaults: s.vaults,
      positions: record(UNIT_IDS, (id) => ({ ...runtime.units[id].pos })),
      cameraMode: s.cameraMode,
      started: s.started,
    };
  },
}));
