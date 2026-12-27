import { act, render, screen, userEvent, waitFor } from '../../setup/test-utils'
import CheckoutPage from '@/pages/order'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { api } from '@/utils/api'

jest.mock('@/utils/api', () => jest.requireActual<typeof import('../../setup/mockApi')>('../../setup/mockApi').mockApi())
const router = { query: { step: 'delivery' }, push: jest.fn(), replace: jest.fn() }
jest.mock('next/router', () => ({ useRouter: () => router }))
jest.mock('@/components/Layout', () => ({ __esModule: true, default: ({ children }: { children: React.ReactNode }) => <>{children}</> }))

const get = api.get as jest.Mock
const post = api.post as jest.Mock
const line = { key: 'i1', itemId: 'i1', name: 'Wrap', unitPrice: 20, quantity: 1, addons: [] }

it('keeps what was added meanwhile and shows the order if the person has left', async () => {
  sessionStorage.clear()
  const restaurant = { id: 'r1', name: 'Arz', slug: 'arz', deliveryFee: 5, minOrderAmount: 10 }
  useAuthStore.setState({ status: 'authenticated' })
  useCartStore.setState({ restaurant, lines: [line] })
  get.mockImplementation(async (path: string) =>
    path.startsWith('/restaurants') ? Promise.reject(new Error('skip')) : [{ id: 'a1', title: 'Home', fullAddress: 'x', isDefault: true }]
  )
  let finish: (order: unknown) => void = () => {}
  post.mockImplementation((path: string) =>
    path === '/orders' ? new Promise(resolve => (finish = resolve)) : Promise.resolve({ subtotal: 20, deliveryFee: 5, discount: 0, total: 25 })
  )

  const page = render(<CheckoutPage />)
  const button = await screen.findByRole('button', { name: /Place order · AED/ })
  await userEvent.click(button)
  await waitFor(() => expect(post.mock.calls.some(([path]) => path === '/orders')).toBe(true))
  page.unmount()
  useCartStore.setState({ lines: [{ ...line, quantity: 3 }] })
  await act(async () => finish({ id: 'order-9', total: 25 }))

  expect(useCartStore.getState().lines).toEqual([{ ...line, quantity: 2 }])
  expect(router.push).toHaveBeenCalledWith('/orders/order-9')
  expect(router.replace).not.toHaveBeenCalled()
})
