import React from 'react'
import Head from 'next/head'
import Footer from '@/components/Footer'
import CorporateNavbar from '@/components/navbar/CorporateNavbar'
import { m } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useTheme, cn } from '@/utils/theme'
import { useHydrated } from '@/hooks/useHydrated'

export default function CorporatePage() {
  const { resolvedTheme } = useTheme()
  const hydrated = useHydrated()
  const isDark = hydrated && resolvedTheme === 'dark'
  return (
    <div className={cn(
      "min-h-screen transition-colors duration-200",
      isDark ? "bg-gray-900 text-white" : "bg-orange-50 dark:bg-gray-950 text-gray-900"
    )}>
      <Head>
        <title>Corporate — Talabat</title>
      </Head>
      <CorporateNavbar />
      <main id="main-content" tabIndex={-1}>
      
      {/* Hero Section */}
      <section className={cn(
        "text-white py-16 transition-colors duration-200",
        isDark ? "bg-orange-900" : "bg-orange-700"
      )}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <m.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold mb-4"
              >
                Driven?
                <br />
                <span className={cn(
                  isDark ? "text-lime-400" : "text-lime-300"
                )}>So Are We.</span>
              </m.h1>
              <m.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg mb-6"
              >
                Be part of a company that delivers. We’re not just a food delivery app - we’re on a mission to transform how people experience food.
              </m.p>
            </div>
            <div className="md:w-1/2">
              <m.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="relative rounded-3xl overflow-hidden border-4 border-white"
              >
                <Image 
                  src="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?q=80&w=500&auto=format&fit=crop" 
                  alt="Driven professional" 
                  width={500} 
                  height={400}
                  className="w-full h-auto"
                />
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Team Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <m.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className={cn(
                "rounded-3xl overflow-hidden transition-colors duration-200",
                isDark ? "bg-orange-800" : "bg-orange-300"
              )}
            >
              <Image 
                src="https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=500&auto=format&fit=crop" 
                alt="Team collaboration" 
                width={600} 
                height={400}
                className="w-full h-auto"
              />
            </m.div>
            <m.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className={cn(
                "rounded-3xl overflow-hidden transition-colors duration-200",
                isDark ? "bg-orange-700" : "bg-orange-200"
              )}
            >
              <Image 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=500&auto=format&fit=crop" 
                alt="Team meeting" 
                width={600} 
                height={400}
                className="w-full h-auto"
              />
            </m.div>
          </div>
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <m.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className={cn(
                "text-3xl font-bold mb-6 transition-colors duration-200",
                isDark ? "text-gray-100" : "text-gray-800 dark:text-gray-100"
              )}
            >
              Big Dreams, Real Impact, and a Place to Grow
            </m.h2>
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-gray-600 dark:text-gray-300 mb-4"
            >
              We’re not just a food delivery platform - we’re a tech company on a mission to transform how people experience food. Join our team of passionate innovators who are making a difference every day.
            </m.p>
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className={cn(
                "transition-colors duration-200",
                isDark ? "text-gray-300" : "text-gray-600 dark:text-gray-300"
              )}
            >
              At Talabat, we’re committed to creating an inclusive workplace where diverse talents thrive and grow. We offer competitive benefits, growth opportunities, and a vibrant culture that celebrates innovation.
            </m.p>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-12 mb-12">
        <div className="container mx-auto px-4">
          <m.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className={cn(
              "rounded-xl p-12 text-center text-white transition-colors duration-200",
              isDark ? "bg-orange-900" : "bg-orange-700"
            )}
          >
            <h2 className="text-4xl font-bold mb-4">
              READY TO MAKE
              <br />
              <span className={cn(
                isDark ? "text-lime-400" : "text-lime-300"
              )}>MOVES</span>
              <br />
              TOGETHER?
            </h2>
            <Link href="/corporate/careers" className={cn("inline-block ", 
                "mt-6 px-6 py-3 rounded-full font-bold transition-colors",
                isDark 
                  ? "bg-lime-400 text-orange-900 hover:bg-lime-500" 
                  : "bg-lime-300 text-orange-800 hover:bg-lime-400"
              )}>
                See our careers
              </Link>
          </m.div>
        </div>
      </section>
      
      </main>

      <Footer />
    </div>
  )
}
