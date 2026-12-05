import { useState } from "react";
import { Link } from "react-router-dom";
import { products } from "../data/Products.js";
import { FREE_DELIVERY_FROM, DELIVERY_PRICE, money } from "../data/Shop.js";
import { useCart } from "../context/CartContext.jsx";

const PROMO_CODE = "GREEN10";
const PROMO_DISCOUNT = 10000; // скидка по промокоду



const plural = (n, one, few, many) => {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return one;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
};

const Cart = () => {
  const { cart, addToCart, decrease, removeFromCart } = useCart();
  const [promoInput, setPromoInput] = useState("");

  
  const items = cart
    .map((item) => {
      const p = products.find((product) => product.id === item.id);
      return p ? { ...p, qty: item.qty } : null;
    })
    .filter(Boolean);

  const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  const promoApplied = promoInput.trim().toUpperCase() === PROMO_CODE;
  const discount = promoApplied ? Math.min(PROMO_DISCOUNT, subtotal) : 0;

  const freeDelivery = subtotal >= FREE_DELIVERY_FROM;
  const delivery = freeDelivery ? 0 : DELIVERY_PRICE;
  const total = subtotal - discount + delivery;

  const breadcrumbs = (
    <p className="text-xs text-gray-500">
      <Link to="/" className="hover:text-green-700">
        Главная
      </Link>{" "}
      / <span className="text-gray-700">Корзина</span>
    </p>
  );


  if (items.length === 0) {
    return (
      <div className="bg-[#eef8f0] pb-16 pt-6">
        <div className="mx-auto w-[85%] max-w-[1100px]">
          {breadcrumbs}
          <h1 className="mt-4 text-4xl font-extrabold text-green-950">
            Корзина
          </h1>
          <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
            <p className="text-lg font-semibold text-gray-900">Корзина пуста</p>
            <p className="mt-1 text-sm text-gray-500">
              Добавьте товары из каталога
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
            >
              <i className="bx bx-left-arrow-alt text-xl" />
              Перейти к покупкам
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#eef8f0] pb-12 pt-6">
      <div className="mx-auto w-[85%] max-w-[1100px]">
        {breadcrumbs}

        <h1 className="mt-4 text-4xl font-extrabold text-green-950">Корзина</h1>
        <p className="mt-1 text-sm text-gray-500">
          {totalQty} {plural(totalQty, "товар", "товара", "товаров")} ·{" "}
          {items.length}{" "}
          {plural(items.length, "наименование", "наименования", "наименований")}
        </p>

        <div className="mt-6 flex flex-col lg:flex-row items-start gap-6">
          {/* ---------- Левая колонка ---------- */}
          <div className="flex flex-col gap-4 w-full lg:flex-1 min-w-0">
            {/* Баннер доставки */}
            <div className="flex items-center gap-3 rounded-2xl bg-green-100 px-4 py-3">
              <i className="bx bx-package text-2xl text-green-700" />
              <div className="flex-1">
                {freeDelivery ? (
                  <p className="text-sm font-bold text-green-950">
                    Ваша доставка — бесплатно!
                  </p>
                ) : (
                  <p className="text-sm font-bold text-green-950">
                    До бесплатной доставки осталось{" "}
                    {money(FREE_DELIVERY_FROM - subtotal)}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Для заказов от {money(FREE_DELIVERY_FROM)} по Таджикистану
                </p>
              </div>
              {freeDelivery && (
                <i className="bx bx-check-circle text-2xl text-green-600" />
              )}
            </div>

            {/* Товары */}
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
              >
                <div className="flex gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-base font-bold text-gray-900">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {item.description}
                    </p>
                    <p className="mt-1 text-xs font-bold text-gray-900">
                      {money(item.price)} / шт.
                    </p>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Удалить товар"
                    className="h-8 w-8 text-gray-500 hover:text-red-500"
                  >
                    <i className="bx bx-trash text-xl" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 items-center justify-between border-t border-gray-100 pt-3">
                  {/* Счётчик */}
                  <div className="flex items-center gap-3 rounded-full border border-gray-200 px-2 py-1">
                    <button
                      onClick={() => decrease(item.id)}
                      aria-label="Уменьшить количество"
                      className="flex h-6 w-6 items-center justify-center text-gray-700 hover:text-green-700"
                    >
                      <i className="bx bx-minus" />
                    </button>
                    <span className="min-w-4 text-center text-sm font-semibold">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => addToCart(item.id)}
                      aria-label="Увеличить количество"
                      className="flex h-6 w-6 items-center justify-center text-gray-700 hover:text-green-700"
                    >
                      <i className="bx bx-plus" />
                    </button>
                  </div>

                  {/* Сумма по товару */}
                  <div className="text-right">
                    <p className="text-[11px] text-gray-500">
                      Сумма за {item.qty} шт.
                    </p>
                    <p className="text-lg font-extrabold text-gray-900">
                      {money(item.price * item.qty)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-green-700 hover:bg-green-50"
            >
              <i className="bx bx-left-arrow-alt text-xl" />
              Продолжить покупки
            </Link>

            <div className="rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
              <p className="text-sm font-bold text-gray-900">
                Покупайте с уверенностью
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Оригинальная техника · Гарантия 12 месяцев · Возврат в течение
                14 дней
              </p>
            </div>
          </div>

          {/* ---------- Правая колонка: Ваш заказ ---------- */}
          <div className="w-full lg:w-[340px] lg:shrink-0 lg:sticky lg:top-4">
            <div className="rounded-3xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
              <h2 className="text-xl font-extrabold text-green-950">
                Ваш заказ
              </h2>

              <div className="mt-4 space-y-3 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Товары ({totalQty} шт.)</span>
                  <span className="font-bold text-gray-900">
                    {money(subtotal)}
                  </span>
                </div>
                {promoApplied && (
                  <div className="flex justify-between">
                    <span>Промокод {PROMO_CODE}</span>
                    <span className="font-bold text-green-600">
                      −{money(discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Доставка</span>
                  <span className="font-bold text-gray-900">
                    {money(delivery)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-base font-extrabold text-gray-900">
                  Итого
                </span>
                <span className="text-2xl font-extrabold text-gray-900">
                  {money(total)}
                </span>
              </div>

              {/* Промокод */}
              <div className="mt-5">
                <label className="text-xs font-semibold text-gray-700">
                  Промокод
                </label>
                <div
                  className={`mt-1 flex items-center rounded-xl border px-3 py-2.5 ${
                    promoApplied
                      ? "border-green-600 bg-green-50"
                      : "border-gray-200"
                  }`}
                >
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Введите промокод"
                    className="flex-1 bg-transparent text-sm font-semibold uppercase outline-none placeholder:font-normal placeholder:normal-case"
                  />
                  {promoInput && (
                    <button
                      onClick={() => setPromoInput("")}
                      aria-label="Очистить промокод"
                      className="text-gray-500 hover:text-gray-900"
                    >
                      <i className="bx bx-x text-xl" />
                    </button>
                  )}
                </div>

                {promoApplied && (
                  <p className="mt-2 text-xs font-semibold text-green-700">
                    Промокод применён. Вы сэкономили {money(discount)}.
                  </p>
                )}
                {!promoApplied && promoInput.trim() !== "" && (
                  <p className="mt-2 text-xs text-red-500">
                    Такого промокода нет
                  </p>
                )}
              </div>

              <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-3.5 text-sm font-bold text-white transition-colors hover:bg-green-700">
                <i className="bx bx-right-arrow-alt text-xl" />
                Перейти к оформлению
              </button>

              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-gray-500">
                <i className="bx bx-lock-alt text-green-600" />
                Безопасная оплата · Все цены в сомони
              </p>
            </div>

            <p className="mt-3 text-center text-[11px] text-gray-500">
              Сроки и адрес доставки можно выбрать на следующем шаге.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
