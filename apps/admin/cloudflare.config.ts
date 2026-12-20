import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "globex-admin",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-16",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      // Server-only API origin used by apiFetch (src/lib/server/api.ts).
      // Override for local dev: API_BASE_URL=http://localhost:3000/ pnpm dev
      API_BASE_URL: bindings.text(
        process.env.API_BASE_URL ??
          "https://globex-production-f47547b3.up.railway.app/api"
      ),

      APP_ENV: bindings.text("production"),
    },
  }),
});
