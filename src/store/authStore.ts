import { create } from 'zustand'
import { api, ApiError, isApiConfigured, onSessionExpired } from '@/utils/api'
import { sessionSchema, userSchema, type User } from '@/utils/schemas'

/**
 * `loading` until the first check finishes. `offline` means we believe the person
 * is signed in but the service can't be reached.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'offline'

/**
 * A non-secret marker that a session cookie may exist, so visitors who never
 * signed in don't spend requests on rate-limited auth routes.
 */
export const HINT_KEY = 'talabat-session'

const hint = {
  get: () => {
    try {
      return localStorage.getItem(HINT_KEY) === '1'
    } catch {
      return false
    }
  },
  set: (on: boolean) => {
    try {
      if (on) localStorage.setItem(HINT_KEY, '1')
      else localStorage.removeItem(HINT_KEY)
    } catch {
      /* storage blocked: the session still works until reload */
    }
  },
}

interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  phone?: string
}

interface AuthState {
  status: AuthStatus
  user: User | null
  init: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  loginWithGoogle: (idToken: string) => Promise<void>
  linkGoogle: (idToken: string) => Promise<void>
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(set => {
  const signedIn = (user: User) => {
    hint.set(true)
    set({ status: 'authenticated', user })
  }

  const signedOut = () => {
    hint.set(false)
    set({ status: 'guest', user: null })
  }

  const startSession = async (path: string, body: unknown) => {
    const { user } = await api.post(path, body, { schema: sessionSchema })
    signedIn(user)
  }

  onSessionExpired(signedOut)

  return {
    status: 'loading',
    user: null,

    init: async () => {
      if (!isApiConfigured || !hint.get()) return set({ status: 'guest', user: null })
      try {
        signedIn(await api.get('/auth/me', { schema: userSchema }))
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) signedOut()
        else set({ status: 'offline', user: null })
      }
    },

    login: (email, password) => startSession('/auth/login', { email: email.trim(), password }),

    register: ({ phone, ...input }) =>
      startSession('/auth/register', { ...input, ...(phone?.trim() ? { phone: phone.trim() } : {}) }),

    loginWithGoogle: idToken => startSession('/auth/google', { idToken }),

    linkGoogle: async idToken => {
      await api.post('/auth/google/link', { idToken })
    },

    logout: async () => {
      // Throws if the server can't be reached: the cookie would still be valid.
      await api.post('/auth/logout', {})
      signedOut()
    },
  }
})
