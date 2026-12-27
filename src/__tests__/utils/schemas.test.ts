import { fieldErrors, loginSchema, registerSchema, restaurantSchema } from '@/utils/schemas'

it('reads decimals and nulls the way the API sends them', () => {
  const parsed = restaurantSchema.parse({
    id: 'r', name: 'R', slug: 'r', isOpen: true,
    minOrderAmount: '30', deliveryFee: '8.5', estimatedDeliveryTime: 30,
    freeDeliveryThreshold: null, area: null, logoUrl: null,
  })
  expect(parsed).toMatchObject({ deliveryFee: 8.5, minOrderAmount: 30, cuisines: [] })
  expect(parsed.freeDeliveryThreshold).toBeUndefined()
  expect(parsed.area).toBeUndefined()
  expect(parsed.logoUrl).toBeUndefined()
})

it('reports one message per field', () => {
  expect(fieldErrors(loginSchema)({ email: '', password: '' })).toEqual({
    email: 'Enter your email',
    password: 'Enter your password',
  })
  expect(fieldErrors(loginSchema)({ email: 'nope', password: 'x' })).toEqual({ email: 'Enter a valid email address' })
})

it('applies the backend password and phone rules', () => {
  const person = { firstName: 'A', lastName: 'B', email: 'a@b.co', phone: '', password: 'Secret12' }
  expect(registerSchema.safeParse(person).success).toBe(true)
  expect(registerSchema.safeParse({ ...person, password: 'secret12' }).success).toBe(false)
  expect(registerSchema.safeParse({ ...person, phone: 'abc' }).success).toBe(false)
})
