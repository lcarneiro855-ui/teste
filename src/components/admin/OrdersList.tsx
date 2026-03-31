'use client'

import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Clock, CheckCircle, ChefHat, Package, XCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Order } from '@/lib/types'

const STATUS_CONFIG = {
  pending: { label: 'Pendente', icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-200' },
  confirmed: { label: 'Confirmado', icon: CheckCircle, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  ready: { label: 'Pronto', icon: ChefHat, color: 'text-green-600 bg-green-50 border-green-200' },
  delivered: { label: 'Entregue', icon: Package, color: 'text-gray-600 bg-gray-50 border-gray-200' },
  cancelled: { label: 'Cancelado', icon: XCircle, color: 'text-red-600 bg-red-50 border-red-200' },
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)

const formatDate = (d: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(d))

export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<Order['status'] | 'all'>('all')
  const supabase = createClient()

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setOrders(data as Order[])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchOrders()

    const channel = supabase
      .channel('orders_admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchOrders)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchOrders, supabase])

  const updateStatus = async (id: string, status: Order['status']) => {
    await supabase.from('orders').update({ status }).eq('id', id)
    fetchOrders()
  }

  const filtered = filterStatus === 'all' ? orders : orders.filter((o) => o.status === filterStatus)

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as Order['status'] | 'all')}
          className="input-field w-auto"
        >
          <option value="all">Todos os status</option>
          {Object.entries(STATUS_CONFIG).map(([value, { label }]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <button onClick={fetchOrders} className="btn-secondary px-3" title="Atualizar">
          <RefreshCw size={16} />
        </button>
        <span className="text-sm text-gray-400 ml-auto">
          {filtered.length} pedido{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
          <RefreshCw size={20} className="animate-spin" />
          Carregando pedidos…
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">📋</p>
          <p>Nenhum pedido encontrado.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const statusInfo = STATUS_CONFIG[order.status]
            const StatusIcon = statusInfo.icon
            return (
              <div key={order.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-gray-50">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{order.customer_name}</span>
                      {order.customer_phone && (
                        <span className="text-sm text-gray-400">{order.customer_phone}</span>
                      )}
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                        <StatusIcon size={12} />
                        {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value as Order['status'])}
                      className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {Object.entries(STATUS_CONFIG).map(([value, { label }]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="p-4">
                  <ul className="space-y-1.5 mb-3">
                    {order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-700">
                          <span className="font-medium">{item.quantity}x</span> {item.name}
                        </span>
                        <span className="text-gray-500">{formatCurrency(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  {order.notes && (
                    <p className="text-sm text-gray-500 bg-yellow-50 border border-yellow-100 rounded-lg px-3 py-2 mb-3">
                      <span className="font-medium">Obs:</span> {order.notes}
                    </p>
                  )}
                  <div className="flex justify-end border-t border-gray-50 pt-3">
                    <span className="font-bold text-brand-600">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
