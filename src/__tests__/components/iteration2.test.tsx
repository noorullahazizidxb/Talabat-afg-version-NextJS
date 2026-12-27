import { act, render, renderHook, screen, userEvent, waitFor } from '../setup/test-utils'
import ErrorBoundary from '@/components/ErrorBoundary'
import ItemOptionsDialog from '@/components/cart/ItemOptionsDialog'
import { useLoad } from '@/hooks/useLoad'
import { useCartStore } from '@/store/cartStore'

it('leaves the error screen when the address changes', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
  const Broken = () => {
    throw new Error('secret detail')
  }
  const { rerender } = render(<ErrorBoundary resetKey="/a"><Broken /></ErrorBoundary>)
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  expect(screen.queryByText('secret detail')).not.toBeInTheDocument()

  rerender(<ErrorBoundary resetKey="/b"><p>Fine here</p></ErrorBoundary>)
  expect(screen.getByText('Fine here')).toBeInTheDocument()
  jest.restoreAllMocks()
})

it('adds the chosen number of a configured item', async () => {
  const onConfirm = jest.fn()
  const item = { id: 'i', name: 'Wrap', price: 30, isAvailable: true, isFeatured: false, addons: [] }
  render(<ItemOptionsDialog item={item} onClose={jest.fn()} onConfirm={onConfirm} />)
  await userEvent.click(await screen.findByRole('button', { name: 'Increase quantity' }))
  await userEvent.click(screen.getByRole('button', { name: 'Add to cart · AED 60.00' }))
  expect(onConfirm).toHaveBeenCalledWith([], 2)
})

it('adds a quantity to the cart, capped at the maximum', () => {
  useCartStore.setState({ restaurant: null, lines: [] })
  const restaurant = { id: 'r', name: 'R', slug: 'r', deliveryFee: 0, minOrderAmount: 0 }
  const item = { itemId: 'i', name: 'Wrap', unitPrice: 10, addons: [] }
  useCartStore.getState().add(restaurant, item, 15)
  useCartStore.getState().add(restaurant, item, 15)
  expect(useCartStore.getState().lines[0].quantity).toBe(20)
})

it('says the data is stale while reloads fail, until one succeeds', async () => {
  const load = jest.fn().mockResolvedValueOnce('one').mockRejectedValueOnce(new Error('offline')).mockResolvedValue('two')
  const { result } = renderHook(() => useLoad('k', load))
  await waitFor(() => expect(result.current.status).toBe('ready'))
  await act(() => result.current.refresh())
  expect(result.current.stale).toBe(true)
  await act(() => result.current.refresh())
  expect(result.current.stale).toBe(false)
})
