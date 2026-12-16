"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { AddressSchema, countryFlag, countryName, type Address } from "@/lib/contracts";
import { uid } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { TextField, CountrySelect, Checkbox } from "@/design-system/field";
import { EmptyState, Modal } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { StatusChip } from "@/design-system/chip";
import { TaskHeader } from "@/components/shell/page-hero";
import type { z } from "zod";

type AddressValues = z.infer<typeof AddressSchema>;

export function AddressesClient() {
  const { addresses } = useGlobex();
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(AddressSchema),
    defaultValues: { label: "", recipient: "", phone: "+256", line: "", city: "", countryCode: "UG", isDefault: false },
  });

  const openEditor = (a: Address | "new") => {
    setEditing(a);
    reset(
      a === "new"
        ? { label: "", recipient: "", phone: "+256", line: "", city: "", countryCode: "UG", isDefault: addresses.length === 0 }
        : { label: a.label, recipient: a.recipient, phone: a.phone, line: a.line, city: a.city, countryCode: a.countryCode, isDefault: a.isDefault },
    );
  };

  const save = (values: AddressValues) => {
    const id = editing && editing !== "new" ? editing.id : uid();
    store.saveAddress({ id, ...values });
    toast.success(editing === "new" ? "Address added" : "Address updated");
    setEditing(null);
  };

  const remove = (a: Address) => {
    const removed = store.deleteAddress(a.id);
    if (removed) {
      toast.success(`${removed.label} address deleted`, {
        action: { label: "Undo", onClick: () => store.restoreAddress(removed) },
      });
    }
  };

  const makeDefault = (a: Address) => {
    store.saveAddress({ ...a, isDefault: true });
    toast.success(`${a.label} is now your default address`);
  };

  return (
    <>
      <TaskHeader
        title="Saved"
        highlight="Addresses"
        subtitle="Fill bookings and deliveries in one tap"
        icon={<MapPin />}
        action={<Button onClick={() => openEditor("new")}><Plus className="size-4" aria-hidden /> Add Address</Button>}
      />

      <div className="px-4 py-6 sm:px-6">
        <Panel title={`Addresses (${addresses.length})`} icon={<MapPin className="size-4" aria-hidden />}>
          {addresses.length === 0 ? (
            <EmptyState
              icon={<MapPin className="size-7" aria-hidden />}
              title="No saved addresses"
              body="Save your home, office or a relative's place — booking becomes a two-tap job."
              action={<Button onClick={() => openEditor("new")}>Add your first address</Button>}
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {addresses.map((a) => (
                <li key={a.id} className="rounded-input border border-steel-100 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-extrabold text-navy-900">
                        {a.label}
                        {a.isDefault && <StatusChip tone="accent" icon={<Star className="size-3" aria-hidden />}>Default</StatusChip>}
                      </p>
                      <p className="mt-1 text-sm text-ink">{a.recipient} · {a.phone}</p>
                      <p className="text-xs text-steel-500">{a.line}, {a.city}, {countryFlag(a.countryCode)} {countryName(a.countryCode)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEditor(a)} icon={<Pencil className="size-3.5" aria-hidden />}>Edit</Button>
                    {!a.isDefault && (
                      <Button size="sm" variant="ghost" onClick={() => makeDefault(a)} icon={<Star className="size-3.5" aria-hidden />}>Make default</Button>
                    )}
                    <Button size="sm" variant="ghost" className="text-danger-600" onClick={() => remove(a)} icon={<Trash2 className="size-3.5" aria-hidden />}>Delete</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <p className="mt-4 text-xs text-steel-500">
          Addresses are used to pre-fill the booking wizard and Shop for Me deliveries. <ButtonLink href="/app/shipments/new" variant="ghost" size="sm">Book a shipment</ButtonLink>
        </p>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add address" : "Edit address"}>
        <form className="space-y-4" onSubmit={handleSubmit(save)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Label" placeholder="Home, Office, Mum's place" error={errors.label?.message} {...register("label")} required />
            <TextField label="Recipient name" error={errors.recipient?.message} {...register("recipient")} required />
            <TextField label="Phone" type="tel" error={errors.phone?.message} {...register("phone")} required />
            <CountrySelect label="Country" value={watch("countryCode")} onChange={(c) => setValue("countryCode", c)} required />
            <TextField label="Street address" className="sm:col-span-2" error={errors.line?.message} {...register("line")} required />
            <TextField label="City" error={errors.city?.message} {...register("city")} required />
          </div>
          <Checkbox label="Set as default address" checked={watch("isDefault")} onChange={(v) => setValue("isDefault", v)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit">{editing === "new" ? "Add address" : "Save changes"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}