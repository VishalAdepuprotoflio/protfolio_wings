import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { projects } from "@/data/profile";
import { cn } from "@/lib/utils";

export const OPEN_PROJECT_EVENT = "vishal-exe:open-project";

export function Projects() {
  const [open, setOpen] = useState<string | null>("project-001");
  const reduced = useReducedMotion();

  // The command deck can open a case file ("inspect project-001").
  useEffect(() => {
    const on = (e: Event) => {
      const id = e instanceof CustomEvent && typeof e.detail === "string" ? e.detail : null;
      if (!id) return;
      setOpen(id);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    window.addEventListener(OPEN_PROJECT_EVENT, on);
    return () => window.removeEventListener(OPEN_PROJECT_EVENT, on);
  }, []);

  return (
    <section id="projects" className="border-t border-rule bg-foreground px-4 py-24 text-background md:px-8 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label-mono mb-4 opacity-60">04 — Projects</p>
            <h2 className="font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.9] tracking-tight">
              Case <span className="font-serif font-normal italic">files</span>
            </h2>
          </div>
          <p className="label-mono opacity-60">{projects.length} entries</p>
        </div>
        <ul className="border-t border-background/20">
          {projects.map((p) => {
            const isOpen = open === p.id;
            return (
              <li key={p.id} id={p.id} className="border-b border-background/20">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${p.id}-panel`}
                    onClick={() => setOpen(isOpen ? null : p.id)}
                    className="group grid w-full grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-3 py-6 text-left md:grid-cols-[7rem_minmax(0,1fr)_14rem_auto] md:gap-6 md:py-8"
                  >
                    <span className="font-mono text-sm opacity-60">{p.code}</span>
                    <span
                      className={cn(
                        "font-display text-[clamp(1.5rem,4.4vw,4rem)] font-semibold leading-none tracking-tight transition-[letter-spacing,opacity] duration-500",
                        !isOpen && "opacity-55 group-hover:tracking-normal group-hover:opacity-100",
                      )}
                    >
                      {p.title}
                    </span>
                    <span className="label-mono hidden opacity-60 md:block">{p.kind}</span>
                    {isOpen ? <Minus className="h-5 w-5 self-center" aria-hidden /> : <Plus className="h-5 w-5 self-center" aria-hidden />}
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`${p.id}-panel`}
                      role="region"
                      aria-label={`${p.title} case file`}
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-10 md:grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
                        <span className="label-mono opacity-60 md:col-start-1">Case file</span>
                        <p className="max-w-xl font-serif text-2xl leading-snug md:text-3xl">{p.description}</p>
                        <div>
                          <p className="label-mono mb-3 opacity-60 md:hidden">{p.kind}</p>
                          {p.stack.length > 0 && (
                            <>
                              <p className="label-mono mb-3 opacity-60">Stack</p>
                              <ul className="flex flex-wrap gap-1.5">
                                {p.stack.map((s) => (
                                  <li key={s} className="border border-background/30 px-2.5 py-1 font-mono text-xs">{s}</li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
