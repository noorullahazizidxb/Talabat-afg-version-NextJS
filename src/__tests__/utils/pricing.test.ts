import { cartSubtotal, deliveryFeeFor, itemPrice } from '@/utils/pricing'

describe('pricing', () => {
  it('uses a discount only when it is lower', () => {
    expect(itemPrice({ price: 75, discountPrice: 65 })).toBe(65)
    expect(itemPrice({ price: 75, discountPrice: 80 })).toBe(75)
    expect(itemPrice({ price: 75 })).toBe(75)
  })

  it('adds add-ons to every unit', () => {
    expect(cartSubtotal([{ unitPrice: 10, quantity: 3, addons: [{ price: 2 }] }])).toBe(36)
  })

  it('waives delivery from the threshold up', () => {
    const restaurant = { deliveryFee: 8, freeDeliveryThreshold: 50 }
    expect(deliveryFeeFor(restaurant, 49.99)).toBe(8)
    expect(deliveryFeeFor(restaurant, 50)).toBe(0)
    expect(deliveryFeeFor({ deliveryFee: 8 }, 500)).toBe(8)
    expect(deliveryFeeFor(null, 10)).toBe(0)
  })
})
