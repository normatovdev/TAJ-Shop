import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash, Truck, X } from "@boxicons/react";
import { PageHeader } from "../components/PageHeader.jsx";
import { FREE_DELIVERY_FROM, DELIVERY_PRICE, money } from "../data/Shop.js";
import { useCart } from "../context/CartContext.jsx";
import { useProducts } from "../data/useProducts.js";

const PROMO_CODE = "GREEN10";
const PROMO_DISCOUNT = 10000; 



const plural = (n, one, few, many) => {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return one;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
};

const Cart = () => {
  const {products} = useProducts()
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

  if (items.length === 0) {
    return (
      <div className="wrap">
        <PageHeader title="Корзина" />
        <div className="rounded-[22px] bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-bold">Корзина пуста</p>
          <p className="mt-2 text-ink-mute">Добавьте товары из каталога, и они появятся здесь.</p>
          <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
            Открыть каталог
          </Link>
        </div>
      </div>
    );
  }

  const left = FREE_DELIVERY_FROM - subtotal;
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_FROM) * 100);

  return (
    <div className="wrap">
      <PageHeader title="Корзина">
        {totalQty} {plural(totalQty, "товар", "товара", "товаров")} на {money(subtotal)}
      </PageHeader>

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-1">
          <div className="rounded-[22px] bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-taj text-black">
                <Truck width={22} height={22} fill="currentColor" />
              </span>
              <p className="text-[15px] font-semibold">
                {freeDelivery ? "Доставка по Душанбе будет бесплатной" : `До бесплатной доставки: ${money(left)}`}
              </p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-taj transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {items.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-[22px] bg-white p-3 md:p-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-[16px] bg-paper md:h-28 md:w-28">
                <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2 mix-blend-multiply" />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold leading-snug">{item.name}</h3>
                    <p className="mt-0.5 text-sm text-ink-mute">{money(item.price)} за штуку</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Удалить ${item.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-mute hover:bg-paper hover:text-anor"
                  >
                    <Trash width={20} height={20} fill="currentColor" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <div className="flex items-center rounded-full bg-paper p-1">
                    <button onClick={() => decrease(item.id)} aria-label="Уменьшить количество" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white">
                      <Minus width={18} height={18} fill="currentColor" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{item.qty}</span>
                    <button onClick={() => addToCart(item.id)} aria-label="Увеличить количество" className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white">
                      <Plus width={18} height={18} fill="currentColor" />
                    </button>
                  </div>
                  <p className="price text-[20px] font-semibold">{money(item.price * item.qty)}</p>
                </div>
              </div>
            </div>
          ))}

          <Link to="/categories" className="w-fit rounded-full bg-white px-5 py-3 text-[15px] font-semibold hover:bg-black hover:text-white">
            Продолжить покупки
          </Link>
        </div>

        <aside className="w-full lg:sticky lg:top-36 lg:w-[360px] lg:shrink-0">
          <div className="rounded-[22px] bg-white p-6">
            <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">Ваш заказ</h2>

            <div className="mt-5 space-y-3 text-[15px] text-ink-soft">
              <div className="flex justify-between gap-4">
                <span>Товары, {totalQty} шт.</span>
                <span className="font-semibold text-black">{money(subtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between gap-4">
                  <span>Промокод {PROMO_CODE}</span>
                  <span className="font-semibold text-taj-deep">−{money(discount)}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span>Доставка</span>
                <span className="font-semibold text-black">{delivery ? money(delivery) : "Бесплатно"}</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-5">
              <span className="font-semibold">Итого</span>
              <span className="price text-[30px] font-semibold leading-none">{money(total)}</span>
            </div>

            <label htmlFor="promo" className="mt-6 block text-sm font-medium text-ink-soft">Промокод</label>
            <div
              className={`mt-1.5 flex h-12 items-center rounded-full px-4 transition-colors focus-within:ring-2 focus-within:ring-black ${
                promoApplied ? "bg-taj/20" : "bg-paper"
              }`}
            >
              <input
                id="promo"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Если есть"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold uppercase outline-none placeholder:font-normal placeholder:normal-case placeholder:text-ink-mute"
              />
              {promoInput && (
                <button onClick={() => setPromoInput("")} aria-label="Очистить промокод" className="text-ink-mute hover:text-black">
                  <X width={20} height={20} fill="currentColor" />
                </button>
              )}
            </div>
            {promoApplied && <p className="mt-2 text-sm font-medium text-taj-deep">Промокод применён: скидка {money(discount)}</p>}
            {!promoApplied && promoInput.trim() !== "" && <p className="mt-2 text-sm text-anor">Такого промокода нет. Проверьте написание.</p>}

            <button className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-taj text-[16px] font-semibold text-black transition-colors hover:bg-taj-hover">
              Оформить заказ
            </button>
            <p className="mt-3 text-center text-[13px] text-ink-mute">Адрес и время доставки выберете на следующем шаге</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
