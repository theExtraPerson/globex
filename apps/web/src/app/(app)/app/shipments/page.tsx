import type { Metadata } from "next";
import { ShipmentsClient } from "@/components/app/shipments";

export const metadata: Metadata = { title: "My Shipments" };

export default function ShipmentsPage() {
  return <ShipmentsClient />;
}