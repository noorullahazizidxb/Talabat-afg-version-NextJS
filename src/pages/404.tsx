import Head from 'next/head'
import Link from 'next/link'
import { MapPinOff } from 'lucide-react'
import Layout from '@/components/Layout'
import { EmptyState } from '@/components/ui/Status'
import { primaryButton } from '@/utils/ui'

export default function NotFoundPage() {
  return (
    <Layout>
      <Head>
        <title>Page not found — Talabat</title>
      </Head>
      <div className="mx-auto max-w-2xl">
        <EmptyState as="h1" icon={MapPinOff} title="Page not found" action={<Link href="/" className={primaryButton}>Go home</Link>}>
          That address doesn’t exist.
        </EmptyState>
      </div>
    </Layout>
  )
}
