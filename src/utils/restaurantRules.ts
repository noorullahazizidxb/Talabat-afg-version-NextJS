/** Why a restaurant can't take an order right now, or `null` when it can. */
export const orderBlockReason = (restaurant: { isOpen?: boolean; acceptsCash?: boolean } | null | undefined) => {
  if (!restaurant) return null
  if (restaurant.isOpen === false) return 'This restaurant is closed right now.'
  if (restaurant.acceptsCash === false) return 'This restaurant doesn’t accept cash, the only payment available here.'
  return null
}
