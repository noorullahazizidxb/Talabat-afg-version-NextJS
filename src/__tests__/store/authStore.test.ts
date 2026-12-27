/** @jest-environment jsdom */
const reply = (status: number) => ({ ok: status < 400, status, json: async () => ({ message: 'x' }) }) as Response

async function start(refreshStatus: number) {
  jest.resetModules()
  process.env.NEXT_PUBLIC_API_URL = 'http://api.test/api/v1'
  localStorage.setItem('talabat-session', '1')
  global.fetch = jest.fn(async (url: RequestInfo | URL) => reply(String(url).endsWith('/auth/refresh') ? refreshStatus : 401))
  const { useAuthStore } = await import('@/store/authStore')
  await useAuthStore.getState().init()
  return useAuthStore.getState().status
}

it.each([429, 503])('keeps the session when the refresh answers %i', async status => {
  expect(await start(status)).toBe('offline')
  expect(localStorage.getItem('talabat-session')).toBe('1')
})

it('signs out when the refresh token is refused', async () => {
  expect(await start(401)).toBe('guest')
  expect(localStorage.getItem('talabat-session')).toBeNull()
})
