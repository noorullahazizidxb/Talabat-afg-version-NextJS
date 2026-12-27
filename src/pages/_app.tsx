import type { AppProps } from 'next/app'
import Head from 'next/head'
import dynamic from 'next/dynamic'
import localFont from 'next/font/local'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { LazyMotion, MotionConfig } from 'framer-motion'
import '../styles/globals.css'
import ErrorBoundary from '@/components/ErrorBoundary'
import RouteProgress from '@/components/RouteProgress'
import { SkipLink } from '@/components/ui/SkipLink'
import { useAuthStore } from '@/store/authStore'
import { useCartUi } from '@/store/cartUiStore'
import { useCrossTabSync } from '@/hooks/useCrossTabSync'
import { ThemeTokensProvider } from '@/theme/ThemeTokensProvider'

// Served from the app itself, so builds and visitors don't depend on Google Fonts.
const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
})

const loadMotionFeatures = () => import('@/utils/motionFeatures').then(module => module.default)

const CartDrawer = dynamic(() => import('@/components/cart/CartDrawer'), { ssr: false })

/** Loads the drawer the first time it is opened, then keeps it so it can animate out. */
function LazyCartDrawer() {
  const isOpen = useCartUi(state => state.isOpen)
  const [wanted, setWanted] = useState(false)
  if (isOpen && !wanted) setWanted(true)
  return wanted ? <CartDrawer /> : null
}

export default function MyApp({ Component, pageProps }: AppProps) {
  const init = useAuthStore(state => state.init)
  const { asPath } = useRouter()

  useEffect(() => {
    void init()
  }, [init])
  useCrossTabSync()

  return (
    <ThemeTokensProvider>
      <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {/* Pages with their own description use the same key to replace this one. */}
          <meta key="description" name="description" content="Order food from local restaurants and pay in cash at the door. A demo project." />
        </Head>
        {/* On :root so dialogs rendered in portals get the font too. */}
        <style jsx global>{`
          :root {
            --font-inter: ${inter.style.fontFamily};
          }
        `}</style>
        <SkipLink targetId="main-content" />
        <RouteProgress />
        <ErrorBoundary resetKey={asPath}>
          <Component {...pageProps} />
        </ErrorBoundary>
        <LazyCartDrawer />
      </MotionConfig>
      </LazyMotion>
    </ThemeTokensProvider>
  )
}
