import "server-only";
import { env } from "cloudflare:workers";

/**
 * Server-side API boundary (BFF): Cloudflare Worker → NestJS API on Railway.
 *
 * This module is server-only. It reads the API origin from the API_BASE_URL
 * binding (cloudflare.config.ts), so the Railway URL and any credentials never
 * reach browser code. The browser always calls its own frontend origin (/api/*)
 * and the Worker's route handler forwards the request with apiFetch().
 *
 * Local dev: override with the API_BASE_URL environment variable, e.g.
 *   API_BASE_URL=http://localhost:3000/ pnpm dev
 */
export async function apiFetch(
  path: string,
  init: RequestInit = {},
) {
  // Read the binding lazily: build-time prerendering imports this module in
  // Node, where Worker bindings are unavailable. Requests run in the Worker.
  const API_BASE_URL = env.API_BASE_URL;

  if (!API_BASE_URL) {
    throw new Error(
      "API_BASE_URL binding is not configured on this Worker. " +
        "Set API_BASE_URL in cloudflare.config.ts (or the API_BASE_URL environment variable).",
    );
  }

  const url = new URL(
    path.replace(/^\/+/, ""),
    `${API_BASE_URL.replace(/\/+$/, "")}/`,
  );

  const headers = new Headers(init.headers);

  headers.set("Accept", "application/json");

  return fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });
}
