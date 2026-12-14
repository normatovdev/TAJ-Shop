import ProductCards from "../components/ProductCards.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import { useProducts } from "../data/useProducts.js";

const Favorites = () => {
    const { favorites } = useFavorites();
    const { products, loading } = useProducts()
    const favProducts = products.filter((p) => favorites.includes(p.id));

    const pluralize = (n) => {
        const last = n % 10
        const lastTwo = n % 100

        if (last === 1 && lastTwo !== 11) return "товар"
        if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "товара"
        return "товаров"
    }

    return (
        <div className="bg-[#f3fbf4] py-[30px]">
            <div className="w-[85%] max-w-[1400px] m-auto">
                <div className="">
                    <p className="">Главная   /   Избранное</p>
                    <h1 className="text-[28px] md:text-[40px] font-[500] mt-5">Избранные товары</h1>
                    <p className="mb-9">
                        {favProducts.length} {pluralize(favProducts.length)} &middot; Всё, что вам понравилось, в одном месте
                    </p>
                    <p className="mb-5  ">Сохранено для вас</p>
                </div>
                {loading ? (
                    <div className="mx-auto mt-[30px] h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
                ) : favProducts.length === 0 ? (

                    <p>В избранном пока пусто</p>
                ) : (
                    <div className="flex flex-wrap justify-center md:justify-start gap-6">
                        {favProducts.map((p) => (
                            <ProductCards key={p.id} product={p} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Favorites;
