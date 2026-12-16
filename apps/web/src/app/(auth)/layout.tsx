import Link from "next/link";
import { Globe2 } from "lucide-react";
import { DemoBanner } from "@/components/shell/demo-banner";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <DemoBanner />
      <div className="grid flex-1 lg:grid-cols-2">
        {/* Brand panel */}
        <div className="navy-panel relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div className="brand-gradient absolute -top-24 -right-24 size-96 rounded-full opacity-20 blur-3xl" aria-hidden />
          <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-sea-500 opacity-20 blur-3xl" aria-hidden />
          <Link href="/" className="relative flex items-center gap-2.5" aria-label="Globex home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/globex_logo.jpg" alt="" className="size-10 rounded-full object-cover" />
            <span className="text-2xl font-extrabold text-white">
              Glob<span className="text-brand-500">Ex</span>
            </span>
          </Link>
          <div className="relative">
            <p className="flex items-center gap-2 text-xs font-extrabold tracking-[0.2em] text-brand-500 uppercase">
              <Globe2 className="size-4" aria-hidden /> Connecting You to the World
            </p>
            <h1 className="mt-4 max-w-md text-4xl leading-tight font-extrabold text-white">
              Shop. Ship. <span className="text-brand-500">Receive.</span> Anywhere in Uganda.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              One account for bookings, shopping requests, payments and live tracking — with honest prices at every step.
            </p>
          </div>
          <p className="relative text-xs text-white/60">© 2026 Globex Global Express Services · Kampala, Uganda</p>
        </div>

        {/* Form panel */}
        <div className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden" aria-label="Globex home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/globex_logo.jpg" alt="" className="size-9 rounded-full object-cover" />
            <span className="text-xl font-extrabold">
              <span className="text-navy-900">Glob</span><span className="text-brand-500">Ex</span>
            </span>
          </Link>
          <main id="main" className="w-full max-w-md">{children}</main>
        </div>
      </div>
    </div>
  );
}