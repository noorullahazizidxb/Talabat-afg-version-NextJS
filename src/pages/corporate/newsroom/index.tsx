import React from 'react'
import Head from 'next/head'
import Footer from '@/components/Footer'
import CorporateNavbar from '@/components/navbar/CorporateNavbar'
import { m } from 'framer-motion'
import Image from 'next/image'
import BrandMark from '@/components/BrandMark'
import { env } from '@/config/env'

export default function NewsroomPage() {
  return (
    <div className="min-h-screen bg-orange-50 dark:bg-gray-950">
      <Head>
        <title>Newsroom — Talabat</title>
      </Head>
      <CorporateNavbar />
      <main id="main-content" tabIndex={-1}>
      
      {/* Hero Section */}
      <section className="bg-orange-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <m.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-4xl md:text-5xl font-bold mb-4"
              >
                Making headlines
                <br />
                <span className="text-lime-300">that matter</span>
              </m.h1>
              <m.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl mb-6"
              >
                News, updates and stories.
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
                  src="https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?q=80&w=500&auto=format&fit=crop" 
                  alt="Newsroom" 
                  width={500} 
                  height={400}
                  className="w-full h-auto"
                />
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      {/* News */}
      <section className="py-12 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">No news yet</h2>
          <p className="text-gray-600 dark:text-gray-300">Announcements will appear here.</p>
        </div>
      </section>
      
      {/* Press Kit Section */}
      <section className="py-16 bg-orange-100 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">Press Kit</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Logos and colours used on this demo.
              </p>
              {env.contactEmail && (
              <a href={`mailto:${env.contactEmail}?subject=Press%20kit`} className="bg-orange-700 hover:bg-orange-800 text-white px-6 py-3 rounded-md font-medium transition-colors inline-flex items-center">
                Request the press kit
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </a>
              )}
            </div>
            <div className="md:w-1/2">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md">
                  <div className="grid h-20 place-items-center">
                    <BrandMark />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Primary Logo</p>
                </div>
                <div className="bg-orange-700 p-4 rounded-lg shadow-md">
                  <div className="grid h-20 place-items-center">
                    <BrandMark variant="onBrand" />
                  </div>
                  <p className="text-sm text-white mt-2">White Logo</p>
                </div>
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md">
                  <div className="h-16 bg-orange-700 rounded"></div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Brand Colors</p>
                </div>
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md">
                  <div className="font-bold text-lg">Aa Bb Cc</div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Typography</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Media Contacts */}
      {env.contactEmail && (
        <section className="py-16 bg-white dark:bg-gray-900">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-3">Media contact</h2>
            <a href={`mailto:${env.contactEmail}`} className="inline-flex min-h-10 items-center font-medium text-orange-700 dark:text-orange-300 break-all">
              {env.contactEmail}
            </a>
          </div>
        </section>
      )}
      
      </main>

      <Footer />
    </div>
  )
}
