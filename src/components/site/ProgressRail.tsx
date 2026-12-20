import { motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { SECTIONS } from "./Nav";

/** Shows where the visitor is: a thin bar on phones, a labelled rail on wide screens. */
export function ProgressRail() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [active, setActive] = useState<string>("top");

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <motion.div
        aria-hidden
        style={{ scaleX: x }}
        className="fixed inset-x-0 top-14 z-40 h-px origin-left bg-foreground xl:hidden"
      />
      <nav aria-label="Page progress" className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
        <ol className="space-y-3">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className="group flex items-center justify-end gap-3"
              >
                <span
                  className={cn(
                    "label-mono text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
                    active === s.id && "text-foreground opacity-100",
                  )}
                >
                  {String(i).padStart(2, "0")} {s.label}
                </span>
                <span
                  className={cn(
                    "h-px bg-muted-foreground transition-all duration-300",
                    active === s.id ? "w-8 bg-foreground" : "w-3",
                  )}
                />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
