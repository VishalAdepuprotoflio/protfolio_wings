import type { ReactNode } from "react";
import {
  achievements, certifications, configuredLinks, education, experience, profile, projects, quickSkills, skillGroups,
} from "@/data/profile";
import { MISSION_IDS, MISSIONS, rankFor } from "@/game/engine/missions";
import { completion, loadSave } from "@/game/engine/progress";

export type Result = { output: ReactNode; clear?: boolean; openProject?: string; openUrl?: string };

export const CATEGORIES: { label: string; commands: string[] }[] = [
  { label: "Profile", commands: ["whoami", "about", "inspect profile", "recruiter mode", "education", "experience", "certifications"] },
  { label: "Work", commands: ["skills", "map skills", "projects", "inspect project-001", "security", "security report", "cloud", "ai"] },
  { label: "Contact", commands: ["contact", "connect", "resume", "resume --open", "github", "linkedin"] },
  { label: "System", commands: ["help", "scan", "system status", "operation status", "clear"] },
];
export const ALL_COMMANDS = [
  ...CATEGORIES.flatMap((c) => c.commands),
  ...projects.slice(1).map((p) => `inspect ${p.id}`),
];

const Rows = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 gap-y-1">
    {rows.map(([k, v]) => (
      <div key={k} className="contents">
        <dt className="text-muted-foreground">{k}</dt>
        <dd className="min-w-0 break-words">{v}</dd>
      </div>
    ))}
  </dl>
);
const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="underline underline-offset-4 hover:no-underline">
    {children}
  </a>
);
const link = (id: "linkedin" | "github" | "resume") => configuredLinks().find((l) => l.id === id)?.href ?? null;
const Missing = ({ what }: { what: string }) => <p className="text-muted-foreground">{what} link is not configured yet.</p>;
const job = experience[0];

const SkillMap = () => (
  <svg viewBox="0 0 640 250" className="w-full max-w-2xl" role="img" aria-label="Skill relationship diagram">
    {skillGroups.map((g, i) => {
      const x = 50 + (i % 4) * 160;
      const y = 44 + Math.floor(i / 4) * 124;
      return (
        <g key={g.id}>
          <line x1={320} y1={125} x2={x + 30} y2={y} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="2 4" />
          <rect x={x - 40} y={y - 16} width={140} height={22} fill="none" stroke="currentColor" strokeOpacity={0.6} />
          <text x={x + 30} y={y - 1} textAnchor="middle" className="fill-current text-[10px] uppercase tracking-widest">{g.label}</text>
          {g.skills.map((s, j) => (
            <text key={s} x={x - 36} y={y + 22 + j * 13} className="fill-current text-[10px] opacity-70">└ {s}</text>
          ))}
        </g>
      );
    })}
    <circle cx={320} cy={125} r={5} fill="currentColor" />
  </svg>
);

