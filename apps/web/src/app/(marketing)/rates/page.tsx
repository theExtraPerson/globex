import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { PageHero } from "@/components/shell/page-hero";
import { FxNote } from "@/design-system/price";
import { Alert } from "@/design-system/feedback";
import { ButtonLink } from "@/design-system/button";
import { RATE_CARD } from "@/lib/contracts";

export const metadata: Metadata = {
  title: "Rates & Charges",
  description: "The full Globex rate card: air and sea freight per-kg rates, base fees, service fee, insurance, delivery and customs estimate guidance.",
};

const rows = [
  { item: "Air freight", basis: "Per chargeable kg", usd: RATE_CARD.AIR.perKgUsdCents, note: "Greater of actual and volumetric weight (L×W×H ÷ 6000)." },
  { item: "Air base fee", basis: "Per shipment", usd: RATE_CARD.AIR.baseUsdCents, note: "Covers handling, manifest and documentation." },
  { item: "Sea freight", basis: "Per chargeable kg", usd: RATE_CARD.SEA.perKgUsdCents, note: "Weekly container consolidations." },
  { item: "Sea base fee", basis: "Per shipment", usd: RATE_CARD.SEA.baseUsdCents, note: "Covers palletising and port handling." },
  { item: "Service fee", basis: "Per shipment / order", usd: RATE_CARD.serviceFeeUsdCents, note: "Registration, photos, tracking and support." },
  { item: "Doorstep delivery (Kampala metro)", basis: "Per shipment", usd: RATE_CARD.deliveryFeeUsdCents, note: "Optional. Warehouse collection is free." },
];

export default function RatesPage() {
  return (
    <>
      <PageHero
        title="Rates &"
        highlight="Charges"
        subtitle="Every fee we charge, in one table. Your exact quote is calculated before you pay — no hidden line items."
        icon={<Calculator />}
        image="/assets/airlanding.jpg"
      />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="overflow-x-auto rounded-card border border-steel-100 bg-white shadow-2">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Globex rate card in US dollars</caption>
            <thead className="navy-panel text-white">
              <tr>
                <th scope="col" className="px-4 py-3 font-extrabold">Item</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Basis</th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">USD</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {rows.map((r) => (
                <tr key={r.item}>
                  <th scope="row" className="px-4 py-3.5 font-bold text-navy-900">{r.item}</th>
                  <td className="px-4 py-3.5 text-ink/80">{r.basis}</td>
                  <td className="tnum px-4 py-3.5 text-right font-extrabold text-navy-900">${(r.usd / 100).toFixed(2)}</td>
                  <td className="px-4 py-3.5 text-xs text-steel-500">{r.note}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="px-4 py-3.5 font-bold text-navy-900">Insurance (optional)</th>
                <td className="px-4 py-3.5 text-ink/80">3% of declared value</td>
                <td className="tnum px-4 py-3.5 text-right font-extrabold text-navy-900">min $5.00</td>
                <td className="px-4 py-3.5 text-xs text-steel-500">Covers loss or damage up to the declared value.</td>
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3.5 font-bold text-navy-900">Customs duties & taxes</th>
                <td className="px-4 py-3.5 text-ink/80">Assessed by URA</td>
                <td className="tnum px-4 py-3.5 text-right font-extrabold text-warning-600">estimate</td>
                <td className="px-4 py-3.5 text-xs text-steel-500">We show an ~18% estimate for planning; the final assessment is trued up on your invoice.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <FxNote className="mt-3" />
        <Alert tone="info" title="Estimates are labelled, always" className="mt-6">
          Anything marked <strong>estimate</strong> is a planning figure, not a charge. Final customs and weight-based charges are trued up after assessment — invoiced or credited transparently.
        </Alert>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/calculator" size="lg">Calculate My Price</ButtonLink>
          <ButtonLink href="/duties-and-customs" size="lg" variant="outline">Understand Customs</ButtonLink>
        </div>
      </section>
    </>
  );
}