import type { Metadata } from "next";
import { PaymentsClient } from "@/components/app/payments";

export const metadata: Metadata = { title: "Payments & Invoices" };

export default function PaymentsPage() {
  return <PaymentsClient />;
}