import { CornerDownLeft } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { OPEN_PROJECT_EVENT } from "@/sections/Projects";
import { cn } from "@/lib/utils";
import { ALL_COMMANDS, CATEGORIES, runCommand } from "./commands";

type Line = { id: number; input: string; output: ReactNode };

export function CommandDeck() {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const [pick, setPick] = useState(0);
  const [tab, setTab] = useState(0);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const v = value.trim().toLowerCase();
    if (!v) return [];
    return ALL_COMMANDS.filter((c) => c.startsWith(v) && c !== v).slice(0, 6);
  }, [value]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const exec = (raw: string) => {
    const input = raw.trim();
    if (!input) return;
    const res = runCommand(input);
    setHistory((h) => (h[h.length - 1] === input ? h : [...h, input]));
    setCursor(-1);
    setValue("");
    setPick(0);
    if (res.clear) return setLines([]);
    setLines((l) => [...l.slice(-40), { id: ++idRef.current, input, output: res.output }]);
    if (res.openProject) window.dispatchEvent(new CustomEvent(OPEN_PROJECT_EVENT, { detail: res.openProject }));
    if (res.openUrl) window.open(res.openUrl, "_blank", "noopener,noreferrer");
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      exec(value);
    } else if (e.key === "Tab" && suggestions.length) {
      e.preventDefault();
      setValue(suggestions[pick % suggestions.length] ?? value);
      setPick(0);
    } else if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setPick((p) => (p + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length && value) {
      e.preventDefault();
      setPick((p) => (p - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setValue(history[next] ?? "");
    } else if (e.key === "ArrowDown" && cursor >= 0) {
      e.preventDefault();
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(-1);
        setValue("");
      } else {
        setCursor(next);
        setValue(history[next] ?? "");
      }
    } else if (e.key === "Escape") {
      setValue("");
    }
  };

  const category = CATEGORIES[tab] ?? CATEGORIES[0];

  return (
    <section id="deck" className="border-t border-rule bg-surface px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="label-mono mb-4 text-muted-foreground">06 — Command deck</p>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[0.9] tracking-tight">
            Ask the <span className="font-serif font-normal italic">record</span> directly
          </h2>
          <p className="mt-5 max-w-sm text-sm text-muted-foreground">
            Type a command, or pick one below. Everything runs inside this page — nothing is scanned or sent anywhere.
          </p>
          <div role="tablist" aria-label="Command categories" className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-b border-rule">
            {CATEGORIES.map((c, i) => (
              <button
                key={c.label}
                role="tab"
                type="button"
                aria-selected={tab === i}
                onClick={() => setTab(i)}
                className={cn("label-mono -mb-px border-b pb-2 transition-colors", tab === i ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                {c.label}
              </button>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {category?.commands.map((c) => (
              <li key={c}>
                <button type="button" onClick={() => { exec(c); inputRef.current?.focus({ preventScroll: true }); }}
                  className="border border-rule bg-background px-2.5 py-1.5 font-mono text-xs transition-colors hover:bg-foreground hover:text-background">
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-8">
          <div className="border border-rule bg-background font-mono text-[13px] leading-relaxed" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
            <div className="label-mono flex items-center justify-between border-b border-rule px-4 py-2.5 text-muted-foreground">
              <span>vishal@exe — command deck</span>
              <span>local session</span>
            </div>
            <div ref={scrollRef} className="h-[26rem] overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-label="Command output">
              <p className="text-muted-foreground">VISHAL ADEPU command deck. Type "help" to list commands.</p>
              {lines.map((l) => (
                <div key={l.id} className="mt-4">
                  <p><span className="text-muted-foreground">❯</span> {l.input}</p>
                  <div className="mt-1.5 animate-[scan-in_0.35s_ease-out] whitespace-pre-wrap">{l.output}</div>
                </div>
              ))}
            </div>
            <div className="relative border-t border-rule">
              {suggestions.length > 0 && (
                <ul id="deck-suggestions" role="listbox" aria-label="Suggestions" className="absolute inset-x-0 bottom-full border-t border-rule bg-surface-2">
                  {suggestions.map((s, i) => (
                    <li key={s} role="option" aria-selected={i === pick}>
                      <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); exec(s); }}
                        className={cn("block w-full px-4 py-1.5 text-left", i === pick ? "bg-foreground text-background" : "hover:bg-accent")}>
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <form className="flex items-center gap-2 px-4" onSubmit={(e) => { e.preventDefault(); exec(value); }}>
                <label htmlFor="deck-input" className="text-muted-foreground">❯</label>
                <input
                  id="deck-input"
                  ref={inputRef}
                  value={value}
                  onChange={(e) => { setValue(e.target.value); setPick(0); }}
                  onKeyDown={onKey}
                  aria-label="Command input"
                  aria-autocomplete="list"
                  aria-controls="deck-suggestions"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  placeholder="type a command…"
                  className="h-12 min-w-0 flex-1 bg-transparent text-foreground caret-foreground outline-hidden placeholder:text-muted-foreground"
                />
                <button type="submit" aria-label="Run command" className="flex h-8 w-8 shrink-0 items-center justify-center border border-rule text-muted-foreground transition-colors hover:bg-foreground hover:text-background">
                  <CornerDownLeft className="h-3.5 w-3.5" aria-hidden />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
