import { Hammer, Library, Radar, Rocket, ShieldCheck, type LucideIcon } from "lucide-react";
import type { UnitId } from "../engine/units";

export const UNIT_ICONS: Record<UnitId, LucideIcon> = {
  builder: Hammer, sentinel: ShieldCheck, deployer: Rocket, analyst: Radar, archivist: Library,
};
