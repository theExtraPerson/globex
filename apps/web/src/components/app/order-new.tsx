"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera, Link2, ShoppingBag, ShoppingCart } from "lucide-react";
import { store } from "@/lib/store";
import { PurchaseRequestSchema, type ShipmentDocument } from "@/lib/contracts";
import { uid } from "@/lib/utils";
import { Button, ButtonLink } from "@/design-system/button";
import { TextField, Textarea, Select } from "@/design-system/field";
import { Alert } from "@/design-system/feedback";
import { Panel } from "@/design-system/panel";
import { FileUploader } from "@/design-system/uploader";
import { TaskHeader } from "@/components/shell/page-hero";

const FormSchema = PurchaseRequestSchema.extend({
  notes: z.string().max(1000).optional(),
  // Empty optional budget must not coerce to 0 and fail the positive check.
  budgetUsd: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number().positive("Budget must be greater than 0").optional(),
  ),
});
type FormValues = z.infer<typeof FormSchema>;

const STORES = ["Amazon", "Shein", "eBay", "Walmart", "Best Buy", "Apple", "Nike", "Other"];

export function NewOrderClient() {
  const router = useRouter();
  const [screenshot, setScreenshot] = useState<ShipmentDocument | null>(null);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { link: "", name: "", description: "", quantity: 1, store: "Amazon", notes: "" },
  });

  const buildItem = (values: FormValues) => {
    const budgetCents = values.budgetUsd ? Math.round(values.budgetUsd * 100) : 0;
    return {
      id: uid(),
      name: values.name.trim(),
      link: values.link || undefined,
      store: values.store,
      quantity: values.quantity,
      // Budget acts as the working estimate; the sourcing desk confirms the real price in the quote.
      unitPriceUsdCents: budgetCents ? Math.round(budgetCents / values.quantity) : 0,
      variant: screenshot ? `Screenshot: ${screenshot.name}` : undefined,
    };
  };

  const submit = (values: FormValues) => {
    const item = buildItem(values);
    const notes = [values.notes, screenshot ? `Reference screenshot attached: ${screenshot.name}` : null].filter(Boolean).join(" · ") || undefined;
    const order = store.createOrder({
      items: [item],
      notes,
      budgetUsdCents: values.budgetUsd ? Math.round(values.budgetUsd * 100) : undefined,
    });
    if (!order) {
      toast.error("Requests are temporarily unavailable — please try again shortly.");
      return;
    }
    toast.success(`Request sent — ${order.orderNumber}`, { description: "Our sourcing desk will send a quote shortly. You approve before we buy." });
    router.push(`/app/orders/${order.id}`);
  };

  const addToCart = () => {
    const values = getValues();
    if (!values.name || values.name.trim().length < 2) {
      toast.error("Name the product first, then add it to the cart.");
      return;
    }
    store.addToCart(buildItem(values));
    toast.success(`${values.name} added to your request cart`, {
      action: { label: "View cart", onClick: () => router.push("/app/cart") },
    });
  };

  return (
    <>
      <TaskHeader
        title="Request a"
        highlight="Purchase"
        subtitle="Send a link, screenshot or description — we quote one clear price before buying"
        icon={<ShoppingBag />}
        action={<ButtonLink href="/app/cart" variant="outline"><ShoppingCart className="size-4" aria-hidden /> Request cart</ButtonLink>}
      />

      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px]">
        <Panel title="What should we buy?" icon={<ShoppingBag className="size-4" aria-hidden />}>
          <form className="space-y-4" onSubmit={handleSubmit(submit)}>
            <TextField
              label="Product link (optional)"
              type="url"
              placeholder="https://www.amazon.com/dp/…"
              icon={<Link2 className="size-4" aria-hidden />}
              hint="Paste the exact product page — it removes all guesswork."
              error={errors.link?.message}
              {...register("link")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Product name" placeholder="e.g. Sony WH-1000XM5 headphones" error={errors.name?.message} {...register("name")} required />
              <Select label="Store" error={errors.store?.message} {...register("store")} required>
                {STORES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <Textarea
              label="Details"
              placeholder="Colour, size, model, condition… anything that matters. e.g. Black, US size 10, new only."
              error={errors.description?.message}
              {...register("description")}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Quantity" type="number" min="1" max="50" error={errors.quantity?.message} {...register("quantity")} required />
              <TextField label="Budget (optional)" type="number" step="0.01" min="1" unit="USD" hint="We will not exceed this without asking." error={errors.budgetUsd?.message} {...register("budgetUsd")} />
            </div>
            <Textarea label="Notes for our buyer (optional)" placeholder="Gift wrap, alternative colour if out of stock, etc." {...register("notes")} />
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-navy-900"><Camera className="size-4 text-sea-500" aria-hidden /> Reference screenshot (optional)</p>
              <FileUploader
                kind="photo"
                label="Product screenshot"
                hint="No link? A screenshot of the product page works too. Max 5 MB."
                accept="image/*"
                capture
                maxFiles={1}
                onUploaded={(d) => setScreenshot(d)}
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button type="submit" size="lg" loading={isSubmitting}>
                Send request <ShoppingBag className="size-4" aria-hidden />
              </Button>
              <Button type="button" size="lg" variant="outline" onClick={addToCart} icon={<ShoppingCart className="size-4" aria-hidden />}>
                Add to request cart
              </Button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6">
          <Alert tone="info" title="You stay in control">
            <p>Nothing is bought until you approve our quote. If the store price changes, we re-quote — never a surprise charge.</p>
          </Alert>
          <Panel title="How it works" icon={<ShoppingBag className="size-4" aria-hidden />}>
            <ol className="list-decimal space-y-2 pl-4 text-sm text-steel-500">
              <li><strong className="text-navy-900">Request</strong> — link, screenshot or description.</li>
              <li><strong className="text-navy-900">Quote</strong> — product + service fee + freight + customs estimate, all labelled.</li>
              <li><strong className="text-navy-900">Approve & pay</strong> — card, mobile money or bank transfer.</li>
              <li><strong className="text-navy-900">We buy & ship</strong> — track it like any Globex shipment.</li>
            </ol>
            <p className="mt-3 text-xs text-steel-500">Buying several items? Add each to the request cart and check out once.</p>
          </Panel>
        </div>
      </div>
    </>
  );
}