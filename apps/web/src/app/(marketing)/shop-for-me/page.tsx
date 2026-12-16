import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, Link2, PackageCheck, ShoppingBag, Wallet } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/shell/page-hero";
import { ButtonLink } from "@/design-system/button";
import { Accordion, Alert } from "@/design-system/feedback";
import { Reveal } from "@/design-system/stat";

export const metadata: Metadata = {
  title: "Shop for Me — We Buy, You Receive",
  description: "Send a link, screenshot or description from any international store. Globex buys it, ships it and delivers to your door in Uganda — one clear quote.",
};

const steps = [
  { icon: Link2, title: "1 · Send the item", body: "Paste a product link, upload a screenshot, or describe it — with size, colour and your budget." },
  { icon: ClipboardCheck, title: "2 · Approve one quote", body: "We check availability and send one itemised quote: product, service fee, freight and a labelled customs estimate." },
  { icon: Wallet, title: "3 · Pay your way", body: "Card, MTN MoMo, Airtel Money or bank transfer. We only buy after your payment confirms." },
  { icon: PackageCheck, title: "4 · Track to your door", body: "We buy, receive at our warehouse and ship. Follow every stage under one GSO order and GLX shipment reference." },
];

const faqs = [
  { q: "Is this a marketplace with a catalogue?", a: "No — Shop for Me is a concierge service. You choose the product from any store; we handle the buying and shipping. A curated marketplace is on the roadmap and you can join its waitlist from the home page." },
  { q: "What does it cost?", a: "A $20 service fee per order plus freight (from $11.50/kg air) and the product price. Customs is shown as a labelled estimate and trued up at cost. Every line is on your quote before you pay." },
  { q: "What if the item is out of stock or the price changes?", a: "We re-quote and wait for your approval — we never pay more than you approved. If we cannot source it, you are refunded in full." },
  { q: "Which stores work?", a: "Amazon, Shein, eBay, AliExpress, Zara, ASOS and most stores that deliver within their country. Store names are entered by you as plain text — we are not affiliated with them." },
];

export default function ShopForMePage() {
  return (
    <>
      <PageHero
        title="Shop for Me —"
        highlight="We Buy, You Receive"
        subtitle="Can't check out from an international store? Send us the item. We buy it, ship it, and deliver it to your door in Uganda."
        icon={<ShoppingBag />}
        image="/assets/packages.jpg"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="How it works" title="Four steps from link to doorstep" body="No catalogue to browse, no fake stock counters — a real buying desk working on your request." />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="h-full rounded-card bg-white p-6 shadow-2">
                <span className="navy-panel flex size-12 items-center justify-center rounded-input text-white">
                  <s.icon className="size-6" aria-hidden />
                </span>
                <h2 className="mt-4 text-base font-extrabold text-navy-900">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-steel-500">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/app/orders/new" size="lg">
            Request a Purchase <ArrowRight className="size-5" aria-hidden />
          </ButtonLink>
          <ButtonLink href="/calculator" size="lg" variant="outline">Estimate Shipping First</ButtonLink>
        </div>
      </section>

      <section className="border-y border-steel-100 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <SectionHeading eyebrow="Three ways to request" title="Link, screenshot or description" />
              <ul className="mt-6 space-y-4">
                {[
                  { icon: Link2, title: "Paste a product link", body: "The fastest route — we see the exact product, variant and price." },
                  { icon: Camera, title: "Upload a screenshot", body: "Saw it on Instagram or in a store app? A screenshot with the price works." },
                  { icon: ShoppingBag, title: "Describe it", body: "\u201cBlack Nike Air Force 1, size 42, under $120\u201d — our buyers find it and confirm with you." },
                ].map((m) => (
                  <li key={m.title} className="flex gap-4 rounded-card bg-paper p-5">
                    <m.icon className="size-6 shrink-0 text-brand-600" aria-hidden />
                    <div>
                      <h3 className="text-sm font-extrabold text-navy-900">{m.title}</h3>
                      <p className="mt-1 text-sm text-steel-500">{m.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="rounded-card bg-navy-900 p-7 text-white shadow-3">
                <h3 className="text-lg font-extrabold">What your quote shows</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-white/85">
                  <li className="flex justify-between gap-3"><span>Product price (store price × qty)</span><span className="font-bold">exact</span></li>
                  <li className="flex justify-between gap-3"><span>Service fee</span><span className="tnum font-bold">$20.00</span></li>
                  <li className="flex justify-between gap-3"><span>Freight to Uganda</span><span className="font-bold">by weight</span></li>
                  <li className="flex justify-between gap-3"><span>Customs & duties</span><span className="rounded bg-warning-100 px-1.5 py-0.5 text-[10px] font-bold text-warning-600">estimate</span></li>
                </ul>
                <p className="mt-4 border-t border-white/15 pt-4 text-xs text-white/70">
                  Estimates are labelled and trued up after assessment — credited if lower, invoiced if higher. Never silently charged.
                </p>
                <ButtonLink href="/app/orders/new" className="mt-5 w-full">Start a Request</ButtonLink>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <SectionHeading eyebrow="FAQ" title="Shop for Me questions" />
        <div className="mt-6">
          <Accordion items={faqs} />
        </div>
        <Alert tone="info" className="mt-6">
          Multi-item requests? Build a request cart in your account — items are quoted together and shipped under one reference.{" "}
          <Link href="/app/cart" className="font-bold underline underline-offset-2">Open the request cart</Link>.
        </Alert>
      </section>
    </>
  );
}