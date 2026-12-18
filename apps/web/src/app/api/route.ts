import "server-only";
import { proxyToApi } from "@/lib/server/proxy";

/**
 * BFF proxy for the bare /api root (the [...path] catch-all only matches
 * /api/<segment>). Used by the same-origin health probes in demo-mode banners.
 */

// Never prerender or cache: this is a live proxy to the API, and Worker
// bindings are only available at request time.
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return proxyToApi(request, []);
}
export function HEAD(request: Request) {
  return proxyToApi(request, []);
}
export function POST(request: Request) {
  return proxyToApi(request, []);
}
export function PUT(request: Request) {
  return proxyToApi(request, []);
}
export function PATCH(request: Request) {
  return proxyToApi(request, []);
}
export function DELETE(request: Request) {
  return proxyToApi(request, []);
}
export function OPTIONS(request: Request) {
  return proxyToApi(request, []);
}
