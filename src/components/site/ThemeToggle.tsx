import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePref } from "@/lib/theme";
import { cn } from "@/lib/utils";

const options: { id: ThemePref; label: string; Icon: typeof Sun }[] = [
  { id: "dark", label: "Dark theme", Icon: Moon },
  { id: "light", label: "Light theme", Icon: Sun },
  { id: "system", label: "Match system theme", Icon: Monitor },
];

export function ThemeToggle() {
  const { pref, set } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex items-center border border-rule">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={pref === id}
          aria-label={label}
          title={label}
          onClick={() => set(id)}
          className={cn(
            "flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground",
            pref === id && "bg-foreground text-background hover:text-background",
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </button>
      ))}
    </div>
  );
}
