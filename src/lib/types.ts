export type Category = 'almoco-buffet' | 'almoco-marmitas' | 'jantar-hamburgueres'

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'almoco-buffet', label: 'Almoço - Buffet' },
  { value: 'almoco-marmitas', label: 'Almoço - Marmitas' },
  { value: 'jantar-hamburgueres', label: 'Jantar - Hambúrgueres' },
]

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: Category
  image_url: string | null
  active: boolean
  created_at: string
}

export interface Order {
  id: string
  customer_name: string
  customer_phone: string
  items: OrderItem[]
  total: number
  status: 'pending' | 'confirmed' | 'ready' | 'delivered' | 'cancelled'
  notes: string | null
  created_at: string
}

export interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
}

export interface CartItem extends MenuItem {
  quantity: number
}
