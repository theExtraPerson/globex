import type { Metadata } from "next";
import { Suspense } from "react";
import { NewTicketClient } from "@/components/app/support-new";
import { Skeleton } from "@/design-system/feedback";

export const metadata: Metadata = { title: "Open a Ticket" };

export default function NewTicketPage() {
  return (
    <Suspense fallback={<div className="space-y-4 px-4 py-6 sm:px-6"><Skeleton className="h-24" /><Skeleton className="h-96" /></div>}>
      <NewTicketClient />
    </Suspense>
  );
}