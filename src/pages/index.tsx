import LocationSearch from '@/components/LocationSearch'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import MainNavbar from '@/components/navbar/MainNavbar'
import Head from 'next/head'
import Link from 'next/link'
import BrandMark from '@/components/BrandMark'
import { useAuthStore } from '@/store/authStore'
import { m } from 'framer-motion'
import { ShoppingBag, ShoppingCart, Flower, Pill, Heart, UserPlus, UserRound } from 'lucide-react'
import Footer from '@/components/Footer'
import SectionCard, { type SectionCardProps } from '@/components/SectionCard'
import { press, revealViewport, staggerContainer } from '@/utils/motion'

// The dialog and its form load the first time it is asked for.
const AuthModal = dynamic(() => import('@/components/AuthModal'), { ssr: false })

interface CategoryCard extends SectionCardProps {
  id: string
}

const categoryCards: CategoryCard[] = [
  {
    id: 'food',
    title: 'Order food',
    description: 'Order from your favourite restaurants and pay in cash at the door.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=60&w=640&auto=format&fit=crop',
    icon: ShoppingBag,
    href: '/restaurants',
    buttonText: 'Order now'
  },
  { id: 'groceries', title: 'Groceries', description: 'Everyday shopping from local stores.', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=60&w=640&auto=format&fit=crop', icon: ShoppingCart, href: '/grocery', buttonText: '', soon: true },
  { id: 'flowers', title: 'Flowers', description: 'Bouquets for the people you love.', image: 'https://images.unsplash.com/photo-1508610048659-a06b669e3321?q=60&w=640&auto=format&fit=crop', icon: Flower, href: '/flowers', buttonText: '', soon: true },
  { id: 'medicine', title: 'Medicine', description: 'Pharmacy items brought to your door.', image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=60&w=640&auto=format&fit=crop', icon: Pill, href: '/catagory/medicine', buttonText: '', soon: true },
  { id: 'donations', title: 'Donations', description: 'Help those in need.', image: 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=60&w=640&auto=format&fit=crop', icon: Heart, href: '/catagory/donations', buttonText: '', soon: true },
  { id: 'mart', title: 'talabat mart', description: 'Everyday essentials from talabat mart.', image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=60&w=640&auto=format&fit=crop', icon: ShoppingBag, href: '/catagory/mart', buttonText: '', soon: true }
];

export default function Home() {
  const [authOpen, setAuthOpen] = useState(false)
  const [authWanted, setAuthWanted] = useState(false)
  const status = useAuthStore(state => state.status)
  const heroButton =
    'mt-6 inline-flex h-11 min-w-48 items-center justify-center gap-2 rounded-full border border-white/80 px-5 font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

  return (
    <>
    <Head>
      <title>Talabat — Food delivery</title>
    </Head>
    <div className="min-h-screen bg-orange-50 text-gray-900 transition-colors duration-200 dark:bg-gray-900 dark:text-white">
      <MainNavbar />

      <main id="main-content" tabIndex={-1}>
      <section
        aria-labelledby="home-hero-title"
        className="relative isolate overflow-hidden bg-orange-700 py-14 text-white transition-colors duration-200 md:py-20 dark:bg-orange-900"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.22),transparent_45%),radial-gradient(circle_at_85%_90%,rgba(124,45,18,0.45),transparent_50%)]"
        />
        <div className="container mx-auto px-4">
          <div className="mx-auto flex max-w-3xl flex-col items-center justify-center text-center">
            <BrandMark variant="onBrand" className="mb-8 text-3xl sm:text-4xl" />

            <h1
              id="home-hero-title"
              className="mb-4 text-balance text-4xl font-extrabold tracking-tight text-white md:text-6xl"
            >
              Welcome to talabat
            </h1>

            <p className="mb-8 text-pretty text-lg text-white/90 md:text-xl">
              Food from your favourite restaurants, delivered to your door
            </p>

            <div className="w-full max-w-xl">
              <LocationSearch />
            </div>

            {status === 'loading' ? (
              // Holds the space, so nothing moves when the session check finishes.
              <span className={heroButton + ' invisible'} aria-hidden="true" />
            ) : status === 'authenticated' ? (
              <Link href="/account" className={heroButton}>
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Your account
              </Link>
            ) : (
              <m.button {...press} type="button" onClick={() => { setAuthWanted(true); setAuthOpen(true) }} className={heroButton}>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Login or Signup
              </m.button>
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="home-categories-title"
        className="bg-white py-12 transition-colors duration-200 md:py-16 dark:bg-gray-800"
      >
        <div className="container mx-auto px-4">
          <h2
            id="home-categories-title"
            className="mb-8 text-balance text-2xl font-bold tracking-tight text-gray-900 md:text-3xl dark:text-gray-100"
          >
            What can we bring you today?
          </h2>
          <m.ul
            initial="hidden"
            whileInView="visible"
            viewport={revealViewport}
            variants={staggerContainer(0.07)}
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {categoryCards.map(({ id, ...card }, index) => (
              <SectionCard key={id} {...card} priority={index === 0} />
            ))}
          </m.ul>
        </div>
      </section>

      </main>

      {authWanted && <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />}
    </div>
    <Footer/>
  </>
  )
}
