import type { Metadata } from "next";
import { FreightDetail } from "@/components/marketing/freight-detail";

export const metadata: Metadata = {
  title: "Air Freight — 5–9 Days to Uganda",
  description: "Weekly air freight consolidations from the USA, UK, UAE and China to Uganda. From $11.50/kg, live 10-stage tracking, customs handled.",
};

export default function AirFreightPage() {
  return <FreightDetail mode="AIR" />;
}