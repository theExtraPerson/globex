import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plane, Ship, ShoppingBag } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shell/page-hero";
import { ButtonLink } from "@/design-system/button";
import { Accordion } from "@/design-system/feedback";
import { Reveal } from "@/design-system/stat";
import { RATE_CARD } from "@/lib/contracts";

export const metadata: Metadata = {
  title: "Our Services",
  description: "Air freight, sea freight and Shop-for-Me concierge buying — compare transit times, rates and what each service is best for.",
};

const services = [
  {
    href: "/services/air-freight",
    img: "/assets/airlanding.jpg",
    icon: Plane,
    title: "Air Freight",
    tag: "5–9 days",
    rate: `$${(RATE_CARD.AIR.perKgUsdCents / 100).toFixed(2)}/kg`,
    body: "Weekly air consolidations from the USA, UK, UAE and China. Best for electronics, fashion, documents and anything urgent.",
    points: ["Door-to-door in 5–9 days", "Live 10-stage tracking", "Insurance available at 3% of declared value"],
  },
  {
    href: "/services/sea-freight",
    img: "/assets/ships.jpg",
    icon: Ship,
    title: "Sea Freight",
    tag: "30–40 days",
    rate: `$${(RATE_CARD.SEA.perKgUsdCents / 100).toFixed(2)}/kg`,
    body: "The economical route for bulk stock, furniture, machinery and heavy goods. Weekly container consolidations to Kampala.",
    points: ["Lowest cost per kilogram", "Ideal for traders and bulk stock", "Customs clearance handled for you"],
  },
  {
    href: "/shop-for-me",
    img: "/assets/packages.jpg",
    icon: ShoppingBag,
    title: "Shop for Me",
    tag: "Concierge",
    rate: "One clear quote",
    body: "Can't check out from an international store? Send a link, screenshot or description — we buy, pay, receive and ship it to you.",
    points: ["We buy on your behalf", "You approve one itemised quote", "Ships under a single tracking number"],
  },
];

const faqs = [
  { q: "Which service should I choose?", a: "If you need it within two weeks, choose air. If you are stocking a shop or moving heavy items and can wait a month, sea freight costs roughly a quarter of air per kilogram." },
  { q: "Do you handle customs clearance?", a: "Yes. Our clearing team handles URA clearance for every shipment. You only act when we ask for a document — for example a purchase invoice for a high-value item." },
  { q: "Can I mix air and sea in one booking?", a: "Each booking travels by one mode. You can run two bookings in parallel — many traders send urgent items by air and bulk stock by sea." },
  { q: "What if my cargo is fragile?", a: "Mark the cargo type as Fragile when booking. We add protective handling at the warehouse and recommend insurance at 3% of the declared value." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Our"
        highlight="Services"
        subtitle="Three ways to move goods from anywhere in the world to your door in Uganda — with one tracking number and no surprises."
        icon={<Plane />}
        image="/assets/airlanding.jpg"
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <article className="flex h-full flex-col overflow-hidden rounded-card bg-white shadow-2">
                <div className="relative h-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt="" className="size-full object-cover" />
                  <span className="absolute top-3 left-3 rounded-full bg-navy-900/85 px-3 py-1 text-xs font-bold text-white backdrop-blur">{s.tag}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900">
                    <s.icon className="size-5 text-brand-600" aria-hidden /> {s.title}
                  </h2>
                  <p className="tnum mt-1 text-sm font-extrabold text-brand-600">{s.rate}</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel-500">{s.body}</p>
                  <ul className="mt-4 space-y-2 text-sm font-semibold text-ink">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <ButtonLink href={s.href} variant="secondary" className="w-full">
                      Explore {s.title} <ArrowRight className="size-4" aria-hidden />
                    </ButtonLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-steel-100 bg-white py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <SectionHeading eyebrow="Compare" title="Air vs sea at a glance" />
          <div className="mt-6 overflow-x-auto rounded-card border border-steel-100 shadow-1">
            <table className="w-full min-w-[520px] text-left text-sm">
              <caption className="sr-only">Comparison of air and sea freight</caption>
              <thead className="navy-panel text-white">
                <tr>
                  <th scope="col" className="px-4 py-3 font-extrabold">Factor</th>
                  <th scope="col" className="px-4 py-3 font-extrabold">Air freight</th>
                  <th scope="col" className="px-4 py-3 font-extrabold">Sea freight</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100 bg-white">
                {[
                  ["Transit time", "5–9 days", "30–40 days"],
                  ["Rate per kg", `$${(RATE_CARD.AIR.perKgUsdCents / 100).toFixed(2)}`, `$${(RATE_CARD.SEA.perKgUsdCents / 100).toFixed(2)}`],
                  ["Base fee", `$${(RATE_CARD.AIR.baseUsdCents / 100).toFixed(2)}`, `$${(RATE_CARD.SEA.baseUsdCents / 100).toFixed(2)}`],
                  ["Best for", "Electronics, fashion, urgent cargo", "Bulk stock, furniture, machinery"],
                  ["Consolidation", "Weekly flights", "Weekly containers"],
                ].map(([factor, air, sea]) => (
                  <tr key={factor}>
                    <th scope="row" className="px-4 py-3 font-bold text-navy-900">{factor}</th>
                    <td className="tnum px-4 py-3 text-ink/80">{air}</td>
                    <td className="tnum px-4 py-3 text-ink/80">{sea}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-steel-500">
            Rates are the current published rate card. Your exact price depends on chargeable weight — <Link href="/calculator" className="font-bold text-sea-500 underline-offset-2 hover:underline">price your shipment in the calculator</Link>.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="Questions" title="Choosing a service" />
        <div className="mt-6">
          <Accordion items={faqs} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/calculator" size="lg">Get an Instant Quote</ButtonLink>
          <ButtonLink href="/rates" size="lg" variant="outline">See Full Rate Card</ButtonLink>
        </div>
      </section>
    </>
  );
}