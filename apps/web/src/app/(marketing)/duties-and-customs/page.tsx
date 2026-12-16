import type { Metadata } from "next";
import { Alert } from "@/design-system/feedback";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Duties & Customs",
  description: "How URA customs clearance works for Globex shipments: duties, VAT, the ~18% planning estimate, invoices and what to do when a parcel is held.",
};

export default function DutiesAndCustomsPage() {
  return (
    <LegalArticle
      title="Duties &"
      highlight="Customs"
      subtitle="We clear every shipment through URA for you. Here is how duties are assessed, what our estimate means, and what happens if customs holds a parcel."
      updated="12 December 2026"
      intro={
        <Alert tone="info" title="The ~18% figure is a planning estimate, not a fee">
          Quotes show customs at roughly 18% of declared value so you can budget. The actual assessment comes from URA and is trued up on your invoice — credited if lower, invoiced if higher. Never silently charged.
        </Alert>
      }
      sections={[
        {
          heading: "How clearance works",
          list: [
            "Your cargo arrives in Uganda and enters the customs phase (stage 8 of 10)",
            "Our clearing team submits the manifest, invoices and declarations to URA",
            "URA assesses import duty, VAT and any excise based on the goods and value",
            "We pay on your behalf where agreed, then invoice you the exact assessed amount",
            "Once released, your shipment moves to collection or delivery",
          ],
        },
        {
          heading: "What URA typically charges",
          paragraphs: [
            "Assessments depend on the item category (HS code), declared value and current tariffs. Common components are import duty (0–25% for most consumer goods), VAT (18%), and excise on specific categories like alcohol or cosmetics.",
            "Personal effects and some categories carry reliefs. We apply every relief you qualify for and show the assessment breakdown on your invoice.",
          ],
        },
        {
          heading: "Declared value matters",
          paragraphs: [
            "Declare the true purchase value of every item. URA can reference market prices; under-declaration leads to holds, penalties and delays that cost more than the duty saved.",
            "Your declared value also sets your insurance ceiling — it protects you twice.",
          ],
        },
        {
          heading: "When customs holds your parcel",
          paragraphs: [
            "A hold usually means URA wants a document — most often the purchase invoice for a high-value item. Your tracking page shows a clear exception banner with the reason and the next step.",
            "Upload the requested document right in the app (Documents section of your shipment). We forward it to customs immediately; most holds resolve within 48 hours.",
          ],
        },
        {
          heading: "Documents that speed clearance",
          list: [
            "Purchase invoice or order confirmation showing item and price",
            "Payment proof for high-value goods (card statement excerpt is fine)",
            "Permits for restricted categories (medicines, drones, vehicle parts)",
            "A packing list for multi-item cartons",
          ],
        },
      ]}
    />
  );
}