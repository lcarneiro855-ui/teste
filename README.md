# 🍽️ Restaurante App — Next.js + Supabase

Aplicação web completa para restaurantes com cardápio digital, carrinho de pedidos via WhatsApp e painel administrativo protegido.

## Funcionalidades

### 🌐 Camada Pública
- Landing page com nome, horários e descrição do restaurante
- Cardápio digital com 3 categorias: **Almoço - Buffet**, **Almoço - Marmitas**, **Jantar - Hambúrgueres**
- Foto, nome, descrição e preço por item
- Itens desativados ficam automaticamente ocultos
- Carrinho de pedidos com envio formatado via **WhatsApp**
- Atualização em tempo real via Supabase Realtime

### 🔐 Camada Admin (`/admin`)
- Login com email e senha via Supabase Auth
- **CRUD completo** de itens do cardápio
- **Upload de foto** por item (armazenado no Supabase Storage)
- **Toggle ativar/desativar** item sem excluir
- Visualização de pedidos com atualização de status em tempo real
- Proteção de rotas via middleware

---

## Stack

| Tecnologia | Versão |
|---|---|
| Next.js | 14 (App Router) |
| Supabase | JS v2 + SSR |
| Tailwind CSS | 3 |
| TypeScript | 5 |

---

## Configuração

### 1. Clone e instale dependências

```bash
git clone <seu-repo>
cd restaurante-app
npm install
```

### 2. Configure o Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Vá em **SQL Editor** e execute todo o conteúdo de `supabase/schema.sql`.
3. Vá em **Authentication > Users** e crie o usuário admin com email e senha.

### 3. Variáveis de ambiente

Copie `.env.local.example` para `.env.local` e preencha:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_WHATSAPP_NUMBER=5511999999999   # somente dígitos, com código do país
NEXT_PUBLIC_RESTAURANT_NAME=Restaurante Sabor & Arte
```

- `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`: encontrados em **Project Settings > API** no Supabase.
- `NEXT_PUBLIC_WHATSAPP_NUMBER`: número do WhatsApp do restaurante **sem** espaços ou símbolos, com DDI (ex: `5511999998888`).

### 4. Execute localmente

```bash
npm run dev
```

Acesse:
- **Cardápio público**: [http://localhost:3000](http://localhost:3000)
- **Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Deploy na Vercel

### Passo a passo

1. **Suba o código para o GitHub** (ou GitLab/Bitbucket).

2. **Importe o projeto na Vercel**:
   - Acesse [vercel.com/new](https://vercel.com/new)
   - Selecione o repositório
   - Clique em **Deploy** (Vercel detecta Next.js automaticamente)

3. **Configure as variáveis de ambiente na Vercel**:
   - Vá em **Settings > Environment Variables**
   - Adicione as 4 variáveis do `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL
     NEXT_PUBLIC_SUPABASE_ANON_KEY
     NEXT_PUBLIC_WHATSAPP_NUMBER
     NEXT_PUBLIC_RESTAURANT_NAME
     ```

4. **Configure a URL do projeto no Supabase** (importante para auth):
   - No Supabase, vá em **Authentication > URL Configuration**
   - Defina **Site URL** como `https://seu-projeto.vercel.app`
   - Adicione `https://seu-projeto.vercel.app/**` em **Redirect URLs**

5. **Faça o redeploy** após configurar as variáveis (se necessário).

---

## Estrutura do Banco de Dados

### `menu_items`
| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | UUID | Chave primária |
| `name` | TEXT | Nome do item |
| `description` | TEXT | Descrição |
| `price` | NUMERIC | Preço |
| `category` | TEXT | `almoco-buffet` / `almoco-marmitas` / `jantar-hamburgueres` |
| `image_url` | TEXT | URL pública da imagem no Storage |
| `active` | BOOLEAN | Se aparece no cardápio público |
| `created_at` | TIMESTAMPTZ | Data de criação |

### `orders`
| Coluna | Tipo | Descrição |
|---|---|---|
| `id` | UUID | Chave primária |
| `customer_name` | TEXT | Nome do cliente |
| `customer_phone` | TEXT | Telefone (opcional) |
| `items` | JSONB | Array de itens pedidos |
| `total` | NUMERIC | Valor total |
| `status` | TEXT | `pending` / `confirmed` / `ready` / `delivered` / `cancelled` |
| `notes` | TEXT | Observações |
| `created_at` | TIMESTAMPTZ | Data do pedido |

---

## Estrutura do Projeto

```
src/
├── app/
│   ├── page.tsx                    # Cardápio público
│   ├── layout.tsx
│   ├── globals.css
│   └── admin/
│       ├── page.tsx                # Login admin
│       └── dashboard/
│           ├── layout.tsx          # Guard de autenticação
│           └── page.tsx            # Dashboard admin
├── components/
│   ├── public/
│   │   ├── Navbar.tsx
│   │   ├── HeroSection.tsx
│   │   ├── MenuSection.tsx
│   │   ├── MenuCard.tsx
│   │   └── Cart.tsx
│   └── admin/
│       ├── MenuItemsTable.tsx
│       ├── MenuItemRow.tsx
│       ├── MenuItemForm.tsx
│       └── OrdersList.tsx
├── lib/
│   ├── types.ts
│   └── supabase/
│       ├── client.ts               # Browser client
│       ├── server.ts               # Server client
│       └── middleware.ts           # Auth middleware
├── middleware.ts                   # Next.js middleware
supabase/
└── schema.sql                      # SQL completo para setup
```
