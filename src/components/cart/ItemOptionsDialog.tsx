'use client'

import { useId, useState } from 'react'
import AppDialog from '@/components/ui/AppDialog'
import { Minus, Plus } from 'lucide-react'
import { MAX_QUANTITY, type CartAddon } from '@/store/cartStore'
import type { ApiAddon, ApiMenuItem } from '@/utils/schemas'
import { formatPrice, itemPrice } from '@/utils/pricing'
import { focusRing, primaryButton } from '@/utils/ui'
import { cn } from '@/utils/theme'

interface Group {
  name: string
  required: boolean
  max: number
  options: ApiAddon[]
}

export function groupAddons(addons: ApiAddon[]): Group[] {
  const groups = new Map<string, Group>()
  for (const addon of addons) {
    const group = groups.get(addon.groupName) ?? { name: addon.groupName, required: false, max: 1, options: [] }
    group.required ||= addon.isRequired
    group.max = Math.max(group.max, addon.maxSelect)
    group.options.push(addon)
    groups.set(addon.groupName, group)
  }
  return [...groups.values()]
}

interface Props {
  item: ApiMenuItem
  onClose: () => void
  onConfirm: (addons: CartAddon[], quantity: number) => void
}

/** Lets someone choose add-ons, enforcing required groups and selection limits. */
export default function ItemOptionsDialog({ item, onClose, onConfirm }: Props) {
  const id = useId()
  const groups = groupAddons(item.addons)
  const [chosen, setChosen] = useState<ApiAddon[]>([])
  const [quantity, setQuantity] = useState(1)
  const step = cn('grid h-11 w-11 place-items-center rounded-full disabled:opacity-40', focusRing)

  const inGroup = (group: string) => chosen.filter(addon => addon.groupName === group)
  const missing = groups.filter(group => group.required && inGroup(group.name).length === 0)
  const price = itemPrice(item) + chosen.reduce((sum, addon) => sum + addon.price, 0)

  const toggle = (group: Group, addon: ApiAddon, checked: boolean) =>
    setChosen(current => {
      const others = group.max === 1 ? current.filter(a => a.groupName !== group.name) : current.filter(a => a.id !== addon.id)
      return checked ? [...others, addon] : others
    })

  return (
    <AppDialog isOpen onClose={onClose} title={item.name}>
      <form
        className="space-y-4"
        onSubmit={event => {
          event.preventDefault()
          if (missing.length === 0) onConfirm(chosen.map(a => ({ id: a.id, name: a.optionName, price: a.price })), quantity)
        }}
      >
        {groups.map(group => (
          <fieldset key={group.name}>
            <legend className="mb-1 text-sm font-semibold">
              {group.name}{' '}
              <span className="font-normal text-[var(--theme-text-muted)]">
                {group.required ? '(required)' : '(optional)'}
                {group.max > 1 && ` · up to ${group.max}`}
              </span>
            </legend>
            {group.options.map(addon => {
              const checked = chosen.some(a => a.id === addon.id)
              const radio = group.max === 1 && group.required
              return (
                <label key={addon.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <input
                    type={radio ? 'radio' : 'checkbox'}
                    name={`${id}-${group.name}`}
                    checked={checked}
                    disabled={!checked && group.max > 1 && inGroup(group.name).length >= group.max}
                    onChange={event => toggle(group, addon, event.target.checked)}
                    className="h-4 w-4 accent-orange-700"
                  />
                  <span className="min-w-0 flex-1 break-words">{addon.optionName}</span>
                  {addon.price > 0 && <span className="tabular-nums text-[var(--theme-text-muted)]">+{formatPrice(addon.price)}</span>}
                </label>
              )
            })}
          </fieldset>
        ))}
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">Quantity</span>
          <div className="flex items-center rounded-full border border-[var(--theme-border)]">
            <button type="button" onClick={() => setQuantity(quantity - 1)} disabled={quantity <= 1} aria-label="Decrease quantity" className={step}>
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <output aria-label="Quantity" className="w-8 text-center text-sm font-bold tabular-nums">{quantity}</output>
            <button type="button" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= MAX_QUANTITY} aria-label="Increase quantity" className={step}>
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <button type="submit" disabled={missing.length > 0} className={cn(primaryButton, 'w-full')}>
          {missing.length > 0 ? `Choose ${missing[0].name}` : `Add to cart · ${formatPrice(price * quantity)}`}
        </button>
      </form>
    </AppDialog>
  )
}
