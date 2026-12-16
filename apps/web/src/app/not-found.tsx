import Link from "next/link";
import { Compass, Home, Package, Truck } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-mist px-4 py-16">
      <div className="w-full max-w-lg rounded-card bg-white p-8 text-center shadow-2 sm:p-10">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-brand-100 text-brand-600">
          <Compass className="size-8" aria-hidden />
        </span>
        <p className="tnum mt-4 text-5xl font-extrabold text-navy-900">404</p>
        <h1 className="mt-2 text-xl font-extrabold text-navy-900">This route doesn&apos;t exist</h1>
        <p className="mt-2 text-sm text-steel-500">
          The page may have moved, or the link is wrong. Your shipments are safe — head back to a known stop.
        </p>
        <div className="mt-6 grid gap-2 sm:grid-cols-3">
          <Link href="/" className="flex items-center justify-center gap-2 rounded-input bg-brand-500 px-4 py-3 text-sm font-extrabold text-white hover:bg-brand-600">
            <Home className="size-4" aria-hidden /> Home
          </Link>
          <Link href="/track" className="flex items-center justify-center gap-2 rounded-input border-2 border-navy-900 px-4 py-3 text-sm font-extrabold text-navy-900 hover:bg-navy-900 hover:text-white">
            <Truck className="size-4" aria-hidden /> Track
          </Link>
          <Link href="/app" className="flex items-center justify-center gap-2 rounded-input border-2 border-steel-200 px-4 py-3 text-sm font-extrabold text-navy-900 hover:border-brand-500">
            <Package className="size-4" aria-hidden /> My account
          </Link>
        </div>
      </div>
    </main>
  );
}