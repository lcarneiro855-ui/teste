'use client'

import Image from 'next/image'
import { Pencil, Trash2 } from 'lucide-react'
import type { MenuItem } from '@/lib/types'
import { CATEGORIES } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'

interface MenuItemRowProps {
  item: MenuItem
  onEdit: (item: MenuItem) => void
  onDeleted: () => void
  onToggled: () => void
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

export default function MenuItemRow({ item, onEdit, onDeleted, onToggled }: MenuItemRowProps) {
  const supabase = createClient()

  const categoryLabel = CATEGORIES.find((c) => c.value === item.category)?.label ?? item.category

  const handleToggle = async () => {
    await supabase.from('menu_items').update({ active: !item.active }).eq('id', item.id)
    onToggled()
  }

  const handleDelete = async () => {
    if (!confirm(`Excluir "${item.name}"? Esta ação não pode ser desfeita.`)) return
    await supabase.from('menu_items').delete().eq('id', item.id)
    onDeleted()
  }

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
          {item.image_url ? (
            <Image src={item.image_url} alt={item.name} fill className="object-cover" sizes="56px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl bg-brand-50">
              🍽️
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <p className="font-medium text-gray-900 text-sm">{item.name}</p>
        {item.description && (
          <p className="text-gray-400 text-xs mt-0.5 line-clamp-1">{item.description}</p>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{categoryLabel}</td>
      <td className="px-4 py-3 text-sm font-semibold text-gray-900 whitespace-nowrap">
        {formatCurrency(item.price)}
      </td>
      <td className="px-4 py-3">
        <button
          onClick={handleToggle}
          role="switch"
          aria-checked={item.active}
          title={item.active ? 'Desativar item' : 'Ativar item'}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            item.active ? 'bg-brand-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              item.active ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(item)}
            className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
            aria-label="Editar"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            aria-label="Excluir"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  )
}
