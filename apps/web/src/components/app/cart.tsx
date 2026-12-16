"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ShoppingBag, ShoppingCart, Trash2 } from "lucide-react";
import { useGlobex } from "@/lib/hooks";
import { store } from "@/lib/store";
import { Button, ButtonLink } from "@/design-system/button";
import { EmptyState } from "@/design-system/feedback";
import { Panel, SummaryPanel } from "@/design-system/panel";
import { QuantityStepper } from "@/design-system/field";
import { CurrencyAmount } from "@/design-system/price";
import { TaskHeader } from "@/components/shell/page-hero";

export function CartClient() {
  const router = useRouter();
  const { cart } = useGlobex();
  const subtotal = cart.reduce((s, i) => s + i.unitPriceUsdCents * i.quantity, 0);
  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

  const remove = (id: string) => {
    const removed = store.removeFromCart(id);
    if (removed) {
      toast.success(`${removed.name} removed`, {
        action: { label: "Undo", onClick: () => store.restoreCartItem(removed) },
      });
    }
  };

  const clear = () => {
    const copy = [...cart];
    store.clearCart();
    toast.success("Cart cleared", {
      action: { label: "Undo", onClick: () => copy.forEach((i) => store.addToCart(i)) },
    });
  };

  const checkout = () => {
    if (cart.length === 0) return;
    const order = store.createOrder({ items: [...cart] });
    if (!order) {
      toast.error("Requests are temporarily unavailable — please try again shortly.");
      return;
    }
    store.clearCart();
    toast.success(`Request sent — ${order.orderNumber}`, { description: "One quote will cover every item. You approve before we buy." });
    router.push(`/app/orders/${order.id}`);
  };

  return (
    <>
      <TaskHeader
        title="Request"
        highlight="Cart"
        subtitle="Bundle several products into one purchase request and one quote"
        icon={<ShoppingCart />}
        action={<ButtonLink href="/app/orders/new" variant="outline"><ShoppingBag className="size-4" aria-hidden /> Add another item</ButtonLink>}
      />

      <div className="grid items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_340px]">
        <Panel title={`Items (${itemCount})`} icon={<ShoppingCart className="size-4" aria-hidden />}>
          {cart.length === 0 ? (
            <EmptyState
              icon={<ShoppingCart className="size-7" aria-hidden />}
              title="Your request cart is empty"
              body="Add products from the request form — link, screenshot or description — and check out once."
              action={<ButtonLink href="/app/orders/new">Request a Purchase</ButtonLink>}
            />
          ) : (
            <>
              <ul className="divide-y divide-steel-100">
                {cart.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-navy-900">{i.name}</p>
                      <p className="text-xs text-steel-500">
                        {i.store}{i.variant ? ` · ${i.variant}` : ""} ·{" "}
                        {i.unitPriceUsdCents > 0 ? (
                          <CurrencyAmount usdCents={i.unitPriceUsdCents} size="sm" showEquivalent={false} />
                        ) : (
                          "price confirmed at quote"
                        )}
                      </p>
                    </div>
                    <QuantityStepper value={i.quantity} onChange={(q) => store.setCartQty(i.id, q)} min={1} max={50} label={`Quantity of ${i.name}`} />
                    <button
                      type="button"
                      aria-label={`Remove ${i.name}`}
                      onClick={() => remove(i.id)}
                      className="flex size-10 items-center justify-center rounded-input text-steel-400 hover:bg-danger-100 hover:text-danger-600"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-end">
                <Button variant="ghost" size="sm" className="text-danger-600" onClick={clear} icon={<Trash2 className="size-4" aria-hidden />}>
                  Clear cart
                </Button>
              </div>
            </>
          )}
        </Panel>

        {cart.length > 0 && (
          <SummaryPanel title="Request summary" icon={<ShoppingBag className="size-4" aria-hidden />}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-steel-500">Items subtotal (estimate)</span>
                <CurrencyAmount usdCents={subtotal} size="md" showEquivalent={false} />
              </div>
              <p className="rounded-input bg-brand-50 p-3 text-xs text-navy-900">
                <strong>Estimates only.</strong> The sourcing desk confirms real store prices, then adds the service fee, freight and a labelled customs estimate in one quote. You approve before anything is bought — any difference is trued up, never silently charged.
              </p>
              <Button size="lg" className="w-full" onClick={checkout}>
                Send request ({itemCount} item{itemCount > 1 ? "s" : ""})
              </Button>
              <p className="text-center text-xs text-steel-500">No payment now — payment follows your quote approval.</p>
            </div>
          </SummaryPanel>
        )}
      </div>
    </>
  );
}