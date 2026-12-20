import { ImageUp, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { Portrait } from "./Portrait";
import { removeLocalPortrait, saveLocalPortrait, useProfileImage, type Treatment } from "./useProfileImage";

const RATIOS = [
  { id: "3:4", w: 3, h: 4 },
  { id: "4:5", w: 4, h: 5 },
  { id: "1:1", w: 1, h: 1 },
  { id: "16:9", w: 16, h: 9 },
] as const;
const TYPES = ["image/png", "image/jpeg", "image/webp"];
const OUT_LONG_EDGE = 1100;

type Status = { tone: "ok" | "bad" | "info"; text: string };

export function ImageManager() {
  const current = useProfileImage();
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [ratio, setRatio] = useState<(typeof RATIOS)[number]>(RATIOS[0]);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 }); // -1..1 of the spare room
  const [treatment, setTreatment] = useState<Treatment>("mono");
  const [over, setOver] = useState(false);
  const [status, setStatus] = useState<Status>({ tone: "info", text: "Choose a PNG, JPG or WebP photo to begin." });
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setStatus({ tone: "bad", text: "That file type is not supported. Use PNG, JPG or WebP." });
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => {
      setImg(el);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setStatus({ tone: "info", text: "Drag the photo to reposition it, then save." });
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus({ tone: "bad", text: "That image could not be read." });
    };
    el.src = url;
  }, []);
  useEffect(() => () => { if (img) URL.revokeObjectURL(img.src); }, [img]);

  // Geometry: the image covers the frame at zoom 1; offset moves it within the overflow.
  const layout = (fw: number, fh: number) => {
    if (!img) return null;
    const cover = Math.max(fw / img.naturalWidth, fh / img.naturalHeight) * zoom;
    const w = img.naturalWidth * cover;
    const h = img.naturalHeight * cover;
    return { w, h, x: (fw - w) / 2 + (offset.x * (w - fw)) / 2, y: (fh - h) / 2 + (offset.y * (h - fh)) / 2 };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!img) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = frame.current;
    if (!d || !el || !img) return;
    const l = layout(el.clientWidth, el.clientHeight);
    if (!l) return;
    const sx = l.w - el.clientWidth;
    const sy = l.h - el.clientHeight;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    setOffset({
      x: sx > 0.5 ? clamp(d.ox + ((e.clientX - d.x) * 2) / sx) : 0,
      y: sy > 0.5 ? clamp(d.oy + ((e.clientY - d.y) * 2) / sy) : 0,
    });
  };
  const endDrag = () => { drag.current = null; };

  const save = () => {
    if (!img) return;
    const scale = OUT_LONG_EDGE / Math.max(ratio.w, ratio.h);
    const cw = Math.round(ratio.w * scale);
    const ch = Math.round(ratio.h * scale);
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    const l = layout(cw, ch);
    if (!ctx || !l) return setStatus({ tone: "bad", text: "This browser could not process the image." });
    ctx.drawImage(img, l.x, l.y, l.w, l.h);
    const ok = saveLocalPortrait(canvas.toDataURL("image/jpeg", 0.86), treatment);
    setStatus(ok
      ? { tone: "ok", text: "Saved as a preview on this device. Other visitors still see the published photo." }
      : { tone: "bad", text: "Not saved — this browser refused to store the image. Nothing was changed." });
  };

  const el = frame.current;
  const l = el ? layout(el.clientWidth, el.clientHeight) : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); load(e.dataTransfer.files[0]); }}
          className={cn("flex min-h-[22rem] items-center justify-center border border-dashed border-rule bg-surface p-6 transition-colors", over && "border-foreground bg-accent")}
        >
          {img ? (
            <div
              ref={frame}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className="relative w-full max-w-sm cursor-grab touch-none overflow-hidden border border-foreground active:cursor-grabbing"
              style={{ aspectRatio: `${ratio.w} / ${ratio.h}`, maxHeight: "60vh" }}
              aria-label="Crop area. Drag to reposition."
            >
              <img
                src={img.src}
                alt="Selected photo preview"
                draggable={false}
                className={cn("pointer-events-none absolute max-w-none select-none", treatment === "mono" && "portrait-mono")}
                style={l ? { width: l.w, height: l.h, left: l.x, top: l.y } : { width: "100%", height: "100%", objectFit: "cover" }}
                onLoad={() => setOffset((o) => ({ ...o }))}
              />
            </div>
          ) : (
            <div className="text-center">
              <ImageUp className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-medium">Drop a photo here</p>
              <p className="text-sm text-muted-foreground">PNG, JPG, JPEG or WebP</p>
            </div>
          )}
        </div>
        <input ref={input} type="file" accept={TYPES.join(",")} className="sr-only" id="portrait-file" onChange={(e) => { load(e.target.files?.[0]); e.target.value = ""; }} />
        <div className="mt-4 flex flex-wrap gap-2">
          <label htmlFor="portrait-file" className="cursor-pointer border border-rule px-4 py-2.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background focus-within:outline-2">
            {img ? "Replace image" : "Upload image"}
          </label>
          <button type="button" disabled={!img} onClick={save} className="bg-foreground px-4 py-2.5 text-sm font-medium text-background disabled:opacity-30">
            Save preview
          </button>
          <button type="button" disabled={!current.local && !img} onClick={() => { removeLocalPortrait(); setImg(null); setStatus({ tone: "info", text: "Preview removed. The published photo is showing again." }); }}
            className="flex items-center gap-2 border border-rule px-4 py-2.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-foreground">
            <Trash2 className="h-4 w-4" aria-hidden /> Remove
          </button>
        </div>
        <p role="status" className={cn("mt-4 border-l-2 px-3 py-2 text-sm", status.tone === "ok" ? "border-foreground" : status.tone === "bad" ? "border-destructive text-destructive" : "border-rule text-muted-foreground")}>
          {status.text}
        </p>
      </div>

      <div className="space-y-7">
        <fieldset disabled={!img} className="space-y-3 disabled:opacity-40">
          <legend className="label-mono mb-2 text-muted-foreground">Aspect ratio</legend>
          <div className="flex gap-1.5">
            {RATIOS.map((r) => (
              <button key={r.id} type="button" aria-pressed={ratio.id === r.id} onClick={() => setRatio(r)}
                className={cn("border border-rule px-3 py-1.5 font-mono text-xs", ratio.id === r.id && "bg-foreground text-background")}>
                {r.id}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={!img} className="disabled:opacity-40">
          <legend className="label-mono mb-3 text-muted-foreground">Zoom — {zoom.toFixed(2)}×</legend>
          <Slider aria-label="Zoom" min={1} max={3} step={0.01} value={[zoom]} disabled={!img} onValueChange={(v) => setZoom(v[0] ?? 1)} />
        </fieldset>
        <fieldset disabled={!img} className="disabled:opacity-40">
          <legend className="label-mono mb-2 text-muted-foreground">Treatment</legend>
          <div className="flex gap-1.5">
            {(["mono", "original"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={treatment === t} onClick={() => setTreatment(t)}
                className={cn("border border-rule px-3 py-1.5 text-xs font-medium", treatment === t && "bg-foreground text-background")}>
                {t === "mono" ? "Monochrome" : "Original colour"}
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="label-mono mb-2 text-muted-foreground">Now showing on this device {current.local ? "(local preview)" : "(published photo)"}</p>
          <Portrait className="aspect-[3/4] w-40" />
        </div>
      </div>
    </div>
  );
}
