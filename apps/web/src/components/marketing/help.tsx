"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Headphones, Package, Search, ShoppingBag, UserRound } from "lucide-react";
import { PageHero } from "@/components/shell/page-hero";
import { Accordion, EmptyState } from "@/design-system/feedback";
import { ButtonLink } from "@/design-system/button";

const categories = [
  {
    id: "shipping",
    icon: Package,
    title: "Shipping & Tracking",
    faqs: [
      { q: "How long does shipping take?", a: "Air freight is 5–9 days door-to-door; sea freight is 30–40 days. Both include customs clearance. Your booking shows an estimated arrival date, and tracking updates it live." },
      { q: "How do I track my shipment?", a: "Enter your GLX reference on the Track page — no account needed. Logged-in customers also see a full timeline with documents and charges on each shipment page." },
      { q: "What do the 10 stages mean?", a: "Origin (booking, warehouse receipt, weighing, preparation), International (dispatch, transit), Uganda (arrival, customs), Handover (ready for collection, delivered). The current stage pulses on your timeline." },
      { q: "My parcel is held at customs — what now?", a: "The tracking page shows the reason and next step. Usually URA wants your purchase invoice: upload it in the app under your shipment's Documents. Most holds clear within 48 hours." },
      { q: "Can I change the delivery address after booking?", a: "Yes, before the handover phase. Open a support ticket with the shipment reference and the new address; a small fee may apply for address changes mid-transit." },
    ],
  },
  {
    id: "shopping",
    icon: ShoppingBag,
    title: "Shop for Me",
    faqs: [
      { q: "How does Shop for Me work?", a: "Send a product link, screenshot or description with your budget. We check availability and send one itemised quote (product + service fee + freight + customs estimate). Approve it, pay, and we buy and ship." },
      { q: "Which stores can you buy from?", a: "Most international stores that ship within their country — Amazon, Shein, eBay, AliExpress, Zara and many more. If a store blocks our buyers, we tell you before you pay." },
      { q: "What if the price changes after I approve?", a: "We never pay more than you approved. If the store price rises, we send a revised quote and wait for your approval. If it drops, you pay the lower price." },
      { q: "Can I cancel a purchase request?", a: "Before we buy: free cancellation, full refund. After purchase: we attempt a store return; restocking fees may apply. See the Refund Policy for the full rules." },
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Payments & Invoices",
    faqs: [
      { q: "Which payment methods do you accept?", a: "Card (Visa/Mastercard), MTN MoMo and Airtel Money, and bank transfer. Verified accounts can also choose invoice-later on eligible bookings." },
      { q: "My mobile money prompt expired — was I charged?", a: "No. A timed-out or cancelled prompt never moves money. Retry from the invoice's Pay button whenever you are ready." },
      { q: "Why is the customs figure marked 'estimate'?", a: "Only URA sets the final duty. We show ~18% of declared value for planning, then true up: credited if lower, invoiced if higher. Never silently charged." },
      { q: "Where do I get receipts and invoices?", a: "Payments & Invoices in your account lists every invoice and payment. PDF generation is coming soon — until then, request a stamped copy by email from the invoice detail and we send it within a day." },
    ],
  },
  {
    id: "account",
    icon: UserRound,
    title: "Account & Verification",
    faqs: [
      { q: "Why should I verify my phone number?", a: "Verification unlocks higher shipping limits and invoice-later payments, and lets us reach you fast if customs needs a document." },
      { q: "How do I switch between USD and UGX?", a: "Use the currency toggle in the header (or Settings). All prices update instantly at the disclosed rate, which is locked at quote and payment time." },
      { q: "I forgot my password.", a: "Use 'Forgot password' on the login page. We email a reset link valid for 30 minutes. In demo mode the reset flow is simulated in your browser." },
    ],
  },
];

export function HelpClient() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("shipping");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return categories
      .map((c) => ({ ...c, faqs: c.faqs.filter((f) => (f.q + " " + f.a).toLowerCase().includes(q)) }))
      .filter((c) => c.faqs.length > 0);
  }, [query]);

  const current = categories.find((c) => c.id === active)!;

  return (
    <>
      <PageHero
        title="Help"
        highlight="Centre"
        subtitle="Answers to the questions customers ask most — searchable, honest, and written by the team that moves your cargo."
        icon={<Headphones />}
        image="/assets/packages.jpg"
      />
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-steel-400" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help — e.g. customs, refund, mobile money…"
            aria-label="Search help articles"
            className="h-13 w-full rounded-card border-2 border-steel-200 bg-white pr-4 pl-12 text-base shadow-1 placeholder:text-steel-400 focus:border-brand-500 focus:outline-none"
          />
        </div>

        {filtered ? (
          <div className="mt-8 space-y-8">
            <p className="text-sm font-bold text-steel-500">{filtered.reduce((s, c) => s + c.faqs.length, 0)} result(s) for “{query}”</p>
            {filtered.length === 0 ? (
              <EmptyState
                title="No articles match"
                body="Try different words, or ask our team directly — we reply within 4 business hours."
                action={<ButtonLink href="/contact">Contact Support</ButtonLink>}
              />
            ) : (
              filtered.map((c) => (
                <div key={c.id}>
                  <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <c.icon className="size-5 text-brand-600" aria-hidden /> {c.title}
                  </h2>
                  <Accordion items={c.faqs} />
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-[240px_1fr]">
            <nav aria-label="Help categories" className="flex gap-2 overflow-x-auto md:flex-col md:overflow-visible">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  aria-current={active === c.id ? "true" : undefined}
                  className={`flex shrink-0 items-center gap-2.5 rounded-input px-4 py-3 text-left text-sm font-bold transition-colors ${
                    active === c.id ? "brand-gradient text-white shadow-1" : "bg-white text-navy-900 shadow-1 hover:bg-sea-100"
                  }`}
                >
                  <c.icon className="size-4.5 shrink-0" aria-hidden /> {c.title}
                </button>
              ))}
            </nav>
            <div>
              <h2 className="mb-3 text-lg font-extrabold text-navy-900">{current.title}</h2>
              <Accordion items={current.faqs} />
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-card bg-navy-900 p-6 text-white shadow-2">
          <div>
            <h2 className="text-lg font-extrabold">Still need a human?</h2>
            <p className="text-sm text-white/80">Support replies within 4 business hours, 8AM–8PM EAT, every day.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/contact">Contact Us</ButtonLink>
            <ButtonLink href="/app/support/new" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10">Open a Ticket</ButtonLink>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-steel-500">
          Policy details: <Link href="/terms" className="font-bold text-sea-500 hover:underline">Terms</Link> · <Link href="/refunds" className="font-bold text-sea-500 hover:underline">Refunds</Link> · <Link href="/prohibited-items" className="font-bold text-sea-500 hover:underline">Prohibited items</Link> · <Link href="/duties-and-customs" className="font-bold text-sea-500 hover:underline">Duties & customs</Link>
        </p>
      </section>
    </>
  );
}