import { type FormEvent } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowRight, MapPin } from 'lucide-react'
import { useLoad } from '@/hooks/useLoad'
import { useHydrated } from '@/hooks/useHydrated'
import { useLocationStore } from '@/store/locationStore'
import { api, isApiConfigured } from '@/utils/api'
import { areaSchema, type ApiArea } from '@/utils/schemas'

const action =
  'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-gray-800 sm:px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 active:scale-[0.98] motion-reduce:transition-none'

/** Picks a delivery area. Without a list of areas it is just a way to the restaurants. */
export default function LocationSearch() {
  const router = useRouter()
  const hydrated = useHydrated()
  const { area, setArea } = useLocationStore()
  const areas = useLoad('areas', () =>
    isApiConfigured ? api.get('/areas', { schema: areaSchema.array() }) : Promise.resolve([] as ApiArea[])
  )
  const options = areas.status === 'ready' ? areas.data : []
  const loading = areas.status === 'loading'
  const chosen = hydrated && options.some(a => a.id === area?.id) ? area!.id : ''

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void router.push('/restaurants')
  }

  return (
    <form
      onSubmit={submit}
      aria-label="Delivery area"
      className="mx-auto mt-6 flex min-h-14 w-full max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-lg shadow-orange-900/20 ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-white/80"
    >
      <MapPin className="h-5 w-5 shrink-0 text-orange-500" aria-hidden="true" />
      {loading || options.length > 0 ? (
        <>
          <label htmlFor="location-search" className="sr-only">
            Your delivery area
          </label>
          <select
            id="location-search"
            value={chosen}
            disabled={loading}
            onChange={e => {
              const next = options.find(a => a.id === e.target.value)
              setArea(next ? { id: next.id, name: next.name } : null)
            }}
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-gray-900 focus:outline-none"
          >
            <option value="">{loading ? 'Loading…' : 'Your area'}</option>
            {options.map(option => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
          <button type="submit" className={action}>
            Let’s go
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      ) : (
        <>
          <span id="location-search" className="min-w-0 flex-1 text-left text-sm text-gray-700">
            Find something to eat
          </span>
          <Link href="/restaurants" className={action}>
            Browse restaurants
          </Link>
        </>
      )}
    </form>
  )
}
