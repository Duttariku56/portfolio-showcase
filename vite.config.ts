// @lovable.dev/vite-tanstack-config already includes the following - do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
//
// @lovable.dev/vite-tanstack-config only auto-enables the nitro build when it
// detects Lovable's own sandbox (LOVABLE_SANDBOX / DEV_SERVER__PROJECT_PATH env
// vars). Outside that sandbox — e.g. Netlify's own build runners — it silently
// skips the deploy plugin, so no real server function gets generated. Force it
// on explicitly, hard-pinned to Nitro's "netlify" preset so builds are
// identical everywhere and produce the Netlify Function + dist/ layout Netlify
// expects (publish directory: "dist").
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: {
    preset: "netlify",
  },
});
