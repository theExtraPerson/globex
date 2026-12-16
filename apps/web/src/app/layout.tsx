import type { Metadata, Viewport } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.globex.ug"),
  title: { default: "Globex — Shop. Ship. Receive. Anywhere in Uganda", template: "%s · Globex" },
  description:
    "Globex Global Express Services: international shipping, freight forwarding and Shop-for-Me concierge buying from the USA, UK, China and beyond — delivered to your door in Uganda.",
  applicationName: "Globex",
  keywords: ["shipping Uganda", "freight forwarding", "shop for me", "package forwarding", "air freight", "sea freight", "Globex"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#033b6c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-input focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}