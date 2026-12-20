// Mission 06 — tune the uplink until the two waves line up.
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { sfx } from "../audio";
import { Feedback, type MissionProps } from "./shared";

const TARGET = 68;
const wave = (freq: number) => {
  const pts: string[] = [];
  for (let x = 0; x <= 300; x += 3) pts.push(`${x},${40 + Math.sin((x / 300) * Math.PI * 2 * (1 + freq / 14)) * 26}`);
  return pts.join(" ");
};

export function ContactMission({ onComplete }: MissionProps) {
  const [value, setValue] = useState(20);
  const lock = Math.max(0, Math.round(100 - Math.abs(value - TARGET) * 6));
  const locked = Math.abs(value - TARGET) <= 1;
  return (
    <div className="space-y-5">
      <svg viewBox="0 0 300 80" className="w-full border border-rule bg-background/70" role="img" aria-label={`Signal match ${lock} percent`}>
        <polyline points={wave(TARGET)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 4" />
        <polyline points={wave(value)} fill="none" stroke={locked ? "var(--signal)" : "var(--primary)"} strokeWidth={2} />
      </svg>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <Slider aria-label="Uplink frequency" min={0} max={100} step={1} value={[value]} onValueChange={(v) => setValue(v[0] ?? 0)} />
        <p className="label-mono w-24 text-right text-muted-foreground">Match {lock}%</p>
      </div>
      <Feedback tone={locked ? "ok" : "info"}>
        {locked ? "Signal locked. The channel to the developer is open." : "Drag the slider (or use the arrow keys) until your wave sits on top of the dashed one."}
      </Feedback>
      <button type="button" disabled={!locked} onClick={() => { sfx("ui"); onComplete(0); }}
        className="bg-primary px-4 py-2.5 text-sm font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-30">
        Open the channel
      </button>
    </div>
  );
}
