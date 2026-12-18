-- Соцсети магазина: ссылки в подвале сайта и на странице «Контакты».
-- Меняются в админке → «Настройки» → «Контакты».
-- Запускать после shop_v2.sql. Можно запускать повторно — ничего не сломается.

alter table public.shop_settings
  add column if not exists telegram  text not null default '',
  add column if not exists instagram text not null default '';

-- Менять может только админ (правило «settings: admins update» из shop_v2.sql)
grant update (telegram, instagram) on public.shop_settings to authenticated;

update public.shop_settings set telegram = 'uuser1001' where id = 1 and telegram = '';
