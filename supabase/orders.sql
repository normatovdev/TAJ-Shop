-- TajShop: заказы.
-- Запустить один раз: Supabase → SQL Editor → вставить весь файл → Run.
-- Повторный запуск безопасен.

-- 1. Таблица заказов -------------------------------------------------------

create table if not exists public.orders (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  user_id       uuid references auth.users (id) on delete set null,
  status        text not null default 'new'
                check (status in ('new', 'confirmed', 'delivering', 'done', 'cancelled')),
  customer_name text not null,
  phone         text not null,
  address       text not null,
  comment       text,
  payment       text not null default 'cash' check (payment in ('cash', 'card')),
  items         jsonb not null,           -- [{id, name, price, qty, image_url}]
  subtotal      numeric not null,
  discount      numeric not null default 0,
  delivery      numeric not null default 0,
  total         numeric not null,
  promo_code    text
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.orders enable row level security;

-- Доступ к таблице для вошедших пользователей. Какие именно строки им видны,
-- решают политики ниже. Менять можно только статус (и только админам).
grant select on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

-- Политики. Прямой вставки нет: заказ создаётся только функцией place_order
-- (shop_v2.sql), которая сама берёт цены из таблицы products.
drop policy if exists "orders: admins read" on public.orders;
create policy "orders: admins read" on public.orders
  for select using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "orders: owner read" on public.orders;
create policy "orders: owner read" on public.orders
  for select using (user_id is not null and user_id = auth.uid());

drop policy if exists "orders: admins update" on public.orders;
create policy "orders: admins update" on public.orders
  for update
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- 2. Оформление заказа ----------------------------------------------------
-- Функция place_order (город доставки, остатки, без промокода) — в shop_v2.sql.
-- Его нужно выполнить после этого файла.
