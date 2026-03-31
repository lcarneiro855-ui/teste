'use client'

import { ShoppingBag } from 'lucide-react'

interface NavbarProps {
  restaurantName: string
  cartCount: number
  onCartOpen: () => void
}

export default function Navbar({ restaurantName, cartCount, onCartOpen }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍽️</span>
          <span className="font-bold text-xl text-gray-900">{restaurantName}</span>
        </div>

        <button
          onClick={onCartOpen}
          className="relative flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2 rounded-xl transition-colors duration-200"
          aria-label="Abrir carrinho"
        >
          <ShoppingBag size={18} />
          <span className="hidden sm:inline">Pedido</span>
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {cartCount > 9 ? '9+' : cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
