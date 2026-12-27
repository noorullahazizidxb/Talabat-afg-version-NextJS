/** Zod schemas for everything that crosses the API or form boundary. */
import * as z from 'zod'

// The trailing `.optional()` keeps the key optional in the inferred type.
const text = z.string().nullish().transform(value => value ?? undefined).optional()
const num = z.coerce.number()
const optionalNum = num.nullish().transform(value => value ?? undefined).optional()

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.string(),
  phone: text,
  avatar: text,
})

export const sessionSchema = z.object({ user: userSchema })

const namedRef = z.object({ id: z.string(), name: z.string(), slug: z.string() })

export const restaurantSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameAr: text,
  slug: z.string(),
  description: text,
  logoUrl: text,
  coverImageUrl: text,
  isOpen: z.boolean(),
  minOrderAmount: num,
  deliveryFee: num,
  freeDeliveryThreshold: optionalNum,
  estimatedDeliveryTime: num,
  preparationTime: num.default(0),
  rating: num.default(0),
  reviewCount: num.default(0),
  address: z.string().default(''),
  acceptsCash: z.boolean().default(true),
  area: namedRef
    .extend({ city: z.string().default('') })
    .nullish()
    .transform(value => value ?? undefined)
    .optional(),
  cuisines: z.array(namedRef).default([]),
})

export const paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    data: z.array(item),
    meta: z.object({ total: num, page: num, limit: num, totalPages: num }),
  })

export const cuisineSchema = namedRef

export const addonSchema = z.object({
  id: z.string(),
  groupName: z.string(),
  optionName: z.string(),
  price: num,
  isRequired: z.boolean().default(false),
  maxSelect: num.default(1),
})

export const menuItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: text,
  price: num,
  discountPrice: optionalNum,
  imageUrl: text,
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  calories: optionalNum,
  addons: z.array(addonSchema).default([]),
})

export const menuSchema = z.array(
  z.object({ id: z.string(), name: z.string(), items: z.array(menuItemSchema).default([]) })
)

export const areaSchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string().default(''),
  lat: z.number().nullish(),
  lng: z.number().nullish(),
})

export const addressSchema = z.object({
  id: z.string(),
  title: z.string(),
  fullAddress: z.string(),
  isDefault: z.boolean().default(false),
  areaId: text,
  street: text,
  buildingName: text,
  apartment: text,
  instructions: text,
  city: text,
  lat: optionalNum,
  lng: optionalNum,
})

const addonListSchema = z.array(z.object({ optionName: z.string(), price: num }))

/** The API stores chosen add-ons as a JSON string; a bad value must not break the order. */
export function parseAddons(raw: unknown): { optionName: string; price: number }[] {
  try {
    return addonListSchema.parse(typeof raw === 'string' ? JSON.parse(raw) : raw)
  } catch {
    return []
  }
}

export const orderSchema = z.object({
  id: z.string(),
  status: z.string(),
  total: num,
  subtotal: num,
  deliveryFee: num,
  createdAt: z.string(),
  restaurant: z.object({ name: z.string() }).nullish(),
  items: z
    .array(z.object({ quantity: num, menuItem: z.object({ name: z.string() }).nullish() }))
    .default([]),
  // The list may carry only the status; newer servers send enough to skip a request per order.
  payment: z
    .object({
      status: z.string(),
      id: text,
      method: text,
      amount: optionalNum,
      confirmations: z.array(z.object({ confirmedByRole: z.string() })).optional(),
    })
    .nullish(),
})

/** The full payment from a list row, or `undefined` if the server didn't send one. */
export const listedPayment = (payment: ApiOrder['payment']): ApiPayment | undefined => {
  if (!payment) return undefined
  const { id, method, amount, confirmations, status } = payment
  return id && method && amount !== undefined && confirmations ? { id, method, amount, confirmations, status } : undefined
}

/** `GET /payments/order/:orderId`, and the payment inside an order's detail. */
export const paymentSchema = z.object({
  id: z.string(),
  status: z.string(),
  amount: num,
  method: z.string(),
  confirmations: z.array(z.object({ confirmedByRole: z.string() })).default([]),
})

/** `GET /orders/:id`. */
export const orderDetailSchema = orderSchema.extend({
  discountAmount: num.default(0),
  specialInstructions: text,
  items: z
    .array(
      z.object({
        id: z.string(),
        quantity: num,
        totalPrice: num,
        notes: text,
        addons: z.unknown().transform(parseAddons),
        menuItem: z.object({ name: z.string() }).nullish(),
      })
    )
    .default([]),
  deliveryAddress: z.object({ title: z.string(), fullAddress: z.string() }).nullish(),
  statusHistory: z.array(z.object({ status: z.string(), createdAt: z.string() })).default([]),
  payment: paymentSchema.nullish(),
})

/** `POST /orders/quote`: the server's authoritative price for a basket. */
export const quoteSchema = z.object({
  subtotal: num,
  deliveryFee: num,
  discount: num.default(0),
  total: num,
  minOrderAmount: num.nullish(),
  freeDeliveryThreshold: num.nullish(),
})

export type User = z.infer<typeof userSchema>
export type ApiQuote = z.infer<typeof quoteSchema>
export type ApiRestaurant = z.infer<typeof restaurantSchema>
export type ApiCuisine = z.infer<typeof cuisineSchema>
export type ApiAddon = z.infer<typeof addonSchema>
export type ApiMenuItem = z.infer<typeof menuItemSchema>
export type ApiMenuCategory = z.infer<typeof menuSchema>[number]
export type ApiArea = z.infer<typeof areaSchema>
export type ApiAddress = z.infer<typeof addressSchema>
export type ApiOrder = z.infer<typeof orderSchema>
export type ApiOrderDetail = z.infer<typeof orderDetailSchema>
export type ApiPayment = z.infer<typeof paymentSchema>

// ─── Forms ────────────────────────────────────────────────────────────────────

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .pipe(z.email('Enter a valid email address'))
const name = (label: string) =>
  z.string().trim().min(1, `Enter your ${label}`).max(50, 'Use 50 characters or fewer')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

/** Mirrors the backend rules so people learn about problems before submitting. */
export const registerSchema = z.object({
  firstName: name('first name'),
  lastName: name('last name'),
  email,
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9\s\-()]{7,20})?$/, 'Enter a valid phone number'),
  password: z
    .string()
    .min(8, 'Use at least 8 characters')
    .max(72, 'Use 72 characters or fewer')
    .regex(/[A-Z]/, 'Add an uppercase letter')
    .regex(/[0-9]/, 'Add a number'),
})

export const addressFormSchema = z.object({
  title: z.string().trim().min(1, 'Give this address a name').max(50, 'Use 50 characters or fewer'),
  areaId: z.string().min(1, 'Choose your area'),
  street: z.string().trim().min(3, 'Enter your street').max(120),
  buildingName: z.string().trim().max(80),
  apartment: z.string().trim().max(40),
  instructions: z.string().trim().max(250),
})

/** Adapts a schema to `useForm`'s `validate` signature: first message per field. */
export function fieldErrors<T>(schema: z.ZodType<unknown>) {
  return (values: T): Partial<Record<keyof T, string>> => {
    const result = schema.safeParse(values)
    const errors: Partial<Record<keyof T, string>> = {}
    if (result.success) return errors
    for (const issue of result.error.issues) {
      const key = issue.path[0] as keyof T
      errors[key] ??= issue.message
    }
    return errors
  }
}
