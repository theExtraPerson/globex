import type { Metadata } from "next";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that govern shipping, Shop-for-Me concierge purchases and payments with Globex Global Express Services.",
};

export default function TermsPage() {
  return (
    <LegalArticle
      title="Terms of"
      highlight="Service"
      subtitle="The agreement between you and Globex Global Express Services when you book shipments, request purchases or pay invoices."
      updated="12 December 2026"
      sections={[
        {
          heading: "Our service",
          paragraphs: [
            "Globex provides freight forwarding (air and sea), customs clearance assistance, and a concierge purchase service (Shop for Me). By booking or requesting a purchase you accept these terms.",
            "Quotes are valid for 48 hours unless stated otherwise. A booking is confirmed when you receive a GLX reference; a purchase request is confirmed with a GSO reference.",
          ],
        },
        {
          heading: "Your responsibilities",
          list: [
            "Declare contents and values truthfully — misdeclaration voids insurance and can lead to seizure",
            "Never send prohibited items; obtain approval for restricted items before booking",
            "Provide accurate recipient details and a reachable phone number",
            "Pay invoices by their due date; unpaid shipments are not dispatched",
          ],
        },
        {
          heading: "Quotes, estimates and true-ups",
          paragraphs: [
            "Freight is charged on chargeable weight measured at our warehouse. If actual weight differs from your booking, the price is adjusted and shown before dispatch.",
            "Customs figures marked 'estimate' are planning aids. The final URA assessment is invoiced or credited transparently — never silently charged.",
          ],
        },
        {
          heading: "Shop for Me purchases",
          paragraphs: [
            "We buy items on your behalf only after you approve an itemised quote. Product prices can change between quote and purchase; if a price rises we re-quote and wait for your approval.",
            "You may cancel before purchase at no charge. After purchase, cancellations follow the store's return policy plus our refund terms.",
          ],
        },
        {
          heading: "Liability and insurance",
          paragraphs: [
            "Without insurance, liability for loss or damage is limited to the shipping fee paid. With insurance (3% of declared value, minimum $5), coverage extends to the declared value, excluding prohibited goods, inadequate packaging and inherent defects.",
            "We are not liable for delays caused by customs, weather, or events outside our reasonable control, but we always keep you informed.",
          ],
        },
        {
          heading: "Claims",
          paragraphs: [
            "Report loss or damage within 7 days of delivery (or expected delivery) through Support → Claims with photos. We investigate and respond within 5 business days.",
          ],
        },
        {
          heading: "Account and suspension",
          paragraphs: [
            "We may suspend accounts that repeatedly misdeclare goods, abuse refunds, or violate Ugandan law. You may close your account at any time; outstanding invoices remain payable.",
          ],
        },
        {
          heading: "Governing law",
          paragraphs: ["These terms are governed by the laws of the Republic of Uganda. Disputes are handled in the courts of Kampala."],
        },
      ]}
    />
  );
}