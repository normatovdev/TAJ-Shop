import { FREE_DELIVERY_FROM, DELIVERY_PRICE } from "../data/Shop.js";

// Те же правила, что в функции place_order (supabase/orders.sql).
// Здесь — только для показа; итоговую сумму считает база.
export const PROMO_CODE = "GREEN10";
export const PROMO_DISCOUNT = 10000;

export const isPromoValid = (promo) => (promo || "").trim().toUpperCase() === PROMO_CODE;

export function orderTotals(items, promo) {
  const qty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = isPromoValid(promo) ? Math.min(PROMO_DISCOUNT, subtotal) : 0;
  const freeDelivery = subtotal >= FREE_DELIVERY_FROM;
  const delivery = freeDelivery ? 0 : DELIVERY_PRICE;
  return { qty, subtotal, discount, freeDelivery, delivery, total: subtotal - discount + delivery };
}

// Товары корзины вместе с данными о товаре; пропавшие из каталога отбрасываются.
export const cartItems = (cart, products) =>
  cart
    .map((item) => {
      const p = products.find((product) => product.id === item.id);
      return p ? { ...p, qty: item.qty } : null;
    })
    .filter(Boolean);

export const ORDER_STATUS = {
  new: { label: "Принят", tone: "bg-taj text-black" },
  confirmed: { label: "Подтверждён", tone: "bg-ink text-on-ink" },
  delivering: { label: "Курьер в пути", tone: "bg-[#dbe4ff] text-black" },
  done: { label: "Доставлен", tone: "bg-paper-deep text-ink-soft" },
  cancelled: { label: "Отменён", tone: "bg-anor/10 text-anor" },
};

export const PAYMENT = {
  cash: "Наличными курьеру",
  card: "Картой курьеру",
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
