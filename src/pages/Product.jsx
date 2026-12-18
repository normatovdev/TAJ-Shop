import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, Minus, Plus, Truck, Shield, Undo } from "@boxicons/react";
import { useProducts } from "../data/useProducts.js";
import { useCategories } from "../data/useCategories.js";
import { useCart } from "../context/CartContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { SectionHead } from "../components/PageHeader.jsx";
import { useShop } from "../context/SettingsContext.jsx";
import { maxQty } from "../lib/order.js";
import Reviews from "../components/Reviews.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";
import Tilt from "../components/Tilt.jsx";

const isAutoBadge = (b) => /^-\d+%$/.test(b || "");

const Product = () => {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const { cart, addToCart, decrease } = useCart();
  const { favorites, toggleFavorite } = useFavorites();
  const { t, tp, money, num, cur } = useI18n();
  const shop = useShop();

  const product = products.find((p) => String(p.id) === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (product) document.title = `${product.name} — TajShop`;
    return () => {
      document.title = "TAJShop.tj";
    };
  }, [product]);

  if (!product) {
    return (
      <div className="wrap pt-10">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-[36px] bg-paper-deep" />
            <div className="h-[420px] animate-pulse rounded-[36px] bg-paper-deep" />
          </div>
        ) : (
          <div className="rounded-[22px] bg-surface px-6 py-16 text-center">
            <p className="font-display text-xl font-bold">{t("product.notFound")}</p>
            <p className="mt-2 text-ink-mute">{t("product.notFoundHint")}</p>
            <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
              {t("catalog.open")}
            </Link>
          </div>
        )}
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.category);
  const qty = cart.find((i) => i.id === product.id)?.qty || 0;
  const isFavorite = favorites.includes(product.id);
  const onSale = product.oldPrice > product.price;
  const percent = onSale ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const badge = isAutoBadge(product.badge) ? null : product.badge;
  const specs = product.specs || [];
  const max = maxQty(product);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 5);

  return (
    <div className="wrap">
      <nav aria-label={t("nav.path")} className="pb-6 pt-8 text-sm text-ink-mute">
        <Link to="/" className="hover:text-ink">{t("nav.home")}</Link>
        <span className="mx-2">/</span>
        {category ? (
          <>
            <Link to={`/categories?c=${category.id}`} className="hover:text-ink">{category.title}</Link>
            <span className="mx-2">/</span>
          </>
        ) : null}
        <span className="text-ink-soft">{product.name}</span>
      </nav>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        {/* Витрина */}
        <div data-tilt-area className="relative flex aspect-square touch-pan-y select-none items-end justify-center overflow-hidden rounded-[36px] bg-white dark:bg-well lg:aspect-auto lg:min-h-[600px]">
          <div className="absolute left-1/2 top-1/2 aspect-square w-[76%] -translate-x-1/2 -translate-y-[56%] rounded-full bg-[#f2f4f1] dark:bg-white/70" />
          <div className="absolute bottom-[12%] left-1/2 h-[12%] w-[66%] -translate-x-1/2">
            <div className="tilt-shadow animate-float-shadow h-full w-full rounded-[50%] bg-black/10" />
          </div>
          <Tilt touch gyro askMotion max={22} className="animate-float mb-[13%] flex h-[66%] max-w-[72%] items-end justify-center mix-blend-multiply">
            <img
              key={product.id}
              src={product.image}
              alt={product.name}
              draggable={false}
              className="tilt-drop max-h-full max-w-full animate-rise object-contain"
            />
          </Tilt>
          <div className="absolute left-5 top-5 flex flex-col items-start gap-1.5">
            {onSale && <span className="rounded-full bg-[#e0243c] px-3 py-1 text-sm font-bold text-white">−{percent}%</span>}
            {badge && <span className="rounded-full bg-black px-3 py-1 text-sm font-semibold text-white">{badge}</span>}
          </div>
        </div>

        {/* Покупка */}
        <div className="flex flex-col rounded-[36px] bg-surface p-6 md:p-10">
          {product.brand && <p className="text-[15px] font-medium text-ink-mute">{product.brand}</p>}
          <h1 className="mt-1 font-display text-[28px] font-bold leading-[1.08] tracking-[-0.035em] md:text-[40px]">{product.name}</h1>

          {product.rating > 0 && (
            <a href="#reviews" className="mt-3 flex w-fit items-center gap-1.5 text-[15px] hover:underline">
              <span className="text-tilla" aria-hidden>★</span>
              <span className="font-semibold">{product.rating}</span>
              {product.reviews > 0 && (
                <span className="text-ink-mute">
                  {tp("reviews", product.reviews)}
                </span>
              )}
            </a>
          )}

          {specs.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {specs.slice(0, 4).map((s) => (
                <li key={s.label} title={s.label} className="rounded-full bg-paper px-3 py-1 text-sm text-ink-soft">{s.value}</li>
              ))}
            </ul>
          )}

          <div className="mt-8 border-t border-line pt-6">
            {onSale && (
              <p className="flex items-center gap-2 text-[15px] text-ink-mute">
                <s className="text-anor">{money(product.oldPrice)}</s>
                <span className="font-semibold text-taj-deep">{t("product.save", { sum: money(product.oldPrice - product.price) })}</span>
              </p>
            )}
            <p className={`price mt-1 text-[40px] font-semibold leading-none md:text-[52px] text-taj-deep`}>
              {num(product.price)}
              <span className="ml-2 text-[0.45em] font-medium">{cur}</span>
            </p>
            {product.stock != null && (
              <p className={`mt-3 text-[15px] font-semibold ${max === 0 ? "text-anor" : max <= 5 ? "text-[#b7791f] dark:text-tilla" : "text-taj-deep"}`}>
                {max === 0 ? t("product.outOfStock") : max <= 5 ? t("product.left", { n: max }) : t("product.inStock")}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {qty > 0 ? (
              <>
                <div className="flex h-14 items-center rounded-full bg-paper p-1.5">
                  <button onClick={() => decrease(product.id)} aria-label={t("cart.dec")} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface">
                    <Minus width={20} height={20} fill="currentColor" />
                  </button>
                  <span key={qty} className="min-w-10 animate-pop text-center font-semibold">{qty}</span>
                  <button
                    onClick={() => addToCart(product.id, max)}
                    disabled={qty >= max}
                    aria-label={t("cart.inc")}
                    className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <Plus width={20} height={20} fill="currentColor" />
                  </button>
                </div>
                <Link to="/cart" className="flex h-14 flex-1 items-center justify-center rounded-full bg-ink px-6 font-semibold text-on-ink hover:bg-ink-soft">
                  {t("product.toCart")}
                </Link>
              </>
            ) : max === 0 ? (
              <span aria-disabled="true" className="flex h-14 flex-1 cursor-not-allowed items-center justify-center rounded-full bg-paper px-8 text-[16px] font-semibold text-ink-mute">
                {t("product.outOfStock")}
              </span>
            ) : (
              <button onClick={() => addToCart(product.id, max)} className="flex h-14 flex-1 items-center justify-center rounded-full bg-taj px-8 text-[16px] font-semibold text-black transition hover:bg-taj-hover active:scale-[0.99]">
                {t("card.addCart")}
              </button>
            )}
            <button
              onClick={() => toggleFavorite(product.id)}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? t("card.removeFav") : t("card.addFav")}
              className={`flex h-14 w-14 items-center justify-center rounded-full bg-paper transition-colors hover:bg-paper-deep ${isFavorite ? "text-anor" : ""}`}
            >
              <Heart key={String(isFavorite)} width={24} height={24} fill="currentColor" pack={isFavorite ? "filled" : "basic"} className={isFavorite ? "animate-pop" : ""} />
            </button>
          </div>

          <ul className="mt-auto space-y-3 pt-8 text-[15px] text-ink-soft">
            <li className="flex items-center gap-3">
              <Truck width={22} height={22} fill="currentColor" className="shrink-0 text-taj-deep" />
              {product.price >= shop.free_from
                ? t("product.freeDelivery")
                : t("product.freeFrom", { sum: money(shop.free_from) })}
            </li>
            <li className="flex items-center gap-3">
              <Shield width={22} height={22} fill="currentColor" className="shrink-0 text-taj-deep" /> {t("product.warranty")}
            </li>
            <li className="flex items-center gap-3">
              <Undo width={22} height={22} fill="currentColor" className="shrink-0 text-taj-deep" /> {t("product.returns")}
            </li>
          </ul>
        </div>
      </div>

      {(specs.length > 0 || product.description) && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          {specs.length > 0 && (
            <section className="rounded-[36px] bg-surface p-6 md:p-10">
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">{t("product.specs")}</h2>
              <dl className="mt-5">
                {specs.map((s, i) => (
                  <div key={s.label} className={`grid grid-cols-[1fr_1.2fr] gap-4 py-3 text-[15px] ${i > 0 ? "border-t border-line" : ""}`}>
                    <dt className="text-ink-mute">{s.label}</dt>
                    <dd className="font-medium">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {product.description && (
            <section className="rounded-[36px] bg-surface p-6 md:p-10">
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">{t("product.description")}</h2>
              <p className="mt-5 max-w-[60ch] whitespace-pre-line text-[16px] leading-relaxed text-ink-soft">{product.description}</p>
            </section>
          )}
        </div>
      )}

      <Reviews key={product.id} productId={product.id} />

      {related.length > 0 && (
        <section className="mt-14">
          <SectionHead title={category ? t("product.moreIn", { cat: category.title }) : t("product.similar")} />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
};

export default Product;
