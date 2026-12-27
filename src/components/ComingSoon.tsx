import type { LucideIcon } from 'lucide-react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from './Layout'
import { EmptyState } from './ui/Status'
import { primaryButton } from '@/utils/ui'

/** Honest placeholder for services that can't be ordered yet. */
export default function ComingSoon({ title, icon }: { title: string; icon: LucideIcon }) {
  return (
    <Layout>
      <Head>
        <title>{`${title} — Talabat`}</title>
      </Head>
      <div className="mx-auto max-w-2xl">
        <EmptyState
          as="h1"
          icon={icon}
          title={`${title} is coming soon`}
          action={
            <Link href="/restaurants" className={primaryButton}>
              Order food instead
            </Link>
          }
        >
          You can’t order this on talabat yet. Restaurants are open for orders today.
        </EmptyState>
      </div>
    </Layout>
  )
}
