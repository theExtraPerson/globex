# vinext / Cloudflare Workers — Compatibility Validation

Decision: **adopt vinext as the Cloudflare Workers path**, but not before a
gated Next.js 16 + React 19.3 upgrade. The current apps are **not drop-in
compatible** today (see matrix below).

## What vinext is

- `vinext` (npm `vinext@1.4.9`) — "Run Next.js apps on Vite. Drop-in
  replacement for the next CLI." Official Cloudflare project
  (github.com/cloudflare/vinext), MIT, published with SLSA provenance.
- It reimplements the Next.js API surface on Vite (Rolldown/Oxc build).
  Native Cloudflare Workers support via `@cloudflare/vite-plugin` +
  `npx @vinext/cloudflare deploy`; other platforms via Nitro.
- Maintainer FAQ: "You can [use in production], with caution. vinext has
  known compatibility gaps and has not yet been battle-tested across the
  full range of production Next.js workloads." ~94% of the Next 16 API
  surface covered; Partial Prerendering / cacheComponents incomplete.

## Compatibility matrix vs our actual usage

| Requirement (apps/web + apps/admin) | vinext status |
| --- | --- |
| Next.js version: **15.5.4 (pinned)** | ❌ **Blocking.** vinext targets Next.js 16.x only ("No support for deprecated APIs from older versions") |
| React: **18.3.1 (pinned)** | ❌ **Blocking.** peer deps require react/react-dom `^19.3.1` |
| Vite: none today (next CLI) | ⚠️ requires vite `^8.0.0` + `@vitejs/plugin-react ^5.1.4/^6` + `@vitejs/plugin-rsc ^0.5.37` + `react-server-dom-webpack ^19.3.1` |
| App Router, RSC, Server Actions | ✅ full |
| Route handlers (`route.ts`), middleware | ✅ full |
| `next.config` rewrites (`/api/*` → NestJS) | ✅ config is loaded by the plugin (verify at migration) |
| Metadata API, sitemap/robots | ✅ |
| `next/dynamic`, `next/image` | ✅ (image optimization via Cloudflare Images binding) |
| Tailwind CSS 4 (`@tailwindcss/postcss`) | ✅ Lightning CSS default; verify PostCSS pipeline at migration |
| Framer Motion 11, GSAP (client-only) | ⚠️ Framer Motion 11 does not support React 19 → upgrade to Motion 12 (peer) or framer-motion 12 before the React 19 jump |
| Socket.IO client | ✅ client-side only |
| Native Node addons (sharp etc.) | ❌ Workers cannot load Node-API addons — we use none on the render path |
| `outputFileTracingRoot` | n/a — Vite owns build output (standalone Node server also available) |

## Decision

1. **Chosen path:** vinext on Cloudflare Workers for both Next.js apps,
   after the upgrade gate below. Until then, apps run on the standard
   `next` CLI (Vercel/Node self-host) — no vinext config is committed to
   production.
2. **Upgrade gate (prerequisite phase):**
   - Next.js 15.5 → 16.x in `apps/web` (and the new `apps/admin` starts on 16).
   - React 18.3 → 19.3.x; replace Framer Motion 11 with Motion 12 (drop-in
     `motion/react`) or framer-motion ≥12; re-verify react-hook-form,
     TanStack Query v5, `@gsap/react` peer ranges.
   - Re-run browser verification (360/1440, reduced motion) after the jump.
3. **Adoption steps once gated:** `npx vinext init --platform=cloudflare`
   (adds `dev:vinext/build:vinext/start:vinext` alongside the existing next
   scripts — non-destructive), generate `cloudflare.config.ts`, verify
   `/api/*` rewrites and Tailwind output, then `npx @vinext/cloudflare deploy`.
4. **Fallback:** if vinext's remaining gaps bite (PPR/cacheComponents),
   OpenNext (mature, build-output adapter) or Nitro-preset Node self-hosting
   are the escape hatches; the API contract layer is hosting-agnostic.

## Spike evidence

- npm registry metadata `vinext@1.4.9`: engines node ≥22 (we run 26.8),
  peer deps react ^19.3.1 / vite ^8 / plugin-rsc ^0.5.37 (verified 2026-12-15).
- README (github.com/cloudflare/vinext): "What version of Next.js does this
  target? Next.js 16.x." + production-caution FAQ + API coverage table.
- No local `vinext build` was run against apps/web because the Next/React
  version gate above makes it impossible without the upgrade phase; a live
  spike is scheduled as the first task of that phase.
