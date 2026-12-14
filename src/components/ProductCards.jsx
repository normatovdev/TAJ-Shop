import { useFavorites } from "../context/FavoritesContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { Cart, Heart, Plus } from "@boxicons/react";

const reviewsWord = (n) => {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return "отзыв";
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return "отзыва";
  return "отзывов";
};

const isAutoBadge = (b) => /^-\d+%$/.test(b || "");

const ProductCards = ({ product }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const { cart, addToCart } = useCart();
  const isFavorite = favorites.includes(product.id);
  const qty = cart.find((i) => i.id === product.id)?.qty || 0;
  const specs = (product.specs || []).slice(0, 3);
  const onSale = product.oldPrice > product.price;
  const percent = onSale ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const badge = isAutoBadge(product.badge) ? null : product.badge;

  return (
    <article className="group flex flex-col rounded-[22px] bg-white p-2">
      <div className="relative aspect-square overflow-hidden rounded-[16px] bg-paper">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-contain p-5 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {onSale && <span className="rounded-full bg-anor px-2 py-0.5 text-xs font-bold text-white">−{percent}%</span>}
          {badge && <span className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white">{badge}</span>}
        </div>
        <button
          onClick={() => toggleFavorite(product.id)}
          aria-label={isFavorite ? "Убрать из избранного" : "Добавить в избранное"}
          aria-pressed={isFavorite}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white transition-colors ${
            isFavorite ? "text-anor" : "text-ink-mute hover:text-black"
          }`}
        >
          <Heart key={String(isFavorite)} width={20} height={20} fill="currentColor" pack={isFavorite ? "filled" : "basic"} className={isFavorite ? "animate-pop" : ""} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug">{product.name}</h3>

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
            {product.reviews > 0 && (
              <span className="text-ink-mute">
                {product.reviews} {reviewsWord(product.reviews)}
              </span>
            )}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            {onSale && <s className="block text-[13px] text-ink-mute">{product.oldPrice.toLocaleString("ru-RU")} с.</s>}
            <span className={`price block text-[15px] font-semibold leading-tight sm:text-[18px] md:text-[20px] ${onSale ? "text-anor" : ""}`}>
              {product.price.toLocaleString("ru-RU")}
              <span className="ml-1 text-[0.7em] font-medium">с.</span>
            </span>
          </div>
          <button
            onClick={() => addToCart(product.id)}
            aria-label={qty ? `В корзине ${qty} шт. Добавить ещё` : "Добавить в корзину"}
            className={`relative flex h-10 min-w-10 shrink-0 items-center justify-center gap-1 rounded-full px-2.5 sm:h-11 sm:px-3 transition-colors ${
              qty ? "bg-black text-taj hover:bg-ink-soft" : "bg-taj text-black hover:bg-taj-hover"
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
