import { ApiError } from './api'

/**
 * The server's complaints by field name: from `errors[]` on a 400, or from the
 * message of a 409, which names the field that is already taken.
 */
export function serverFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {}
  if (error.fields.length > 0) return Object.fromEntries(error.fields.map(f => [f.field, f.message]))
  if (error.status === 409 && !error.code) {
    const field = ['email', 'phone'].find(name => error.message.toLowerCase().includes(name))
    if (field) return { [field]: error.message }
  }
  return {}
}
