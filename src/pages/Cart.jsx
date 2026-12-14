import { Link } from "react-router-dom";
import { Minus, Plus, Trash, Truck, X } from "@boxicons/react";
import { PageHeader } from "../components/PageHeader.jsx";
import { FREE_DELIVERY_FROM } from "../data/Shop.js";
import { useCart } from "../context/CartContext.jsx";
import { useProducts } from "../data/useProducts.js";
import { useI18n } from "../i18n/I18nContext.jsx";
import { PROMO_CODE, cartItems, isPromoValid, orderTotals } from "../lib/order.js";

const Cart = () => {
  const { products, loading } = useProducts();
  const { cart, addToCart, decrease, removeFromCart, promo: promoInput, setPromo: setPromoInput } = useCart();
  const { t, tp, money } = useI18n();
  const items = cartItems(cart, products);
  const { qty: totalQty, subtotal, discount, freeDelivery, delivery, total } = orderTotals(items, promoInput);
  const promoApplied = isPromoValid(promoInput);

  if (loading && cart.length > 0 && items.length === 0) {
    return (
      <div className="wrap">
        <PageHeader title={t("cart.title")} />
        <div className="h-[300px] animate-pulse rounded-[22px] bg-paper-deep" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap">
        <PageHeader title={t("cart.title")} />
        <div className="rounded-[22px] bg-surface px-6 py-16 text-center">
          <p className="font-display text-xl font-bold">{t("cart.empty")}</p>
          <p className="mt-2 text-ink-mute">{t("cart.emptyHint")}</p>
          <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
            {t("catalog.open")}
          </Link>
        </div>
      </div>
    );
  }

  const left = FREE_DELIVERY_FROM - subtotal;
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_FROM) * 100);

  return (
    <div className="wrap">
      <PageHeader title={t("cart.title")}>
        {t("cart.lead", { goods: tp("goods", totalQty), sum: money(subtotal) })}
      </PageHeader>

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-1">
          <div className="rounded-[22px] bg-surface p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-taj text-black">
                <Truck width={22} height={22} fill="currentColor" />
              </span>
              <p className="text-[15px] font-semibold">
                {freeDelivery ? t("cart.freeDone") : t("cart.freeLeft", { sum: money(left) })}
              </p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-paper" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-taj transition-[width] duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {items.map((item) => (
            <div key={item.id} className="flex gap-4 rounded-[22px] bg-surface p-3 md:p-4">
              <Link to={`/product/${item.id}`} tabIndex={-1} aria-hidden="true" className="h-24 w-24 shrink-0 overflow-hidden rounded-[16px] bg-well md:h-28 md:w-28">
                <img src={item.image} alt="" className="h-full w-full object-contain p-2 mix-blend-multiply" />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold leading-snug">
                      <Link to={`/product/${item.id}`} className="hover:underline">{item.name}</Link>
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-mute">{t("cart.each", { sum: money(item.price) })}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label={t("cart.remove", { name: item.name })}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-mute hover:bg-paper hover:text-anor"
                  >
                    <Trash width={20} height={20} fill="currentColor" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <div className="flex items-center rounded-full bg-paper p-1">
                    <button onClick={() => decrease(item.id)} aria-label={t("cart.dec")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface">
                      <Minus width={18} height={18} fill="currentColor" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{item.qty}</span>
                    <button onClick={() => addToCart(item.id)} aria-label={t("cart.inc")} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface">
                      <Plus width={18} height={18} fill="currentColor" />
                    </button>
                  </div>
                  <p className="price text-[20px] font-semibold text-taj-deep">{money(item.price * item.qty)}</p>
                </div>
              </div>
            </div>
          ))}

          <Link to="/categories" className="w-fit rounded-full bg-surface px-5 py-3 text-[15px] font-semibold hover:bg-ink hover:text-on-ink">
            {t("cart.continue")}
          </Link>
        </div>

        <aside className="w-full lg:sticky lg:top-36 lg:w-[360px] lg:shrink-0">
          <div className="rounded-[22px] bg-surface p-6">
            <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">{t("cart.summary")}</h2>

            <div className="mt-5 space-y-3 text-[15px] text-ink-soft">
              <div className="flex justify-between gap-4">
                <span>{t("cart.items", { n: totalQty })}</span>
                <span className="font-semibold text-ink">{money(subtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between gap-4">
                  <span>{t("cart.promoLine", { code: PROMO_CODE })}</span>
                  <span className="font-semibold text-taj-deep">−{money(discount)}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span>{t("cart.delivery")}</span>
                <span className="font-semibold text-ink">{delivery ? money(delivery) : t("delivery.free")}</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-5">
              <span className="font-semibold">{t("cart.total")}</span>
              <span className="price text-[30px] font-semibold leading-none text-taj-deep">{money(total)}</span>
            </div>

            <label htmlFor="promo" className="mt-6 block text-sm font-medium text-ink-soft">{t("cart.promo")}</label>
            <div
              className={`mt-1.5 flex h-12 items-center rounded-full px-4 transition-colors focus-within:ring-2 focus-within:ring-ink ${
                promoApplied ? "bg-taj/20" : "bg-paper"
              }`}
            >
              <input
                id="promo"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={t("cart.promoPh")}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold uppercase outline-none placeholder:font-normal placeholder:normal-case placeholder:text-ink-mute"
              />
              {promoInput && (
                <button onClick={() => setPromoInput("")} aria-label={t("cart.promoClear")} className="text-ink-mute hover:text-ink">
                  <X width={20} height={20} fill="currentColor" />
                </button>
              )}
            </div>
            {promoApplied && <p className="mt-2 text-sm font-medium text-taj-deep">{t("cart.promoOk", { sum: money(discount) })}</p>}
            {!promoApplied && promoInput.trim() !== "" && <p className="mt-2 text-sm text-anor">{t("cart.promoBad")}</p>}

            <Link to="/checkout" className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-taj text-[16px] font-semibold text-black transition-colors hover:bg-taj-hover">
              {t("cart.checkout")}
            </Link>
            <p className="mt-3 text-center text-[13px] text-ink-mute">{t("cart.nextStep")}</p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Cart;
