import type { Metadata } from "next";
import { BookingWizard } from "@/components/app/booking-wizard";

export const metadata: Metadata = { title: "Book a Shipment" };

export default function NewBookingPage() {
  return <BookingWizard />;
}