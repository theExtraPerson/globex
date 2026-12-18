"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { ShieldCheck, Users } from "lucide-react";
import { useAdmin } from "@/lib/hooks";
import { adminStore, type StaffUser } from "@/lib/admin-store";
import { STAFF_ROLES, type UserRole } from "@globex/types";
import { formatMoney, formatDateEAT } from "@globex/shared";
import { DataTable, Panel, StatusChip, type ChipTone } from "@globex/ui";
import { TaskHeader } from "../task-header";

const ROLE_TONE: Record<UserRole, ChipTone> = {
  ADMIN: "danger",
  DISPATCHER: "info",
  SUPPORT: "warning",
  CARRIER: "accent",
  CUSTOMER: "success",
};

const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Admin",
  DISPATCHER: "Dispatcher",
  SUPPORT: "Support",
  CARRIER: "Carrier",
  CUSTOMER: "Customer",
};

const ROLE_OPTIONS: UserRole[] = [...STAFF_ROLES, "CUSTOMER"];

export default function UsersPage() {
  const { session, users } = useAdmin();
  if (!session) return null;
  const isAdmin = session.role === "ADMIN";

  const columns: ColumnDef<StaffUser, unknown>[] = [
    {
      id: "name",
      header: "User",
      accessorFn: (u) => u.name,
      cell: ({ row }) => (
        <span className="block">
          <span className="block text-sm font-bold text-navy-900">{row.original.name}</span>
          <span className="block text-xs text-steel-500">{row.original.email} · {row.original.phone}</span>
        </span>
      ),
    },
    {
      id: "role",
      header: "Role",
      accessorFn: (u) => u.role,
      cell: ({ row }) => (
        isAdmin && row.original.email !== session.email ? (
          <select
            aria-label={`Role for ${row.original.name}`}
            value={row.original.role}
            onChange={(e) => {
              adminStore.updateUserRole(row.original.id, e.target.value as UserRole);
              toast.success("Role updated", { description: `${row.original.name} is now ${e.target.value.toLowerCase()}.` });
            }}
            className="h-9 rounded-input border-2 border-steel-200 bg-white px-2 text-xs font-bold text-navy-900 focus:border-brand-500 focus:outline-none"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </select>
        ) : (
          <StatusChip tone={ROLE_TONE[row.original.role]}>{ROLE_LABEL[row.original.role]}</StatusChip>
        )
      ),
    },
    {
      id: "verified",
      header: "Status",
      accessorFn: (u) => (u.verified ? "a" : "b"),
      cell: ({ row }) => (row.original.verified ? <StatusChip tone="success">Verified</StatusChip> : <StatusChip tone="warning">Unverified</StatusChip>),
    },
    {
      id: "activity",
      header: "Orders / spent",
      cell: ({ row }) => (
        <span className="tnum text-xs font-bold text-steel-500">
          {row.original.orders} · {formatMoney(row.original.spentUsdCents, "USD")}
        </span>
      ),
    },
    {
      id: "joined",
      header: "Joined",
      accessorFn: (u) => u.joinedAt,
      cell: ({ row }) => <span className="text-xs text-steel-500">{formatDateEAT(row.original.joinedAt)}</span>,
    },
  ];

  return (
    <>
      <TaskHeader
        title="Users &"
        highlight="Roles"
        subtitle="Customer accounts and staff access — role changes are audited server-side"
      />
      <div className="space-y-5 px-4 py-6 sm:px-6">
        {!isAdmin && (
          <div className="rounded-input border border-warning-100 bg-warning-100/50 p-3 text-xs font-bold text-warning-600">
            Read-only: only Administrators can change roles.
          </div>
        )}
        <Panel title="Accounts" icon={<ShieldCheck className="size-4" aria-hidden />}>
          <DataTable
            data={users}
            columns={columns}
            caption="All accounts"
            emptyTitle="No users yet"
            emptyBody="Accounts appear after registration."
            pageSize={10}
          />
        </Panel>
      </div>
    </>
  );
}