/** Sample content, shown only when no backend is configured and always labelled as such. */
import type { ApiMenuCategory, ApiRestaurant } from '@/utils/schemas'

const demo = (
  id: string,
  name: string,
  slug: string,
  area: string,
  cuisines: string[],
  rest: Pick<ApiRestaurant, 'rating' | 'reviewCount' | 'estimatedDeliveryTime' | 'deliveryFee' | 'minOrderAmount'>
): ApiRestaurant => ({
  id,
  name,
  slug,
  isOpen: true,
  preparationTime: 15,
  address: area,
  acceptsCash: true,
  cuisines: cuisines.map(cuisine => ({ id: cuisine, name: cuisine, slug: cuisine.toLowerCase() })),
  area: { id: area, name: area, slug: area.toLowerCase().replace(/ /g, '-'), city: 'Dubai' },
  ...rest,
})

export const DEMO_RESTAURANTS: ApiRestaurant[] = [
  demo('demo-1', 'Vegan Burger', 'vegan-burger', 'Al Barsha', ['Burgers', 'Healthy'], { rating: 4.8, reviewCount: 132, estimatedDeliveryTime: 47, deliveryFee: 0, minOrderAmount: 20 }),
  demo('demo-2', 'Japanese Talk', 'japanese-talk', 'Dubai Marina', ['Japanese', 'Seafood'], { rating: 4.9, reviewCount: 512, estimatedDeliveryTime: 28, deliveryFee: 8, minOrderAmount: 60 }),
  demo('demo-3', 'Oregano', 'oregano', 'Jumeirah', ['Italian', 'Pizza'], { rating: 4.5, reviewCount: 245, estimatedDeliveryTime: 37, deliveryFee: 0, minOrderAmount: 30 }),
  demo('demo-4', 'Spicy House', 'spicy-house', 'Business Bay', ['Indian'], { rating: 4.7, reviewCount: 189, estimatedDeliveryTime: 32, deliveryFee: 5, minOrderAmount: 25 }),
  demo('demo-5', 'Arz Lebanon', 'arz-lebanon', 'Downtown Dubai', ['Lebanese', 'Arabic'], { rating: 4.7, reviewCount: 328, estimatedDeliveryTime: 35, deliveryFee: 5, minOrderAmount: 40 }),
  demo('demo-6', 'Thai Wok', 'thai-wok', 'Bur Dubai', ['Thai'], { rating: 4.6, reviewCount: 178, estimatedDeliveryTime: 35, deliveryFee: 7, minOrderAmount: 40 }),
]

const dish = (id: string, name: string, description: string, price: number, extra: Partial<ApiMenuCategory['items'][number]> = {}) => ({
  id,
  name,
  description,
  price,
  isAvailable: true,
  isFeatured: false,
  addons: [],
  ...extra,
})

export const DEMO_MENU: ApiMenuCategory[] = [
  {
    id: 'popular',
    name: 'Popular',
    items: [
      dish('demo-i1', 'Signature Burger', 'Double beef patty, cheddar, caramelised onion', 45, { isFeatured: true }),
      dish('demo-i2', 'Crispy Chicken Sandwich', 'Buttermilk fried chicken, pickles, sriracha mayo', 38),
      dish('demo-i3', 'Truffle Fries', 'Shoestring fries, truffle oil, parmesan, herbs', 25),
    ],
  },
  {
    id: 'mains',
    name: 'Mains',
    items: [
      dish('demo-i4', 'Grilled Salmon', 'Atlantic salmon, lemon butter, seasonal vegetables', 75, { discountPrice: 65 }),
      dish('demo-i5', 'Ribeye Steak 300g', 'Aged ribeye, chimichurri, roasted potatoes', 120),
    ],
  },
]
