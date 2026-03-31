'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { MenuItem, CartItem, Category } from '@/lib/types'
import { CATEGORIES } from '@/lib/types'
import Navbar from '@/components/public/Navbar'
import HeroSection from '@/components/public/HeroSection'
import MenuSection from '@/components/public/MenuSection'
import Cart from '@/components/public/Cart'

const RESTAURANT_NAME =
  process.env.NEXT_PUBLIC_RESTAURANT_NAME ?? 'Restaurante Sabor & Arte'

export default function HomePage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  const fetchMenu = useCallback(async () => {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: true })

    if (!error && data) setMenuItems(data as MenuItem[])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchMenu()

    // Real-time updates
    const channel = supabase
      .channel('menu_public')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        () => fetchMenu()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchMenu, supabase])

  const addToCart = (item: MenuItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      return [...prev, { ...item, quantity: 1 }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((i) => i.id !== id))
    } else {
      setCartItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity } : i))
      )
    }
  }

  const removeItem = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id))
  }

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0)

  const itemsByCategory = (category: Category) =>
    menuItems.filter((item) => item.category === category)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        restaurantName={RESTAURANT_NAME}
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
      />

      <HeroSection restaurantName={RESTAURANT_NAME} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-12 h-12 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500">Carregando cardápio…</p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-24 text-gray-400">
            <p className="text-4xl mb-4">🍽️</p>
            <p className="text-lg">Cardápio em breve!</p>
          </div>
        ) : (
          <>
            {/* Category nav */}
            <nav className="flex flex-wrap gap-2 mb-10" aria-label="Categorias do cardápio">
              {CATEGORIES.map(({ value, label }) => {
                const count = itemsByCategory(value).length
                if (count === 0) return null
                return (
                  <a
                    key={value}
                    href={`#${value}`}
                    className="px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-medium text-gray-700 hover:bg-brand-50 hover:border-brand-300 hover:text-brand-700 transition-colors"
                  >
                    {label}
                    <span className="ml-1.5 text-xs text-gray-400">({count})</span>
                  </a>
                )
              })}
            </nav>

            {CATEGORIES.map(({ value, label }) => (
              <div key={value} id={value}>
                <MenuSection
                  title={label}
                  items={itemsByCategory(value)}
                  onAddToCart={addToCart}
                />
              </div>
            ))}
          </>
        )}
      </main>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} {RESTAURANT_NAME}. Feito com ❤️</p>
      </footer>

      {cartOpen && (
        <Cart
          items={cartItems}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onClose={() => setCartOpen(false)}
        />
      )}
    </div>
  )
}
