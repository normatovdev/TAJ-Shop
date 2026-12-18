// Те же правила, что в функции place_order (supabase/shop_v2.sql).
// Здесь — только для показа; итоговую сумму и остаток проверяет база.
// settings — из useShop(): free_from, khujand_fee, other_fee.

// Доставка: по Худжанду бесплатно от free_from, иначе khujand_fee.
// Другие города — other_fee, а null значит «по договорённости».
export function deliveryFor(city, subtotal, settings) {
  if (city === "other") return settings.other_fee;
  return subtotal >= settings.free_from ? 0 : settings.khujand_fee;
}

export function orderTotals(items, city, settings) {
  const qty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const delivery = deliveryFor(city, subtotal, settings);
  return { qty, subtotal, delivery, freeDelivery: delivery === 0, total: subtotal + (delivery ?? 0) };
}

// Сколько штук можно положить в корзину. stock = null — остаток не ведётся.
export const maxQty = (product) => (product?.stock == null ? 99 : Math.min(product.stock, 99));
export const outOfStock = (product) => product?.stock === 0;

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

export const CITY = {
  khujand: "Худжанд",
  other: "Другой город",
};

export const formatDate = (iso) =>
  new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
