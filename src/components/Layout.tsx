import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'
import { cn } from '@/utils/theme'

/** Shared shell for the ordering pages: header, one `main` landmark, footer. */
export default function Layout({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--theme-background)] text-[var(--theme-text)]">
      <Header />
      <main id="main-content" tabIndex={-1} className={cn('container mx-auto flex-1 px-4 py-8 outline-none', className)}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
