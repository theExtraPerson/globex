import type { Metadata } from "next";
import { NewOrderClient } from "@/components/app/order-new";

export const metadata: Metadata = { title: "Request a Purchase" };

export default function NewOrderPage() {
  return <NewOrderClient />;
}