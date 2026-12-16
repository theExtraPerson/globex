"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight, BadgeCheck, Building2, Globe2, Headphones, MapPin, Package, Plane,
  Search, ShieldCheck, Ship, ShoppingBag, Store, Truck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { store } from "@/lib/store";
import { useGlobex } from "@/lib/hooks";
import { Button, ButtonLink } from "@/design-system/button";
import { Modal } from "@/design-system/feedback";
import { CountUp, Reveal } from "@/design-system/stat";
import { SectionHeading } from "@/components/shell/page-hero";
import { DEMO_TRACKING_NUMBER } from "@/lib/demo-data";

const HowItWorks = dynamic(() => import("./how-it-works"), { ssr: false });

const tiles = [
  { href: "/app/shipments/new", icon: Package, title: "Book a Shipment", sub: "Send cargo with Globex", navy: true },
  { href: "/track", icon: MapPin, title: "Track Shipment", sub: "Follow your cargo live", navy: false },
  { href: "/shop-for-me", icon: ShoppingBag, title: "Shop for Me", sub: "We buy from international stores", navy: true },
  { href: null, icon: Store, title: "Marketplace", sub: "Discover products & suppliers", navy: false, soon: "marketplace" },
];

const values = [
  { icon: Globe2, label: "Global Access", sub: "40+ origin countries", value: 40, suffix: "+" },
  { icon: ShieldCheck, label: "Secure & Reliable", sub: "Parcels delivered safely", value: 12400, suffix: "+" },
  { icon: Truck, label: "Fast Delivery", sub: "On-time across Uganda", value: 98, suffix: "%" },
  { icon: Headphones, label: "24/7 Support", sub: "Always here to help", value: 24, suffix: "/7" },
];

const testimonials = [
  { img: "/assets/testimonialw1.png", name: "Nakato Sarah", role: "Online shopper, Kampala", quote: "I sent a link to a dress on a US store and Globex bought it, shipped it and delivered to my door in 9 days. The tracking updates kept me calm the whole way." },
  { img: "/assets/testimonialm1.png", name: "Mugisha Daniel", role: "Electronics trader, Nakasero", quote: "My laptops arrive consolidated every month. One invoice, one tracking number, predictable cost. That is exactly what a small business needs." },
  { img: "/assets/testimonialw2.png", name: "Achieng Grace", role: "Boutique owner, Entebbe", quote: "Customs held one parcel and support asked me for the invoice right in the app. Uploaded it, cleared in two days. No phone tag, no surprises." },
];

