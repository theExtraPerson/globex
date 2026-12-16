import type { Metadata } from "next";
import { OrdersClient } from "@/components/app/orders";

export const metadata: Metadata = { title: "Shop for Me Orders" };

export default function OrdersPage() {
  return <OrdersClient />;
}