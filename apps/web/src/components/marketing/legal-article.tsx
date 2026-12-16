import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { PageHero } from "@/components/shell/page-hero";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  note?: ReactNode;
}

/** Shared long-form article layout for legal + policy pages. */
export function LegalArticle({
  title,
  highlight,
  subtitle,
  updated,
  sections,
  intro,
}: {
  title: string;
  highlight?: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
  intro?: ReactNode;
}) {
  return (
    <>
      <PageHero title={title} highlight={highlight} subtitle={subtitle} icon={<FileText />} image="/assets/ships.jpg" />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <p className="text-xs font-bold tracking-wide text-steel-500 uppercase">Last updated: {updated}</p>
        {intro && <div className="mt-4">{intro}</div>}
        <nav aria-label="On this page" className="mt-6 rounded-card border border-steel-100 bg-white p-5 shadow-1">
          <p className="text-xs font-extrabold tracking-wide text-steel-500 uppercase">On this page</p>
          <ol className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.heading}>
                <a href={`#section-${i}`} className="text-sm font-semibold text-sea-500 underline-offset-2 hover:underline">
                  {i + 1}. {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 space-y-10">
          {sections.map((s, i) => (
            <section key={s.heading} id={`section-${i}`} className="scroll-mt-24">
              <h2 className="text-xl font-extrabold text-navy-900">
                <span className="text-brand-600">{i + 1}.</span> {s.heading}
              </h2>
              {s.paragraphs?.map((p) => (
                <p key={p.slice(0, 40)} className="mt-3 text-sm leading-relaxed text-ink/80">{p}</p>
              ))}
              {s.list && (
                <ul className="mt-3 space-y-2">
                  {s.list.map((item) => (
                    <li key={item.slice(0, 40)} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/80">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden /> {item}
                    </li>
                  ))}
                </ul>
              )}
              {s.note && <div className="mt-4">{s.note}</div>}
            </section>
          ))}
        </div>
        <p className="mt-12 rounded-card bg-sea-100 p-5 text-sm text-navy-900">
          Questions about this page? Email <a href="mailto:legal@globex.ug" className="font-bold underline underline-offset-2">legal@globex.ug</a> or call{" "}
          <a href="tel:+256700000000" className="font-bold underline underline-offset-2">+256 700 000000</a> (8AM–8PM EAT).
        </p>
      </div>
    </>
  );
}