import type { Metadata } from "next";
import { LegalArticle } from "@/components/marketing/legal-article";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "The cookies Globex uses: essential session cookies, preference storage and analytics — and how to control them.",
};

export default function CookiesPage() {
  return (
    <LegalArticle
      title="Cookie"
      highlight="Policy"
      subtitle="We keep cookies minimal: what keeps you logged in, what remembers your preferences, and what helps us improve."
      updated="12 December 2026"
      sections={[
        {
          heading: "Essential cookies (always on)",
          paragraphs: [
            "Session cookies keep you logged in and protect forms against cross-site attacks. Without them the app cannot work, so they cannot be disabled.",
          ],
          list: ["Session token — expires when you log out or after 30 days of inactivity", "CSRF protection token — per session"],
        },
        {
          heading: "Preference storage",
          paragraphs: [
            "Your currency (USD/UGX), language and display preferences are stored locally in your browser. Clearing your browser data resets them; nothing is sent to our servers.",
          ],
        },
        {
          heading: "Analytics (optional)",
          paragraphs: [
            "We use privacy-respecting, aggregated analytics to understand which pages help customers most. No cross-site tracking, no advertising profiles, no third-party ad cookies — ever.",
          ],
        },
        {
          heading: "Managing cookies",
          paragraphs: [
            "You can block or delete cookies in your browser settings. Blocking essential cookies will log you out and may break booking and payment flows. Preference and analytics storage can be cleared at any time without affecting your account.",
          ],
        },
      ]}
    />
  );
}