"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Bell, ClipboardList, Plane, Warehouse } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const steps = [
  { icon: ClipboardList, title: "Book or request", body: "Get an instant quote, book your shipment or send us a shopping request — no account needed to price it." },
  { icon: Warehouse, title: "We receive & check", body: "Your cargo arrives at our overseas warehouse. We weigh, photograph and register every package." },
  { icon: Plane, title: "We ship to Uganda", body: "Air or sea, consolidated weekly. Follow all 10 stages live, from dispatch to customs clearance." },
  { icon: Bell, title: "You receive", body: "Collect at our Kampala warehouse or get doorstep delivery. SMS and email updates at every step." },
];

/** Marketing-only scroll storytelling. Loaded via next/dynamic so GSAP never enters the app bundle. */
export default function HowItWorks() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        gsap.from(".hiw-step", {
          opacity: 0,
          y: 48,
          stagger: 0.15,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: root.current, start: "top 72%" },
        });
        gsap.from(".hiw-line", {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.1,
          ease: "power2.inOut",
          scrollTrigger: { trigger: root.current, start: "top 65%" },
        });
        gsap.to(".hiw-plane", {
          xPercent: 260,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 40%", scrub: 1 },
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hiw-step, .hiw-line", { opacity: 1, y: 0, scaleX: 1 });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      <div className="hiw-line absolute top-7 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-brand-500 via-sea-500 to-success-600 md:block" aria-hidden />
      <Plane className="hiw-plane absolute top-4 left-[8%] hidden size-6 -rotate-12 text-brand-500 md:block" aria-hidden />
      <ol className="grid gap-8 md:grid-cols-4">
        {steps.map((step, i) => (
          <li key={step.title} className="hiw-step relative text-center md:text-left">
            <div className="relative z-10 mx-auto flex size-14 items-center justify-center rounded-full bg-navy-900 text-white shadow-2 md:mx-0">
              <step.icon className="size-6" aria-hidden />
              <span className="brand-gradient absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full text-xs font-extrabold text-white">
                {i + 1}
              </span>
            </div>
            <h3 className="mt-4 text-base font-extrabold text-navy-900">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-steel-500">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}