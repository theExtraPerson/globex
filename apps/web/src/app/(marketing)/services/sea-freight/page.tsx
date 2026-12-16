import type { Metadata } from "next";
import { FreightDetail } from "@/components/marketing/freight-detail";

export const metadata: Metadata = {
  title: "Sea Freight — Economical Bulk Shipping to Uganda",
  description: "Weekly sea freight consolidations to Uganda from $3.20/kg. Ideal for bulk stock, furniture and machinery. Customs clearance included.",
};

export default function SeaFreightPage() {
  return <FreightDetail mode="SEA" />;
}