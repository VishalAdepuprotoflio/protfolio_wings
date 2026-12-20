import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import { achievements, certifications, education, experience } from "@/data/profile";

type Row = { file: string; when: string; title: string; org: string; notes: string[]; tags: string[] };

export function Record() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const rows: Row[] = [
    ...education.map((e, i) => ({
      file: `EDU-0${i + 1}`, when: e.when, title: e.degree, org: e.school,
      notes: e.detail ? [e.detail] : [], tags: [] as string[],
    })),
    ...experience.map((x, i) => ({
      file: `EXP-0${i + 1}`, when: x.when, title: x.role, org: x.company,
      notes: [...x.points], tags: [...x.tools],
    })),
    ...certifications.map((c, i) => ({
      file: `CRT-0${i + 1}`, when: c.year ?? "", title: c.title, org: c.issuer, notes: [], tags: [],
    })),
  ];

  return (
    <section id="record" className="border-t border-rule px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <p className="label-mono mb-4 text-muted-foreground">03 — Record</p>
        <h2 className="mb-14 max-w-4xl font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[0.9] tracking-tight">
          Education &amp; <span className="font-serif font-normal italic">experience</span>, on file
        </h2>
        <div ref={ref} className="relative pl-6 md:pl-10">
          <div aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-rule" />
          <motion.div aria-hidden style={{ scaleY }} className="absolute bottom-0 left-0 top-0 w-px origin-top bg-foreground" />
          <ol>
            {rows.map((r) => (
              <li key={r.file} className="relative grid gap-x-8 gap-y-3 border-t border-rule py-8 last:border-b md:grid-cols-12">
                <span aria-hidden className="absolute -left-6 top-9 h-px w-4 bg-foreground md:-left-10 md:w-7" />
                <div className="label-mono flex gap-4 text-muted-foreground md:col-span-3 md:flex-col md:gap-2">
                  <span>File {r.file}</span>
                  <span>{r.when}</span>
                </div>
                <div className="md:col-span-5">
                  <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{r.title}</h3>
                  <p className="mt-1 font-serif text-xl italic text-muted-foreground">{r.org}</p>
                </div>
                <div className="space-y-3 text-sm md:col-span-4">
                  {r.notes.map((n) => <p key={n}>{n}</p>)}
                  {r.tags.length > 0 && (
                    <p className="font-mono text-xs text-muted-foreground">{r.tags.join(" / ")}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
        {achievements.length > 0 && (
          <ul className="mt-10 list-disc space-y-2 pl-5 text-sm">
            {achievements.map((a) => <li key={a}>{a}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
