/**
 * Accepts only paths on this site, so a `returnUrl` in a link can't send someone
 * to another origin after they sign in.
 */
export const getSafePath = (path: unknown, fallback = '/'): string => {
  if (typeof path !== 'string' || !path.startsWith('/')) return fallback
  // `//host` and `/\host` are protocol-relative; control characters get stripped by URL parsers.
  if (/^\/[/\\]/.test(path) || /[\u0000-\u001f]/.test(path)) return fallback
  return path
}

export const signInPath = (returnUrl: string) => `/auth?returnUrl=${encodeURIComponent(returnUrl)}`
