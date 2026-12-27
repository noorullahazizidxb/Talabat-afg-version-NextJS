'use client'

import { useEffect, useRef, useState } from 'react'
import { env } from '@/config/env'
import { useThemeTokens } from '@/theme/ThemeTokensProvider'

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

interface CredentialResponse {
  credential: string
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: CredentialResponse) => void }) => void
          renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void
        }
      }
    }
  }
}

let script: Promise<void> | null = null
let initialised = false
/** Google accepts one `initialize` call, so it forwards to whichever button is mounted. */
let receive: (idToken: string) => void = () => {}

function loadScript() {
  script ??= new Promise<void>((resolve, reject) => {
    if (window.google) return resolve()
    const tag = document.createElement('script')
    tag.src = SCRIPT_SRC
    tag.async = true
    tag.onload = () => resolve()
    tag.onerror = () => {
      script = null
      tag.remove()
      reject(new Error('Google sign-in failed to load'))
    }
    document.head.appendChild(tag)
  })
  return script
}

/** Google Identity Services button. Renders nothing until a client ID is configured. */
export default function GoogleButton({ onToken }: { onToken: (idToken: string) => void }) {
  const clientId = env.googleClientId
  const holder = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  const { resolvedMode } = useThemeTokens()

  useEffect(() => {
    receive = onToken
  }, [onToken])

  useEffect(() => {
    if (!clientId) return
    let cancelled = false
    loadScript()
      .then(() => {
        const node = holder.current
        const google = window.google
        if (cancelled || !node || !google) return
        if (!initialised) {
          google.accounts.id.initialize({ client_id: clientId, callback: r => receive(r.credential) })
          initialised = true
        }
        node.replaceChildren()
        google.accounts.id.renderButton(node, {
          type: 'standard',
          theme: resolvedMode === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          // Google only accepts 200–400 pixels.
          width: Math.max(200, Math.min(node.clientWidth, 400)),
        })
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
    }
  }, [clientId, resolvedMode])

  if (!clientId) return null
  if (failed) {
    return (
      <p className="text-center text-sm text-[var(--theme-text-muted)]">
        Google sign-in couldn’t load. You can still use your email.
      </p>
    )
  }

  // Reserve the button height so the form doesn't jump when Google paints it.
  return <div ref={holder} className="flex min-h-11 w-full justify-center [color-scheme:light]" />
}
