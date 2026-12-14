import { Link } from "react-router-dom";
import ProductGrid from "../components/ProductGrid.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useProducts } from "../data/useProducts.js";
import { goods } from "../lib/plural.js";

const Favorites = () => {
  const { favorites } = useFavorites();
  const { products, loading } = useProducts();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="wrap">
      <PageHeader title="Избранное">
        {favProducts.length > 0 ? `${goods(favProducts.length)}, которые вы сохранили` : null}
      </PageHeader>
      <ProductGrid
        products={favProducts}
        loading={loading && favorites.length > 0}
        empty={
          <>
            <p className="font-display text-xl font-bold">Здесь пока пусто</p>
            <p className="mt-2 text-ink-mute">Нажмите на сердечко у товара, чтобы сохранить его сюда.</p>
            <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
              Открыть каталог
            </Link>
          </>
        }
      />
    </div>
  );
};

export default Favorites;
