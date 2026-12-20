import type { SectorId } from "./nav";

export const UNIT_IDS = ["builder", "sentinel", "deployer", "analyst", "archivist"] as const;
export type UnitId = (typeof UNIT_IDS)[number];

export type UnitDef = {
  id: UnitId;
  index: number;
  name: string;
  role: string;
  ability: string;
  skills: string[];
  color: string;
  home: SectorId;
};

export const UNITS: Record<UnitId, UnitDef> = {
  builder: {
    id: "builder", index: 1, name: "Builder", role: "Application engineer",
    ability: "Assembles application architecture",
    skills: ["Java", "Spring Boot", "React", "Flask", "REST APIs"],
    color: "#f2b441", home: "development",
  },
  sentinel: {
    id: "sentinel", index: 2, name: "Sentinel", role: "Security assessor",
    ability: "Identifies vulnerability classes",
    skills: ["Vulnerability assessment", "Burp Suite", "Nmap", "SQL Injection", "XSS"],
    color: "#ef5d5d", home: "security",
  },
  deployer: {
    id: "deployer", index: 3, name: "Deployer", role: "Deployment operator",
    ability: "Ships builds to their environment",
    skills: ["AWS EC2", "Docker", "Git", "GitHub"],
    color: "#4fb8f0", home: "cloud",
  },
  analyst: {
    id: "analyst", index: 4, name: "Analyst", role: "Detection analyst",
    ability: "Classifies network events",
    skills: ["Python", "Random Forest", "KNN", "CNN", "LSTM"],
    color: "#b48cf2", home: "intelligence",
  },
  archivist: {
    id: "archivist", index: 5, name: "Archivist", role: "Records keeper",
    ability: "Recovers academic and professional records",
    skills: ["Education", "Experience", "Professional background"],
    color: "#5fd39a", home: "education",
  },
};

export type UnitStatus = "idle" | "moving" | "on-site";
