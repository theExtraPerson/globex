import type { Metadata } from "next";
import { HelpClient } from "@/components/marketing/help";

export const metadata: Metadata = {
  title: "Help Centre",
  description: "Answers about shipping, tracking, Shop for Me, payments, customs and your Globex account — searchable and honest.",
};

export default function HelpPage() {
  return <HelpClient />;
}