import "server-only";
import { proxyToApi } from "@/lib/server/proxy";

/** BFF proxy: /api/* → NestJS API (see src/lib/server/proxy.ts). */

// Never prerender or cache: this is a live proxy to the API, and Worker
// bindings are only available at request time.
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: RouteContext): Promise<Response> {
  const { path } = await context.params;
  return proxyToApi(request, path);
}

export function GET(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function HEAD(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function POST(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function PUT(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function PATCH(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function DELETE(request: Request, context: RouteContext) {
  return proxy(request, context);
}
export function OPTIONS(request: Request, context: RouteContext) {
  return proxy(request, context);
}
