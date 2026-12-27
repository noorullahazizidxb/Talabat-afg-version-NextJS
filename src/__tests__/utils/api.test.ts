/** @jest-environment node */
import * as z from 'zod'

const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const ok = (data: unknown) => reply(200, { success: true, statusCode: 200, data })
const unauthorised = () => reply(401, { success: false, message: 'Unauthorized' })

let fetchMock: jest.Mock
let client: typeof import('@/utils/api')

beforeEach(async () => {
  jest.resetModules()
  process.env.NEXT_PUBLIC_API_URL = 'http://api.test/api/v1'
  fetchMock = jest.fn()
  global.fetch = fetchMock
  client = await import('@/utils/api')
})

const paths = () => fetchMock.mock.calls.map(([url]) => String(url).replace('http://api.test/api/v1', ''))

it('unwraps the envelope, validates it and sends cookies', async () => {
  fetchMock.mockResolvedValueOnce(ok({ n: '4' }))
  await expect(client.api.get('/x', { params: { a: 1, b: undefined }, schema: z.object({ n: z.coerce.number() }) })).resolves.toEqual({ n: 4 })
  expect(paths()).toEqual(['/x?a=1'])
  expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: 'include' })
})

it('refreshes once for concurrent 401s, then retries each request', async () => {
  let fresh = false
  fetchMock.mockImplementation(async (url: string) => {
    if (url.endsWith('/auth/refresh')) {
      fresh = true
      return ok({})
    }
    return fresh ? ok('done') : unauthorised()
  })
  await expect(Promise.all([client.api.get('/a'), client.api.get('/b')])).resolves.toEqual(['done', 'done'])
  expect(paths().filter(path => path === '/auth/refresh')).toHaveLength(1)
})

it('does not try to refresh after wrong credentials', async () => {
  fetchMock.mockResolvedValueOnce(reply(401, { success: false, message: 'Invalid credentials' }))
  await expect(client.api.post('/auth/login', {})).rejects.toMatchObject({ status: 401, message: 'Invalid credentials' })
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

it('reports the error code, a rate limit and an unreachable server', async () => {
  fetchMock.mockResolvedValueOnce(reply(409, { success: false, message: 'Link first', code: 'ACCOUNT_LINK_REQUIRED' }))
  await expect(client.api.post('/auth/google', {})).rejects.toMatchObject({ code: 'ACCOUNT_LINK_REQUIRED' })
  fetchMock.mockResolvedValueOnce(reply(429, {}))
  await expect(client.api.post('/auth/login', {})).rejects.toThrow('Too many attempts')
  fetchMock.mockRejectedValueOnce(new TypeError('offline'))
  await expect(client.api.get('/x')).rejects.toBeInstanceOf(client.ApiUnavailableError)
})

it('announces an expired session only when the refresh token is refused', async () => {
  const expired = jest.fn()
  client.onSessionExpired(expired)
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/auth/refresh') ? reply(429, {}) : unauthorised()))
  // Not a 401: the person may well still be signed in.
  await expect(client.api.get('/a')).rejects.toBeInstanceOf(client.ApiUnavailableError)
  expect(expired).not.toHaveBeenCalled()
  fetchMock.mockImplementation(async () => unauthorised())
  await expect(client.api.get('/a')).rejects.toMatchObject({ status: 401 })
  expect(expired).toHaveBeenCalledTimes(1)
})

it('sends extra headers such as an idempotency key, again on the retry after a refresh', async () => {
  fetchMock
    .mockResolvedValueOnce(unauthorised())
    .mockResolvedValueOnce(ok({}))
    .mockResolvedValueOnce(ok({ id: '1' }))
  await client.api.post('/orders', { a: 1 }, { headers: { 'Idempotency-Key': 'key-12345678' } })
  expect(paths()).toEqual(['/orders', '/auth/refresh', '/orders'])
  for (const call of [0, 2]) {
    expect(fetchMock.mock.calls[call][1].headers).toEqual({ 'Content-Type': 'application/json', 'Idempotency-Key': 'key-12345678' })
  }
})

it('gives up on a server that never answers, with a message to retry', async () => {
  const controller = new AbortController()
  const timeout = jest.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal)
  fetchMock.mockImplementation(
    (_url: string, init: RequestInit) => new Promise((_resolve, reject) => init.signal!.addEventListener('abort', () => reject(new Error('aborted'))))
  )
  const answer = client.api.get('/slow')
  controller.abort()
  await expect(answer).rejects.toBeInstanceOf(client.ApiUnavailableError)
  expect(timeout).toHaveBeenCalledWith(client.REQUEST_TIMEOUT_MS)
  timeout.mockRestore()
})
