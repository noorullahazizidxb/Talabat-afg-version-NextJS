import { useState } from 'react'
import { act, render, screen, userEvent, waitFor } from '../../setup/test-utils'
import DeliveryStep, { type CheckoutDraft } from '@/components/checkout/DeliveryStep'
import { useCartStore } from '@/store/cartStore'
import { api, ApiError } from '@/utils/api'

jest.mock('@/utils/api', () => jest.requireActual<typeof import('../../setup/mockApi')>('../../setup/mockApi').mockApi())

const get = api.get as jest.Mock
const post = api.post as jest.Mock

const address = { id: 'a1', title: 'Home', fullAddress: '1 Test Street', isDefault: true }
const quoted = (subtotal: number) => ({ subtotal, deliveryFee: 5, discount: 0, total: subtotal + 5 })
const onPlaced = jest.fn()

function Harness() {
  const [draft, setDraft] = useState<CheckoutDraft>({ addressId: null, instructions: '', promoCode: '' })
  return (
    <DeliveryStep
      draft={draft}
      onDraft={change => setDraft(current => ({ ...current, ...change }))}
      blocked={null}
      onPlaced={onPlaced}
      onEditCart={jest.fn()}
    />
  )
}

beforeEach(() => {
  jest.resetAllMocks()
  sessionStorage.clear()
  get.mockResolvedValue([address])
  useCartStore.setState({
    restaurant: { id: 'r1', name: 'Arz', slug: 'arz', deliveryFee: 5, minOrderAmount: 10 },
    lines: [{ key: 'i1', itemId: 'i1', name: 'Wrap', unitPrice: 20, quantity: 1, addons: [] }],
  })
})

const placeButton = () => screen.getByRole('button', { name: /Place order|Checking price/ })

it('keeps ordering disabled until the server has priced the basket', async () => {
  let answer: (value: unknown) => void = () => {}
  post.mockImplementation(() => new Promise(resolve => (answer = resolve)))
  render(<Harness />)

  await waitFor(() => expect(placeButton()).toHaveTextContent('Checking price…'))
  expect(placeButton()).toBeDisabled()

  await act(async () => answer(quoted(20)))
  expect(placeButton()).toBeEnabled()
  expect(placeButton()).toHaveTextContent('AED 25.00')
  expect(screen.queryByText(/Prices changed/)).not.toBeInTheDocument()
})

it('offers a retry when pricing fails, and recovers', async () => {
  post.mockRejectedValueOnce(new ApiError('Restaurant is currently closed', 400)).mockResolvedValue(quoted(22))
  render(<Harness />)

  expect(await screen.findByText('Restaurant is currently closed')).toBeInTheDocument()
  expect(placeButton()).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Edit cart' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await waitFor(() => expect(placeButton()).toBeEnabled())
  // The server's subtotal differs from the saved cart's.
  expect(screen.getByText(/Prices changed since you added these items/)).toBeInTheDocument()
})

it('drops a refused promo code, says why and prices again without it', async () => {
  post.mockImplementation(async (_path: string, body: { promoCode?: string }) => {
    if (body.promoCode) throw new ApiError('Promo code is not valid', 400)
    return quoted(20)
  })
  render(<Harness />)
  await waitFor(() => expect(placeButton()).toBeEnabled())

  await userEvent.type(screen.getByLabelText('Promo code (optional)'), 'NOPE')
  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))

  expect(await screen.findByText('Promo code is not valid')).toBeInTheDocument()
  await waitFor(() => expect(placeButton()).toBeEnabled())
  expect(post.mock.calls.some(([, body]) => body.promoCode === 'NOPE')).toBe(true)
  expect(post.mock.calls.at(-1)![1].promoCode).toBeUndefined()
})

it('sends an accepted promo code with the order', async () => {
  post.mockImplementation(async (path: string) =>
    path === '/orders' ? { id: 'order-1', total: 23 } : { ...quoted(20), discount: 2, total: 23 }
  )
  render(<Harness />)
  await userEvent.type(await screen.findByLabelText('Promo code (optional)'), 'SAVE2')
  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
  expect(await screen.findByText('Code SAVE2 applied.')).toBeInTheDocument()

  await userEvent.click(placeButton())
  await waitFor(() => expect(onPlaced).toHaveBeenCalled())
  const [, body, options] = post.mock.calls.find(([path]) => path === '/orders')!
  expect(body.promoCode).toBe('SAVE2')
  expect(options.headers['Idempotency-Key']).toBeTruthy()
})

const keys = () => post.mock.calls.filter(([path]) => path === '/orders').map(([, , options]) => options.headers['Idempotency-Key'])

it('reuses the key after a lost answer, even after a reload and new notes', async () => {
  post.mockImplementation(async (path: string) => {
    if (path === '/orders') throw new ApiError('We can’t reach the ordering service.', 0)
    return quoted(20)
  })
  const first = render(<Harness />)
  await waitFor(() => expect(placeButton()).toBeEnabled())
  await userEvent.click(placeButton())
  await waitFor(() => expect(keys()).toHaveLength(1))
  first.unmount()

  render(<Harness />)
  await userEvent.type(await screen.findByLabelText('Notes for the restaurant (optional)'), 'Ring twice')
  await waitFor(() => expect(placeButton()).toBeEnabled())
  await userEvent.click(placeButton())
  await waitFor(() => expect(keys()).toHaveLength(2))
  expect(keys()[1]).toBe(keys()[0])
})

it('does not order at a total the person has not seen', async () => {
  post.mockResolvedValueOnce(quoted(20)).mockResolvedValue(quoted(30))
  render(<Harness />)
  await waitFor(() => expect(placeButton()).toBeEnabled())
  await userEvent.click(placeButton())

  expect(await screen.findByText(/The total is now AED 35.00/)).toBeInTheDocument()
  expect(keys()).toHaveLength(0)
  expect(placeButton()).toHaveTextContent('AED 35.00')
})

it.each([
  ['slow', () => new Promise(() => {})],
  ['failing', () => Promise.reject(new ApiError('offline', 0))],
])('quotes for the newly saved address even when the reload is %s', async (_name, reload) => {
  const saved = { id: 'a2', title: 'Office', fullAddress: '2 New Road', isDefault: false }
  let lists = 0
  get.mockImplementation((path: string) => {
    if (path === '/areas') return Promise.resolve([{ id: 'ar1', name: 'Al Barsha', city: 'Dubai', lat: 1, lng: 1 }])
    return ++lists === 1 ? Promise.resolve([address]) : reload()
  })
  post.mockImplementation(async (path: string) => (path === '/users/me/addresses' ? saved : quoted(20)))
  render(<Harness />)
  await userEvent.click(await screen.findByRole('button', { name: 'Add another address' }))
  await userEvent.selectOptions(await screen.findByLabelText('Area'), 'ar1')
  await userEvent.type(screen.getByLabelText('Street'), 'New Road')
  await userEvent.click(screen.getByRole('button', { name: 'Save address' }))

  expect(await screen.findByRole('radio', { name: /Office/ })).toBeChecked()
  await waitFor(() =>
    expect(post.mock.calls.filter(([path]) => path === '/orders/quote').at(-1)![1].deliveryAddressId).toBe('a2')
  )
})
