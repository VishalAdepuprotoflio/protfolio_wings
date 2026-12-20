import type { SectorId } from "./nav";
import type { UnitId } from "./units";

export const MISSION_IDS = ["build", "secure", "deploy", "detect", "archives", "contact"] as const;
export type MissionId = (typeof MISSION_IDS)[number];
export type MissionStatus = "locked" | "available" | "ready" | "active" | "complete";

export type MissionDef = {
  id: MissionId;
  index: number;
  title: string;
  sector: SectorId;
  division: string;
  unit: UnitId | "any";
  objective: string;
  unlocks: string;
  /** Missions that must be complete before this one opens. */
  requires: number;
  color: string;
};

export const MISSIONS: Record<MissionId, MissionDef> = {
  build: {
    id: "build", index: 1, title: "Build the Platform", sector: "development",
    division: "Development Division", unit: "builder",
    objective: "Assemble the architecture of a web application.",
    unlocks: "project-001", requires: 0, color: "#f2b441",
  },
  secure: {
    id: "secure", index: 2, title: "Secure the Network", sector: "security",
    division: "Security Division", unit: "sentinel",
    objective: "Investigate simulated security alerts.",
    unlocks: "experience-internship", requires: 0, color: "#ef5d5d",
  },
  deploy: {
    id: "deploy", index: 3, title: "Deploy the System", sector: "cloud",
    division: "Cloud Division", unit: "deployer",
    objective: "Put a simulated deployment workflow in order.",
    unlocks: "deployment-ott", requires: 0, color: "#4fb8f0",
  },
  detect: {
    id: "detect", index: 4, title: "Detect the Threat", sector: "intelligence",
    division: "Intelligence Division", unit: "analyst",
    objective: "Classify simulated network events.",
    unlocks: "project-004", requires: 0, color: "#b48cf2",
  },
  archives: {
    id: "archives", index: 5, title: "Access the Archives", sector: "education",
    division: "Education Division", unit: "archivist",
    objective: "Walk the Archivist to the three record vaults.",
    unlocks: "education", requires: 0, color: "#5fd39a",
  },
  contact: {
    id: "contact", index: 6, title: "Contact Extraction", sector: "communications",
    division: "Communications Division", unit: "any",
    objective: "Tune the uplink and reach the developer.",
    unlocks: "contact", requires: 2, color: "#f0f0e8",
  },
};

export const missionForSector = (s: SectorId): MissionDef => {
  for (const id of MISSION_IDS) if (MISSIONS[id].sector === s) return MISSIONS[id];
  throw new Error(`No mission for sector ${s}`);
};

export const XP_PER_MISSION = 100;
export const XP_CLEAN_BONUS = 50;
export const MAX_XP = MISSION_IDS.length * (XP_PER_MISSION + XP_CLEAN_BONUS);

export const RANKS = [
  { xp: 0, name: "Signal Cadet" },
  { xp: 200, name: "Field Operator" },
  { xp: 450, name: "Squad Lead" },
  { xp: 700, name: "Deep Signal Commander" },
] as const;
export function rankFor(xp: number): string {
  let name: string = RANKS[0].name;
  for (const r of RANKS) if (xp >= r.xp) name = r.name;
  return name;
}
