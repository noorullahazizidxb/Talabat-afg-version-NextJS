import { useCallback, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { UserRound, WifiOff } from 'lucide-react'
import Layout from '@/components/Layout'
import GoogleButton from '@/components/auth/GoogleButton'
import Addresses from '@/components/account/Addresses'
import OrderList from '@/components/orders/OrderList'
import { EmptyState, InlineError, Spinner } from '@/components/ui/Status'
import { env } from '@/config/env'
import { useAuthStore } from '@/store/authStore'
import { errorMessage } from '@/utils/api'
import type { User } from '@/utils/schemas'
import { signInPath } from '@/utils/navigation'
import { cn } from '@/utils/theme'
import { primaryButton, secondaryButton, successText } from '@/utils/ui'

function ConnectGoogle() {
  const linkGoogle = useAuthStore(state => state.linkGoogle)
  const [state, setState] = useState<{ done: boolean; error: string | null }>({ done: false, error: null })

  const onToken = useCallback(
    async (idToken: string) => {
      try {
        await linkGoogle(idToken)
        setState({ done: true, error: null })
      } catch (cause) {
        setState({ done: false, error: errorMessage(cause) })
      }
    },
    [linkGoogle]
  )

  if (!env.googleClientId) return null

  return (
    <section aria-labelledby="google-title" className="space-y-3">
      <h2 id="google-title" className="text-lg font-bold">Google sign-in</h2>
      {state.done ? (
        <p role="status" className={cn('text-sm font-medium', successText)}>Google is connected to your account.</p>
      ) : (
        <>
          <p className="text-sm text-[var(--theme-text-muted)]">Connect the Google account that uses this email to sign in with one tap.</p>
          {state.error && <InlineError>{state.error}</InlineError>}
          <div className="max-w-xs">
            <GoogleButton onToken={onToken} />
          </div>
        </>
      )}
    </section>
  )
}

function Account({ user }: { user: User }) {
  const logout = useAuthStore(state => state.logout)
  const [error, setError] = useState<string | null>(null)

  const signOut = async () => {
    setError(null)
    try {
      await logout()
    } catch (cause) {
      setError(errorMessage(cause))
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold tracking-tight">
            {user.firstName} {user.lastName}
          </h1>
          <p className="break-all text-sm text-[var(--theme-text-muted)]">{user.email}</p>
        </div>
        <button type="button" onClick={() => void signOut()} className={secondaryButton}>
          Sign out
        </button>
      </div>
      {error && <InlineError>{error}</InlineError>}
      <section aria-labelledby="orders-title" className="space-y-3">
        <h2 id="orders-title" className="text-lg font-bold">Your orders</h2>
        <OrderList />
      </section>
      <section aria-labelledby="addresses-title" className="space-y-3">
        <h2 id="addresses-title" className="text-lg font-bold">Saved addresses</h2>
        <Addresses />
      </section>
      <ConnectGoogle />
    </div>
  )
}

export default function AccountPage() {
  const { status, user, init } = useAuthStore()

  return (
    <Layout>
      <Head>
        <title>Your account — Talabat</title>
      </Head>
      <div className="mx-auto max-w-2xl">
        {status === 'loading' ? (
          <Spinner label="Checking your session…" />
        ) : status === 'authenticated' && user ? (
          <Account user={user} />
        ) : status === 'offline' ? (
          <EmptyState
            as="h1"
            icon={WifiOff}
            title="We can’t reach your account"
            action={<button type="button" onClick={() => void init()} className={secondaryButton}>Try again</button>}
          >
            Check your connection and try again.
          </EmptyState>
        ) : (
          <EmptyState as="h1" icon={UserRound} title="Sign in to see your account" action={<Link href={signInPath('/account')} className={primaryButton}>Sign in or sign up</Link>}>
            Your orders and addresses live here.
          </EmptyState>
        )}
      </div>
    </Layout>
  )
}
