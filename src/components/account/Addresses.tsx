import { useState } from 'react'
import { MapPin } from 'lucide-react'
import AddressForm from '@/components/checkout/AddressForm'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { ErrorState, InlineError, Spinner } from '@/components/ui/Status'
import { useLoad } from '@/hooks/useLoad'
import { api, errorMessage } from '@/utils/api'
import { addressSchema, type ApiAddress } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { card, secondaryButton } from '@/utils/ui'

export default function Addresses() {
  const addresses = useLoad('addresses', () => api.get('/users/me/addresses', { schema: addressSchema.array() }))
  /** An address id, `new`, or nothing. */
  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<ApiAddress | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (addresses.status === 'loading') return <Spinner label="Loading your addresses…" />
  if (addresses.status === 'error') return <ErrorState message={addresses.message} onRetry={addresses.retry} />

  const saved = () => {
    setEditing(null)
    void addresses.refresh()
  }

  const makeDefault = async (id: string) => {
    setBusy(id)
    setError(null)
    try {
      await api.patch(`/users/me/addresses/${id}`, { isDefault: true })
      await addresses.refresh()
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-3">
      {error && <InlineError>{error}</InlineError>}
      {addresses.data.length === 0 && editing !== 'new' && <p className="text-sm text-[var(--theme-text-muted)]">No saved addresses yet.</p>}
      <ul className="space-y-3">
        {addresses.data.map(address => (
          <li key={address.id} className={cn(card, 'p-4')}>
            {editing === address.id ? (
              <AddressForm address={address} onSaved={saved} onCancel={() => setEditing(null)} />
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-orange-700 dark:text-orange-300" aria-hidden="true" />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="break-words text-sm font-semibold">
                    {address.title}
                    {address.isDefault && (
                      <span className="ml-2 rounded-full bg-[var(--theme-surface-elevated)] px-2 py-0.5 text-xs font-medium">Default</span>
                    )}
                  </p>
                  <p className="break-words text-xs text-[var(--theme-text-muted)]">{address.fullAddress}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!address.isDefault && (
                    <button type="button" onClick={() => void makeDefault(address.id)} disabled={busy !== null} className={secondaryButton}>
                      {busy === address.id ? 'Saving…' : 'Set as default'}
                    </button>
                  )}
                  <button type="button" onClick={() => setEditing(address.id)} className={secondaryButton} aria-label={`Edit ${address.title}`}>
                    Edit
                  </button>
                  <button type="button" onClick={() => setDeleting(address)} className={secondaryButton} aria-label={`Delete ${address.title}`}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {editing === 'new' ? (
        <div className={cn(card, 'p-4')}>
          <AddressForm onSaved={saved} onCancel={() => setEditing(null)} />
        </div>
      ) : (
        <button type="button" onClick={() => setEditing('new')} className={secondaryButton}>
          Add an address
        </button>
      )}
      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting?.title ?? 'address'}?`}
        cancelLabel="Keep address"
        confirmLabel="Delete"
        onConfirm={async () => {
          await api.delete(`/users/me/addresses/${deleting!.id}`)
          await addresses.refresh()
        }}
      >
        <p className="break-words">{deleting?.fullAddress}</p>
      </ConfirmDialog>
    </div>
  )
}
