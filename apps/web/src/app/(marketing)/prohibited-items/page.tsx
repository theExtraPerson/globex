import type { Metadata } from "next";
import { Alert } from "@/design-system/feedback";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Prohibited & Restricted Items",
  description: "What Globex cannot carry, what needs special approval, and how dangerous-goods restrictions apply to air and sea freight.",
};

export default function ProhibitedItemsPage() {
  return (
    <LegalArticle
      title="Prohibited &"
      highlight="Restricted Items"
      subtitle="For everyone's safety and to keep customs clearance fast, some goods cannot travel with Globex — and some need approval first."
      updated="12 December 2026"
      intro={
        <Alert tone="warning" title="Declaring prohibited goods voids insurance">
          Undeclared or misdeclared dangerous goods are handed to the authorities, may be destroyed, and are never covered by insurance. When in doubt, ask support before booking.
        </Alert>
      }
      sections={[
        {
          heading: "Never accepted (prohibited)",
          list: [
            "Explosives, fireworks, ammunition and weapons of any kind",
            "Narcotics, recreational drugs and drug paraphernalia",
            "Flammable gases, aerosol propellants and lighter refills",
            "Counterfeit goods, pirated media and forged documents",
            "Currency, bearer bonds, travellers cheques and precious stones in bulk",
            "Human remains, ivory, and protected wildlife products",
            "Pornographic material and items prohibited under Ugandan law",
            "Live animals and perishable food without cold-chain arrangements",
          ],
        },
        {
          heading: "Restricted — approval required before booking",
          paragraphs: ["These items can travel with prior written approval and correct documentation. Contact support with photos and specifications before you book."],
          list: [
            "Lithium batteries and power banks (air: strict quantity and packaging limits)",
            "Perfumes, nail polish and other flammable liquids (limited volumes, sea preferred)",
            "Alcohol and tobacco (duty and excise declarations required)",
            "Medicines and supplements (personal-use quantities with prescription)",
            "Drones and radio equipment (type approval may be required)",
            "Vehicle parts, engines and used machinery (import permits)",
            "High-value electronics above $2,000 declared value (invoice required)",
          ],
        },
        {
          heading: "Air vs sea differences",
          paragraphs: [
            "Air freight follows IATA dangerous-goods rules, which are stricter than sea. Items like perfumes, aerosols and standalone batteries that cannot fly can often travel by sea with proper packing.",
            "If your cargo contains a restricted item, choose sea freight in the calculator and declare it accurately — our warehouse team confirms acceptance when your cargo arrives.",
          ],
        },
        {
          heading: "Packaging requirements",
          list: [
            "Fragile items: double-boxed with at least 5 cm of cushioning on every side",
            "Liquids: sealed, leak-proof inner containers inside absorbent packing",
            "Electronics: original packaging preferred; anti-static protection for components",
            "Every package must carry your Globex customer ID on the outside",
          ],
        },
        {
          heading: "What happens if a prohibited item is found",
          paragraphs: [
            "We photograph and isolate the item, notify you immediately, and hold the rest of your shipment. Depending on the item, it is returned to the sender at your cost, handed to authorities, or destroyed as the law requires.",
            "The remainder of your shipment continues once cleared. Insurance does not cover prohibited goods, and repeated violations can lead to account suspension.",
          ],
        },
      ]}
    />
  );
}