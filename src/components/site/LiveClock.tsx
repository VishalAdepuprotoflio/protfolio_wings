import { useEffect, useState } from "react";
import { profile } from "@/data/profile";

/** Vishal's local time, ticking live. Renders a placeholder until the browser takes over. */
export function LiveClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    });
    const update = () => setNow(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums" aria-label="Local time in Hyderabad">
      {now ?? "--:--:--"} IST
    </span>
  );
}
