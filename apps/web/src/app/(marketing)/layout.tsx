import { PublicHeader } from "@/components/shell/public-header";
import { MarketingFooter } from "@/components/shell/marketing-footer";
import { DemoBanner } from "@/components/shell/demo-banner";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main id="main" className="flex-1 pt-16">
        <DemoBanner />
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}