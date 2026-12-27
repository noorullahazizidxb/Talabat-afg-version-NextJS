/** For `jest.mock('@/utils/api', ...)`: keeps the real errors and stubs the calls. */
export const mockApi = () => ({
  ...jest.requireActual('@/utils/api'),
  isApiConfigured: true,
  api: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
})
