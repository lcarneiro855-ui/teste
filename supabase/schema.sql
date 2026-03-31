-- =====================================================
-- Restaurante App — Supabase Schema
-- Execute este arquivo no SQL Editor do Supabase
-- =====================================================

-- ─── TABELA: menu_items ───────────────────────────
CREATE TABLE IF NOT EXISTS public.menu_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  category    TEXT NOT NULL CHECK (category IN ('almoco-buffet', 'almoco-marmitas', 'jantar-hamburgueres')),
  image_url   TEXT,
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── TABELA: orders ───────────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name   TEXT NOT NULL,
  customer_phone  TEXT,
  items           JSONB NOT NULL DEFAULT '[]'::jsonb,
  total           NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'confirmed', 'ready', 'delivered', 'cancelled')),
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ÍNDICES ──────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items(category);
CREATE INDEX IF NOT EXISTS idx_menu_items_active   ON public.menu_items(active);
CREATE INDEX IF NOT EXISTS idx_orders_status       ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at   ON public.orders(created_at DESC);

-- ─── ROW LEVEL SECURITY ───────────────────────────
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders     ENABLE ROW LEVEL SECURITY;

-- menu_items: leitura pública dos itens ativos
CREATE POLICY "Public can read active menu items"
  ON public.menu_items FOR SELECT
  USING (active = TRUE);

-- menu_items: admin (autenticado) tem acesso total
CREATE POLICY "Authenticated users have full access to menu_items"
  ON public.menu_items FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- orders: qualquer pessoa pode inserir um pedido
CREATE POLICY "Anyone can insert orders"
  ON public.orders FOR INSERT
  WITH CHECK (TRUE);

-- orders: admin (autenticado) pode ler e atualizar pedidos
CREATE POLICY "Authenticated users can read orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Authenticated users can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ─── STORAGE: bucket menu-images ──────────────────
-- Execute manualmente no painel Storage do Supabase OU via SQL abaixo:

INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-images', 'menu-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Policy: leitura pública das imagens
CREATE POLICY "Public read menu images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'menu-images');

-- Policy: upload apenas para autenticados
CREATE POLICY "Authenticated upload menu images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'menu-images');

-- Policy: delete apenas para autenticados
CREATE POLICY "Authenticated delete menu images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'menu-images');

-- ─── DADOS DE EXEMPLO (opcional) ──────────────────
INSERT INTO public.menu_items (name, description, price, category, active) VALUES
  ('Frango Grelhado', 'Peito de frango grelhado ao molho de ervas com salada e arroz', 32.90, 'almoco-buffet', true),
  ('Filé Acebolado', 'Filé mignon fatiado com cebola caramelizada e arroz branco', 42.90, 'almoco-buffet', true),
  ('Marmita Fit', 'Arroz integral, frango grelhado, brócolis e cenoura', 28.90, 'almoco-marmitas', true),
  ('Marmita Executiva', 'Arroz, feijão, carne moída, salada e farofa', 24.90, 'almoco-marmitas', true),
  ('Hambúrguer Clássico', 'Blend de 180g, queijo cheddar, alface, tomate e maionese artesanal', 32.90, 'jantar-hamburgueres', true),
  ('Hambúrguer Bacon Crispy', 'Blend de 180g, queijo prato, bacon crispy, cebola caramelizada', 38.90, 'jantar-hamburgueres', true);
