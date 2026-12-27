import { useRef, useState, type ReactNode } from 'react'
import AppDialog from './AppDialog'
import { InlineError } from './Status'
import { errorMessage } from '@/utils/api'
import { primaryButton, secondaryButton } from '@/utils/ui'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children?: ReactNode
  cancelLabel: string
  confirmLabel: string
  /** A rejection keeps the dialog open and shows the message. */
  onConfirm: () => Promise<unknown>
}

/** Asks before something that can't be undone. Focus starts on the safe choice. */
export default function ConfirmDialog({ isOpen, onClose, title, children, cancelLabel, confirmLabel, onConfirm }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // State updates too late to stop a double click; a ref doesn't.
  const sending = useRef(false)

  const close = () => {
    if (sending.current) return
    setError(null)
    onClose()
  }

  const confirm = async () => {
    if (sending.current) return
    sending.current = true
    setBusy(true)
    setError(null)
    try {
      await onConfirm()
      onClose()
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  return (
    <AppDialog isOpen={isOpen} onClose={close} title={title}>
      {children && <div className="text-sm text-[var(--theme-text-muted)]">{children}</div>}
      {error && <InlineError>{error}</InlineError>}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" data-autofocus onClick={close} disabled={busy} className={secondaryButton}>
          {cancelLabel}
        </button>
        <button type="button" onClick={() => void confirm()} disabled={busy} className={primaryButton}>
          {busy ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </AppDialog>
  )
}
