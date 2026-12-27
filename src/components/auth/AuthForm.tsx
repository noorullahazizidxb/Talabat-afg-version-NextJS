'use client'

import { useCallback, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { m } from 'framer-motion'
import TextField from '@/components/ui/TextField'
import { InlineError } from '@/components/ui/Status'
import GoogleButton from './GoogleButton'
import { env } from '@/config/env'
import { useAuthStore } from '@/store/authStore'
import { useForm } from '@/hooks/useForm'
import { ApiError, errorMessage } from '@/utils/api'
import { serverFieldErrors } from '@/utils/formErrors'
import { fieldErrors, loginSchema, registerSchema } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { spring } from '@/utils/motion'
import { focusRing, linkText, primaryButton } from '@/utils/ui'

export type AuthMode = 'login' | 'signup'

const modes: { id: AuthMode; label: string }[] = [
  { id: 'login', label: 'Sign in' },
  { id: 'signup', label: 'Sign up' },
]

const empty = { firstName: '', lastName: '', email: '', phone: '', password: '' }
type Values = typeof empty

const validateLogin = fieldErrors<Values>(loginSchema)
const validateRegister = fieldErrors<Values>(registerSchema)

interface AuthFormProps {
  mode: AuthMode
  onModeChange: (mode: AuthMode) => void
  onSuccess: () => void
}

/** Email and Google sign-in, shared by the `/auth` page and the home dialog. */
export default function AuthForm({ mode, onModeChange, onSuccess }: AuthFormProps) {
  const isLogin = mode === 'login'
  const { login, register, loginWithGoogle } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [googleBusy, setGoogleBusy] = useState(false)

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, setServerErrors } = useForm<Values>({
    initialValues: empty,
    validate: isLogin ? validateLogin : validateRegister,
    onSubmit: async input => {
      setError(null)
      try {
        if (isLogin) await login(input.email, input.password)
        else await register(input)
        onSuccess()
      } catch (cause) {
        if (!setServerErrors(serverFieldErrors(cause))) setError(errorMessage(cause))
      }
    },
  })

  const onGoogleToken = useCallback(
    async (idToken: string) => {
      setError(null)
      setGoogleBusy(true)
      try {
        await loginWithGoogle(idToken)
        onSuccess()
      } catch (cause) {
        setError(
          cause instanceof ApiError && cause.code === 'ACCOUNT_LINK_REQUIRED'
            ? 'This email already has a password account. Sign in with your password, then connect Google from your account page.'
            : errorMessage(cause)
        )
      } finally {
        setGoogleBusy(false)
      }
    },
    [loginWithGoogle, onSuccess]
  )

  const bind = (name: keyof Values) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : undefined,
  })

  const busy = isSubmitting || googleBusy

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Account" className="grid grid-cols-2 rounded-full bg-[var(--theme-background)] p-1">
        {modes.map(option => {
          const selected = option.id === mode
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setError(null)
                onModeChange(option.id)
              }}
              className={cn(
                'relative isolate h-10 rounded-full text-sm font-semibold transition-colors',
                focusRing,
                selected ? 'text-white' : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              )}
            >
              {selected && (
                <m.span layoutId="auth-mode-pill" transition={spring.layout} className="absolute inset-0 -z-10 rounded-full bg-orange-700" />
              )}
              {option.label}
            </button>
          )
        })}
      </div>

      {env.googleClientId && (
        <>
          <GoogleButton onToken={onGoogleToken} />
          <div className="flex items-center gap-3 text-xs text-[var(--theme-text-muted)]" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--theme-border)]" />
            or with email
            <span className="h-px flex-1 bg-[var(--theme-border)]" />
          </div>
        </>
      )}

      {error && <InlineError>{error}</InlineError>}

      <form className="space-y-3" onSubmit={handleSubmit} noValidate>
        {!isLogin && (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="First name" autoComplete="given-name" {...bind('firstName')} />
            <TextField label="Last name" autoComplete="family-name" {...bind('lastName')} />
          </div>
        )}
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" {...bind('email')} />
        {!isLogin && <TextField label="Phone (optional)" type="tel" autoComplete="tel" {...bind('phone')} />}
        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          hint={isLogin ? undefined : 'At least 8 characters, with an uppercase letter and a number.'}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className={cn('grid h-11 w-11 place-items-center rounded-xl text-[var(--theme-text-muted)]', focusRing)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          }
          {...bind('password')}
        />
        <button type="submit" disabled={busy} className={cn(primaryButton, 'w-full')}>
          {busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <p className="text-center text-sm text-[var(--theme-text-muted)]">
        {isLogin ? 'New to talabat?' : 'Already have an account?'}{' '}
        <button
          type="button"
          onClick={() => {
            setError(null)
            onModeChange(isLogin ? 'signup' : 'login')
          }}
          className={cn(linkText, 'inline-flex min-h-10 items-center')}
        >
          {isLogin ? 'Create an account' : 'Sign in'}
        </button>
      </p>
    </div>
  )
}
