// Camera rig state. Plain data, advanced once per frame; no React state involved.
import type { PerspectiveCamera } from "three";
import { runtime } from "../engine/store";

export const VIEW = {
  tactical: { pitch: 0.96, fov: 30, min: 30, max: 120, home: 96 },
  immersive: { pitch: 0.36, fov: 55, min: 9, max: 46, home: 24 },
} as const;
export type ViewMode = keyof typeof VIEW;

const WORLD_RADIUS = 40;
const PAN_SPEED = 0.85; // × distance per second
const ROTATE_SPEED = 1.5; // rad per second
const ZOOM_RATE = 1.3;
const ACCEL = 10;
const FOLLOW = 9;

export const cam = {
  mode: "tactical" as ViewMode,
  x: 0, z: 0, yaw: 0.55, dist: VIEW.tactical.home as number,
  vx: 0, vz: 0, vyaw: 0,
  cur: { x: 0, z: 0, yaw: 0.55, dist: VIEW.tactical.home as number, pitch: VIEW.tactical.pitch as number, fov: VIEW.tactical.fov as number },
  keys: new Set<string>(),
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function setMode(mode: ViewMode, focus?: { x: number; z: number } | null) {
  if (cam.mode === mode) return;
  cam.mode = mode;
  cam.dist = VIEW[mode].home;
  if (focus) {
    cam.x = focus.x;
    cam.z = focus.z;
  }
}
export function resetCamera() {
  cam.x = 0;
  cam.z = 0;
  cam.yaw = 0.55;
  cam.dist = VIEW[cam.mode].home;
}
export function zoomBy(factor: number) {
  const v = VIEW[cam.mode];
  cam.dist = clamp(cam.dist * factor, v.min, v.max);
}
export function rotateBy(rad: number) {
  cam.yaw += rad;
}
/** Shift the look-at point by a screen-space drag, in pixels. */
export function panByPixels(dx: number, dy: number, viewportHeight: number) {
  const v = VIEW[cam.mode];
  const perPx = (2 * cam.cur.dist * Math.tan((cam.cur.fov * Math.PI) / 360)) / viewportHeight;
  const right = -dx * perPx;
  const fwd = (dy * perPx) / Math.sin(v.pitch);
  moveLocal(right, fwd);
}
function moveLocal(right: number, fwd: number) {
  const s = Math.sin(cam.yaw);
  const c = Math.cos(cam.yaw);
  cam.x += c * right - s * fwd;
  cam.z += -s * right - c * fwd;
  const r = Math.hypot(cam.x, cam.z);
  if (r > WORLD_RADIUS) {
    cam.x *= WORLD_RADIUS / r;
    cam.z *= WORLD_RADIUS / r;
  }
}

export function updateCamera(dt: number, camera: PerspectiveCamera) {
  const v = VIEW[cam.mode];
  const k = cam.keys;
  const f = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
  const r = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
  const rot = (k.has("KeyE") ? 1 : 0) - (k.has("KeyQ") ? 1 : 0);
  const zoom = (k.has("Minus") || k.has("NumpadSubtract") ? 1 : 0) - (k.has("Equal") || k.has("NumpadAdd") ? 1 : 0);

  const a = 1 - Math.exp(-ACCEL * dt);
  const speed = cam.dist * PAN_SPEED;
  cam.vx += (r * speed - cam.vx) * a;
  cam.vz += (f * speed - cam.vz) * a;
  cam.vyaw += (rot * ROTATE_SPEED - cam.vyaw) * a;
  if (Math.abs(cam.vx) < 0.001) cam.vx = 0;
  if (Math.abs(cam.vz) < 0.001) cam.vz = 0;
  if (cam.vx || cam.vz) moveLocal(cam.vx * dt, cam.vz * dt);
  cam.yaw += cam.vyaw * dt;
  if (zoom) zoomBy(Math.exp(zoom * ZOOM_RATE * dt));
  cam.dist = clamp(cam.dist, v.min, v.max);

  if (runtime.focus) {
    cam.x = runtime.focus.x;
    cam.z = runtime.focus.z;
    runtime.focus = null;
  }

  const t = 1 - Math.exp(-FOLLOW * dt);
  const c = cam.cur;
  c.x += (cam.x - c.x) * t;
  c.z += (cam.z - c.z) * t;
  c.yaw += (cam.yaw - c.yaw) * t;
  c.dist += (cam.dist - c.dist) * t;
  c.pitch += (v.pitch - c.pitch) * t;
  c.fov += (v.fov - c.fov) * t;

  const h = Math.cos(c.pitch) * c.dist;
  camera.position.set(c.x + Math.sin(c.yaw) * h, Math.sin(c.pitch) * c.dist + 0.8, c.z + Math.cos(c.yaw) * h);
  camera.lookAt(c.x, 0.8, c.z);
  if (Math.abs(camera.fov - c.fov) > 0.01) {
    camera.fov = c.fov;
    camera.updateProjectionMatrix();
  }
}
