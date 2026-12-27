import { act, render, screen, userEvent, waitFor } from '../../setup/test-utils'
import CancelOrderButton from '@/components/orders/CancelOrderButton'
import CashPayment from '@/components/orders/CashPayment'
import { api, ApiError } from '@/utils/api'

jest.mock('@/utils/api', () => jest.requireActual<typeof import('../../setup/mockApi')>('../../setup/mockApi').mockApi())

const get = api.get as jest.Mock
const post = api.post as jest.Mock
const patch = api.patch as jest.Mock

beforeEach(() => jest.resetAllMocks())

describe('cancelling an order', () => {
  const order = { id: 'order-12345678', restaurant: { name: 'Arz' } }
  const open = async () => {
    render(<CancelOrderButton order={order} onCancelled={jest.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }))
    return screen.findByRole('dialog')
  }

  it('asks first, starting on the safe choice, and Escape sends nothing', async () => {
    const dialog = await open()
    expect(dialog).toHaveTextContent('Cancel order #12345678 from Arz?')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Keep order' })).toHaveFocus())
    await userEvent.keyboard('{Escape}')
    expect(patch).not.toHaveBeenCalled()
  })

  it('sends one request however fast it is clicked', async () => {
    let finish: () => void = () => {}
    patch.mockImplementation(() => new Promise<void>(resolve => (finish = resolve)))
    const dialog = await open()
    const confirm = [...dialog.querySelectorAll('button')].find(b => b.textContent === 'Cancel order')!
    await userEvent.dblClick(confirm)
    expect(patch).toHaveBeenCalledTimes(1)
    expect(patch).toHaveBeenCalledWith('/orders/order-12345678/cancel', {})
    await act(async () => finish())
  })
})

describe('confirming cash', () => {
  const payment = { id: 'p1', status: 'PENDING', amount: 27, method: 'CASH', confirmations: [] }
  const paid = () => screen.queryByRole('button', { name: /I’ve paid the cash/ })

  it.each(['PENDING', 'CONFIRMED', 'PREPARING', 'CANCELLED', 'REJECTED'])('offers nothing while %s', status => {
    const { container } = render(<CashPayment orderId="o1" status={status} onConfirmed={jest.fn()} />)
    expect(container).toBeEmptyDOMElement()
    expect(get).not.toHaveBeenCalled()
  })

  it.each(['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'])('offers it once %s', async status => {
    get.mockResolvedValue(payment)
    render(<CashPayment orderId="o1" status={status} onConfirmed={jest.fn()} />)
    await waitFor(() => expect(paid()).toBeInTheDocument())
  })

  it('names the amount, sends once and then waits for the restaurant', async () => {
    get.mockResolvedValue(payment)
    post.mockResolvedValue({})
    render(<CashPayment orderId="o1" status="DELIVERED" onConfirmed={jest.fn()} />)
    await userEvent.click(await screen.findByRole('button', { name: /I’ve paid the cash/ }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('AED 27.00')
    await userEvent.click(screen.getByRole('button', { name: 'Yes, I paid' }))
    expect(await screen.findByText('Waiting for the restaurant to confirm the cash')).toBeInTheDocument()
    expect(post).toHaveBeenCalledTimes(1)
    expect(post).toHaveBeenCalledWith('/payments/p1/confirm-fingerprint', {})
  })

  it('shows the server’s message when it refuses', async () => {
    get.mockResolvedValue(payment)
    post.mockRejectedValue(new ApiError('Cash cannot be confirmed while the order is PREPARING', 409))
    render(<CashPayment orderId="o1" status="DELIVERED" onConfirmed={jest.fn()} />)
    await userEvent.click(await screen.findByRole('button', { name: /I’ve paid the cash/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, I paid' }))
    expect(await screen.findByText('Cash cannot be confirmed while the order is PREPARING')).toBeInTheDocument()
  })

  it('shows a settled payment without asking the server', () => {
    render(<CashPayment orderId="o1" status="DELIVERED" paymentStatus="CONFIRMED" onConfirmed={jest.fn()} />)
    expect(screen.getByText('Paid in cash')).toBeInTheDocument()
    expect(get).not.toHaveBeenCalled()
  })

  it('does not ask twice when the customer has already confirmed', async () => {
    get.mockResolvedValue({ ...payment, confirmations: [{ confirmedByRole: 'CUSTOMER' }] })
    render(<CashPayment orderId="o1" status="DELIVERED" onConfirmed={jest.fn()} />)
    expect(await screen.findByText('Waiting for the restaurant to confirm the cash')).toBeInTheDocument()
    expect(paid()).not.toBeInTheDocument()
  })
})

it('shows why a cancellation was refused before reloading', async () => {
  const onCancelled = jest.fn()
  patch.mockRejectedValue(new ApiError('An order that is CONFIRMED cannot become CANCELLED', 409))
  render(<CancelOrderButton order={{ id: 'o1' }} onCancelled={onCancelled} />)
  await userEvent.click(screen.getByRole('button', { name: 'Cancel order' }))
  const dialog = await screen.findByRole('dialog')
  await userEvent.click([...dialog.querySelectorAll('button')].find(b => b.textContent === 'Cancel order')!)
  expect(await screen.findByText(/cannot become CANCELLED/)).toBeInTheDocument()
  expect(onCancelled).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Keep order' }))
  expect(onCancelled).toHaveBeenCalled()
})
