import type { Metadata } from "next";
import { Calculator as CalcIcon } from "lucide-react";
import { PageHero } from "@/components/shell/page-hero";
import { QuoteCalculator } from "@/components/marketing/calculator";

export const metadata: Metadata = {
  title: "Shipping Calculator — Instant Quote",
  description: "Price your shipment to Uganda in under a minute. Air and sea freight, insurance, clear breakdown — no account needed.",
};

export default function CalculatorPage() {
  return (
    <>
      <PageHero
        title="Shipping"
        highlight="Calculator"
        subtitle="An honest, itemised price in under a minute. No account needed — book when you are ready."
        icon={<CalcIcon />}
        image="/assets/airlanding.jpg"
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <QuoteCalculator />
      </section>
    </>
  );
}