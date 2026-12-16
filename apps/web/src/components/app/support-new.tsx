"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Camera, Headphones, ShieldAlert } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { TicketSchema, type ShipmentDocument } from "@/lib/contracts";
import type { z } from "zod";
import { Button } from "@/design-system/button";
import { TextField, Textarea, Select } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { FileUploader } from "@/design-system/uploader";
import { TaskHeader } from "@/components/shell/page-hero";

type TicketValues = z.infer<typeof TicketSchema>;

export function NewTicketClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { shipments } = useGlobex();
  const preselected = params.get("shipment") ?? "";
  const [claimPhotos, setClaimPhotos] = useState<ShipmentDocument[]>([]);
  const [claimType, setClaimType] = useState("DAMAGED");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TicketValues>({
    resolver: zodResolver(TicketSchema),
    defaultValues: { subject: "", category: "Shipments", shipmentId: preselected, message: "" },
  });

  const category = watch("category");

  const submit = (values: TicketValues) => {
    const extras =
      values.category === "Claims"
        ? `\n\nClaim type: ${claimType === "LOST" ? "Lost in transit" : "Arrived damaged"}${claimPhotos.length ? `\nEvidence photos: ${claimPhotos.map((p) => p.name).join(", ")}` : ""}`
        : "";
    const ticket = store.createTicket({
      subject: values.subject,
      category: values.category,
      message: values.message + extras,
      shipmentId: values.shipmentId || undefined,
    });
    if (!ticket) {
      toast.error("Support requests are temporarily unavailable — please try again shortly.");
      return;
    }
    toast.success(`Ticket ${ticket.ticketNumber} opened`, { description: "We reply within 4 business hours (8AM–8PM EAT)." });
    router.push(`/app/support/${ticket.id}`);
  };

  return (
    <>
      <TaskHeader
        title="Open a"
        highlight="Ticket"
        subtitle="Tell us what happened — a real person replies within 4 business hours"
        icon={<Headphones />}
      />

      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Ticket details" icon={<Headphones className="size-4" aria-hidden />}>
          <form className="space-y-4" onSubmit={handleSubmit(submit)}>
            <TextField label="Subject" placeholder="e.g. Package arrived with a cracked screen" error={errors.subject?.message} {...register("subject")} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Category" error={errors.category?.message} {...register("category")} required>
                <option value="Shipments">Shipments</option>
                <option value="Payments">Payments</option>
                <option value="Account">Account</option>
                <option value="Shopping">Shopping</option>
                <option value="Claims">Claims (lost / damaged)</option>
              </Select>
              <Select label="Related shipment (optional)" {...register("shipmentId")}>
                <option value="">None</option>
                {shipments.map((s) => (
                  <option key={s.id} value={s.id}>{s.trackingNumber} — {s.cargoDescription}</option>
                ))}
              </Select>
            </div>
            <Textarea label="What happened?" placeholder="Include dates, references and what you expected. The more detail, the faster we can help." error={errors.message?.message} {...register("message")} required />

            {category === "Claims" && (
              <div className="space-y-4 rounded-input border-2 border-warning-600/30 bg-warning-100/40 p-4">
                <p className="flex items-center gap-2 text-sm font-extrabold text-navy-900">
                  <ShieldAlert className="size-4 text-warning-600" aria-hidden /> Claim evidence
                </p>
                <Select label="Claim type" value={claimType} onChange={(e) => setClaimType(e.target.value)}>
                  <option value="DAMAGED">Arrived damaged</option>
                  <option value="LOST">Lost in transit</option>
                </Select>
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-navy-900"><Camera className="size-4 text-sea-500" aria-hidden /> Photos of the damage / packaging</p>
                  <FileUploader
                    kind="photo"
                    label="Evidence photos"
                    hint="Clear photos of the item, packaging and labels. Max 5 MB each."
                    accept="image/*"
                    capture
                    onUploaded={(d) => setClaimPhotos((prev) => [...prev, d])}
                  />
                </div>
                <p className="text-xs text-steel-500">Claims are assessed against the declared value and insurance cover. File within 7 days of delivery for damage claims.</p>
              </div>
            )}

            <Button type="submit" size="lg" loading={isSubmitting}>Open ticket</Button>
          </form>
        </Panel>

        <div className="space-y-6">
          <Alert tone="info" title="Before you write">
            <p>Check the shipment timeline first — most &ldquo;where is it?&rdquo; questions are answered there in real time. For customs holds, upload the invoice from the shipment page.</p>
          </Alert>
          <Panel title="What happens next" icon={<Headphones className="size-4" aria-hidden />}>
            <ol className="list-decimal space-y-2 pl-4 text-sm text-steel-500">
              <li>You get a ticket reference (TKT-XXXXXXX).</li>
              <li>An agent replies within 4 business hours.</li>
              <li>You can add messages and photos any time.</li>
              <li>We mark it resolved only when you are happy.</li>
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}