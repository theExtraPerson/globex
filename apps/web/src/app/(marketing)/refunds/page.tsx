import type { Metadata } from "next";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "When Globex refunds: cancelled purchase requests, failed deliveries, insurance claims, and how long refunds take by payment method.",
};

export default function RefundsPage() {
  return (
    <LegalArticle
      title="Refund"
      highlight="Policy"
      subtitle="Clear rules for when money comes back to you, how much, and how long it takes — by payment method."
      updated="12 December 2026"
      sections={[
        {
          heading: "Shop for Me cancellations",
          list: [
            "Before we purchase: cancel any time, full refund of anything paid, no fees",
            "After purchase, before dispatch: we attempt a store return; you receive the product price back minus any store restocking fee, plus unused freight",
            "After dispatch to Uganda: the shipment can be recalled at your cost; freight already spent is not refundable",
          ],
        },
        {
          heading: "Shipment bookings",
          list: [
            "Before cargo reaches our warehouse: full refund minus a $5 administration fee",
            "After warehouse receipt, before dispatch: refund of freight minus handling costs incurred",
            "After dispatch: freight is not refundable; insurance claims apply for loss or damage",
          ],
        },
        {
          heading: "Loss and damage claims",
          paragraphs: [
            "With insurance: claims up to the declared value, paid after investigation (typically 5–15 business days). Without insurance: liability is limited to the shipping fee paid.",
            "File claims within 7 days through Support → Claims with photos and your invoice. We acknowledge every claim within 1 business day.",
          ],
        },
        {
          heading: "Failed and duplicate payments",
          paragraphs: [
            "A failed payment never creates a charge. If a duplicate charge ever occurs, it is refunded automatically within 3 business days — you do not need to ask.",
          ],
        },
        {
          heading: "How long refunds take",
          list: [
            "Mobile Money (MTN / Airtel): 3–5 business days",
            "Card: 5–10 business days depending on your bank",
            "Bank transfer: 3–5 business days to the source account",
            "Store credit: instant, if you choose it",
          ],
        },
        {
          heading: "Customs true-ups",
          paragraphs: [
            "If the final URA assessment is lower than the estimate you paid, the difference is credited to your account or refunded — your choice. Credits never expire.",
          ],
        },
      ]}
    />
  );
}