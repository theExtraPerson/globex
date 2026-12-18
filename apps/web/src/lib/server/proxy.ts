import "server-only";
import { apiFetch } from "./api";

/**
 * Server-side API proxy (BFF).
 *
 * Browser → Cloudflare Worker (route handler) → NestJS API on Railway.
 * The browser only ever calls its own origin, so cookies stay first-party and
 * the API origin / server-side credentials are never exposed to client code.
 * Authentication (JWT cookie or bearer) and CSRF (double-submit token) are
 * enforced by the NestJS API; this handler only transports the request.
 */

/** Only end-to-end headers the API needs; never forward hop-by-hop headers. */
const REQUEST_HEADERS = [
  "content-type",
  "authorization",
  "cookie",
  "x-csrf-token",
  "x-request-id",
];

const SKIPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "content-length",
  "content-encoding",
  "set-cookie", // re-appended below via getSetCookie()
]);

/** Forward a same-origin /api/* request to the NestJS API and stream back its response. */
export async function proxyToApi(
  request: Request,
  path: string[],
): Promise<Response> {
  const apiPath = `api/${path.join("/")}${new URL(request.url).search}`;

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  let upstream: Response;
  try {
    upstream = await apiFetch(apiPath, {
      method: request.method,
      headers,
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : request.body,
      // Required by undici when streaming a request body; ignored by workerd.
      duplex: "half",
    } as RequestInit);
  } catch {
    // Network-level failure (DNS, refused, timeout): answer with a structured
    // ProblemDetails body instead of an HTML error page.
    return Response.json(
      {
        type: "about:blank",
        title: "Bad Gateway",
        status: 502,
        detail: "The API is unreachable.",
        code: "UPSTREAM_UNAVAILABLE",
      },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (!SKIPPED_RESPONSE_HEADERS.has(name.toLowerCase())) {
      responseHeaders.append(name, value);
    }
  });
  for (const cookie of upstream.headers.getSetCookie()) {
    responseHeaders.append("set-cookie", cookie);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}
