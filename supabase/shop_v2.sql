-- TajShop v2: контакты и доставка из админки, остатки товаров, настоящие отзывы,
-- уведомления о заказах в Telegram. Промокод убран.
-- Запускать после orders.sql: Supabase → SQL Editor → вставить весь файл → Run.
-- Повторный запуск безопасен.
--
-- В Supabase все таблицы схемы public по умолчанию открыты ролям anon и
-- authenticated, а функции — доступны им для вызова. Поэтому ниже права
-- снимаются явно, а то, что можно делать, решают политики RLS.

create extension if not exists pg_net;  -- запросы к Telegram из базы

-- 0. Кто админ ----------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 1. Настройки магазина: контакты и доставка ---------------------------------
-- Одна строка (id = 1). Читают все, меняют только админы.

create table if not exists public.shop_settings (
  id          int primary key default 1 check (id = 1),
  phone       text not null default '',
  email       text not null default '',
  address_ru  text not null default '',
  address_tg  text not null default '',
  address_en  text not null default '',
  free_from   numeric not null default 99 check (free_from >= 0),   -- по Худжанду бесплатно от этой суммы
  khujand_fee numeric not null default 10 check (khujand_fee >= 0), -- по Худжанду, если заказ меньше
  other_fee   numeric check (other_fee >= 0)                        -- другие города; null — по договорённости
);

insert into public.shop_settings (id, phone, email, address_ru, address_tg, address_en)
values (1, '+992 901 23 45 67', 'support@greenshop.tj',
        'г. Худжанд, ул. Спортивная 12', 'ш. Хуҷанд, кӯч. Спортивная 12', '12 Sportivnaya St, Khujand')
on conflict (id) do nothing;

alter table public.shop_settings enable row level security;
revoke all on public.shop_settings from anon, authenticated;
grant select on public.shop_settings to anon, authenticated;
grant update (phone, email, address_ru, address_tg, address_en, free_from, khujand_fee, other_fee)
  on public.shop_settings to authenticated;

drop policy if exists "settings: read" on public.shop_settings;
create policy "settings: read" on public.shop_settings for select using (true);

drop policy if exists "settings: admins update" on public.shop_settings;
create policy "settings: admins update" on public.shop_settings
  for update using (public.is_admin()) with check (public.is_admin());

-- 2. Telegram-бот для уведомлений --------------------------------------------
-- Токен бота — секрет: эту таблицу видят только админы.

create table if not exists public.shop_secrets (
  id               int primary key default 1 check (id = 1),
  telegram_token   text,
  telegram_chat_id text
);

insert into public.shop_secrets (id) values (1) on conflict (id) do nothing;

alter table public.shop_secrets enable row level security;
revoke all on public.shop_secrets from anon, authenticated;
grant select, update (telegram_token, telegram_chat_id) on public.shop_secrets to authenticated;

drop policy if exists "secrets: admins read" on public.shop_secrets;
create policy "secrets: admins read" on public.shop_secrets for select using (public.is_admin());

drop policy if exists "secrets: admins update" on public.shop_secrets;
create policy "secrets: admins update" on public.shop_secrets
  for update using (public.is_admin()) with check (public.is_admin());

-- 3. Остаток товара -----------------------------------------------------------
-- null — остаток не указан, товар продаётся без ограничений.

alter table public.products add column if not exists stock int check (stock >= 0);

-- 4. Заказы: город доставки ---------------------------------------------------
-- delivery = null — стоимость доставки по договорённости (другие города).

alter table public.orders add column if not exists city text check (city in ('khujand', 'other'));
alter table public.orders alter column delivery drop not null;

-- 5. Оформление заказа --------------------------------------------------------
-- Старая версия с промокодом удаляется. Цены, остаток и доставку считает база.
-- Товары, остаток которых уменьшили, помечены в заказе "reserved": true —
-- при отмене заказа вернётся на склад только их количество.

drop function if exists public.place_order(text, text, text, text, text, text, jsonb);

