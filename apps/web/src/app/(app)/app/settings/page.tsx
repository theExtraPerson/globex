import type { Metadata } from "next";
import { SettingsClient } from "@/components/app/settings";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <SettingsClient />;
}