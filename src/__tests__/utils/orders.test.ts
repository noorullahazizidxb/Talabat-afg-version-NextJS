import { listedPayment, orderSchema } from '@/utils/schemas'
import { deliveryFeeFor } from '@/utils/pricing'
import { isLive } from '@/utils/orders'
import { parseAddons } from '@/utils/schemas'
import { orderBlockReason } from '@/utils/restaurantRules'
import { serverFieldErrors } from '@/utils/formErrors'
import { ApiError } from '@/utils/api'

it('reads the add-ons string and survives a bad one', () => {
  expect(parseAddons('[{"optionName":"Large","price":4,"id":"x"}]')).toEqual([{ optionName: 'Large', price: 4 }])
  expect(parseAddons('not json')).toEqual([])
  expect(parseAddons(null)).toEqual([])
})

it('keeps asking about an order until nothing can change', () => {
  expect(isLive({ status: 'PREPARING' })).toBe(true)
  expect(isLive({ status: 'CANCELLED', payment: { status: 'PENDING' } })).toBe(false)
  expect(isLive({ status: 'DELIVERED', payment: { status: 'PENDING' } })).toBe(true)
  expect(isLive({ status: 'DELIVERED', payment: { status: 'CONFIRMED' } })).toBe(false)
})

it('says why a restaurant cannot take an order', () => {
  expect(orderBlockReason({ isOpen: false })).toMatch('closed')
  expect(orderBlockReason({ isOpen: true, acceptsCash: false })).toMatch('cash')
  expect(orderBlockReason({ isOpen: true, acceptsCash: true })).toBeNull()
})

it('puts server complaints next to their fields', () => {
  expect(serverFieldErrors(new ApiError('Validation failed', 400, undefined, [{ field: 'street', message: 'Too short' }]))).toEqual({ street: 'Too short' })
  expect(serverFieldErrors(new ApiError('Email already registered', 409))).toEqual({ email: 'Email already registered' })
  expect(serverFieldErrors(new ApiError('Link first', 409, 'ACCOUNT_LINK_REQUIRED'))).toEqual({})
  expect(serverFieldErrors(new Error('boom'))).toEqual({})
})

it('stops asking about an old delivered order that was never confirmed', () => {
  const order = { status: 'DELIVERED', createdAt: '2026-01-01T00:00:00Z', payment: { status: 'PENDING' } }
  expect(isLive(order, Date.parse('2026-01-01T12:00:00Z'))).toBe(true)
  expect(isLive(order, Date.parse('2026-01-03T00:00:00Z'))).toBe(false)
})

it('treats a free-delivery threshold of zero as free delivery', () => {
  expect(deliveryFeeFor({ deliveryFee: 5, freeDeliveryThreshold: 0 }, 10)).toBe(0)
  expect(deliveryFeeFor({ deliveryFee: 5 }, 10)).toBe(5)
})

it('uses a payment sent with the list, and falls back when only its status is', () => {
  const full = { id: 'p1', status: 'PENDING', method: 'CASH', amount: 27, confirmations: [] }
  const order = { id: 'o', status: 'DELIVERED', total: 27, subtotal: 22, deliveryFee: 5, createdAt: '2026-01-01' }
  expect(listedPayment(orderSchema.parse({ ...order, payment: full }).payment)).toEqual(full)
  expect(listedPayment(orderSchema.parse({ ...order, payment: { status: 'PENDING', method: 'CASH' } }).payment)).toBeUndefined()
})