create or replace function public.place_order(
  p_name    text,
  p_phone   text,
  p_city    text,
  p_address text,
  p_comment text,
  p_payment text,
  p_items   jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  s          public.shop_settings;
  v_items    jsonb   := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_delivery numeric;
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
  if p_city is null or p_city not in ('khujand', 'other') then
    raise exception 'Выберите город доставки';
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

  select * into s from public.shop_settings where id = 1;
  if not found then
    raise exception 'Настройки магазина не заполнены';
  end if;

  -- for update: два покупателя не купят последний товар одновременно
  for r in
    select p.id, p.name, p.price, p.image_url, p.stock, c.qty
    from (
      select (e ->> 'id')::bigint as id,
             least(sum(greatest(coalesce((e ->> 'qty')::int, 1), 1)), 99)::int as qty
      from jsonb_array_elements(p_items) e
      group by 1
    ) c
    join public.products p on p.id = c.id
    order by p.id
    for update of p
  loop
    if r.stock is not null and r.stock < r.qty then
      if r.stock = 0 then
        raise exception 'Нет в наличии: %', r.name;
      end if;
      raise exception 'Недостаточно товара: % (осталось % шт.)', r.name, r.stock;
    end if;

    v_items := v_items || jsonb_build_object(
      'id', r.id, 'name', r.name, 'price', r.price, 'qty', r.qty, 'image_url', r.image_url,
      'reserved', r.stock is not null
    );
    v_subtotal := v_subtotal + r.price * r.qty;

    if r.stock is not null then
      update public.products set stock = stock - r.qty where id = r.id;
    end if;
  end loop;

  if jsonb_array_length(v_items) = 0 then
    raise exception 'Товаров из корзины больше нет в продаже';
  end if;

  if p_city = 'khujand' then
    v_delivery := case when v_subtotal >= s.free_from then 0 else s.khujand_fee end;
  else
    v_delivery := s.other_fee;
  end if;
  v_total := v_subtotal + coalesce(v_delivery, 0);

  insert into public.orders (
    user_id, customer_name, phone, city, address, comment, payment,
    items, subtotal, discount, delivery, total
  ) values (
    auth.uid(), btrim(p_name), btrim(p_phone), p_city, btrim(p_address),
    nullif(btrim(coalesce(p_comment, '')), ''), p_payment,
    v_items, v_subtotal, 0, v_delivery, v_total
  )
  returning id into v_id;

  return jsonb_build_object(
    'id', v_id, 'items', v_items, 'subtotal', v_subtotal,
    'delivery', v_delivery, 'total', v_total, 'city', p_city
  );
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- 6. Отмена заказа возвращает товар на склад -----------------------------------

create or replace function public.orders_restock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  dir int;
begin
  if new.status = old.status then
    return new;
  elsif new.status = 'cancelled' then
    dir := 1;    -- отменили: товар вернулся
  elsif old.status = 'cancelled' then
    dir := -1;   -- передумали отменять: товар снова занят
  else
    return new;
  end if;

  update public.products p
     set stock = greatest(p.stock + dir * i.qty, 0)
    from (
      select (e ->> 'id')::bigint as id, sum((e ->> 'qty')::int) as qty
      from jsonb_array_elements(new.items) e
      where (e ->> 'reserved')::boolean is true
      group by 1
    ) i
   where p.id = i.id and p.stock is not null;

  return new;
end;
$$;

revoke all on function public.orders_restock() from public, anon, authenticated;

drop trigger if exists orders_restock on public.orders;
create trigger orders_restock
  after update of status on public.orders
  for each row execute function public.orders_restock();

-- 7. Уведомление о новом заказе в Telegram ------------------------------------

create or replace function public.fmt_money(n numeric)
returns text
language sql
immutable
as $$
  select replace(to_char(round(n), 'FM999G999G999G990'), ',', ' ') || ' с.';
$$;

create or replace function public.orders_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  sec   public.shop_secrets;
  goods text;
  gone  text;
  msg   text;
begin
  select * into sec from public.shop_secrets where id = 1;
  if coalesce(btrim(sec.telegram_token), '') = '' or coalesce(btrim(sec.telegram_chat_id), '') = '' then
    return new;
  end if;

  select string_agg(format('• %s × %s — %s', e ->> 'name', e ->> 'qty',
                           public.fmt_money((e ->> 'price')::numeric * (e ->> 'qty')::int)), E'\n')
    into goods
    from jsonb_array_elements(new.items) e;

  select string_agg(p.name, ', ' order by p.name)
    into gone
    from public.products p
   where p.stock = 0
     and p.id in (select (e ->> 'id')::bigint from jsonb_array_elements(new.items) e);

  msg := format(E'🛒 Новый заказ №%s\n👤 %s, %s\n📍 %s: %s',
                new.id, new.customer_name, new.phone,
                case new.city when 'khujand' then 'Худжанд' when 'other' then 'Другой город' else 'Адрес' end,
                new.address)
      || case when new.comment is not null then E'\n💬 ' || new.comment else '' end
      || E'\n\n' || coalesce(goods, '')
      || E'\n\nТовары: ' || public.fmt_money(new.subtotal)
      || E'\nДоставка: ' || case
           when new.delivery is null then 'по договорённости'
           when new.delivery = 0 then 'бесплатно'
           else public.fmt_money(new.delivery) end
      || E'\nИтого: ' || public.fmt_money(new.total)
      || E'\nОплата: ' || case new.payment when 'card' then 'картой курьеру' else 'наличными курьеру' end
      || case when gone is not null then E'\n\n⚠️ Закончилось на складе: ' || gone else '' end;

  perform net.http_post(
    url  := 'https://api.telegram.org/bot' || btrim(sec.telegram_token) || '/sendMessage',
    body := jsonb_build_object('chat_id', btrim(sec.telegram_chat_id), 'text', left(msg, 4000))
  );
  return new;
exception when others then
  -- Сбой уведомления не должен мешать заказу
  return new;
end;
$$;

revoke all on function public.orders_notify() from public, anon, authenticated;

drop trigger if exists orders_notify on public.orders;
create trigger orders_notify
  after insert on public.orders
  for each row execute function public.orders_notify();

-- Для настройки бота из админки: найти чат и отправить проверочное сообщение.
-- Запрос уходит после ответа функции; результат забирает telegram_response.

create or replace function public.telegram_request(p_method text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  sec  public.shop_secrets;
  base text;
begin
  if not public.is_admin() then
    raise exception 'Только для администратора';
  end if;
  select * into sec from public.shop_secrets where id = 1;
  if coalesce(btrim(sec.telegram_token), '') = '' then
    raise exception 'Сначала сохраните токен бота';
  end if;
  base := 'https://api.telegram.org/bot' || btrim(sec.telegram_token) || '/';

  if p_method = 'getUpdates' then
    return net.http_get(url := base || 'getUpdates');
  elsif p_method = 'test' then
    if coalesce(btrim(sec.telegram_chat_id), '') = '' then
      raise exception 'Сначала выберите чат';
    end if;
    return net.http_post(
      url  := base || 'sendMessage',
      body := jsonb_build_object('chat_id', btrim(sec.telegram_chat_id),
                                 'text', '✅ TajShop: уведомления о заказах работают')
    );
  end if;
  raise exception 'Неизвестный запрос';
end;
$$;

create or replace function public.telegram_response(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  if not public.is_admin() then
    raise exception 'Только для администратора';
  end if;
  select status_code, content, error_msg, timed_out into r from net._http_response where id = p_id;
  if not found then
    return null;  -- ответ ещё не пришёл
  end if;
  return jsonb_build_object('status', r.status_code, 'body', r.content, 'error', r.error_msg, 'timed_out', r.timed_out);
end;
$$;

revoke all on function public.telegram_request(text) from public, anon, authenticated;
revoke all on function public.telegram_response(bigint) from public, anon, authenticated;
grant execute on function public.telegram_request(text) to authenticated;
grant execute on function public.telegram_response(bigint) to authenticated;

-- 8. Отзывы -------------------------------------------------------------------
-- Оставить отзыв может только покупатель, которому товар доставили
-- (заказ со статусом «Доставлен»). Один отзыв на товар, его можно изменить.
-- Оценка и число отзывов у товара пересчитываются сами.

create table if not exists public.reviews (
  id         bigint generated always as identity primary key,
  product_id bigint not null references public.products (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  author     text not null check (char_length(author) between 1 and 60),
  rating     int  not null check (rating between 1 and 5),
  body       text check (char_length(body) <= 2000),
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create index if not exists reviews_product_idx on public.reviews (product_id, created_at desc);

-- Пишут в таблицу только функции ниже. Кто автор (user_id), снаружи не видно.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select (id, product_id, author, rating, body, created_at) on public.reviews to anon, authenticated;

drop policy if exists "reviews: read" on public.reviews;
create policy "reviews: read" on public.reviews for select using (true);

create or replace function public.has_received(p_product bigint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o
    where o.user_id = auth.uid()
      and o.status = 'done'
      and o.items @> jsonb_build_array(jsonb_build_object('id', p_product))
  );
$$;

revoke all on function public.has_received(bigint) from public, anon, authenticated;

-- Что показать покупателю под отзывами: форму, его отзыв или подсказку
create or replace function public.review_state(p_product bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  mine public.reviews;
begin
  if auth.uid() is null then
    return jsonb_build_object('can', false, 'reason', 'login');
  end if;
  select * into mine from public.reviews where product_id = p_product and user_id = auth.uid();
  if found then
    return jsonb_build_object('can', true, 'reason', 'mine', 'mine', jsonb_build_object(
      'id', mine.id, 'rating', mine.rating, 'body', mine.body, 'author', mine.author));
  end if;
  if public.has_received(p_product) then
    return jsonb_build_object('can', true, 'reason', 'ok');
  end if;
  return jsonb_build_object('can', false, 'reason', 'not_bought');
end;
$$;

create or replace function public.save_review(p_product bigint, p_rating int, p_body text, p_author text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Войдите, чтобы оставить отзыв';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Поставьте оценку от 1 до 5';
  end if;
  if char_length(coalesce(p_body, '')) > 2000 then
    raise exception 'Отзыв слишком длинный';
  end if;
  if not exists (select 1 from public.reviews where product_id = p_product and user_id = auth.uid())
     and not public.has_received(p_product) then
    raise exception 'Отзыв можно оставить после получения товара';
  end if;

  insert into public.reviews (product_id, user_id, author, rating, body)
  values (p_product, auth.uid(),
          coalesce(left(nullif(btrim(coalesce(p_author, '')), ''), 60), 'Покупатель'),
          p_rating, nullif(btrim(coalesce(p_body, '')), ''))
  on conflict (product_id, user_id) do update
    set rating = excluded.rating, body = excluded.body, author = excluded.author;
end;
$$;

-- Удалить может автор отзыва или админ
create or replace function public.delete_review(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.reviews where id = p_id and (user_id = auth.uid() or public.is_admin());
end;
$$;

revoke all on function public.review_state(bigint) from public, anon, authenticated;
revoke all on function public.save_review(bigint, int, text, text) from public, anon, authenticated;
revoke all on function public.delete_review(bigint) from public, anon, authenticated;
grant execute on function public.review_state(bigint) to anon, authenticated;
grant execute on function public.save_review(bigint, int, text, text) to authenticated;
grant execute on function public.delete_review(bigint) to authenticated;

create or replace function public.reviews_aggregate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  pid bigint;
begin
  if tg_op = 'DELETE' then
    pid := old.product_id;
  else
    pid := new.product_id;
  end if;
  update public.products p set
    rating  = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.product_id = pid), 0),
    reviews = (select count(*) from public.reviews r where r.product_id = pid)
  where p.id = pid;
  return null;
end;
$$;

revoke all on function public.reviews_aggregate() from public, anon, authenticated;

drop trigger if exists reviews_aggregate on public.reviews;
create trigger reviews_aggregate
  after insert or update or delete on public.reviews
  for each row execute function public.reviews_aggregate();

-- Оценки, вписанные вручную, убираем: остаются только посчитанные по отзывам
update public.products p set
  rating  = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.product_id = p.id), 0),
  reviews = (select count(*) from public.reviews r where r.product_id = p.id);
