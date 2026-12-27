import { act, render, renderHook, screen, userEvent, waitFor } from '../setup/test-utils'
import { useForm } from '@/hooks/useForm'
import { useLoad } from '@/hooks/useLoad'
import { usePaged } from '@/hooks/usePaged'
import { useCrossTabSync } from '@/hooks/useCrossTabSync'
import { CART_STORAGE_KEY, useCartStore } from '@/store/cartStore'
import { HINT_KEY, useAuthStore } from '@/store/authStore'

const validate = (v: { email: string; name: string }) => ({
  ...(v.email.includes('@') ? {} : { email: 'Enter your email' }),
  ...(v.name ? {} : { name: 'Enter your name' }),
})
const initialValues = { email: '', name: '' }

function Form() {
  const form: ReturnType<typeof useForm<typeof initialValues>> = useForm({
    initialValues,
    validate,
    onSubmit: (): void => void form.setServerErrors({ email: 'Email already registered' }),
  })
  return (
    <form onSubmit={form.handleSubmit} noValidate>
      {(['email', 'name'] as const).map(name => (
        <label key={name}>
          {name}
          <input name={name} value={form.values[name]} onChange={form.handleChange} onBlur={form.handleBlur} />
          {form.touched[name] && <span>{form.errors[name]}</span>}
        </label>
      ))}
      <button type="submit">Go</button>
    </form>
  )
}

it('focuses the first invalid field and clears errors as they are fixed', async () => {
  render(<Form />)
  await userEvent.click(screen.getByRole('button', { name: 'Go' }))
  expect(screen.getByRole('textbox', { name: /^email/ })).toHaveFocus()

  await userEvent.keyboard('a@b.co')
  expect(screen.queryByText('Enter your email')).not.toBeInTheDocument()
})

it('keeps a server error on its field until that field changes', async () => {
  render(<Form />)
  await userEvent.type(screen.getByRole('textbox', { name: /^email/ }), 'a@b.co')
  await userEvent.type(screen.getByRole('textbox', { name: /^name/ }), 'Sam')
  await userEvent.click(screen.getByRole('button', { name: 'Go' }))
  expect(screen.getByText('Email already registered')).toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: /^email/ })).toHaveFocus()

  await userEvent.keyboard('m')
  expect(screen.queryByText('Email already registered')).not.toBeInTheDocument()
})

it('refreshes without going back to loading, and keeps data if that fails', async () => {
  const load = jest.fn().mockResolvedValueOnce('one').mockResolvedValueOnce('two').mockRejectedValueOnce(new Error('offline'))
  const { result } = renderHook(() => useLoad('k', load))
  await waitFor(() => expect(result.current.status).toBe('ready'))

  await act(() => result.current.refresh())
  expect(result.current).toMatchObject({ status: 'ready', data: 'two' })
  await act(() => result.current.refresh())
  expect(result.current).toMatchObject({ status: 'ready', data: 'two' })
})

it('appends pages and keeps them all on refresh', async () => {
  const fetchPage = jest.fn(async (page: number) => ({ data: [{ id: `o${page}` }], meta: { total: 3, totalPages: 3 } }))
  const { result } = renderHook(() => usePaged('list', fetchPage))
  await waitFor(() => expect(result.current.status).toBe('ready'))
  const ids = () => (result.current.status === 'ready' ? result.current.items.map(i => i.id) : [])

  await act(() => result.current.loadMore())
  expect(ids()).toEqual(['o1', 'o2'])
  fetchPage.mockClear()
  await act(async () => {
    if (result.current.status === 'ready') await result.current.refresh()
  })
  expect(fetchPage.mock.calls.map(([page]) => page)).toEqual([1, 2])
  expect(ids()).toEqual(['o1', 'o2'])
})

it('follows the cart and sign-out from another tab', async () => {
  const init = jest.fn()
  useAuthStore.setState({ init })
  renderHook(() => useCrossTabSync())
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ version: 1, state: { restaurant: null, lines: [{ key: 'other-tab' }] } }))

  await act(async () => {
    window.dispatchEvent(new StorageEvent('storage', { key: CART_STORAGE_KEY }))
    window.dispatchEvent(new StorageEvent('storage', { key: HINT_KEY }))
  })
  expect(useCartStore.getState().lines.map(line => line.key)).toEqual(['other-tab'])
  expect(init).toHaveBeenCalledTimes(1)
})
