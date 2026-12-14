// Должно совпадать с free_from в supabase/orders.sql: итог заказа считает база
export const FREE_DELIVERY_FROM = 500;
export const DELIVERY_PRICE = 500;
export const ADDRESS = "г. Худжанд, ул. Спортивная 12";
export const PHONE = "+992 901 23 45 67";
export const EMAIL = "support@greenshop.tj";
export const money = (n) => `${n.toLocaleString("ru-RU")} с.`;
