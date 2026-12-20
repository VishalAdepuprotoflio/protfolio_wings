import { motion, useReducedMotion } from "motion/react";
import { education, profile } from "@/data/profile";
import { Portrait } from "@/profile/Portrait";

export function About() {
  const reduced = useReducedMotion();
  const [lead, ...rest] = profile.about;
  return (
    <section id="about" className="border-t border-rule px-4 py-24 md:px-8 md:py-36">
      <div className="mx-auto grid max-w-[1500px] gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="label-mono mb-6 text-muted-foreground">01 — About</p>
          <motion.div
            initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }}
            whileInView={{ clipPath: "inset(0 0 0% 0)" }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Portrait className="aspect-[4/5] w-full max-w-sm" />
          </motion.div>
        </div>
        <div className="md:col-span-8 md:pl-10">
          <p className="font-serif text-[clamp(1.9rem,4.2vw,3.8rem)] leading-[1.05] tracking-tight first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-[2.6em] first-letter:font-bold first-letter:leading-[0.8]">
            {lead}
          </p>
          <div className="mt-12 grid gap-10 md:grid-cols-2">
            <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
              {rest.map((p) => <p key={p}>{p}</p>)}
            </div>
            <dl className="divide-y divide-rule border-y border-rule text-sm">
              {[
                ["Based in", profile.location],
                ["Studying", `${education[0]?.degree ?? ""}, ${education[0]?.when ?? ""}`],
                ["Focus", "Web application security, full-stack development"],
                ["Email", profile.email],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-3">
                  <dt className="label-mono pt-0.5 text-muted-foreground">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
