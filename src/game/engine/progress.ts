// Saving and restoring operation progress. Pure TypeScript.
import type { Vec } from "./nav";
import { VAULT_IDS, type VaultId } from "./nav";
import { MISSION_IDS, type MissionId, type MissionStatus } from "./missions";
import { UNIT_IDS, type UnitId } from "./units";

export const SAVE_KEY = "vishal-exe.deep-signal.v1";

export type SaveData = {
  v: 1;
  xp: number;
  missions: Record<MissionId, MissionStatus>;
  unlocked: string[];
  vaults: VaultId[];
  positions: Record<UnitId, Vec>;
  cameraMode: "tactical" | "immersive";
  started: boolean;
};

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const STATUSES: MissionStatus[] = ["locked", "available", "ready", "active", "complete"];

/** Validates untrusted saved data. Anything malformed returns null (fresh start). */
export function restore(raw: unknown): SaveData | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!isObj(data) || data["v"] !== 1) return null;
  const xp = data["xp"];
  const missions = data["missions"];
  const positions = data["positions"];
  if (typeof xp !== "number" || !Number.isFinite(xp) || xp < 0) return null;
  if (!isObj(missions) || !isObj(positions)) return null;
  const outMissions = {} as Record<MissionId, MissionStatus>;
  for (const id of MISSION_IDS) {
    const s = missions[id];
    if (typeof s !== "string" || !STATUSES.includes(s as MissionStatus)) return null;
    // In-progress states are not resumable mid-puzzle: fall back to available.
    outMissions[id] = s === "ready" || s === "active" ? "available" : (s as MissionStatus);
  }
  const outPos = {} as Record<UnitId, Vec>;
  for (const id of UNIT_IDS) {
    const p = positions[id];
    if (!isObj(p) || typeof p["x"] !== "number" || typeof p["z"] !== "number") return null;
    if (!Number.isFinite(p["x"]) || !Number.isFinite(p["z"])) return null;
    outPos[id] = { x: p["x"], z: p["z"] };
  }
  const unlocked = Array.isArray(data["unlocked"])
    ? data["unlocked"].filter((x): x is string => typeof x === "string")
    : [];
  const vaults = Array.isArray(data["vaults"])
    ? data["vaults"].filter((x): x is VaultId => (VAULT_IDS as readonly unknown[]).includes(x))
    : [];
  return {
    v: 1,
    xp,
    missions: outMissions,
    unlocked,
    vaults,
    positions: outPos,
    cameraMode: data["cameraMode"] === "immersive" ? "immersive" : "tactical",
    started: data["started"] === true,
  };
}

export function loadSave(): SaveData | null {
  try {
    return restore(window.localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}
export function writeSave(data: SaveData): boolean {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function completion(missions: Record<MissionId, MissionStatus>) {
  const done = MISSION_IDS.filter((id) => missions[id] === "complete").length;
  return { done, total: MISSION_IDS.length, percent: Math.round((done / MISSION_IDS.length) * 100) };
}
