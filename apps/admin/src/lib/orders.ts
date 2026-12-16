import type { ShopOrder } from "@globex/contracts";

/** Best-known total for an order: paid quote components if quoted, else item prices + estimates. */
export function orderTotalUsdCents(order: ShopOrder): number {
  if (order.quote) {
    return order.quote.productUsdCents + order.quote.serviceFeeUsdCents + order.quote.freightUsdCents + order.quote.customsEstimateUsdCents;
  }
  const items = order.items.reduce((s, i) => s + (i.unitPriceUsdCents > 0 ? i.unitPriceUsdCents * i.quantity : 0), 0);
  return items;
}