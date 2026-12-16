import type { Metadata } from "next";
import { SupportClient } from "@/components/app/support";

export const metadata: Metadata = { title: "Support" };

export default function SupportPage() {
  return <SupportClient />;
}