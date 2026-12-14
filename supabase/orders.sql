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

-- Политики. Прямой вставки нет: заказ создаётся только функцией place_order,
-- которая сама берёт цены из таблицы products.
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
-- Числа доставки и промокода должны совпадать с src/data/Shop.js.

create or replace function public.place_order(
  p_name    text,
  p_phone   text,
  p_address text,
  p_comment text,
  p_payment text,
  p_promo   text,
  p_items   jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  free_from    constant numeric := 500;    -- FREE_DELIVERY_FROM
  delivery_fee constant numeric := 500;    -- DELIVERY_PRICE
  promo_code   constant text    := 'GREEN10';
  promo_value  constant numeric := 10000;

  v_items    jsonb   := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_discount numeric := 0;
  v_delivery numeric := 0;
  v_total    numeric;
  v_id       bigint;
  r          record;
begin
  if coalesce(btrim(p_name), '') = '' then
    raise exception 'Укажите имя';
  end if;
  if length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 9 then
    raise exception 'Укажите телефон полностью';
  end if;
  if coalesce(btrim(p_address), '') = '' then
    raise exception 'Укажите адрес доставки';
  end if;
  if p_payment is null or p_payment not in ('cash', 'card') then
    raise exception 'Выберите способ оплаты';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) = 0
     or jsonb_array_length(p_items) > 50 then
    raise exception 'Корзина пуста';
  end if;

  for r in
    select p.id, p.name, p.price, p.image_url, least(sum(c.qty), 99)::int as qty
    from (
      select (e ->> 'id')::bigint as id, greatest(coalesce((e ->> 'qty')::int, 1), 1) as qty
      from jsonb_array_elements(p_items) e
    ) c
    join public.products p on p.id = c.id
    group by p.id, p.name, p.price, p.image_url
    order by p.id
  loop
    v_items := v_items || jsonb_build_object(
      'id', r.id, 'name', r.name, 'price', r.price, 'qty', r.qty, 'image_url', r.image_url
    );
    v_subtotal := v_subtotal + r.price * r.qty;
  end loop;

  if jsonb_array_length(v_items) = 0 then
    raise exception 'Товаров из корзины больше нет в продаже';
  end if;

  if upper(btrim(coalesce(p_promo, ''))) = promo_code then
    v_discount := least(promo_value, v_subtotal);
  end if;
  if v_subtotal < free_from then
    v_delivery := delivery_fee;
  end if;
  v_total := v_subtotal - v_discount + v_delivery;

  insert into public.orders (
    user_id, customer_name, phone, address, comment, payment,
    items, subtotal, discount, delivery, total, promo_code
  ) values (
    auth.uid(), btrim(p_name), btrim(p_phone), btrim(p_address), nullif(btrim(p_comment), ''), p_payment,
    v_items, v_subtotal, v_discount, v_delivery, v_total,
    case when v_discount > 0 then promo_code end
  )
  returning id into v_id;

  return jsonb_build_object(
    'id', v_id, 'items', v_items, 'subtotal', v_subtotal,
    'discount', v_discount, 'delivery', v_delivery, 'total', v_total
  );
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to anon, authenticated;
