'use client'

import { useState } from 'react'
import { X, Plus, Minus, ShoppingBag, MessageCircle } from 'lucide-react'
import type { CartItem } from '@/lib/types'

interface CartProps {
  items: CartItem[]
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemoveItem: (id: string) => void
  onClose: () => void
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

export default function Cart({ items, onUpdateQuantity, onRemoveItem, onClose }: CartProps) {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleWhatsApp = () => {
    if (!customerName.trim()) {
      alert('Por favor, informe seu nome.')
      return
    }

    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ''

    const itemsText = items
      .map(
        (item) =>
          `• ${item.quantity}x ${item.name} — ${formatCurrency(item.price * item.quantity)}`
      )
      .join('\n')

    const message = [
      `🍽️ *Novo Pedido*`,
      ``,
      `*Cliente:* ${customerName}`,
      customerPhone ? `*Telefone:* ${customerPhone}` : '',
      ``,
      `*Itens:*`,
      itemsText,
      ``,
      `*Total:* ${formatCurrency(total)}`,
      notes ? `\n*Observações:* ${notes}` : '',
    ]
      .filter((line) => line !== '')
      .join('\n')

    const encoded = encodeURIComponent(message)
    window.open(`https://wa.me/${whatsappNumber}?text=${encoded}`, '_blank')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-brand-600" size={22} />
            <h2 className="text-xl font-bold text-gray-900">Seu Pedido</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Fechar carrinho"
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400">
              <ShoppingBag size={48} strokeWidth={1} />
              <p className="text-center">Seu carrinho está vazio.<br />Adicione itens do cardápio!</p>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm leading-tight">{item.name}</p>
                    <p className="text-brand-600 font-semibold text-sm mt-0.5">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
                      aria-label="Diminuir quantidade"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-5 text-center font-semibold text-sm">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors"
                      aria-label="Aumentar quantidade"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    aria-label="Remover item"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer / Customer Info */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-5 space-y-4">
            <div className="text-sm font-medium text-gray-700">Seus dados para o pedido</div>
            <input
              type="text"
              placeholder="Seu nome *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="input-field text-sm"
            />
            <input
              type="tel"
              placeholder="Seu telefone (opcional)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="input-field text-sm"
            />
            <textarea
              placeholder="Observações (opcional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="input-field text-sm resize-none"
            />
            <div className="flex items-center justify-between py-2">
              <span className="font-semibold text-gray-700">Total</span>
              <span className="text-xl font-bold text-brand-600">{formatCurrency(total)}</span>
            </div>
            <button
              onClick={handleWhatsApp}
              className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-xl transition-colors duration-200"
            >
              <MessageCircle size={20} />
              Enviar Pedido via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
