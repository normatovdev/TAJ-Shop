import { Link } from "react-router-dom";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";
import { Cart, Heart, Plus } from "@boxicons/react";
import Tilt from "./Tilt.jsx";

const isAutoBadge = (b) => /^-\d+%$/.test(b || "");

const ProductCards = ({ product }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const { cart, addToCart } = useCart();
  const { t, tp, num, cur } = useI18n();
  const isFavorite = favorites.includes(product.id);
  const qty = cart.find((i) => i.id === product.id)?.qty || 0;
  const specs = (product.specs || []).slice(0, 3);
  const onSale = product.oldPrice > product.price;
  const percent = onSale ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const badge = isAutoBadge(product.badge) ? null : product.badge;

  return (
    <article className="group flex flex-col rounded-[22px] bg-surface p-2">
      {/* Подложка под фото всегда светлая: снимки сделаны на белом фоне */}
      <div data-tilt-area className="relative aspect-square overflow-hidden rounded-[16px] bg-well">
        {/* multiply на слое наклона: внутри него фото слилось бы с прозрачным, а не с подложкой */}
        <Tilt max={12} className="h-full w-full mix-blend-multiply">
          <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true" className="block h-full w-full">
            <img
              src={product.image}
              alt=""
              loading="lazy"
              draggable={false}
              className="h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
            />
          </Link>
        </Tilt>
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {onSale && <span className="rounded-full bg-[#e0243c] px-2 py-0.5 text-xs font-bold text-white">−{percent}%</span>}
          {badge && <span className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white">{badge}</span>}
        </div>
        <button
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorite ? t("card.removeFav") : t("card.addFav")}
          aria-pressed={isFavorite}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white transition-colors ${
            isFavorite ? "text-[#e0243c]" : "text-[#7a837d] hover:text-black"
          }`}
        >
          <Heart key={String(isFavorite)} width={20} height={20} fill="currentColor" pack={isFavorite ? "filled" : "basic"} className={isFavorite ? "animate-pop" : ""} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug">
          <Link to={`/product/${product.id}`} className="decoration-taj decoration-2 underline-offset-2 hover:underline">{product.name}</Link>
        </h3>

        {specs.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1">
            {specs.map((s) => (
              <li key={s.label} title={s.label} className="max-w-full truncate rounded-full bg-paper px-2 py-0.5 text-xs text-ink-soft">
                {s.value}
              </li>
            ))}
          </ul>
        ) : (
          product.description && <p className="mt-1 line-clamp-2 text-sm text-ink-mute">{product.description}</p>
        )}

        {product.rating > 0 && (
          <p className="mt-2 flex items-center gap-1 text-[13px]">
            <span className="text-tilla" aria-hidden>★</span>
            <span className="font-semibold">{product.rating}</span>
            {product.reviews > 0 && <span className="text-ink-mute">{tp("reviews", product.reviews)}</span>}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            {onSale && <s className="block text-[13px] text-ink-mute">{num(product.oldPrice)} {cur}</s>}
            <span className={`price block text-[15px] font-semibold leading-tight sm:text-[18px] md:text-[20px] ${onSale ? "text-anor" : ""}`}>
              {num(product.price)}
              <span className="ml-1 text-[0.7em] font-medium">{cur}</span>
            </span>
          </div>
          <button
            onClick={() => addToCart(product.id)}
            aria-label={qty ? t("card.inCart", { n: qty }) : t("card.addCart")}
            className={`relative flex h-10 min-w-10 shrink-0 items-center justify-center gap-1 rounded-full px-2.5 transition-colors sm:h-11 sm:px-3 ${
              qty ? "bg-ink text-taj hover:bg-ink-soft dark:bg-taj dark:text-black dark:hover:bg-taj-hover" : "bg-taj text-black hover:bg-taj-hover"
            }`}
          >
            {qty ? (
              <>
                <Plus width={18} height={18} fill="currentColor" />
                <span key={qty} className="animate-pop text-sm font-bold">{qty}</span>
              </>
            ) : (
              <Cart width={22} height={22} fill="currentColor" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCards;
