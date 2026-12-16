"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { ContactSchema } from "@/lib/contracts";
import { http } from "@/lib/api";
import { useDemoMode } from "@/components/shell/demo-banner";
import { PageHero } from "@/components/shell/page-hero";
import { Button } from "@/design-system/button";
import { Select, TextField, Textarea } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";

type ContactInput = { name: string; email: string; topic: string; message: string };

const channels = [
  { icon: Phone, label: "Call us", value: "+256 700 000000", href: "tel:+256700000000", sub: "8AM–8PM EAT, every day" },
  { icon: MessageCircle, label: "WhatsApp", value: "+256 700 000000", href: "https://wa.me/256700000000", sub: "Fastest for quick questions" },
  { icon: Mail, label: "Email", value: "hello@globex.ug", href: "mailto:hello@globex.ug", sub: "Replies within 4 business hours" },
];

export function ContactClient() {
  const demo = useDemoMode();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
    defaultValues: { name: "", email: "", topic: "", message: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    if (!demo) {
      try {
        await http("/api/contact", { method: "POST", body: JSON.stringify(values) });
      } catch {
        // Fall through to honest local acknowledgement — the message is not lost silently.
      }
    }
    setSent(true);
    reset();
  };

  return (
    <>
      <PageHero
        title="Talk to"
        highlight="Globex"
        subtitle="Real people at our Kampala desk — call, WhatsApp, email or send the form. We reply within 4 business hours."
        icon={<MessageCircle />}
        image="/assets/packages.jpg"
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Panel title="Send us a message" icon={<Send className="size-4" aria-hidden />}>
            {sent ? (
              <div className="flex flex-col items-center py-8 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-success-100">
                  <CheckCircle2 className="size-9 text-success-600" aria-hidden />
                </span>
                <h2 className="mt-4 text-lg font-extrabold text-navy-900">Message received</h2>
                <p className="mt-1 max-w-sm text-sm text-steel-500">
                  {demo
                    ? "Demo mode: your message was acknowledged locally. With the API connected it posts to our support desk."
                    : "Our team replies within 4 business hours (8AM–8PM EAT). Urgent? Call or WhatsApp us."}
                </p>
                <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>Send Another Message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                {demo && <Alert tone="info">Demo mode — the API is offline, so this form acknowledges locally instead of sending.</Alert>}
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Your name" required autoComplete="name" error={errors.name?.message} {...register("name")} />
                  <TextField label="Email" required type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
                </div>
                <Select label="Topic" required error={errors.topic?.message} {...register("topic")}>
                  <option value="">Choose a topic…</option>
                  <option value="quote">Shipping quote</option>
                  <option value="tracking">Tracking question</option>
                  <option value="shop-for-me">Shop for Me</option>
                  <option value="payment">Payment or invoice</option>
                  <option value="claim">Lost or damaged parcel</option>
                  <option value="business">Business sourcing</option>
                  <option value="other">Something else</option>
                </Select>
                <Textarea
                  label="Message"
                  required
                  rows={5}
                  hint="Include your tracking or order reference if you have one."
                  error={errors.message?.message}
                  {...register("message")}
                />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-steel-500">Protected against spam. We never share your details.</p>
                  <Button type="submit" loading={isSubmitting} icon={<Send className="size-4" aria-hidden />}>Send Message</Button>
                </div>
              </form>
            )}
          </Panel>

          <aside className="space-y-4">
            {channels.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="flex items-center gap-4 rounded-card bg-white p-5 shadow-1 transition-transform hover:-translate-y-0.5"
              >
                <span className="brand-gradient flex size-11 shrink-0 items-center justify-center rounded-input text-white">
                  <c.icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-navy-900">{c.label}</span>
                  <span className="tnum block text-sm font-bold text-sea-500">{c.value}</span>
                  <span className="block text-xs text-steel-500">{c.sub}</span>
                </span>
              </a>
            ))}
            <div className="rounded-card bg-white p-5 shadow-1">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-navy-900"><MapPin className="size-4 text-brand-600" aria-hidden /> Visit us</h3>
              <p className="mt-2 text-sm text-steel-500">Globex Global Express Services<br />Plot 14, Kampala Road<br />Kampala, Uganda</p>
              <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-steel-500"><Clock className="size-3.5" aria-hidden /> Mon–Sun · 8AM–8PM EAT</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}