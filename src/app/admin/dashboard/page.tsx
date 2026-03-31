'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { UtensilsCrossed, ShoppingBag, LogOut, Menu, X } from 'lucide-react'
import MenuItemsTable from '@/components/admin/MenuItemsTable'
import OrdersList from '@/components/admin/OrdersList'

type Tab = 'menu' | 'orders'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('menu')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin')
    router.refresh()
  }

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'menu', label: 'Cardápio', icon: UtensilsCrossed },
    { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar / Topbar */}
      <header className="bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">🍽️</span>
            </div>
            <span className="font-bold text-gray-900">Admin</span>
          </div>

          {/* Desktop Tabs */}
          <nav className="hidden sm:flex items-center gap-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === id
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="/"
              className="hidden sm:block text-sm text-gray-400 hover:text-gray-600 transition-colors"
            >
              Ver cardápio
            </a>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sair</span>
            </button>
            {/* Mobile menu toggle */}
            <button
              className="sm:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-gray-100 p-3 space-y-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { setActiveTab(id); setMobileMenuOpen(false) }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === id ? 'bg-brand-50 text-brand-700' : 'text-gray-600'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
            <a href="/" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-400">
              Ver cardápio público
            </a>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {activeTab === 'menu' ? 'Gerenciar Cardápio' : 'Pedidos Recebidos'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {activeTab === 'menu'
              ? 'Crie, edite e gerencie os itens do cardápio.'
              : 'Visualize e acompanhe os pedidos em tempo real.'}
          </p>
        </div>

        {activeTab === 'menu' ? <MenuItemsTable /> : <OrdersList />}
      </main>
    </div>
  )
}
