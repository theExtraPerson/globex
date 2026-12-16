import type { Metadata } from "next";
import { TicketDetailClient } from "@/components/app/support-detail";

export const metadata: Metadata = { title: "Ticket" };

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TicketDetailClient id={decodeURIComponent(id)} />;
}