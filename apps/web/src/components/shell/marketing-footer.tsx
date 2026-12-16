import Link from "next/link";
import { Facebook, Linkedin, Mail, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";

export function MarketingFooter() {
  return (
    <footer className="relative mt-auto">
      {/* orange wave divider */}
      <svg viewBox="0 0 1440 48" className="block w-full text-brand-500" preserveAspectRatio="none" aria-hidden>
        <path d="M0,32 C240,64 480,0 720,16 C960,32 1200,64 1440,24 L1440,48 L0,48 Z" fill="currentColor" />
      </svg>
      <div className="navy-panel text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-2xl font-extrabold">
              Glob<span className="text-brand-500">Ex</span>
            </p>
            <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-white/70 uppercase">Global Express Services</p>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Your trusted partner for international shopping, shipping and logistics. Connecting You to the World.
            </p>
            <div className="mt-5 flex gap-2">
              {[
                { icon: <Facebook className="size-4" aria-hidden />, label: "Facebook" },
                { icon: <MessageCircle className="size-4" aria-hidden />, label: "WhatsApp", href: "https://wa.me/256756501376" },
                { icon: <Youtube className="size-4" aria-hidden />, label: "YouTube" },
                { icon: <Linkedin className="size-4" aria-hidden />, label: "LinkedIn" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href ?? "#"}
                  aria-label={s.label}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-brand-500"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Quick links">
            <h3 className="text-sm font-extrabold tracking-wide text-brand-500 uppercase">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              {[
                { href: "/app/shipments/new", label: "Book a Shipment" },
                { href: "/track", label: "Track a Shipment" },
                { href: "/calculator", label: "Shipping Calculator" },
                { href: "/shop-for-me", label: "Shop for Me" },
                { href: "/rates", label: "Rates & Pricing" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-brand-500">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Support and legal">
            <h3 className="text-sm font-extrabold tracking-wide text-brand-500 uppercase">Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              {[
                { href: "/help", label: "Help Centre" },
                { href: "/prohibited-items", label: "Prohibited Items" },
                { href: "/duties-and-customs", label: "Duties & Customs Guide" },
                { href: "/terms", label: "Terms of Service" },
                { href: "/privacy", label: "Privacy Policy" },
                { href: "/refunds", label: "Refund Policy" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-brand-500">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-extrabold tracking-wide text-brand-500 uppercase">Contact Us</h3>
            <ul className="mt-4 space-y-3.5 text-sm text-white/85">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                Haruna Towers, Opp Kakande Church,<br />Makerere Kavule, Kampala, Uganda
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                <span>
                  <a href="tel:+256756501376" className="hover:text-brand-500">+256 756 501376</a>
                  {" · "}
                  <a href="tel:+256777050864" className="hover:text-brand-500">+256 777 050864</a>
                </span>
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                <a href="mailto:support@globex.ug" className="hover:text-brand-500">support@globex.ug</a>
              </li>
              <li className="flex gap-2.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden />
                <a href="https://wa.me/256756501376" className="hover:text-brand-500">Chat on WhatsApp</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/70 sm:flex-row sm:px-6">
            <p>© {new Date().getFullYear()} Globex Global Express Services. All rights reserved.</p>
            <p className="font-bold text-white/90 italic">A Smarter Way to Shop and Ship Globally</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Compact in-app footer — contact always reachable, no marketing bulk (guide fix #19). */
export function CompactFooter() {
  return (
    <footer className="mt-10 border-t border-steel-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 py-4 text-xs text-steel-500">
        <span className="font-bold text-navy-900">Need help?</span>
        <a href="tel:+256756501376" className="flex items-center gap-1.5 font-semibold hover:text-brand-600">
          <Phone className="size-3.5" aria-hidden /> +256 756 501376
        </a>
        <a href="https://wa.me/256756501376" className="flex items-center gap-1.5 font-semibold hover:text-brand-600">
          <MessageCircle className="size-3.5" aria-hidden /> WhatsApp
        </a>
        <a href="mailto:support@globex.ug" className="flex items-center gap-1.5 font-semibold hover:text-brand-600">
          <Mail className="size-3.5" aria-hidden /> support@globex.ug
        </a>
        <span className="text-steel-400">8AM–8PM EAT, every day</span>
      </div>
    </footer>
  );
}