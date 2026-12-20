// Keyboard half of the control scheme. Bound once while the game is mounted.
import { sfx } from "../audio";
import { MISSIONS } from "../engine/missions";
import { useGame } from "../engine/store";
import { UNIT_IDS } from "../engine/units";
import { cam } from "./camera";

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

export function bindKeys(): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    const g = useGame.getState();
    const dialogOpen = !!g.activeMission || !!g.debrief || !!g.panel || g.phase === "briefing";
    if (e.code === "Escape") {
      if (g.panel) g.setPanel(null);
      else if (g.activeMission) g.closeMission();
      else if (g.debrief) g.closeDebrief();
      else if (g.selection) g.select(null);
      else g.togglePause();
      return;
    }
    if (dialogOpen) return;
    const onControl = e.target instanceof HTMLElement && /^(BUTTON|A)$/.test(e.target.tagName);
    if (e.code === "Space") {
      if (onControl) return; // the focused button handles Space itself
      e.preventDefault();
      g.togglePause();
      return;
    }
    if (g.phase === "paused") return;
    if (/^Digit[1-5]$/.test(e.code)) {
      const id = UNIT_IDS[Number(e.code.slice(5)) - 1];
      if (id) {
        g.selectUnit(id);
        sfx("select");
      }
      return;
    }
    if (e.code === "Enter") {
      if (onControl) return; // let the focused control act
      const ready = Object.values(MISSIONS).find(
        (m) => g.missions[m.id] === "ready" || g.missions[m.id] === "active",
      );
      if (ready) g.openMission(ready.id);
      else g.notify("No objective is ready. Deploy a unit to its sector first.");
      return;
    }
    if (
      /^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)
    ) {
      if (e.code.startsWith("Arrow")) e.preventDefault();
      cam.keys.add(e.code);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => cam.keys.delete(e.code);
  const clearKeys = () => cam.keys.clear();

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearKeys);
  document.addEventListener("visibilitychange", clearKeys);
  return () => {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clearKeys);
    document.removeEventListener("visibilitychange", clearKeys);
    cam.keys.clear();
  };
}
