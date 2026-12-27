import React from 'react'
import Head from 'next/head'
import Footer from '@/components/Footer'
import BrandMark from '@/components/BrandMark'
import { env } from '@/config/env'
import CorporateNavbar from '@/components/navbar/CorporateNavbar'
import { m } from 'framer-motion'
import Link from 'next/link'
import { useTheme, cn } from '@/utils/theme'
import { useHydrated } from '@/hooks/useHydrated'

export default function CareersPage() {
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated()
  const isDark = hydrated && resolvedTheme === 'dark';
  return (
    <div className={cn(
      "min-h-screen transition-colors duration-200",
      isDark ? "bg-gray-900 text-white" : "bg-orange-50 dark:bg-gray-950 text-gray-900"
    )}>
      <Head>
        <title>Careers — Talabat</title>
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
                <div className="grid h-56 place-items-center bg-orange-800">
                  <BrandMark variant="onBrand" className="text-4xl sm:text-4xl" />
                </div>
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
              <div className="grid h-48 place-items-center bg-orange-700">
                <BrandMark variant="onBrand" />
              </div>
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
              <div className="grid h-48 place-items-center bg-orange-800">
                <BrandMark variant="onBrand" />
              </div>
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
              className={cn(
                "mb-4 transition-colors duration-200",
                isDark ? "text-gray-300" : "text-gray-600 dark:text-gray-300"
              )}
            >
              We’re not just a food delivery platform - we’re a tech company that’s revolutionizing how people experience food. Join a team that cares about getting food to people well.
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
            {env.contactEmail ? (
              <Link href={`mailto:${env.contactEmail}?subject=Open%20roles`} className={cn("inline-block ", 
                "mt-6 px-6 py-3 rounded-full font-bold transition-colors",
                isDark 
                  ? "bg-lime-400 text-orange-900 hover:bg-lime-500" 
                  : "bg-lime-300 text-orange-800 hover:bg-lime-400"
              )}>
                Ask about open roles
              </Link>
              ) : (
                <p className="mt-6 font-semibold">We aren’t taking applications yet.</p>
              )}
          </m.div>
        </div>
      </section>
      
      </main>

      <Footer />
    </div>
  )
}
