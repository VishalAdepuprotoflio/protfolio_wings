// Pointer half of the control scheme: mouse and touch on the game viewport. Keys: keys.ts.
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Plane, Raycaster, Vector2, Vector3, type PerspectiveCamera } from "three";
import { sfx } from "../audio";
import { missionForSector } from "../engine/missions";
import { node, SECTOR_IDS, VAULT_IDS, type Vec } from "../engine/nav";
import { runtime, useGame } from "../engine/store";
import { UNIT_IDS, UNITS, type UnitId } from "../engine/units";
import { panByPixels, zoomBy } from "./camera";

type Hit =
  | { kind: "unit"; id: UnitId; label: string }
  | { kind: "sector"; id: (typeof SECTOR_IDS)[number]; label: string }
  | { kind: "vault"; id: (typeof VAULT_IDS)[number]; label: string };

const GROUND_Y = 0.3;
const DRAG_PX = 6;
const ground = new Plane(new Vector3(0, 1, 0), -GROUND_Y);
const ray = new Raycaster();
const ndc = new Vector2();
const v3 = new Vector3();

export function Controls({ enabled }: { enabled: boolean }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  useEffect(() => {
    if (!enabled) return;
    const el = gl.domElement;
    const label = document.getElementById("game-hover-label");
    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { x: number; y: number; button: number; moved: boolean; type: string } | null = null;
    let pinch = 0;
    let lastClick = { id: "", t: 0 };

    const local = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    };
    const groundAt = (px: number, py: number, w: number, h: number): Vec | null => {
      ndc.set((px / w) * 2 - 1, -(py / h) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const p = ray.ray.intersectPlane(ground, v3);
      return p ? { x: p.x, z: p.z } : null;
    };
    const screen = (x: number, y: number, z: number, w: number, h: number) => {
      v3.set(x, y, z).project(camera);
      return v3.z > 1 ? null : { x: (v3.x * 0.5 + 0.5) * w, y: (-v3.y * 0.5 + 0.5) * h };
    };
    const pick = (px: number, py: number, w: number, h: number, coarse: boolean): Hit | null => {
      const reach = coarse ? 1.5 : 1;
      let best: { hit: Hit; d: number } | null = null;
      const test = (hit: Hit, p: Vec, y: number, radius: number) => {
        const s = screen(p.x, y, p.z, w, h);
        if (!s) return;
        const d = Math.hypot(s.x - px, s.y - py);
        if (d <= radius * reach && (!best || d < best.d)) best = { hit, d };
      };
      for (const id of UNIT_IDS) test({ kind: "unit", id, label: `${UNITS[id].name} — ${UNITS[id].role}` }, runtime.units[id].pos, 1, 34);
      if (best) return (best as { hit: Hit }).hit;
      for (const id of SECTOR_IDS) test({ kind: "sector", id, label: missionForSector(id).division }, node(id), 1.5, 58);
      for (const id of VAULT_IDS) test({ kind: "vault", id, label: "Record vault" }, node(id), 1.5, 34);
      return best ? (best as { hit: Hit }).hit : null;
    };

    const setCursor = (c: string) => {
      if (el.style.cursor !== c) el.style.cursor = c;
    };
    const hideLabel = () => {
      if (label) label.style.opacity = "0";
    };
    const idleCursor = () => (useGame.getState().selectedUnit ? "crosshair" : "grab");

    const order = (target: Vec) => {
      const g = useGame.getState();
      if (!g.selectedUnit) return g.notify("Select a unit first, then choose a destination.");
      const dest = g.moveUnit(g.selectedUnit, target);
      if (dest) sfx("move");
    };

    const click = (e: PointerEvent, button: number) => {
      const p = local(e);
      const g = useGame.getState();
      if (g.phase !== "ready" && g.phase !== "active") return;
      const touch = e.pointerType !== "mouse";
      const hit = pick(p.x, p.y, p.w, p.h, touch);
      if (button === 2) {
        const at = hit && hit.kind !== "unit" ? node(hit.id) : groundAt(p.x, p.y, p.w, p.h);
        if (at) order(at);
        return;
      }
      if (hit?.kind === "unit") {
        const now = performance.now();
        if (lastClick.id === hit.id && now - lastClick.t < 380) runtime.focus = { ...runtime.units[hit.id].pos };
        lastClick = { id: hit.id, t: now };
        g.selectUnit(hit.id);
        sfx("select");
        return;
      }
      if (hit) {
        if (touch && g.selectedUnit) {
          if (hit.kind === "sector") {
            const m = missionForSector(hit.id);
            if (g.deploy(g.selectedUnit, m.id)) sfx("move");
            else order(node(hit.id));
          } else order(node(hit.id));
        }
        g.select({ kind: hit.kind, id: hit.id } as Parameters<typeof g.select>[0]);
        sfx("ui");
        return;
      }
      if (touch && g.selectedUnit) {
        const at = groundAt(p.x, p.y, p.w, p.h);
        if (at) order(at);
      }
    };

    const onDown = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        drag = { x: e.clientX, y: e.clientY, button: e.button, moved: false, type: e.pointerType };
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
        if (drag) drag.moved = true;
      }
      hideLabel();
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (prev) {
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const d = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
          if (pinch > 0 && d > 0) zoomBy(pinch / d);
          pinch = d;
          return;
        }
        if (drag && drag.button === 0) {
          if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > DRAG_PX) drag.moved = true;
          if (drag.moved) {
            panByPixels(e.clientX - prev.x, e.clientY - prev.y, el.clientHeight);
            setCursor("grabbing");
          }
        }
        return;
      }
      if (e.pointerType !== "mouse") return;
      const p = local(e);
      const hit = pick(p.x, p.y, p.w, p.h, false);
      if (hit && label) {
        label.textContent = hit.label;
        label.style.transform = `translate3d(${p.x + 14}px, ${p.y + 16}px, 0)`;
        label.style.opacity = "1";
        setCursor("pointer");
      } else {
        hideLabel();
        setCursor(idleCursor());
      }
    };
    const release = (e: PointerEvent, cancelled: boolean) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (pointers.size === 0) {
        const d = drag;
        drag = null;
        pinch = 0;
        setCursor(idleCursor());
        if (d && !d.moved && !cancelled) click(e, d.button);
      } else if (drag) {
        drag.moved = true; // a finger of a pinch stays down: not a tap
      }
    };
    const onUp = (e: PointerEvent) => release(e, false);
    const onCancel = (e: PointerEvent) => release(e, true);
    const onLeave = () => hideLabel();
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomBy(Math.exp(Math.max(-120, Math.min(120, px)) * 0.0016));
    };
    const onContext = (e: Event) => e.preventDefault();

    el.style.touchAction = "none";
    setCursor("grab");
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("lostpointercapture", onCancel);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("contextmenu", onContext);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("lostpointercapture", onCancel);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("contextmenu", onContext);
      el.style.cursor = "";
      hideLabel();
    };
  }, [enabled, gl, camera]);

  return null;
}
