import { Link } from "@tanstack/react-router";
import { Crosshair, UserRound } from "lucide-react";
import { QuickProfile } from "./QuickProfile";
import { ThemeToggle } from "./ThemeToggle";

export const SECTIONS = [
  { id: "top", label: "Index" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "record", label: "Record" },
  { id: "projects", label: "Projects" },
  { id: "operation", label: "Operation" },
  { id: "deck", label: "Command deck" },
  { id: "contact", label: "Contact" },
] as const;

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-rule bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center justify-between gap-3 px-4 md:px-8">
        <a href="#top" className="shrink-0 font-display text-base font-semibold tracking-tight">
          VISHAL ADEPU
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-6 lg:flex">
          {SECTIONS.slice(1).map((s) => (
            <a key={s.id} href={`#${s.id}`} className="label-mono text-muted-foreground transition-colors hover:text-foreground">
              {s.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <QuickProfile>
            <button
              type="button"
              className="flex h-8 items-center gap-2 border border-rule px-2.5 text-xs font-medium transition-colors hover:bg-foreground hover:text-background"
            >
              <UserRound className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">Quick profile</span>
              <span className="sm:hidden">Profile</span>
            </button>
          </QuickProfile>
          <Link
            to="/operation"
            className="flex h-8 items-center gap-2 bg-foreground px-2.5 text-xs font-medium text-background transition-opacity hover:opacity-85"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden />
            Play
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
