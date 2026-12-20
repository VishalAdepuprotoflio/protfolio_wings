// Optional synthesized audio. Silent until the visitor turns it on.
import { create } from "zustand";

type AudioSettings = {
  enabled: boolean; music: boolean; effects: boolean; volume: number;
  set: (p: Partial<Pick<AudioSettings, "enabled" | "music" | "effects" | "volume">>) => void;
};
export const useAudio = create<AudioSettings>((set) => ({
  enabled: false, music: true, effects: true, volume: 0.6,
  set: (p) => set(p),
}));

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: { gain: GainNode; nodes: OscillatorNode[] } | null = null;

function ensure(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    return ctx;
  } catch {
    return null;
  }
}

function startAmbient() {
  const c = ensure();
  if (!c || !master || ambient) return;
  const gain = c.createGain();
  gain.gain.value = 0;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.connect(gain);
  gain.connect(master);
  const nodes = [55, 82.4, 110.3, 164.8].map((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? "sine" : "triangle";
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0.16 / (i + 1);
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.03;
    const lg = c.createGain();
    lg.gain.value = 0.05;
    lfo.connect(lg);
    lg.connect(g.gain);
    lfo.start();
    o.connect(g);
    g.connect(filter);
    o.start();
    return o;
  });
  gain.gain.linearRampToValueAtTime(0.5, c.currentTime + 2.5);
  ambient = { gain, nodes };
}
function stopAmbient() {
  if (!ctx || !ambient) return;
  const a = ambient;
  ambient = null;
  a.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  window.setTimeout(() => a.nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }), 800);
}

/** Applies the current settings. Call from a user gesture when enabling. */
export function syncAudio() {
  const s = useAudio.getState();
  if (!s.enabled) {
    stopAmbient();
    if (master && ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    return;
  }
  const c = ensure();
  if (!c || !master) return;
  void c.resume();
  master.gain.setTargetAtTime(s.volume, c.currentTime, 0.05);
  if (s.music) startAmbient();
  else stopAmbient();
}

export type Sfx = "select" | "move" | "arrive" | "complete" | "ui" | "error";
const TONES: Record<Sfx, [number, number, OscillatorType][]> = {
  select: [[660, 0.07, "triangle"]],
  move: [[330, 0.06, "square"], [440, 0.08, "square"]],
  arrive: [[520, 0.09, "sine"], [780, 0.14, "sine"]],
  complete: [[523, 0.12, "triangle"], [659, 0.12, "triangle"], [784, 0.12, "triangle"], [1047, 0.3, "triangle"]],
  ui: [[880, 0.04, "sine"]],
  error: [[200, 0.12, "sawtooth"], [150, 0.16, "sawtooth"]],
};
export function sfx(name: Sfx) {
  const s = useAudio.getState();
  if (!s.enabled || !s.effects || !ctx || !master) return;
  let t = ctx.currentTime;
  for (const [freq, dur, type] of TONES[name]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.02);
    t += dur * 0.85;
  }
}
export function disposeAudio() {
  stopAmbient();
  void ctx?.close();
  ctx = null;
  master = null;
}
