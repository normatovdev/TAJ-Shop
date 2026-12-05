import { useFavorites } from "../context/FavoritesContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function HeartIcon({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>  
  );
}

const ProductCards = ({ product }) => {
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const isFavorite = favorites.includes(product.id);

  return (
    <div className="group w-[285px] max-w-full rounded-3xl bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.08)] mb-[20px]">
      {/* Картинка + бейдж + сердечко */}
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-emerald-100">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <span className="absolute left-3 top-3 rounded-full bg-green-700 px-2.5 py-0.5 text-xs font-semibold text-white">
          {product.badge}
        </span>

        <button
          onClick={() => toggleFavorite(product.id)}
          aria-label="Добавить в избранное"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white transition-colors ${
            isFavorite ? "text-red-500" : "text-gray-800"
          }`}
        >
        <HeartIcon filled={isFavorite} />
        </button>
      </div>

      {/* Текст */}
      <div className="px-1 pt-3">
        <h3 className="text-base font-semibold text-gray-900">
          {product.name}
        </h3>
        <p className="mt-0.5 text-sm text-gray-500">{product.description}</p>

        <div className="mt-1 flex items-center gap-1 text-sm">
          <span className="text-yellow-500">★</span>
          <span className="font-semibold text-gray-900">{product.rating}</span>
          <span className="text-gray-500">{product.reviews} отзывов</span>
        </div>

        {/* Цена */}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-gray-900">
            {product.price.toLocaleString("ru-RU")} с.
          </span>
          <span className="text-sm text-gray-400 line-through">
            {product.oldPrice.toLocaleString("ru-RU")} с
          </span>
        </div>

        {/* Кнопка */}
        <button onClick={() => addToCart(product.id)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700">
        <i className="bx bx-cart text-[23px]" />
        Добавить в корзину
        </button>
      </div>
    </div>
  );
};

export default ProductCards;
