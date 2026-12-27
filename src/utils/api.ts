/**
 * Backend client. The web session lives in HttpOnly cookies, so requests send
 * `credentials: 'include'` and no token is ever stored in the browser.
 */
import type * as z from 'zod'
import { env } from '@/config/env'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly fields: { field: string; message: string }[] = []
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export class ApiUnavailableError extends ApiError {
  constructor(message = 'We can’t reach the ordering service. Check your connection and try again.') {
    super(message, 0)
    this.name = 'ApiUnavailableError'
  }
}

export const isApiConfigured = env.apiUrl !== null

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

/** A server that never answers must end in an error the person can retry, not an endless spinner. */
export const REQUEST_TIMEOUT_MS = 15_000

interface Options<T> {
  schema?: z.ZodType<T>
  body?: unknown
  params?: Record<string, string | number | boolean | undefined>
  headers?: Record<string, string>
}

/** Routes whose 401 means "wrong credentials", not "session expired". */
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/google', '/auth/refresh', '/auth/logout']

async function send(method: Method, path: string, body?: unknown, extra?: Record<string, string>): Promise<Response> {
  if (env.apiUrl === null) throw new ApiUnavailableError()
  try {
    return await fetch(`${env.apiUrl}${path}`, {
      method,
      credentials: 'include',
      signal: AbortSignal.timeout?.(REQUEST_TIMEOUT_MS),
      headers: body === undefined && !extra ? undefined : { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...extra },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiUnavailableError()
  }
}

type Refresh = 'renewed' | 'expired' | 'failed'

let refreshing: Promise<Refresh> | null = null
let sessionExpired: () => void = () => {}

/** Called when the server refuses the refresh token, i.e. the person is signed out. */
export function onSessionExpired(listener: () => void) {
  sessionExpired = listener
}

/**
 * Refresh tokens are single use, so concurrent callers share one attempt and
 * tabs take turns through a Web Lock.
 */
function refreshSession(): Promise<Refresh> {
  const attempt = async (): Promise<Refresh> => {
    const response = await send('POST', '/auth/refresh', {})
    if (response.ok) return 'renewed'
    return response.status === 401 ? 'expired' : 'failed'
  }
  refreshing ??= (
    typeof navigator !== 'undefined' && navigator.locks
      ? navigator.locks.request('talabat-auth-refresh', attempt)
      : attempt()
  )
    .catch((): Refresh => 'failed')
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

async function request<T>(method: Method, path: string, options: Options<T> = {}): Promise<T> {
  const query = new URLSearchParams(
    Object.entries(options.params ?? {})
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, String(value)])
  ).toString()
  const url = query ? `${path}?${query}` : path

  let response = await send(method, url, options.body, options.headers)
  if (response.status === 401 && !NO_REFRESH.includes(path)) {
    const refreshed = await refreshSession()
    if (refreshed === 'renewed') response = await send(method, url, options.body, options.headers)
    else if (refreshed === 'expired') sessionExpired()
    // Rate limited or unreachable: the session may well still be good.
    else throw new ApiUnavailableError()
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      response.status === 429
        ? 'Too many attempts. Wait a minute and try again.'
        : [payload?.message].flat().filter(Boolean).join('. ') || `Request failed (${response.status})`
    throw new ApiError(message, response.status, payload?.code, payload?.errors ?? [])
  }

  const data = payload && typeof payload === 'object' && 'data' in payload && 'success' in payload ? payload.data : payload
  if (!options.schema) return data as T

  const parsed = options.schema.safeParse(data)
  if (!parsed.success) {
    console.error(`Unexpected response from ${method} ${path}`, parsed.error.issues)
    throw new ApiError('The server sent something we didn’t understand.', response.status)
  }
  return parsed.data
}

export const api = {
  get: <T>(path: string, options?: Options<T>) => request<T>('GET', path, options),
  post: <T>(path: string, body: unknown, options?: Options<T>) => request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body: unknown, options?: Options<T>) => request<T>('PATCH', path, { ...options, body }),
  delete: <T>(path: string, options?: Options<T>) => request<T>('DELETE', path, options),
}

/** A readable message for any thrown value. */
export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
