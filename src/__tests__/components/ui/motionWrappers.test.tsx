import { domMax, LazyMotion } from 'framer-motion'
import { render } from '../../setup/test-utils'
import RestaurantCard from '@/components/RestaurantCard'
import SectionCard from '@/components/SectionCard'
import { ShoppingBag } from 'lucide-react'
import { DEMO_RESTAURANTS } from '@/data/demoData'

// framer-motion gives any element with a tap animation a tab stop, which does nothing on a wrapper.
const tabStops = (ui: React.ReactElement) => {
  const { container } = render(<LazyMotion features={domMax}>{ui}</LazyMotion>)
  return [...container.querySelectorAll('div[tabindex="0"], span[tabindex="0"], li[tabindex="0"]')]
}

it('adds no dead tab stop around a restaurant card', () => {
  expect(tabStops(<ul><RestaurantCard restaurant={DEMO_RESTAURANTS[0]} /></ul>)).toEqual([])
})

it('adds no dead tab stop around a category card', () => {
  expect(
    tabStops(<ul><SectionCard title="Food" description="d" image="/x.png" icon={ShoppingBag} href="/restaurants" buttonText="Go" /></ul>)
  ).toEqual([])
})

it('dims a closed restaurant even without a cover photo', () => {
  const { container } = render(<ul><RestaurantCard restaurant={{ ...DEMO_RESTAURANTS[0], isOpen: false, coverImageUrl: undefined }} /></ul>)
  expect(container.querySelector('.grayscale')).not.toBeNull()
})
