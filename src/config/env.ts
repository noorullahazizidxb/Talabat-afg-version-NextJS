import * as z from 'zod'

/**
 * Public environment, validated once. `process.env.NEXT_PUBLIC_*` must be read
 * literally so Next.js can inline the values into the client bundle.
 */
const DEV_API_URL = 'http://localhost:4601/api/v1'

const optional = z
  .string()
  .trim()
  .transform(value => (value === '' ? undefined : value))
  .optional()

const schema = z.object({
  NEXT_PUBLIC_API_URL: optional.pipe(z.string().url().optional()),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: optional,
  NEXT_PUBLIC_CONTACT_EMAIL: optional.pipe(z.string().email().optional()),
  NEXT_PUBLIC_PARTNER_EMAIL: optional.pipe(z.string().email().optional()),
})

const parsed = schema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
  NEXT_PUBLIC_PARTNER_EMAIL: process.env.NEXT_PUBLIC_PARTNER_EMAIL,
})

export const env = {
  /**
   * `null` when no backend is configured outside development, so a deployment
   * never sends requests to the visitor's own localhost.
   */
  apiUrl:
    parsed.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ??
    (process.env.NODE_ENV === 'development' ? DEV_API_URL : null),
  googleClientId: parsed.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? null,
  /** Contact lines and forms that would email someone are hidden when unset. */
  contactEmail: parsed.NEXT_PUBLIC_CONTACT_EMAIL ?? null,
  partnerEmail: parsed.NEXT_PUBLIC_PARTNER_EMAIL ?? null,
}
