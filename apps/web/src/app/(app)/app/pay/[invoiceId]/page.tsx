import type { Metadata } from "next";
import { PayInvoiceClient } from "@/components/app/pay-invoice";

export const metadata: Metadata = { title: "Pay Invoice" };

export default async function PayInvoicePage({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = await params;
  return <PayInvoiceClient invoiceId={decodeURIComponent(invoiceId)} />;
}