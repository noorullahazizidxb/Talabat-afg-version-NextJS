import type { GetStaticPaths, GetStaticProps } from 'next'
import { Heart, Pill, Store, type LucideIcon } from 'lucide-react'
import ComingSoon from '@/components/ComingSoon'

const categories: Record<string, { title: string; icon: LucideIcon }> = {
  medicine: { title: 'Medicine delivery', icon: Pill },
  donations: { title: 'Donations', icon: Heart },
  mart: { title: 'Talabat Mart', icon: Store },
}

export const getStaticPaths: GetStaticPaths = () => ({
  paths: Object.keys(categories).map(slug => ({ params: { slug } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<{ slug: string }> = ({ params }) => ({
  props: { slug: String(params?.slug) },
})

export default function CategoryPage({ slug }: { slug: string }) {
  return <ComingSoon {...categories[slug]} />
}
