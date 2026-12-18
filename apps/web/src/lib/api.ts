/**
 * Typed API boundary to the existing NestJS backend (apps/api, global prefix /api).
 * The Cloudflare Worker's BFF route handler (src/app/api/[...path]/route.ts) proxies
 * /api/* same-origin via the server-only apiFetch client, so cookies stay first-party,
 * there is no CORS, and the API origin is never exposed to browser code.
 *
 * When the API is unreachable the app runs in demo mode against the local seeded store
 * (src/lib/store.ts) and says so visibly — never a silent fake. Live adapters plug in here
 * endpoint-by-endpoint as the backend is verified (guide B12, strangle pattern).
 */

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail?: string;
  code: string;
  errors?: { path: string; message: string }[];
  requestId?: string;
}

export class ApiError extends Error {
  constructor(public status: number, public problem: ProblemDetails) {
    super(problem.title);
    this.name = "ApiError";
  }
}

export async function http<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "content-type": "application/json",
      "x-request-id": typeof crypto !== "undefined" ? crypto.randomUUID() : `${Date.now()}`,
      ...init.headers,
    },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ProblemDetails | null;
    throw new ApiError(res.status, body ?? { type: "about:blank", title: res.statusText, status: res.status, code: "UNKNOWN" });
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

let probe: Promise<boolean> | null = null;

/** One shared health probe; resolves false fast when the backend is down. */
export function probeApi(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (!probe) {
    probe = (async () => {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 1800);
        const res = await fetch("/api", { signal: controller.signal });
        window.clearTimeout(timer);
        return res.ok || res.status === 404; // Nest root responds; proxy error pages return 500
      } catch {
        return false;
      }
    })();
  }
  return probe;
}