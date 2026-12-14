import { Link } from "react-router-dom";
import ProductGrid from "../components/ProductGrid.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useProducts } from "../data/useProducts.js";
import { useI18n } from "../i18n/I18nContext.jsx";

const Favorites = () => {
  const { favorites } = useFavorites();
  const { products, loading } = useProducts();
  const { t, tp } = useI18n();
  const favProducts = products.filter((p) => favorites.includes(p.id));

  return (
    <div className="wrap">
      <PageHeader title={t("fav.title")}>
        {favProducts.length > 0 ? t("fav.lead", { goods: tp("goods", favProducts.length) }) : null}
      </PageHeader>
      <ProductGrid
        products={favProducts}
        loading={loading && favorites.length > 0}
        empty={
          <>
            <p className="font-display text-xl font-bold">{t("fav.empty")}</p>
            <p className="mt-2 text-ink-mute">{t("fav.emptyHint")}</p>
            <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
              {t("catalog.open")}
            </Link>
          </>
        }
      />
    </div>
  );
};

export default Favorites;
