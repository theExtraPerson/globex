"use client";

import { useState } from "react";
import { ArrowLeft, Headphones, Send, Truck } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { formatDateTimeEAT } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { Textarea } from "@/design-system/field";
import { EmptyState } from "@/design-system/feedback";
import { Panel, KeyValueList, ReferenceBadge, Avatar } from "@/design-system/panel";
import { TaskHeader } from "@/components/shell/page-hero";
import { ticketStatusChip } from "./support";

export function TicketDetailClient({ id }: { id: string }) {
  const state = useGlobex();
  const ticket = state.tickets.find((t) => t.id === id || t.ticketNumber === id);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  if (!ticket) {
    return (
      <div className="px-4 py-10 sm:px-6">
        <EmptyState
          icon={<Headphones className="size-7" aria-hidden />}
          title="Ticket not found"
          body="This ticket may have been removed, or the link is wrong."
          action={<ButtonLink href="/app/support">Back to Support</ButtonLink>}
        />
      </div>
    );
  }

  const shipment = ticket.shipmentId ? state.shipments.find((s) => s.id === ticket.shipmentId) : undefined;

  const send = () => {
    if (reply.trim().length < 2) {
      setReplyError("Write a message first.");
      return;
    }
    store.replyTicket(ticket.id, reply.trim());
    setReply("");
    setReplyError(null);
  };

  return (
    <>
      <TaskHeader
        title="Ticket"
        highlight={ticket.ticketNumber}
        subtitle={ticket.subject}
        icon={<Headphones />}
        action={<ButtonLink href="/app/support" variant="outline"><ArrowLeft className="size-4" aria-hidden /> All tickets</ButtonLink>}
      />

      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 xl:grid-cols-[1fr_320px]">
        <Panel title="Conversation" icon={<Headphones className="size-4" aria-hidden />}>
          <ul className="space-y-4" aria-live="polite">
            {ticket.messages.map((m) => (
              <li key={m.id} className={`flex gap-3 ${m.author === "customer" ? "flex-row-reverse" : ""}`}>
                <Avatar name={m.author === "customer" ? (state.user?.name ?? "You") : "Globex Agent"} size="sm" />
                <div className={`max-w-[80%] rounded-card p-3.5 ${m.author === "customer" ? "bg-brand-50 text-navy-900" : "bg-mist/70 text-ink"}`}>
                  <p className="text-xs font-extrabold">{m.author === "customer" ? "You" : "Globex Support"} · <span className="font-semibold text-steel-500">{formatDateTimeEAT(m.createdAt)}</span></p>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{m.body}</p>
                </div>
              </li>
            ))}
          </ul>
          {ticket.status !== "RESOLVED" ? (
            <div className="mt-5 border-t border-steel-100 pt-4">
              <Textarea
                label="Add a message"
                placeholder="Add details, ask a question, or confirm the fix…"
                error={replyError ?? undefined}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
              <Button className="mt-3" onClick={send} icon={<Send className="size-4" aria-hidden />}>Send reply</Button>
            </div>
          ) : (
            <p className="mt-5 rounded-input bg-success-100 p-3 text-sm font-bold text-success-600">
              This ticket is resolved. Open a new one if anything else comes up.
            </p>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Ticket info" icon={<Headphones className="size-4" aria-hidden />}>
            <div className="mb-3 flex items-center justify-between gap-2">
              {ticketStatusChip(ticket.status)}
              <ReferenceBadge value={ticket.ticketNumber} />
            </div>
            <KeyValueList
              rows={[
                { label: "Category", value: ticket.category },
                { label: "Opened", value: formatDateTimeEAT(ticket.createdAt) },
                { label: "Messages", value: String(ticket.messages.length) },
              ]}
            />
            {shipment && (
              <ButtonLink href={`/app/shipments/${shipment.id}`} variant="outline" size="sm" className="mt-4 w-full">
                <Truck className="size-4" aria-hidden /> {shipment.trackingNumber}
              </ButtonLink>
            )}
          </Panel>
          <div className="rounded-card bg-sea-100/50 p-5 text-sm text-navy-900">
            <p className="font-extrabold">Response promise</p>
            <p className="mt-1 text-steel-500">First reply within 4 business hours, 8AM–8PM EAT. Urgent customs or payment issues are prioritised.</p>
          </div>
        </div>
      </div>
    </>
  );
}