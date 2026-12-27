'use client'

import { useState } from 'react'
import AppDialog from '@/components/ui/AppDialog'
import AuthForm, { type AuthMode } from '@/components/auth/AuthForm'

export default function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={mode === 'login' ? 'Welcome back' : 'Create your account'}>
      <AuthForm mode={mode} onModeChange={setMode} onSuccess={onClose} />
    </AppDialog>
  )
}
