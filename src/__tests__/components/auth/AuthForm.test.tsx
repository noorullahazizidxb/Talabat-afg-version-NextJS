import { act, render, screen, userEvent, waitFor } from '../../setup/test-utils'

const loginWithGoogle = jest.fn()
const login = jest.fn()

jest.mock('@/config/env', () => ({ env: { apiUrl: 'http://api.test', googleClientId: 'client-id' } }))
jest.mock('@/theme/ThemeTokensProvider', () => ({ useThemeTokens: () => ({ resolvedMode: 'light' }) }))
jest.mock('@/store/authStore', () => ({ useAuthStore: () => ({ login, register: jest.fn(), loginWithGoogle }) }))

import AuthForm from '@/components/auth/AuthForm'
import { ApiError } from '@/utils/api'

let sendCredential: (response: { credential: string }) => void

beforeAll(() => {
  window.google = {
    accounts: {
      id: {
        initialize: config => {
          sendCredential = config.callback
        },
        renderButton: parent => parent.append('Continue with Google'),
      },
    },
  }
})

const setup = () => {
  const onSuccess = jest.fn()
  render(<AuthForm mode="login" onModeChange={jest.fn()} onSuccess={onSuccess} />)
  return onSuccess
}

beforeEach(() => jest.clearAllMocks())

it('does not submit an invalid form', async () => {
  setup()
  const submit = screen.getAllByRole('button', { name: 'Sign in' }).find(button => button.getAttribute('type') === 'submit')!
  await userEvent.click(submit)
  expect(await screen.findByText('Enter your email')).toBeInTheDocument()
  expect(login).not.toHaveBeenCalled()
})

it('sends the Google ID token to the backend', async () => {
  loginWithGoogle.mockResolvedValueOnce(undefined)
  const onSuccess = setup()
  await screen.findByText('Continue with Google')
  await act(async () => sendCredential({ credential: 'id-token' }))
  await waitFor(() => expect(onSuccess).toHaveBeenCalled())
  expect(loginWithGoogle).toHaveBeenCalledWith('id-token')
})

it('explains how to link an existing password account', async () => {
  loginWithGoogle.mockRejectedValueOnce(new ApiError('Link first', 409, 'ACCOUNT_LINK_REQUIRED'))
  const onSuccess = setup()
  await screen.findByText('Continue with Google')
  await act(async () => sendCredential({ credential: 'id-token' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Sign in with your password')
  expect(onSuccess).not.toHaveBeenCalled()
})
