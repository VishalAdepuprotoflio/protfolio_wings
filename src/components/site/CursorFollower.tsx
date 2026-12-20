import { useEffect, useRef } from "react";

/**
 * Decorative ring that follows the pointer, only inside elements marked
 * data-cursor-zone, only with a fine pointer. The native cursor always stays.
 */
export function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, shown = false, scale = 1;
    const show = (v: boolean) => {
      if (v === shown) return;
      shown = v;
      el.style.opacity = v ? "1" : "0";
    };
    const frame = () => {
      x += (tx - x) * 0.35;
      y += (ty - y) * 0.35;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(frame) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return show(false);
      const t = e.target instanceof Element ? e.target : null;
      const inZone = !!t?.closest("[data-cursor-zone]");
      const editing = !!t?.closest("input, textarea, select, [contenteditable='true']");
      if (!inZone || editing) return show(false);
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        x = tx;
        y = ty;
      }
      scale = t?.closest("a, button") ? 2.1 : 1;
      show(true);
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const hide = () => show(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 h-9 w-9 rounded-full border border-white opacity-0 mix-blend-difference transition-opacity duration-200"
    />
  );
}
