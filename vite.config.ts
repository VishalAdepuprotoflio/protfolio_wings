// The TanStack config package already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// BASE_PATH is used for GitHub Pages deployment.
// - For a project site (most common): "/<repo-name>/"
// - For a user site (<username>.github.io): "/"
// The GitHub Actions workflow sets this automatically.
const base = process.env.BASE_PATH || "/";

export default defineConfig({
  vite: {
    base,
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    prerender: {
      // Pre-render pages into static HTML files for GitHub Pages.
      enabled: true,
      // Crawl links from "/" to find other pages (like /operation).
      crawlLinks: true,
      // Also list routes explicitly so they are always generated.
      pages: [{ path: "/" }, { path: "/operation" }, { path: "/studio" }],
    },
  },
  // "static" preset outputs a fully static site (good for GitHub Pages).
  nitro: {
    preset: "static",
  },
});
