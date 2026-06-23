# NIKARI Photography Platform

Plataforma real de fotografia com Next.js App Router, TypeScript, TailwindCSS, Supabase e Backblaze B2.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Supabase Auth + Postgres
- Backblaze B2 para storage público

## Setup

1. Instale as dependências:

```bash
npm install
```

2. Copie as variáveis de ambiente:

```bash
cp .env.example .env.local
```

3. Configure:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

B2_KEY_ID=
B2_APPLICATION_KEY=
B2_BUCKET_ID=
B2_BUCKET_NAME=nikari
B2_PUBLIC_URL=https://f005.backblazeb2.com/file/nikari
```

4. Rode o SQL em `supabase/schema.sql` no SQL editor do Supabase.

5. Crie o primeiro usuário no Supabase Auth e promova para admin:

```sql
update public.users
set role = 'admin'
where email = 'seu-email@dominio.com';
```

6. Inicie:

```bash
npm run dev
```

## Rotas

- `/` home pública com galeria recente
- `/eventos` álbuns de eventos
- `/ensaios` álbuns de ensaios
- `/busca` busca real por título, tags e evento
- `/photo/[id]` viewer profissional
- `/admin` painel protegido por Supabase Auth e role admin

## Produção

O bucket B2 `nikari` deve estar público. O upload salva apenas a URL final no Supabase:

```text
https://f005.backblazeb2.com/file/nikari/...
```
