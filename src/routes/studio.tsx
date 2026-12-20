import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { isPreviewHost } from "@/lib/preview-host";
import { ImageManager } from "@/profile/ImageManager";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Photo studio — VISHAL Adepu" },
      { name: "description", content: "Owner tool for previewing the VISHAL ADEPU profile photo." },
      { property: "og:title", content: "Photo studio — VISHAL ADEPU" },
      { property: "og:description", content: "Owner tool for previewing the VISHAL ADEPU  profile photo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Studio,
});

function Studio() {
  // The manager only appears while editing in preview, never on the published site.
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => setAllowed(isPreviewHost(window.location.hostname)), []);

  return (
    <main className="min-h-svh px-4 py-8 md:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-base font-semibold tracking-tight">
            ← VISHAL<span className="font-serif italic font-normal">.exe</span>
          </Link>
          <ThemeToggle />
        </div>
        <p className="label-mono mb-3 text-muted-foreground">Owner tool</p>
        <h1 className="font-display text-[clamp(2.2rem,6vw,4.5rem)] font-semibold leading-[0.9] tracking-tight">
          Photo <span className="font-serif font-normal italic">studio</span>
        </h1>
        {allowed === null ? null : allowed ? (
          <>
            <p className="mt-5 max-w-2xl text-sm text-muted-foreground">
              Try a photo, crop and treatment across the site. What you save here is a preview stored in this browser
              only. To change the photo every visitor sees, replace the portrait asset in the project source.
            </p>
            <div className="mt-10"><ImageManager /></div>
          </>
        ) : (
          <p className="mt-5 max-w-xl text-sm text-muted-foreground">This tool is only available while editing the site.</p>
        )}
      </div>
    </main>
  );
}
