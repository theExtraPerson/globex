import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Package, ShieldCheck } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shell/page-hero";
import { ButtonLink } from "@/design-system/button";
import { Accordion, Alert } from "@/design-system/feedback";
import { Reveal } from "@/design-system/stat";
import { RATE_CARD, type FreightMode } from "@/lib/contracts";

const copy: Record<FreightMode, {
  title: string; highlight: string; subtitle: string; image: string;
  eta: string; bestFor: string[]; steps: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
}> = {
  AIR: {
    title: "Air",
    highlight: "Freight",
    subtitle: "5–9 days door-to-door from the USA, UK, UAE and China. Weekly consolidations, live tracking at all 10 stages.",
    image: "/assets/airlanding.jpg",
    eta: "5–9 days",
    bestFor: ["Electronics & phones", "Fashion & cosmetics", "Documents & spare parts", "Anything you need this week"],
    steps: [
      { title: "Book & get your warehouse address", body: "Book online and receive our origin warehouse address with your unique customer ID." },
      { title: "Send or deliver your cargo", body: "Shop online and ship to our warehouse, or drop cargo at our origin office." },
      { title: "We weigh, register & fly", body: "Every package is weighed, photographed and manifested on the next weekly flight." },
      { title: "Clear customs & receive", body: "We clear URA customs, then you collect in Kampala or choose doorstep delivery." },
    ],
    faqs: [
      { q: "How is chargeable weight calculated?", a: "We charge the greater of actual weight and volumetric weight (L×W×H cm ÷ 6000). The calculator shows chargeable weight before you book." },
      { q: "Which origins do you fly from?", a: "Weekly consolidations from the USA (Delaware), UK (London), UAE (Dubai) and China (Guangzhou). Other origins route via these hubs." },
      { q: "Are batteries and perfumes allowed?", a: "Some dangerous goods are restricted on air. Check the prohibited items list; our team confirms acceptance before dispatch." },
    ],
  },
  SEA: {
    title: "Sea",
    highlight: "Freight",
    subtitle: "30–40 days, weekly container consolidations. The economical choice for bulk stock, furniture and heavy goods.",
    image: "/assets/ships.jpg",
    eta: "30–40 days",
    bestFor: ["Bulk shop stock", "Furniture & homeware", "Machinery & equipment", "Heavy or oversized cargo"],
    steps: [
      { title: "Book your container slot", body: "Reserve space on the next weekly consolidation. You get a booking reference immediately." },
      { title: "Deliver to our origin warehouse", body: "Send cargo to our warehouse address. We palletise and photograph everything on arrival." },
      { title: "We sail & track the vessel", body: "Your cargo sails in a shared container. Track vessel progress through the international phase." },
      { title: "Clear & collect in Kampala", body: "We handle port clearance and inland transfer. Collect at our Kampala warehouse or request delivery." },
    ],
    faqs: [
      { q: "Is there a minimum weight for sea?", a: "No minimum, but sea becomes clearly cheaper than air above roughly 20 kg. Below that, air is often worth the difference." },
      { q: "Can I ship a vehicle or engine?", a: "Vehicles and engines need a special quote and import permits. Contact support with details before booking." },
      { q: "What happens during the 30–40 days?", a: "You see every stage live: warehouse receipt, container loading, departure, arrival at Mombasa, customs, and handover in Kampala." },
    ],
  },
};

export function FreightDetail({ mode }: { mode: FreightMode }) {
  const c = copy[mode];
  const rate = RATE_CARD[mode];
  const examples = mode === "AIR" ? [5, 10, 25, 50] : [25, 50, 100, 250];
  return (
    <>
      <PageHero title={c.title} highlight={c.highlight} subtitle={c.subtitle} icon={mode === "AIR" ? <Package /> : <Package />} image={c.image} />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-10">
            <div>
              <SectionHeading eyebrow="At a glance" title={`What ${c.title.toLowerCase()} freight includes`} />
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: Clock, label: "Transit time", value: c.eta },
                  { icon: Package, label: "Rate", value: `$${(rate.perKgUsdCents / 100).toFixed(2)}/kg + $${(rate.baseUsdCents / 100).toFixed(0)} base` },
                  { icon: ShieldCheck, label: "Insurance", value: "3% of declared value" },
                ].map((f) => (
                  <div key={f.label} className="rounded-card border border-steel-100 bg-white p-5 shadow-1">
                    <f.icon className="size-6 text-brand-600" aria-hidden />
                    <p className="mt-2 text-xs font-bold tracking-wide text-steel-500 uppercase">{f.label}</p>
                    <p className="tnum mt-0.5 text-lg font-extrabold text-navy-900">{f.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <SectionHeading eyebrow="Best for" title={`When to choose ${c.title.toLowerCase()}`} />
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {c.bestFor.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 rounded-input bg-white px-4 py-3 text-sm font-semibold text-ink shadow-1">
                    <CheckCircle2 className="size-5 shrink-0 text-success-600" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <SectionHeading eyebrow="Process" title="How it works, step by step" />
              <ol className="mt-6 space-y-4">
                {c.steps.map((s, i) => (
                  <Reveal key={s.title} delay={i * 0.06}>
                    <li className="flex gap-4 rounded-card bg-white p-5 shadow-1">
                      <span className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white">{i + 1}</span>
                      <div>
                        <h3 className="text-base font-extrabold text-navy-900">{s.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-steel-500">{s.body}</p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>

            <div>
              <SectionHeading eyebrow="FAQ" title={`${c.title} freight questions`} />
              <div className="mt-5">
                <Accordion items={c.faqs} />
              </div>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-card bg-white p-6 shadow-2">
              <h2 className="text-lg font-extrabold text-navy-900">Example prices</h2>
              <p className="mt-1 text-xs text-steel-500">Freight + service fee, before insurance. Customs duties are assessed separately.</p>
              <ul className="mt-4 divide-y divide-steel-100">
                {examples.map((kg) => (
                  <li key={kg} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="font-semibold text-steel-500">{kg} kg</span>
                    <span className="tnum font-extrabold text-navy-900">
                      ${((kg * rate.perKgUsdCents + rate.baseUsdCents + RATE_CARD.serviceFeeUsdCents) / 100).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <Alert tone="info" className="mt-4">These are examples. Price your exact shipment — chargeable weight may differ.</Alert>
              <ButtonLink href="/calculator" size="lg" className="mt-4 w-full">
                Price My Shipment <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/app/shipments/new" variant="outline" className="mt-2 w-full">Book Now</ButtonLink>
              <p className="mt-4 text-center text-xs text-steel-500">
                Not sure which mode? <Link href="/services" className="font-bold text-sea-500 underline-offset-2 hover:underline">Compare services</Link>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}