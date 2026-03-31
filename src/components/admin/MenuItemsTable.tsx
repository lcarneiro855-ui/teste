'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { MenuItem, Category } from '@/lib/types'
import { CATEGORIES } from '@/lib/types'
import MenuItemRow from './MenuItemRow'
import MenuItemForm from './MenuItemForm'

export default function MenuItemsTable() {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<MenuItem | null>(null)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all')

  const supabase = createClient()

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .order('category', { ascending: true })
      .order('created_at', { ascending: true })
    if (data) setItems(data as MenuItem[])
    setLoading(false)
  }, [supabase])

  useEffect(() => { fetchItems() }, [fetchItems])

  const filtered = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const openCreate = () => { setEditItem(null); setShowForm(true) }
  const openEdit = (item: MenuItem) => { setEditItem(item); setShowForm(true) }
  const closeForm = () => { setShowForm(false); setEditItem(null) }
  const handleSuccess = () => { closeForm(); fetchItems() }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nome ou descrição…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value as Category | 'all')}
          className="input-field sm:w-52"
        >
          <option value="all">Todas as categorias</option>
          {CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button onClick={fetchItems} className="btn-secondary px-3" title="Atualizar">
          <RefreshCw size={16} />
        </button>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <Plus size={16} />
          Novo Item
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
            <RefreshCw size={20} className="animate-spin" />
            Carregando itens…
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🍽️</p>
            <p>{search || filterCategory !== 'all' ? 'Nenhum item encontrado.' : 'Nenhum item cadastrado ainda.'}</p>
            {!search && filterCategory === 'all' && (
              <button onClick={openCreate} className="btn-primary mt-4">
                Criar primeiro item
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Foto</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nome</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Preço</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ativo</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((item) => (
                  <MenuItemRow
                    key={item.id}
                    item={item}
                    onEdit={openEdit}
                    onDeleted={fetchItems}
                    onToggled={fetchItems}
                  />
                ))}
              </tbody>
            </table>
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 text-sm text-gray-400">
              {filtered.length} {filtered.length === 1 ? 'item' : 'itens'}
              {(search || filterCategory !== 'all') && ` encontrado${filtered.length !== 1 ? 's' : ''}`}
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <MenuItemForm
          item={editItem}
          onSuccess={handleSuccess}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}
