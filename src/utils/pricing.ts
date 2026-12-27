/** Price rules, kept in step with the backend. The server's total is authoritative. */
export const CURRENCY = 'AED'

export const formatPrice = (amount: number) => `${CURRENCY} ${amount.toFixed(2)}`

/** A discount price only applies when it is lower than the list price. */
export const itemPrice = (item: { price: number; discountPrice?: number }) =>
  item.discountPrice !== undefined && item.discountPrice < item.price ? item.discountPrice : item.price

export const lineTotal = (line: { unitPrice: number; quantity: number; addons: { price: number }[] }) =>
  (line.unitPrice + line.addons.reduce((sum, addon) => sum + addon.price, 0)) * line.quantity

export const cartSubtotal = (lines: Parameters<typeof lineTotal>[0][]) =>
  lines.reduce((sum, line) => sum + lineTotal(line), 0)

export const deliveryFeeFor = (
  restaurant: { deliveryFee: number; freeDeliveryThreshold?: number | null } | null,
  subtotal: number
) => {
  if (!restaurant) return 0
  const { deliveryFee, freeDeliveryThreshold } = restaurant
  return freeDeliveryThreshold != null && subtotal >= freeDeliveryThreshold ? 0 : deliveryFee
}
