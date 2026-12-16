import type { Metadata } from "next";
import { BellRing, Eye, MapPin, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/shell/page-hero";
import { TrackLookup } from "@/components/marketing/track-lookup";
import { Reveal } from "@/design-system/stat";

export const metadata: Metadata = {
  title: "Track Your Shipment",
  description: "Follow your Globex shipment live through all 10 stages — from booking to your doorstep in Uganda. No account needed.",
};

const promises = [
  { icon: Eye, title: "All 10 stages, live", body: "From booking received to delivered — grouped into four clear phases so you always know where your cargo is." },
  { icon: BellRing, title: "Alerts at every change", body: "Subscribe once and get notified at each stage. Exception banners always tell you the reason and the next step." },
  { icon: ShieldCheck, title: "Private by design", body: "Public tracking shows stages only — never names, addresses, phone numbers or contents." },
];

export default function TrackPage() {
  return (
    <>
      <PageHero
        title="Track Your"
        highlight="Shipment"
        subtitle="One reference, ten live stages, zero guesswork. Enter your GLX number below — no account needed."
        icon={<MapPin />}
        image="/assets/airlanding.jpg"
      />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <TrackLookup />
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {promises.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08}>
              <div className="h-full rounded-card border border-steel-100 bg-white p-5 shadow-1">
                <p.icon className="size-6 text-brand-600" aria-hidden />
                <h2 className="mt-3 text-sm font-extrabold text-navy-900">{p.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-steel-500">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}