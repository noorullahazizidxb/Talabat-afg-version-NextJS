import { useCallback, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { UserRound } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/Layout'
import AuthForm, { type AuthMode } from '@/components/auth/AuthForm'
import { EmptyState, Spinner } from '@/components/ui/Status'
import { useAuthStore } from '@/store/authStore'
import { isApiConfigured } from '@/utils/api'
import { getSafePath } from '@/utils/navigation'
import { cn } from '@/utils/theme'
import { card, primaryButton } from '@/utils/ui'

export default function AuthPage() {
  const router = useRouter()
  const { status, user } = useAuthStore()
  const [chosen, setChosen] = useState<AuthMode | null>(null)

  const mode: AuthMode = chosen ?? (router.query.mode === 'signup' ? 'signup' : 'login')
  const returnUrl = getSafePath(router.query.returnUrl, '/account')
  const goBack = useCallback(() => void router.replace(returnUrl), [router, returnUrl])

  return (
    <Layout>
      <Head>
        <title>{`${mode === 'login' ? 'Sign in' : 'Create account'} — Talabat`}</title>
      </Head>
      <div className="mx-auto w-full max-w-md">
        {status === 'loading' || !router.isReady ? (
          <Spinner label="Checking your session…" />
        ) : status === 'authenticated' ? (
          <EmptyState
            as="h1"
            icon={UserRound}
            title={`You’re signed in as ${user?.firstName}`}
            action={
              <Link href={returnUrl} className={primaryButton}>
                Continue
              </Link>
            }
          />
        ) : (
          <div className={cn(card, 'space-y-5 p-5 sm:p-8')}>
            <h1 className="text-center text-2xl font-bold tracking-tight">
              {mode === 'login' ? 'Sign in to talabat' : 'Create your account'}
            </h1>
            {!isApiConfigured && (
              <p className="text-center text-sm text-[var(--theme-text-muted)]">
                Accounts aren’t available on this preview because no ordering service is connected.
              </p>
            )}
            <AuthForm mode={mode} onModeChange={setChosen} onSuccess={goBack} />
          </div>
        )}
      </div>
    </Layout>
  )
}