export function runCommand(raw: string): Result {
  const cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!cmd) return { output: null };

  if (cmd.startsWith("inspect project-")) {
    const p = projects.find((x) => x.id === cmd.slice("inspect ".length));
    if (!p) return { output: <p>No case file with that id. Try: {projects.map((x) => x.id).join(", ")}</p> };
    return {
      openProject: p.id,
      output: (
        <div className="space-y-2">
          <p>Opening case file {p.code} in Projects…</p>
          <Rows rows={[["title", p.title], ["type", p.kind], ["summary", p.description], ...(p.stack.length ? [["stack", p.stack.join(", ")] as [string, ReactNode]] : [])]} />
        </div>
      ),
    };
  }

  switch (cmd) {
    case "help":
      return {
        output: (
          <div className="space-y-3">
            {CATEGORIES.map((c) => (
              <div key={c.label}>
                <p className="text-muted-foreground">{c.label.toUpperCase()}</p>
                <p className="leading-relaxed">{c.commands.join("   ")}</p>
              </div>
            ))}
            <p className="text-muted-foreground">Tab completes · ↑ ↓ recalls history · all commands run locally in this page.</p>
          </div>
        ),
      };
    case "clear":
      return { output: null, clear: true };
    case "whoami":
      return { output: <p>{profile.name} — {profile.role}. {profile.location}.</p> };
    case "about":
      return { output: <div className="space-y-2">{profile.about.map((p) => <p key={p}>{p}</p>)}</div> };
    case "inspect profile":
      return {
        output: (
          <Rows rows={[
            ["name", profile.name], ["location", profile.location], ["focus", profile.role],
            ["studying", `${education[0]?.degree} · ${education[0]?.school} · ${education[0]?.when}`],
            ["graduated", `${education[1]?.degree} · ${education[1]?.when} · ${education[1]?.detail}`],
            ["experience", job ? `${job.role}, ${job.company} (${job.when})` : "—"],
            ["projects", String(projects.length)], ["email", <Ext href={`mailto:${profile.email}`}>{profile.email}</Ext>],
          ]} />
        ),
      };
    case "recruiter mode":
      return {
        output: (
          <div className="space-y-2">
            <p className="font-bold">{profile.name} — recruiter summary</p>
            <Rows rows={[
              ["education", "M.Tech Cyber Security (expected 2027) · B.Tech CSE (Cyber Security), 2024, CGPA 7.73"],
              ["experience", "Cyber Security Intern, Supraja Technologies — 12 vulnerability assessments"],
              ["skills", quickSkills.join(", ")],
              ["projects", projects.map((p) => p.title).join(" · ")],
              ["reach", <span className="flex flex-wrap gap-x-4">{configuredLinks().map((l) => <Ext key={l.id} href={l.href}>{l.label}</Ext>)}</span>],
            ]} />
          </div>
        ),
      };
    case "skills":
      return { output: <Rows rows={skillGroups.map((g) => [g.label.toLowerCase(), g.skills.join(", ")])} /> };
    case "map skills":
      return { output: <SkillMap /> };
    case "projects":
      return {
        output: (
          <div>
            {projects.map((p) => <p key={p.id}>{p.id}  {p.title} <span className="text-muted-foreground">— {p.kind}</span></p>)}
            <p className="mt-2 text-muted-foreground">Run "inspect project-001" to open a case file.</p>
          </div>
        ),
      };
    case "experience":
      return { output: job ? <Rows rows={[["role", job.role], ["company", job.company], ["period", job.when], ["work", job.points.join(" ")], ["tools", job.tools.join(", ")]]} /> : null };
    case "education":
      return { output: <div className="space-y-1">{education.map((e) => <p key={e.degree}>{e.degree} — {e.school} — {e.when}{e.detail ? ` — ${e.detail}` : ""}</p>)}</div> };
    case "certifications":
      return {
        output: certifications.length || achievements.length
          ? <div>{certifications.map((c) => <p key={c.title}>{c.title} — {c.issuer}</p>)}{achievements.map((a) => <p key={a}>{a}</p>)}</div>
          : <p className="text-muted-foreground">No certifications have been added to this profile yet.</p>,
      };
    case "cloud":
      return { output: <Rows rows={[["tools", "AWS EC2, Docker, Git, GitHub"], ["used in", "OTT Streaming Platform — containerised with Docker and deployed on AWS EC2"]]} /> };
    case "security":
      return { output: <Rows rows={[["tools", "Burp Suite, Nmap, Google Dorking"], ["areas", "Vulnerability assessment, SQL Injection, XSS, password/OTP bypass"], ["experience", "Cyber Security Intern, Supraja Technologies"], ["more", 'run "security report"']]} /> };
    case "security report":
      return {
        output: job ? (
          <div className="space-y-2">
            <p className="font-bold">INTERNSHIP REPORT — {job.company.toUpperCase()}</p>
            <Rows rows={[
              ["period", job.when], ["role", job.role], ["assessments", "12 vulnerability assessments completed"],
              ["findings", "SQL Injection · Cross-Site Scripting (XSS) · password/OTP bypass"], ["tools", job.tools.join(", ")],
            ]} />
            <p className="text-muted-foreground">Summary of past internship work. This page performs no scanning.</p>
          </div>
        ) : null,
      };
    case "ai":
      return { output: <Rows rows={[["models", "Random Forest, KNN, CNN, LSTM"], ["project", "Network Intrusion Detection System — KDDCup 99 dataset"], ["stack", "Python, Flask, MongoDB, Firebase"]]} /> };
    case "contact":
    case "connect":
      return { output: <Rows rows={configuredLinks().map((l) => [l.label.toLowerCase(), <Ext href={l.href}>{l.id === "email" ? profile.email : l.href}</Ext>])} /> };
    case "resume": {
      const r = link("resume");
      return { output: r ? <p><Ext href={r}>Open resume (Google Drive)</Ext> — or run "resume --open".</p> : <Missing what="Resume" /> };
    }
    case "resume --open": {
      const r = link("resume");
      return r ? { openUrl: r, output: <p>Opening resume in a new tab… <Ext href={r}>Open it here</Ext> if nothing happened.</p> } : { output: <Missing what="Resume" /> };
    }
    case "github": {
      const r = link("github");
      return { output: r ? <Ext href={r}>{r}</Ext> : <Missing what="GitHub" /> };
    }
    case "linkedin": {
      const r = link("linkedin");
      return { output: r ? <Ext href={r}>{r}</Ext> : <Missing what="LinkedIn" /> };
    }
    case "scan":
      return {
        output: (
          <div>
            <p className="text-muted-foreground">Local interface scan (simulated — no network activity).</p>
            <p>[ok] profile record ........ 1</p>
            <p>[ok] education records ..... {education.length}</p>
            <p>[ok] experience records .... {experience.length}</p>
            <p>[ok] project case files .... {projects.length}</p>
            <p>[ok] skills indexed ........ {skillGroups.reduce((n, g) => n + g.skills.length, 0)}</p>
            <p>[ok] contact channels ...... {configuredLinks().length}</p>
          </div>
        ),
      };
    case "system status": {
      const dark = document.documentElement.classList.contains("dark");
      return {
        output: (
          <Rows rows={[
            ["interface", "VISHAL ADEPU  command deck (local simulation)"],
            ["theme", dark ? "dark" : "light"],
            ["viewport", `${window.innerWidth} × ${window.innerHeight}`],
            ["local time", new Date().toLocaleTimeString()],
            ["online", navigator.onLine ? "yes" : "no"],
          ]} />
        ),
      };
    }
    case "operation status": {
      const save = loadSave();
      if (!save?.started) return { output: <p>No operation in progress on this device. Start one from the Operation section.</p> };
      const c = completion(save.missions);
      return {
        output: (
          <div className="space-y-1">
            <p>OPERATION: DEEP SIGNAL — {c.percent}% · {save.xp} XP · {rankFor(save.xp)}</p>
            {MISSION_IDS.map((id) => (
              <p key={id}>
                [{save.missions[id] === "complete" ? "x" : " "}] {String(MISSIONS[id].index).padStart(2, "0")} {MISSIONS[id].title}
                <span className="text-muted-foreground"> — {save.missions[id]}</span>
              </p>
            ))}
          </div>
        ),
      };
    }
    default: {
      const near = ALL_COMMANDS.filter((c) => c.startsWith(cmd.split(" ")[0] ?? "")).slice(0, 4);
      return {
        output: (
          <p>
            Unknown command: "{raw.trim()}".{" "}
            {near.length ? `Did you mean: ${near.join(", ")}?` : 'Type "help" for the list.'}
          </p>
        ),
      };
    }
  }
}
