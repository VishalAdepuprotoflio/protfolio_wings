// Mission 05 — spatial: the Archivist walks to three record vaults in the world.
import { Check, Navigation } from "lucide-react";
import { education, experience } from "@/data/profile";
import { sfx } from "../audio";
import { node, VAULT_IDS } from "../engine/nav";
import { useGame } from "../engine/store";

const RECORDS = [
  { vault: VAULT_IDS[0], title: education[0]?.degree ?? "", body: `${education[0]?.school} · ${education[0]?.when}` },
  { vault: VAULT_IDS[1], title: education[1]?.degree ?? "", body: `${education[1]?.school} · ${education[1]?.when} · ${education[1]?.detail}` },
  { vault: VAULT_IDS[2], title: experience[0]?.role ?? "", body: `${experience[0]?.company} · ${experience[0]?.when}` },
] as const;

export function ArchivesMission() {
  const vaults = useGame((s) => s.vaults);
  const moving = useGame((s) => s.unitStatus.archivist === "moving");
  const send = (id: (typeof VAULT_IDS)[number]) => {
    const g = useGame.getState();
    g.selectUnit("archivist");
    if (g.moveUnit("archivist", node(id))) sfx("move");
    g.closeMission();
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Three record vaults stand beyond the Education sector. Walk the Archivist to each one — right-click a vault on
        the map, or use the buttons here. This panel closes so you can watch the route.
      </p>
      <ul className="grid gap-2 sm:grid-cols-3">
        {RECORDS.map((r, i) => {
          const found = vaults.includes(r.vault);
          return (
            <li key={r.vault} className="flex flex-col justify-between gap-3 border border-rule p-3">
              <div>
                <p className="label-mono text-muted-foreground">Vault {i + 1}</p>
                {found ? (
                  <>
                    <p className="mt-1 text-sm font-bold">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.body}</p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Sealed record</p>
                )}
              </div>
              {found ? (
                <span className="flex items-center gap-1.5 text-xs font-bold text-signal"><Check className="h-3.5 w-3.5" aria-hidden /> Recovered</span>
              ) : (
                <button type="button" disabled={moving} onClick={() => send(r.vault)}
                  className="flex items-center justify-center gap-2 bg-primary px-3 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-40">
                  <Navigation className="h-3.5 w-3.5" aria-hidden /> Send Archivist
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
