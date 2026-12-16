import type { Metadata } from "next";
import { NotificationsClient } from "@/components/app/notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <NotificationsClient />;
}