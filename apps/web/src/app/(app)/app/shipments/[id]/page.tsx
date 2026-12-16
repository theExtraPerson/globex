import type { Metadata } from "next";
import { ShipmentDetailClient } from "@/components/app/shipment-detail";

export const metadata: Metadata = { title: "Shipment Details" };

export default async function ShipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ShipmentDetailClient id={decodeURIComponent(id)} />;
}