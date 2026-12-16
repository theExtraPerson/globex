import type { Metadata } from "next";
import { CartClient } from "@/components/app/cart";

export const metadata: Metadata = { title: "Request Cart" };

export default function CartPage() {
  return <CartClient />;
}