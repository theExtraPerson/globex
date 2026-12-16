"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Clock, Headphones, MessageSquare, Plus } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import type { SupportTicket, TicketStatus } from "@/lib/contracts";
import { formatDateEAT, timeAgo } from "@/lib/utils";
import { ButtonLink } from "@/design-system/button";
import { Panel } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { StatusChip, type ChipTone } from "@/design-system/chip";
import { DataTable } from "@/design-system/table";
import { TaskHeader } from "@/components/shell/page-hero";

const TICKET_META: Record<TicketStatus, { label: string; tone: ChipTone }> = {
  OPEN: { label: "Open", tone: "warning" },
  IN_PROGRESS: { label: "In progress", tone: "info" },
  RESOLVED: { label: "Resolved", tone: "success" },
};

export function ticketStatusChip(status: TicketStatus) {
  const m = TICKET_META[status];
  return <StatusChip tone={m.tone}>{m.label}</StatusChip>;
}

const columns: ColumnDef<SupportTicket, unknown>[] = [
  {
    accessorKey: "ticketNumber",
    header: "Ticket",
    cell: ({ row }) => <span className="tnum font-extrabold text-navy-900">{row.original.ticketNumber}</span>,
  },
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ row }) => (
      <span className="block max-w-72">
        <span className="block truncate text-xs font-bold text-navy-900">{row.original.subject}</span>
        <span className="block text-xs text-steel-500">{row.original.category}</span>
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => ticketStatusChip(row.original.status),
  },
  {
    accessorKey: "createdAt",
    header: "Opened",
    cell: ({ row }) => <span className="tnum text-xs font-bold text-steel-500">{formatDateEAT(row.original.createdAt)}</span>,
  },
  {
    id: "messages",
    header: "Messages",
    accessorFn: (t) => t.messages.length,
    cell: ({ row }) => (
      <span className="flex items-center gap-1 text-xs font-bold text-steel-500">
        <MessageSquare className="size-3.5" aria-hidden /> {row.original.messages.length}
      </span>
    ),
  },
];

export function SupportClient() {
  const router = useRouter();
  const { tickets } = useGlobex();
  const open = tickets.filter((t) => t.status === "OPEN");
  const inProgress = tickets.filter((t) => t.status === "IN_PROGRESS");
  const resolved = tickets.filter((t) => t.status === "RESOLVED");

  return (
    <>
      <TaskHeader
        title="Support"
        highlight="Tickets"
        subtitle="Real humans, 8AM–8PM EAT — replies within 4 business hours"
        icon={<Headphones />}
        action={<ButtonLink href="/app/support/new"><Plus className="size-4" aria-hidden /> New Ticket</ButtonLink>}
      />

      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-3 gap-3">
          <StatCard icon={<Clock />} label="Open" value={open.length} hue="orange" />
          <StatCard icon={<MessageSquare />} label="In progress" value={inProgress.length} hue="blue" />
          <StatCard icon={<CheckCircle2 />} label="Resolved" value={resolved.length} hue="green" />
        </div>

        <Panel title="Your tickets" icon={<Headphones className="size-4" aria-hidden />}>
          <div className="hidden md:block">
            <DataTable
              data={tickets}
              columns={columns}
              caption="Support tickets"
              emptyTitle="No tickets yet"
              emptyBody="Question about a shipment, payment or claim? Open a ticket and we will reply within 4 business hours."
              emptyAction={<ButtonLink href="/app/support/new">Open a Ticket</ButtonLink>}
              onRowClick={(t) => router.push(`/app/support/${t.id}`)}
              pageSize={8}
            />
          </div>
          <ul className="space-y-3 md:hidden">
            {tickets.length === 0 && (
              <li className="rounded-input border-2 border-dashed border-steel-200 p-6 text-center text-sm text-steel-500">
                No tickets yet. <Link href="/app/support/new" className="font-bold text-brand-600">Open one</Link>.
              </li>
            )}
            {tickets.map((t) => (
              <li key={t.id}>
                <Link href={`/app/support/${t.id}`} className="block rounded-input border border-steel-100 p-4 hover:border-brand-500/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tnum text-sm font-extrabold text-navy-900">{t.ticketNumber}</span>
                    {ticketStatusChip(t.status)}
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-navy-900">{t.subject}</p>
                  <p className="text-xs text-steel-500">{t.category} · {timeAgo(t.createdAt)} · {t.messages.length} message{t.messages.length > 1 ? "s" : ""}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="navy-panel rounded-card p-6 text-white shadow-2">
          <h2 className="text-base font-extrabold">Prefer to talk?</h2>
          <p className="mt-1 text-sm text-white/80">Call or WhatsApp our Kampala desk, 8AM–8PM EAT, Monday to Saturday.</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm font-bold">
            <a href="tel:+256700000000" className="text-brand-500 underline-offset-2 hover:underline">+256 700 000000</a>
            <a href="mailto:support@globex.ug" className="text-brand-500 underline-offset-2 hover:underline">support@globex.ug</a>
          </div>
        </div>
      </div>
    </>
  );
}