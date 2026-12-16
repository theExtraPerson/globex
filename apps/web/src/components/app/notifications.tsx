"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, CreditCard, Megaphone, Package, ShoppingBag, Tag } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import type { NotificationCategory } from "@/lib/contracts";
import { timeAgo } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { EmptyState, Tabs } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { StatCard } from "@/design-system/stat";
import { TaskHeader } from "@/components/shell/page-hero";

const CATEGORY_META: Record<NotificationCategory, { label: string; icon: typeof Bell }> = {
  SHIPMENT: { label: "Shipments", icon: Package },
  ORDER: { label: "Shopping", icon: ShoppingBag },
  PAYMENT: { label: "Payments", icon: CreditCard },
  ANNOUNCEMENT: { label: "Announcements", icon: Megaphone },
  PROMOTION: { label: "Offers", icon: Tag },
};

const PAGE_SIZE = 10;

export function NotificationsClient() {
  const { notifications } = useGlobex();
  const [filter, setFilter] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const unread = notifications.filter((n) => !n.read);
  const filtered = useMemo(
    () => (filter === "all" ? notifications : notifications.filter((n) => n.category === filter)),
    [notifications, filter],
  );
  const shown = filtered.slice(0, visible);

  const counts = (cat: NotificationCategory) => notifications.filter((n) => n.category === cat).length;

  return (
    <>
      <TaskHeader
        title="Notification"
        highlight="Centre"
        subtitle="Every shipment move, quote and payment — in one feed"
        icon={<Bell />}
        action={
          <Button variant="outline" onClick={() => store.markAllRead()} disabled={unread.length === 0} icon={<CheckCheck className="size-4" aria-hidden />}>
            Mark all read
          </Button>
        }
      />

      <div className="space-y-5 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard icon={<Bell />} label="Unread" value={unread.length} sub={unread.length ? "Tap a notification to clear it" : "All caught up"} hue="orange" />
          <StatCard icon={<Package />} label="Shipment updates" value={counts("SHIPMENT")} hue="blue" onClick={() => { setFilter("SHIPMENT"); setVisible(PAGE_SIZE); }} />
          <StatCard icon={<ShoppingBag />} label="Shopping updates" value={counts("ORDER")} hue="purple" onClick={() => { setFilter("ORDER"); setVisible(PAGE_SIZE); }} />
          <StatCard icon={<CreditCard />} label="Payment updates" value={counts("PAYMENT")} hue="green" onClick={() => { setFilter("PAYMENT"); setVisible(PAGE_SIZE); }} />
        </div>

        <Panel
          title="Feed"
          icon={<Bell className="size-4" aria-hidden />}
          action={<Link href="/app/settings" className="text-xs font-bold text-brand-500 hover:underline">Notification preferences</Link>}
        >
          <div className="mb-4 overflow-x-auto">
            <Tabs
              tabs={[
                { id: "all", label: "All", count: notifications.length },
                ...(Object.keys(CATEGORY_META) as NotificationCategory[]).map((c) => ({ id: c, label: CATEGORY_META[c].label, count: counts(c) })),
              ]}
              active={filter}
              onChange={(id) => { setFilter(id); setVisible(PAGE_SIZE); }}
            />
          </div>

          {shown.length === 0 ? (
            <EmptyState
              icon={<Bell className="size-7" aria-hidden />}
              title="Nothing here yet"
              body="Updates appear the moment anything happens on your shipments, orders or payments."
              action={<ButtonLink href="/app/shipments/new">Book a Shipment</ButtonLink>}
            />
          ) : (
            <>
              <ul className="divide-y divide-steel-100" aria-live="polite">
                {shown.map((n) => {
                  const Icon = CATEGORY_META[n.category].icon;
                  const inner = (
                    <>
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-input ${n.read ? "bg-mist text-steel-400" : "bg-brand-100 text-brand-600"}`}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={`text-sm font-extrabold ${n.read ? "text-steel-500" : "text-navy-900"}`}>{n.title}</span>
                          {!n.read && <span className="size-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />}
                        </span>
                        <span className="mt-0.5 block text-xs text-steel-500">{n.body}</span>
                        <span className="mt-1 block text-[11px] font-bold text-steel-400">{CATEGORY_META[n.category].label} · {timeAgo(n.createdAt)}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={n.id}>
                      {n.link ? (
                        <Link href={n.link} onClick={() => store.markRead(n.id)} className="flex gap-3 py-3.5 hover:bg-sea-100/30">
                          {inner}
                        </Link>
                      ) : (
                        <button type="button" onClick={() => store.markRead(n.id)} className="flex w-full gap-3 py-3.5 text-left hover:bg-sea-100/30">
                          {inner}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {filtered.length > visible && (
                <div className="mt-4 text-center">
                  <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                    Load more ({filtered.length - visible} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </Panel>
      </div>
    </>
  );
}