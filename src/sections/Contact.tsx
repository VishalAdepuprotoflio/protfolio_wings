import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useState } from "react";
import { configuredLinks, profile } from "@/data/profile";

export function Contact() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied("idle"), 2200);
  };
  const [user, domain] = profile.email.split("@");
  return (
    <section id="contact" data-cursor-zone className="paper border-t border-rule px-4 pb-10 pt-24 md:px-8 md:pt-36">
      <div className="mx-auto max-w-[1500px]">
        <p className="label-mono mb-6 text-muted-foreground">07 — Contact</p>
        <h2 className="font-serif text-[clamp(3rem,10vw,10rem)] italic leading-[0.85] tracking-tight">Open a channel.</h2>
        <a
          href={`mailto:${profile.email}`}
          className="group mt-10 block break-all font-display text-[clamp(1.6rem,6.4vw,6.5rem)] font-semibold leading-[0.95] tracking-tight"
        >
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_0.06em] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_0.06em]">
            {user}
            <span className="text-muted-foreground">@{domain}</span>
          </span>
        </a>
        <div className="mt-12 flex flex-wrap items-center gap-3">
          <button type="button" onClick={copy} className="flex items-center gap-2 border border-rule px-4 py-3 text-sm font-medium transition-colors hover:bg-foreground hover:text-background">
            {copied === "ok" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            <span aria-live="polite">
              {copied === "ok" ? "Email copied" : copied === "fail" ? "Copy failed — select the address above" : "Copy email"}
            </span>
          </button>
          {configuredLinks().filter((l) => l.id !== "email").map((l) => (
            <a key={l.id} href={l.href} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 border border-rule px-4 py-3 text-sm font-medium transition-colors hover:bg-foreground hover:text-background">
              {l.label} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          ))}
        </div>
        <footer className="label-mono mt-24 flex flex-wrap justify-between gap-4 border-t border-rule pt-6 text-muted-foreground">
          <span>{profile.name} — {profile.location}</span>
          <span>VISHAL ADEPU</span>
        </footer>
      </div>
    </section>
  );
}
