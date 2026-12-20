import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The game (and three.js) loads only when this page is opened.
const Game = lazy(() => import("@/game/Game"));

const title = "Operation: Deep Signal — play the VISHAL Adepu tactical resume";
const description =
  "Command a five-unit squad across a 3D world and complete six short missions to uncover Adepu Vishal's projects, security experience and education.";

export const Route = createFileRoute("/operation")({
  ssr: false,
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Operation,
});

function Operation() {
  return (
    <Suspense
      fallback={
        <div className="game-root fixed inset-0 flex flex-col items-center justify-center gap-4" role="status">
          <p className="label-mono text-signal">Operation: Deep Signal</p>
          <p className="text-lg font-bold uppercase tracking-widest">Loading…</p>
          <Link to="/" className="text-xs text-muted-foreground underline underline-offset-4">Skip to Direct Mode</Link>
        </div>
      }
    >
      <Game />
    </Suspense>
  );
}
