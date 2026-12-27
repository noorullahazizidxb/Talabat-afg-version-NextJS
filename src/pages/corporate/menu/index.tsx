import React from 'react'
import Head from 'next/head'
import Footer from '@/components/Footer'
import CorporateNavbar from '@/components/navbar/CorporateNavbar'
import { m } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { formatPrice } from '@/utils/pricing'

// Sample menu categories and items
const menuCategories = [
  {
    id: 'popular',
    name: 'Popular Items',
    items: [
      {
        id: 'burger1',
        name: 'Classic Cheeseburger',
        description: 'Juicy beef patty with cheese, lettuce, tomato, and our special sauce',
        price: 8.99,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'pizza1',
        name: 'Margherita Pizza',
        description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil',
        price: 12.99,
        image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'salad1',
        name: 'Mediterranean Salad',
        description: 'Fresh greens with feta, olives, tomatoes, and our house dressing',
        price: 7.99,
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=500&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'mains',
    name: 'Main Courses',
    items: [
      {
        id: 'steak1',
        name: 'Grilled Ribeye Steak',
        description: 'Prime cut ribeye grilled to perfection with roasted vegetables',
        price: 24.99,
        image: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'pasta1',
        name: 'Creamy Alfredo Pasta',
        description: 'Fettuccine pasta in a rich and creamy Alfredo sauce with grilled chicken',
        price: 14.99,
        image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023882a?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'fish1',
        name: 'Grilled Salmon',
        description: 'Fresh salmon fillet grilled with herbs and served with seasonal vegetables',
        price: 18.99,
        image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=500&auto=format&fit=crop'
      }
    ]
  },
  {
    id: 'desserts',
    name: 'Desserts',
    items: [
      {
        id: 'cake1',
        name: 'Chocolate Lava Cake',
        description: 'Warm chocolate cake with a molten center, served with vanilla ice cream',
        price: 6.99,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'tiramisu1',
        name: 'Classic Tiramisu',
        description: 'Italian dessert made with layers of coffee-soaked ladyfingers and mascarpone cream',
        price: 7.99,
        image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=500&auto=format&fit=crop'
      },
      {
        id: 'cheesecake1',
        name: 'New York Cheesecake',
        description: 'Creamy cheesecake with a graham cracker crust, topped with fresh berries',
        price: 8.99,
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=500&auto=format&fit=crop'
      }
    ]
  }
];

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = React.useState('popular');

  return (
    <div className="min-h-screen bg-orange-50 dark:bg-gray-950">
      <Head>
        <title>Our menu — Talabat</title>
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
                Our Menu
              </m.h1>
              <m.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl mb-6"
              >
                Discover our delicious offerings, crafted with care and delivered with love.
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
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=500&auto=format&fit=crop" 
                  alt="Delicious food" 
                  width={500} 
                  height={400}
                  className="w-full h-auto"
                />
              </m.div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Menu Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {menuCategories.map((category) => (
              <m.button
                key={category.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(category.id)}
                className={`px-6 py-3 rounded-full font-medium transition-colors ${
                  activeCategory === category.id
                    ? 'bg-orange-700 text-white'
                    : 'bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 hover:bg-orange-100 dark:hover:bg-gray-800'
                }`}
              >
                {category.name}
              </m.button>
            ))}
          </div>
          
          {/* Menu Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {menuCategories
              .find((cat) => cat.id === activeCategory)
              ?.items.map((item, index) => (
                <m.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="h-48 relative">
                    <Image 
                      src={item.image} 
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{item.name}</h3>
                      <span className="text-orange-700 dark:text-orange-300 font-bold">{formatPrice(item.price)}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">{item.description}</p>
                    
                    <Link href="/restaurants" className="block w-full bg-orange-700 hover:bg-orange-800 text-white text-center py-2 rounded-md font-medium transition-colors">
                      Order on talabat
                    </Link>
                  </div>
                </m.div>
              ))}
          </div>
        </div>
      </section>
      
      </main>

      <Footer />
    </div>
  )
}
