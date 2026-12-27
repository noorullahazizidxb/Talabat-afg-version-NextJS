'use client'

import Link from 'next/link'
import { m } from 'framer-motion'
import { Mail } from 'lucide-react'
import { env } from '../config/env'
import BrandMark from './BrandMark'
import { cn } from '../utils/theme'
import { fadeUp, revealViewport, staggerContainer } from '../utils/motion'

const footerLinks = [
  {
    title: 'Order',
    links: [
      { label: 'Restaurants', href: '/restaurants' },
      { label: 'Groceries (soon)', href: '/grocery' },
      { label: 'Flowers (soon)', href: '/flowers' },
      { label: 'Your account', href: '/account' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/corporate/about' },
      { label: 'Careers', href: '/corporate/careers' },
      { label: 'Press', href: '/corporate/newsroom' },
      { label: 'Become a partner', href: '/partner' },
    ],
  },
]

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500'

export default function Footer() {
  return (
    <footer
      className={cn(
        'border-t pt-14 pb-8 transition-colors duration-200',
        'bg-surface-light dark:bg-surface-dark',
        'border-gray-200 dark:border-gray-800'
      )}
    >
      <m.div
        initial="hidden"
        whileInView="visible"
        viewport={revealViewport}
        variants={staggerContainer(0.07)}
        className="container mx-auto px-4"
      >
        <div className="mb-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          <m.div variants={fadeUp} className="col-span-2 space-y-5">
            <BrandMark />
            <p className="max-w-sm text-pretty text-gray-600 dark:text-gray-400">
              Food from your favourite restaurants, delivered to your door.
            </p>

            {env.contactEmail && (
              <a
                href={`mailto:${env.contactEmail}`}
                className={cn('inline-flex min-h-10 items-center gap-3 rounded-md text-gray-600 transition-colors hover:text-orange-700 dark:text-gray-400 dark:hover:text-orange-300', focusRing)}
              >
                <Mail className="h-4 w-4 shrink-0 text-orange-600 dark:text-orange-400" aria-hidden="true" />
                <span className="break-all">{env.contactEmail}</span>
              </a>
            )}
          </m.div>

          {footerLinks.map(section => (
            <m.nav key={section.title} variants={fadeUp} aria-label={section.title}>
              <h3 className="mb-3 font-semibold text-gray-900 dark:text-gray-100">{section.title}</h3>
              <ul className="space-y-0.5">
                {section.links.map(link => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className={cn(
                        'inline-flex min-h-10 items-center rounded-md text-sm transition-colors duration-200',
                        'text-gray-600 hover:text-orange-700 dark:text-gray-400 dark:hover:text-orange-300',
                        focusRing
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </m.nav>
          ))}
        </div>

        <m.div
          variants={fadeUp}
          className="border-t border-gray-200 pt-6 text-center text-sm text-gray-600 dark:border-gray-800 dark:text-gray-400"
        >
          <p>© {new Date().getFullYear()} · Demo project, not affiliated with talabat</p>
        </m.div>
      </m.div>
    </footer>
  )
}
