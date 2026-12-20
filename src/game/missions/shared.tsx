import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MissionProps = { onComplete: (mistakes: number) => void };

export const Feedback = ({ tone, children }: { tone: "ok" | "bad" | "info"; children: ReactNode }) => (
  <p
    role="status"
    className={cn(
      "border-l-2 px-3 py-2 text-sm",
      tone === "ok" && "border-signal bg-signal/10",
      tone === "bad" && "border-destructive bg-destructive/10",
      tone === "info" && "border-rule bg-muted text-muted-foreground",
    )}
  >
    {children}
  </p>
);

export const Choice = ({ children, state, ...rest }: { children: ReactNode; state?: "right" | "wrong" | undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    {...rest}
    className={cn(
      "border border-rule px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-accent disabled:cursor-default disabled:hover:bg-transparent",
      state === "right" && "border-signal bg-signal/15 hover:bg-signal/15 disabled:hover:bg-signal/15",
      state === "wrong" && "border-destructive bg-destructive/15 line-through opacity-70",
      rest.className,
    )}
  >
    {children}
  </button>
);
