import type { Metadata } from "next";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What data Globex collects, why we need it for shipping and customs, how long we keep it, and your rights.",
};

export default function PrivacyPage() {
  return (
    <LegalArticle
      title="Privacy"
      highlight="Policy"
      subtitle="Shipping needs real names, addresses and phone numbers. Here is exactly what we collect, why, and how we protect it."
      updated="12 December 2026"
      sections={[
        {
          heading: "What we collect",
          list: [
            "Account details: name, email, phone number and password (hashed, never stored in plain text)",
            "Shipment details: sender and receiver names, addresses, phone numbers, package contents and declared values",
            "Purchase requests: product links, descriptions, budgets and store names",
            "Payment records: amounts, methods and transaction references — card numbers are handled by our payment processor, never by our servers",
            "Usage data: pages visited and device type, used to improve the service",
          ],
        },
        {
          heading: "Why we need it",
          paragraphs: [
            "Customs law requires accurate sender, receiver and contents data on every international shipment. We share the minimum required data with carriers, customs authorities (URA) and payment processors — and with no one else.",
            "We never sell your data. Marketing messages are opt-in and every message carries an unsubscribe path.",
          ],
        },
        {
          heading: "Public tracking privacy",
          paragraphs: [
            "Public tracking pages show shipment stages only — never names, addresses, phone numbers or contents. Only you, logged in, see full shipment details.",
          ],
        },
        {
          heading: "Retention",
          paragraphs: [
            "Shipment and invoice records are kept for 7 years as tax law requires. Account data is deleted within 30 days of an account closure request, except records we must retain by law.",
          ],
        },
        {
          heading: "Your rights",
          list: [
            "Access: request a copy of your data at privacy@globex.ug",
            "Correction: update your profile and addresses in the app at any time",
            "Deletion: request account closure from Settings or by email",
            "Objection: opt out of marketing and non-essential notifications in Settings",
          ],
        },
        {
          heading: "Security",
          paragraphs: [
            "Data is encrypted in transit (TLS) and at rest. Access is limited to staff who need it to move your cargo, and every access is logged.",
          ],
        },
      ]}
    />
  );
}