'use client'

import type { MenuItem } from '@/lib/types'
import MenuCard from './MenuCard'

interface MenuSectionProps {
  title: string
  items: MenuItem[]
  onAddToCart: (item: MenuItem) => void
}

export default function MenuSection({ title, items, onAddToCart }: MenuSectionProps) {
  if (items.length === 0) return null

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        <div className="flex-1 h-px bg-gradient-to-r from-brand-300 to-transparent" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <MenuCard key={item.id} item={item} onAddToCart={onAddToCart} />
        ))}
      </div>
    </section>
  )
}
