import type { Metadata } from "next";
import { HomeClient } from "@/components/marketing/home";

export const metadata: Metadata = {
  title: "Globex — Shop. Ship. Receive. Anywhere in Uganda",
  description:
    "International shipping, freight forwarding and Shop-for-Me concierge buying from the USA, UK, China and beyond — delivered to your door in Uganda.",
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Globex Global Express Services",
  url: "https://globex.ug",
  slogan: "Connecting You to the World",
  areaServed: "UG",
  contactPoint: { "@type": "ContactPoint", telephone: "+256-700-000000", contactType: "customer service", areaServed: "UG" },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeClient />
    </>
  );
}