export function HomeClient() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { waitlist } = useGlobex();
  const [tracking, setTracking] = useState("");
  const [waitlistFor, setWaitlistFor] = useState<string | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);

  const submitTracking = (e: React.FormEvent) => {
    e.preventDefault();
    const value = tracking.trim();
    if (!value) {
      toast.warning("Enter a tracking number first.", { description: `Try the demo reference ${DEMO_TRACKING_NUMBER}` });
      return;
    }
    router.push(`/track/${encodeURIComponent(value.toUpperCase())}`);
  };

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section ref={heroRef} className="relative overflow-hidden bg-navy-950">
        <motion.div style={{ y: bgY }} className="absolute inset-0" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/background_hero.jpg" alt="" className="size-full scale-110 object-cover" />
        </motion.div>
        <div className="hero-scrim absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
          <motion.div
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.12 } } }}
            className="max-w-2xl"
          >
            <motion.p variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur">
              <BadgeCheck className="size-4 text-brand-500" aria-hidden /> Trusted by 12,000+ shoppers and traders
            </motion.p>
            <motion.h1 variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.55 }}
              className="mt-5 text-4xl leading-[1.08] font-extrabold text-white sm:text-5xl lg:text-6xl">
              Shop. Ship. <span className="text-brand-500">Receive.</span>
              <br />
              Anywhere in Uganda.
            </motion.h1>
            <motion.p variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.55 }}
              className="mt-5 max-w-lg text-base font-semibold text-white/90 sm:text-lg">
              Your trusted partner for international shopping, shipping and logistics. One reference, ten live stages, zero surprises.
            </motion.p>
            <motion.div variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.55 }}
              className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/app/shipments/new" size="lg">
                Get Started <ArrowRight className="size-5" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/calculator" size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10">
                Get an Instant Quote
              </ButtonLink>
            </motion.div>
          </motion.div>
        </div>
        <svg viewBox="0 0 1440 32" className="relative block w-full text-paper" preserveAspectRatio="none" aria-hidden>
          <path d="M0,32 C360,8 720,32 1080,16 C1260,10 1380,16 1440,20 L1440,32 Z" fill="currentColor" />
        </svg>
      </section>

      {/* ---------- Action tiles ---------- */}
      <section className="mx-auto -mt-2 max-w-7xl px-4 sm:px-6" aria-label="Quick actions">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((tile, i) => (
            <Reveal key={tile.title} delay={i * 0.08}>
              {tile.href ? (
                <Link
                  href={tile.href}
                  className={cn(
                    "group flex h-full items-center gap-3.5 rounded-card p-4 shadow-2 transition-transform hover:-translate-y-1",
                    tile.navy ? "navy-panel text-white" : "brand-gradient text-white",
                  )}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-white/15">
                    <tile.icon className="size-6" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold">{tile.title}</span>
                    <span className="block truncate text-xs font-semibold text-white/80">{tile.sub}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              ) : (
                <button
                  onClick={() => setWaitlistFor(tile.soon!)}
                  className={cn(
                    "group flex h-full w-full items-center gap-3.5 rounded-card p-4 text-left shadow-2 transition-transform hover:-translate-y-1",
                    tile.navy ? "navy-panel text-white" : "brand-gradient text-white",
                  )}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-white/15">
                    <tile.icon className="size-6" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-extrabold">{tile.title}</span>
                    <span className="block truncate text-xs font-semibold text-white/80">{tile.sub}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-white/20 px-2 py-1 text-[10px] font-extrabold tracking-wide uppercase">Soon</span>
                </button>
              )}
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <button
            onClick={() => setWaitlistFor("business")}
            className="mt-3 flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-card bg-navy-950 px-5 py-3.5 text-white shadow-2 transition-colors hover:bg-navy-800"
          >
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <Building2 className="size-5 text-brand-500" aria-hidden /> Business Sourcing & Logistics
            </span>
            <span className="hidden h-4 w-px bg-white/25 sm:block" aria-hidden />
            <span className="text-xs font-semibold text-white/75">Source products, manage bulk orders and move business cargo.</span>
            <span className="rounded-full bg-brand-500/20 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-brand-500 uppercase">Join waitlist</span>
          </button>
        </Reveal>
      </section>

      {/* ---------- Value props + track widget ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_380px]">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.label} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col items-center rounded-card border border-steel-100 bg-white px-3 py-6 text-center shadow-1">
                  <v.icon className="size-8 text-sea-500" aria-hidden />
                  <p className="mt-3 text-2xl font-extrabold text-navy-900">
                    <CountUp value={v.value} />{v.suffix}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-navy-900">{v.label}</p>
                  <p className="text-xs text-steel-500">{v.sub}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.15}>
            <form onSubmit={submitTracking} className="flex h-full flex-col justify-center rounded-card bg-sea-100 p-6 shadow-1">
              <p className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                <MapPin className="size-5 text-brand-600" aria-hidden /> Track Your Shipment
              </p>
              <p className="mt-1 text-xs font-semibold text-steel-500">Enter your tracking number — no account needed.</p>
              <div className="mt-4 flex gap-2">
                <label htmlFor="home-track" className="sr-only">Tracking number</label>
                <input
                  id="home-track"
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  placeholder={`e.g. ${DEMO_TRACKING_NUMBER}`}
                  className="tnum h-11 min-w-0 flex-1 rounded-input border-2 border-steel-200 bg-white px-3 text-sm font-bold placeholder:font-normal placeholder:text-steel-400 focus:border-brand-500 focus:outline-none"
                />
                <Button type="submit" aria-label="Track shipment">
                  <Search className="size-4" aria-hidden /> Track
                </Button>
              </div>
              <button
                type="button"
                onClick={() => setTracking(DEMO_TRACKING_NUMBER)}
                className="mt-2 self-start text-xs font-bold text-sea-500 underline-offset-2 hover:underline"
              >
                Try demo reference {DEMO_TRACKING_NUMBER}
              </button>
            </form>
          </Reveal>
        </div>
      </section>

      {/* ---------- How it works (GSAP) ---------- */}
      <section className="border-y border-steel-100 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <SectionHeading eyebrow="How it works" title="From any store, to your door" body="Four steps. One tracking number. Updates at every stage by SMS, email and in-app." />
          <div className="mt-12">
            <HowItWorks />
          </div>
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Our services" title="Choose how your cargo travels" />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { href: "/services/air-freight", img: "/assets/airlanding.jpg", icon: Plane, title: "Air Freight", body: "5–9 days door-to-door from the USA, UK, UAE and China. Best for electronics, fashion and urgent cargo.", tag: "From $11.50/kg" },
            { href: "/services/sea-freight", img: "/assets/ships.jpg", icon: Ship, title: "Sea Freight", body: "30–40 days, weekly consolidations. The economical choice for bulk stock, furniture and heavy goods.", tag: "From $3.20/kg" },
            { href: "/shop-for-me", img: "/assets/packages.jpg", icon: ShoppingBag, title: "Shop for Me", body: "Send a link, screenshot or description. We buy, pay, receive and ship — you approve one clear quote.", tag: "Concierge buying" },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1}>
              <Link href={s.href} className="group block overflow-hidden rounded-card bg-white shadow-2 transition-transform hover:-translate-y-1">
                <div className="relative h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.img} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute top-3 left-3 rounded-full bg-navy-900/85 px-3 py-1 text-xs font-bold text-white backdrop-blur">{s.tag}</span>
                </div>
                <div className="p-5">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-navy-900">
                    <s.icon className="size-5 text-brand-600" aria-hidden /> {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-steel-500">{s.body}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600">
                    Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Testimonials ---------- */}
      <section className="navy-panel py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-extrabold tracking-[0.2em] text-brand-500 uppercase">Customer stories</p>
          <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Trusted across Uganda</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1}>
                <figure className="flex h-full flex-col rounded-card bg-white/8 p-6 backdrop-blur">
                  <blockquote className="flex-1 text-sm leading-relaxed text-white/90">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.img} alt="" className="size-11 rounded-full object-cover" />
                    <span>
                      <span className="block text-sm font-extrabold">{t.name}</span>
                      <span className="block text-xs text-white/70">{t.role}</span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-card bg-navy-900 px-6 py-12 text-center shadow-3 sm:px-12">
            <div className="brand-gradient absolute -top-20 -right-20 size-64 rounded-full opacity-25 blur-3xl" aria-hidden />
            <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-sea-500 opacity-25 blur-3xl" aria-hidden />
            <h2 className="relative text-2xl font-extrabold text-white sm:text-3xl">
              Ready to move your first package?
            </h2>
            <p className="relative mx-auto mt-2 max-w-xl text-sm font-semibold text-white/80">
              Price it in under a minute — no account required. Book when you are ready.
            </p>
            <div className="relative mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/calculator" size="lg">Get a Quote</ButtonLink>
              <ButtonLink href="/register" size="lg" variant="outline" className="border-white bg-transparent text-white hover:bg-white/10">
                Create Free Account
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Waitlist modal ---------- */}
      <Modal open={!!waitlistFor} onClose={() => setWaitlistFor(null)} title="Coming soon">
        <p className="text-sm text-steel-500">
          {waitlistFor === "business"
            ? "Business Sourcing & Logistics is being scoped with our operations team: bulk ordering, supplier sourcing and scheduled cargo."
            : "The Marketplace is on our roadmap. We will invite waitlist members first when it opens."}
        </p>
        <div className="mt-5 flex gap-2">
          <Button
            className="flex-1"
            disabled={waitlistFor ? waitlist.includes(waitlistFor) : false}
            onClick={() => {
              if (waitlistFor) {
                store.joinWaitlist(waitlistFor);
                toast.success("You are on the list!", { description: "We will email you when early access opens." });
                setWaitlistFor(null);
              }
            }}
          >
            {waitlistFor && waitlist.includes(waitlistFor) ? "Already on the list ✓" : "Join the waitlist"}
          </Button>
          <Button variant="ghost" onClick={() => setWaitlistFor(null)}>Not now</Button>
        </div>
      </Modal>
    </>
  );
}