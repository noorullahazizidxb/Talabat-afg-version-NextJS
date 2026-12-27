'use client'

import { useId, useState } from 'react'
import { LocateFixed } from 'lucide-react'
import TextField from '@/components/ui/TextField'
import { InlineError, Spinner } from '@/components/ui/Status'
import { useForm } from '@/hooks/useForm'
import { useLoad } from '@/hooks/useLoad'
import { api, errorMessage } from '@/utils/api'
import { serverFieldErrors } from '@/utils/formErrors'
import { useLocationStore } from '@/store/locationStore'
import { addressFormSchema, addressSchema, areaSchema, fieldErrors, type ApiAddress } from '@/utils/schemas'
import { cn } from '@/utils/theme'
import { dangerText, field, primaryButton, secondaryButton, successText } from '@/utils/ui'

const initial = { title: 'Home', areaId: '', street: '', buildingName: '', apartment: '', instructions: '' }
type Values = typeof initial

const validate = fieldErrors<Values>(addressFormSchema)

interface Props {
  /** Edit this address instead of adding one. */
  address?: ApiAddress
  onSaved: (address: ApiAddress) => void
  onCancel?: () => void
}

export default function AddressForm({ address, onSaved, onCancel }: Props) {
  const chosenArea = useLocationStore(state => state.area)
  const [start] = useState<Values>(() =>
    address
      ? {
          title: address.title,
          areaId: address.areaId ?? '',
          street: address.street ?? '',
          buildingName: address.buildingName ?? '',
          apartment: address.apartment ?? '',
          instructions: address.instructions ?? '',
        }
      : { ...initial, areaId: chosenArea?.id ?? '' }
  )
  const areas = useLoad('areas', () => api.get('/areas', { schema: areaSchema.array() }))
  const [error, setError] = useState<string | null>(null)
  const areaFieldId = useId()
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState<'idle' | 'busy' | 'failed'>('idle')

  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, setServerErrors } = useForm<Values>({
    initialValues: start,
    validate,
    onSubmit: async input => {
      setError(null)
      const area = areas.status === 'ready' ? areas.data.find(a => a.id === input.areaId) : undefined
      // Keep a saved map point unless the person picked another area or their location.
      const kept = address && input.areaId === address.areaId ? address : undefined
      const lat = point?.lat ?? kept?.lat ?? area?.lat
      const lng = point?.lng ?? kept?.lng ?? area?.lng
      if (!area || lat == null || lng == null) {
        setError('We don’t have a map point for that area. Use your current location instead.')
        return
      }
      // An edit must send an emptied field, or the old text would stay.
      const optional = (value: string) => value.trim() || (address ? '' : undefined)
      try {
        const body = {
            title: input.title.trim(),
            fullAddress: [input.apartment, input.buildingName, input.street, area.name, area.city]
              .map(part => part.trim())
              .filter(Boolean)
              .join(', '),
            lat,
            lng,
            areaId: area.id,
            city: area.city || undefined,
            street: input.street.trim(),
            buildingName: optional(input.buildingName),
            apartment: optional(input.apartment),
            instructions: optional(input.instructions),
        }
        const saved = address
          ? await api.patch(`/users/me/addresses/${address.id}`, body, { schema: addressSchema })
          : await api.post('/users/me/addresses', body, { schema: addressSchema })
        onSaved(saved)
      } catch (cause) {
        if (!setServerErrors(serverFieldErrors(cause))) setError(errorMessage(cause))
      }
    },
  })

  const locate = () => {
    if (!navigator.geolocation) return setLocating('failed')
    setLocating('busy')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPoint({ lat: coords.latitude, lng: coords.longitude })
        setLocating('idle')
      },
      () => setLocating('failed'),
      { timeout: 10_000 }
    )
  }

  const bind = (name: keyof Values) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : undefined,
  })

  if (areas.status === 'loading') return <Spinner label="Loading delivery areas…" />
  if (areas.status === 'error') {
    return (
      <InlineError>
        {areas.message}{' '}
        <button type="button" onClick={areas.retry} className="font-semibold underline">
          Try again
        </button>
      </InlineError>
    )
  }

  const areaError = touched.areaId ? errors.areaId : undefined

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3" aria-label={address ? `Edit ${address.title}` : 'New address'}>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Name this address" {...bind('title')} />
        <div>
          <label htmlFor={areaFieldId} className="mb-1 block text-sm font-medium">
            Area
          </label>
          <select
            id={areaFieldId}
            name="areaId"
            value={values.areaId}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={areaError ? true : undefined}
            aria-describedby={areaError ? `${areaFieldId}-error` : undefined}
            className={field}
          >
            <option value="">Choose an area</option>
            {areas.data.map(area => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
          {areaError && (
            <p id={`${areaFieldId}-error`} className={cn('mt-1 text-xs', dangerText)}>
              {areaError}
            </p>
          )}
        </div>
      </div>
      <TextField label="Street" autoComplete="address-line1" {...bind('street')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="Building (optional)" {...bind('buildingName')} />
        <TextField label="Apartment (optional)" autoComplete="address-line2" {...bind('apartment')} />
      </div>
      <TextField label="Directions for the driver (optional)" {...bind('instructions')} />

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={locate} disabled={locating === 'busy'} className={secondaryButton}>
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {locating === 'busy' ? 'Finding you…' : 'Use my current location'}
        </button>
        <p role="status" className={cn('text-xs', point ? successText : 'text-[var(--theme-text-muted)]')}>
          {point
            ? 'Exact location added.'
            : locating === 'failed'
              ? 'We couldn’t get your location; the area centre will be used.'
              : ''}
        </p>
      </div>

      {error && <InlineError>{error}</InlineError>}

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={isSubmitting} className={primaryButton}>
          {isSubmitting ? 'Saving…' : address ? 'Save changes' : 'Save address'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryButton}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
