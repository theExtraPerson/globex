import type { Metadata } from "next";
import { ContactClient } from "@/components/marketing/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call, WhatsApp, email or visit Globex in Kampala. Support replies within 4 business hours, 8AM–8PM EAT, every day.",
};

export default function ContactPage() {
  return <ContactClient />;
}