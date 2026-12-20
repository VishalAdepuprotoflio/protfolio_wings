import { Link } from "@tanstack/react-router";
import { ArrowDown, Crosshair } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { LiveClock } from "@/components/site/LiveClock";
import { QuickProfile } from "@/components/site/QuickProfile";
import { profile } from "@/data/profile";
import { Portrait } from "@/profile/Portrait";

const WORD = "VISHAL".split("");

export function Hero() {
  const reduced = useReducedMotion();
  return (
    <section id="top" data-cursor-zone className="paper relative flex min-h-svh flex-col justify-end overflow-hidden px-4 pb-8 pt-24 md:px-8">
      <div className="mx-auto w-full max-w-[1500px]">
        <div className="label-mono mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-muted-foreground">
          <span>Portfolio / 2026</span>
          <span className="hidden sm:inline">{profile.location}</span>
          <LiveClock />
        </div>

        <a href="#top" className="shrink-0 font-display text-base font-semibold tracking-tight">
          ADEPU
        </a>

        <div className="relative">
          <Portrait
            priority
            className="relative z-0 mb-6 ml-auto aspect-[3/4] w-[46%] max-w-[260px] md:absolute md:bottom-[18%] md:right-[4%] md:mb-0 md:w-[22%] md:max-w-[320px]"
          />
          <h1
            aria-label="VISHAL ADEPU"
            className="pointer-events-none relative z-10 flex items-baseline font-display text-[clamp(4.2rem,21.5vw,22rem)] font-bold leading-[0.8] tracking-[-0.06em] text-foreground mix-blend-difference dark:mix-blend-normal"
          >

            <span aria-hidden className="flex overflow-hidden pb-[0.06em] pr-[0.04em]">
              {WORD.map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block text-white dark:text-foreground"
                  initial={reduced ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.05 * i, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            <motion.span
              aria-hidden
              className="font-serif text-[0.42em] font-normal italic tracking-normal text-white dark:text-foreground"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.75 }}
            >

            </motion.span>
          </h1>
        </div>

        <div className="mt-8 grid gap-8 border-t border-rule pt-6 md:grid-cols-12">
          <p className="text-lg leading-snug md:col-span-5 md:text-xl">
            <span className="font-serif text-2xl italic md:text-3xl">{profile.name}.</span>{" "}
            {profile.summary}
          </p>
          <div className="flex flex-wrap items-start gap-3 md:col-span-7 md:justify-end">
            <Link
              to="/operation"
              className="group flex items-center gap-3 bg-foreground px-5 py-3.5 text-sm font-medium text-background"
            >
              <Crosshair className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" aria-hidden />
              Play Operation: Deep Signal
            </Link>
            <QuickProfile>
              <button type="button" className="border border-rule px-5 py-3.5 text-sm font-medium transition-colors hover:bg-foreground hover:text-background">
                Skip to quick profile
              </button>
            </QuickProfile>
            <a href="#about" className="flex items-center gap-2 px-2 py-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
              Read on <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
