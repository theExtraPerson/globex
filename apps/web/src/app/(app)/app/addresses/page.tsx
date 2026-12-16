import type { Metadata } from "next";
import { AddressesClient } from "@/components/app/addresses";

export const metadata: Metadata = { title: "Saved Addresses" };

export default function AddressesPage() {
  return <AddressesClient />;
}