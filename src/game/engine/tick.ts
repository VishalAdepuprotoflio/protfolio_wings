// The single stepper. Called once per frame by whichever renderer is mounted.
import { stepUnit } from "./sim";
import { runtime, useGame } from "./store";
import { UNIT_IDS } from "./units";

export function tick(delta: number) {
  const dt = Math.min(Math.max(delta, 0), 0.05);
  const phase = useGame.getState().phase;
  if (phase === "paused" || phase === "initializing" || phase === "exiting") return;
  runtime.clock += dt;
  if (phase === "briefing") return;
  for (const id of UNIT_IDS) {
    if (stepUnit(runtime.units[id], dt)) useGame.getState().unitArrived(id);
  }
}
