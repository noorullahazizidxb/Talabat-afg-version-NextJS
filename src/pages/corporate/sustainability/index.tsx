import React from 'react'
import Head from 'next/head'
import Footer from '@/components/Footer'
import CorporateNavbar from '@/components/navbar/CorporateNavbar'
import { m } from 'framer-motion'
import Image from 'next/image'

export default function SustainabilityPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-orange-50 dark:bg-gray-950">
      <Head>
        <title>Sustainability — Talabat</title>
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
                Small actions
                <br />
                <span className="text-lime-300">Big impact</span>
              </m.h1>
              <m.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl mb-6"
              >
                Sustainability at talabat is about making responsible choices that create positive change for our planet and communities.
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
                  src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=500&auto=format&fit=crop" 
                  alt="Sustainability" 
                  width={500} 
                  height={400}
                  className="w-full h-auto"
                />
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Our Commitment Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto mb-16">
            <m.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-3xl font-bold text-center text-gray-800 dark:text-gray-100 mb-6"
            >
              Sustainability at talabat
            </m.h2>
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-gray-600 dark:text-gray-300 mb-4 text-center"
            >
              At talabat, we’re committed to making a positive impact on the environment and the communities we serve. We believe that even small actions can create significant change when we work together.
            </m.p>
            <m.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-lg text-gray-600 dark:text-gray-300 text-center"
            >
              Our sustainability strategy focuses on reducing our carbon footprint, minimizing waste, supporting local communities, and promoting responsible consumption.
            </m.p>
          </div>
          
          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-orange-300 z-0"></div>
            
            <div className="relative z-10 space-y-24">
              <m.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex flex-col md:flex-row items-center"
              >
                <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">Our Sustainability Journey</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Making deliveries more sustainable starts with small steps, like using less plastic in packaging and planning shorter routes.
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    The same thinking applies from the office to the last mile of a delivery.
                  </p>
                </div>
                <div className="md:w-1/2">
                  <div className="rounded-xl overflow-hidden shadow-md">
                    <Image 
                      src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=500&auto=format&fit=crop" 
                      alt="Sustainability journey" 
                      width={600} 
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              </m.div>
              
              <m.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="flex flex-col md:flex-row-reverse items-center"
              >
                <div className="md:w-1/2 mb-8 md:mb-0 md:pl-12">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">Our Goals</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4">
                    Lower emissions, less single-use plastic and packaging that can be recycled or composted.
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    We also want to support local communities through various initiatives, including food donation programs and partnerships with local environmental organizations.
                  </p>
                </div>
                <div className="md:w-1/2">
                  <div className="rounded-xl overflow-hidden shadow-md">
                    <Image 
                      src="https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?q=80&w=500&auto=format&fit=crop" 
                      alt="Sustainability goals" 
                      width={600} 
                      height={400}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Impact Section */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <m.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-center text-gray-800 dark:text-gray-100 mb-16"
          >
            <span className="text-orange-700 dark:text-orange-300">CREATING POSITIVE</span>
            <br />
            <span className="text-lime-700 dark:text-lime-400">IMPACT</span>
          </m.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <m.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-orange-700 rounded-xl p-8 text-white"
            >
              <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-700 dark:text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Creating cleaner cities with sustainable delivery</h3>
              <p className="mb-6">
                Electric vehicles and bicycles in urban areas would cut emissions and noise.
              </p>
            </m.div>
            
            <m.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-orange-700 rounded-xl p-8 text-white"
            >
              <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-700 dark:text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 6v2m3-2v2m3-2v2M9 3h.01M12 3h.01M15 3h.01M21 21v-7a2 2 0 00-2-2H5a2 2 0 00-2 2v7h18zm-3-9v-2a2 2 0 00-2-2H8a2 2 0 00-2 2v2h12z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Contributing to circular economy</h3>
              <p className="mb-6">
                Better packaging, food donation and composting keep waste out of landfill.
              </p>
            </m.div>
            
            <m.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-orange-700 rounded-xl p-8 text-white"
            >
              <div className="w-16 h-16 bg-white dark:bg-gray-900 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-orange-700 dark:text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-4">Reducing our carbon footprint</h3>
              <p className="mb-6">
                Shorter routes and renewable energy lower the footprint of each order.
              </p>
            </m.div>
          </div>
        </div>
      </section>
      
      {/* Electric Vehicles Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-8 md:mb-0">
              <m.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="rounded-xl overflow-hidden"
              >
                <Image 
                  src="https://images.unsplash.com/photo-1593941707882-a5bba14938c7?q=80&w=500&auto=format&fit=crop" 
                  alt="Electric delivery vehicles" 
                  width={600} 
                  height={400}
                  className="w-full h-auto"
                />
              </m.div>
            </div>
            <div className="md:w-1/2 md:pl-12">
              <m.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Electrifying Our Fleet</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  Electric vehicles and bicycles can make city deliveries cleaner and quieter.
                </p>
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      </main>

      <Footer />
    </div>
  )
}
