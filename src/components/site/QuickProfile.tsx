import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";
import type { ReactNode } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { configuredLinks, education, experience, profile, projects, quickSkills } from "@/data/profile";
import { Portrait } from "@/profile/Portrait";

const icons = { email: Mail, linkedin: Linkedin, github: Github, resume: FileText } as const;
const labels = { email: "Email", linkedin: "LinkedIn", github: "GitHub", resume: "View resume" } as const;

/** The recruiter shortcut: everything that matters, no game required. */
export function QuickProfile({ children }: { children: ReactNode }) {
  const job = experience[0];
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" className="w-full overflow-y-auto border-rule bg-background p-0 text-foreground sm:max-w-md">
        <SheetHeader className="border-b border-rule p-6 text-left">
          <p className="label-mono text-muted-foreground">Quick profile</p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <SheetTitle className="font-display text-3xl font-semibold tracking-tight">{profile.name}</SheetTitle>
              <SheetDescription className="mt-1 text-sm text-muted-foreground">
                {profile.role} · {profile.location}
              </SheetDescription>
            </div>
            <Portrait className="h-24 w-20 shrink-0" caption={false} />
          </div>
        </SheetHeader>
        <div className="space-y-7 p-6 text-sm">
          <div className="grid grid-cols-2 gap-2">
            {configuredLinks().map((l) => {
              const Icon = icons[l.id];
              return (
                <a
                  key={l.id}
                  href={l.href}
                  {...(l.id === "email" ? {} : { target: "_blank", rel: "noreferrer" })}
                  className="flex items-center justify-between gap-2 border border-rule px-3 py-2.5 font-medium transition-colors hover:bg-foreground hover:text-background"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    <span className="truncate">{labels[l.id]}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                </a>
              );
            })}
          </div>
          <section>
            <h3 className="label-mono mb-3 text-muted-foreground">Education</h3>
            <ul className="space-y-3">
              {education.map((e) => (
                <li key={e.degree}>
                  <p className="font-medium">{e.degree} — {e.when}{e.detail ? `, ${e.detail}` : ""}</p>
                  <p className="text-muted-foreground">{e.school}</p>
                </li>
              ))}
            </ul>
          </section>
          {job && (
            <section>
              <h3 className="label-mono mb-3 text-muted-foreground">Experience</h3>
              <p className="font-medium">{job.role} — {job.company}</p>
              <p className="text-muted-foreground">{job.when}</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                {job.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </section>
          )}
          <section>
            <h3 className="label-mono mb-3 text-muted-foreground">Technical skills</h3>
            <ul className="flex flex-wrap gap-1.5">
              {quickSkills.map((s) => (
                <li key={s} className="border border-rule px-2 py-1 font-mono text-xs">{s}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="label-mono mb-3 text-muted-foreground">Projects</h3>
            <ul className="space-y-1.5">
              {projects.map((p) => (
                <li key={p.id} className="flex gap-3">
                  <span className="font-mono text-xs text-muted-foreground">{p.code}</span>
                  <span>{p.title}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
