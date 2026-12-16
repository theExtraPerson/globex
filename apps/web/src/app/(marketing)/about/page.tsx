import type { Metadata } from "next";
import { Building2, Globe2, HeartHandshake, MapPin, ShieldCheck, Target } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shell/page-hero";
import { ButtonLink } from "@/design-system/button";
import { Reveal } from "@/design-system/stat";

export const metadata: Metadata = {
  title: "About Globex",
  description: "Globex Global Express Services — Connecting You to the World. Our story, mission, warehouses and the team behind Uganda's trusted shipping partner.",
};

const pillars = [
  { icon: ShieldCheck, title: "Trust first", body: "One tracking number, honest estimates, and a receipt for every shilling. If customs changes a charge, you see exactly why." },
  { icon: Globe2, title: "Borderless access", body: "We give every Ugandan shopper and trader the same access to global stores that anyone in New York or London enjoys." },
  { icon: HeartHandshake, title: "People, not parcels", body: "Real humans at our Kampala desk answer within hours. Support in English and Luganda, 8AM–8PM EAT, every day." },
];

const milestones = [
  { year: "2019", title: "Founded in Kampala", body: "Started as a two-person package forwarding desk on Kampala Road." },
  { year: "2021", title: "First overseas warehouse", body: "Opened our Delaware (USA) warehouse — tax-free state, direct weekly flights." },
  { year: "2023", title: "Shop for Me launches", body: "Concierge buying opens international stores to anyone with a link and a budget." },
  { year: "2025", title: "12,000+ deliveries", body: "Weekly air and sea consolidations from four origin hubs, 98% on-time delivery." },
  { year: "2026", title: "Live 10-stage tracking", body: "Every shipment visible end-to-end, from booking to your doorstep." },
];

const team = [
  { img: "/assets/testimonialm1.png", name: "Arnold Ebuya", role: "Founder & CEO" },
  { img: "/assets/testimonialw1.png", name: "Sarah Nakato", role: "Head of Operations" },
  { img: "/assets/testimonialw2.png", name: "Grace Achieng", role: "Customer Experience Lead" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Connecting You"
        highlight="to the World"
        subtitle="Globex Global Express Services moves goods from anywhere on earth to anywhere in Uganda — with clarity at every step."
        icon={<Building2 />}
        image="/assets/ships.jpg"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow="Our story" title="Built for the way Uganda shops" />
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-steel-500 sm:text-base">
              <p>
                Globex began with a simple frustration: buying from international stores was possible, but getting the goods home was a maze of unclear fees, lost parcels and phone tag.
              </p>
              <p>
                We built the service we wished existed — overseas warehouses that receive and photograph your cargo, weekly air and sea consolidations, customs cleared by professionals, and one live tracking number from booking to doorstep.
              </p>
              <p>
                Today thousands of shoppers and traders rely on Globex every month. The promise has not changed: <strong className="text-navy-900">no surprises, ever.</strong>
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="relative overflow-hidden rounded-card shadow-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/packages.jpg" alt="Globex packages ready for consolidation" className="aspect-[4/3] w-full object-cover" />
              <div className="navy-panel absolute inset-x-0 bottom-0 flex items-center gap-3 px-5 py-4 text-white">
                <MapPin className="size-5 shrink-0 text-brand-500" aria-hidden />
                <p className="text-sm font-bold">Kampala HQ · warehouses in Delaware, London, Dubai & Guangzhou</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-steel-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="What we stand for" title="Three commitments" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.1}>
                <div className="h-full rounded-card border border-steel-100 bg-paper p-6">
                  <span className="brand-gradient flex size-12 items-center justify-center rounded-input text-white">
                    <p.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-navy-900">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-steel-500">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="Milestones" title="The journey so far" />
        <ol className="mt-8 space-y-0">
          {milestones.map((m, i) => (
            <Reveal key={m.year} delay={i * 0.06}>
              <li className="relative flex gap-5 pb-8 last:pb-0">
                {i < milestones.length - 1 && <span className="absolute top-10 left-[27px] h-full w-0.5 bg-steel-100" aria-hidden />}
                <span className="tnum navy-panel z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white">{m.year}</span>
                <div className="pt-1.5">
                  <h3 className="text-base font-extrabold text-navy-900">{m.title}</h3>
                  <p className="mt-1 text-sm text-steel-500">{m.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-t border-steel-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="Leadership" title="The people behind your parcels" />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {team.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1}>
                <div className="flex items-center gap-4 rounded-card border border-steel-100 bg-paper p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.img} alt="" className="size-16 rounded-full object-cover shadow-1" />
                  <div>
                    <p className="text-base font-extrabold text-navy-900">{t.name}</p>
                    <p className="text-sm text-steel-500">{t.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-4 rounded-card bg-sea-100 p-6">
            <Target className="size-8 shrink-0 text-brand-600" aria-hidden />
            <p className="min-w-0 flex-1 text-sm font-semibold text-navy-900">
              Ready to ship with a team that answers? Price your first shipment in under a minute.
            </p>
            <div className="flex gap-2">
              <ButtonLink href="/calculator">Get a Quote</ButtonLink>
              <ButtonLink href="/contact" variant="outline">Talk to Us</ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}