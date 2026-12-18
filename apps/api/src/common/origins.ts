import { ConfigService } from '@nestjs/config';

/**
 * Browser origins allowed to call the API cross-origin.
 *
 * With the BFF architecture the browser only talks to its own Cloudflare Worker
 * origin, and the Worker calls this API server-to-server (no Origin header).
 * This allow-list therefore guards the remaining direct browser → API calls:
 * it drives both CORS (main.ts) and the CSRF Origin check (CsrfGuard).
 */
export const DEFAULT_CORS_ORIGINS = [
  'http://localhost:3100', // Local web app (Next.js / Vite)
  'http://localhost:3200', // Local admin app (Next.js / Vite)
  'http://localhost:3000', // Local fallback
  'https://globex-gamma.vercel.app', // Production web app (Vercel)
  'https://globex-admin.vercel.app', // Production admin app (Vercel)
  'https://globexshipping.ca', // Production custom domain
  'https://www.globexshipping.ca', // Production custom domain (www)
  'https://admin.globexshipping.ca', // Admin app custom domain
  'https://api.globexshipping.ca', // API domain
];

/**
 * Comma-separated CORS_ORIGIN env var wins; otherwise the defaults above.
 * Values are normalized (trimmed, no trailing slash) so an Origin header
 * comparison is exact.
 */
export function getAllowedOrigins(configService: ConfigService): string[] {
  const configured = configService.get<string>('CORS_ORIGIN');
  const origins = configured
    ?.split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return origins?.length ? origins : DEFAULT_CORS_ORIGINS;
}
