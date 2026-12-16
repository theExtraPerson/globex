import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { TaskHeader } from "@/components/shell/page-hero";
import { TrackLookup } from "@/components/marketing/track-lookup";
import { TrackResult } from "@/components/marketing/track-result";

export const metadata: Metadata = {
  title: "Tracking Result",
  description: "Live shipment status across all 10 Globex stages.",
  robots: { index: false, follow: false },
};

export default async function TrackResultPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const decoded = decodeURIComponent(number);
  return (
    <>
      <TaskHeader
        title="Tracking"
        highlight={decoded.toUpperCase()}
        subtitle="Live status · stages only, no personal data"
        icon={<MapPin />}
        action={<div className="w-full sm:w-80"><TrackLookup initial={decoded.toUpperCase()} compact /></div>}
      />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <TrackResult number={decoded} />
      </section>
    </>
  );
}