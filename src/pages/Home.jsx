import { Link, useSearchParams } from 'react-router-dom'
import { useProducts } from '../data/useProducts.js'
import HeroSwiperg from '../components/HeroSwiperg.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import CatalogCard, { CatalogRow } from '../components/catalogCard.jsx'
import { SectionHead } from '../components/PageHeader.jsx'
import { useCategories } from '../data/useCategories.js'
import { goods } from '../lib/plural.js'

const normalize = (s) => (s || "").toLowerCase().replace(/ё/g, "е").trim()

const MoreLink = ({ to, children }) => (
  <Link to={to} className="rounded-full bg-white px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-black hover:text-white">
    {children}
  </Link>
)

const Home = () => {
  const { categories } = useCategories()
  const { products, loading } = useProducts()
  const [searchParams] = useSearchParams()
  const q = searchParams.get("q") || ""

  if (q) {
    const words = normalize(q).split(/\s+/)
    const found = products.filter((p) => {
      const text = normalize(`${p.name} ${p.description} ${p.keywords}`)
      return words.every((word) => text.includes(word))
    })
    return (
      <div className="wrap pt-10">
        <SectionHead
          title={`Поиск: «${q}»`}
          note={loading ? "Ищем…" : `Нашлось ${goods(found.length)}`}
          action={<MoreLink to="/">Сбросить поиск</MoreLink>}
        />
        <ProductGrid
          products={found}
          loading={loading}
          empty={
            <>
              <p className="font-display text-xl font-bold">Ничего не нашлось</p>
              <p className="mt-2 text-ink-mute">Проверьте написание или поищите по бренду, например «Xiaomi» или «Apple».</p>
            </>
          }
        />
      </div>
    )
  }

  const sale = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => a.price / a.oldPrice - b.price / b.oldPrice)
    .slice(0, 5)

  return (
    <div className="wrap">
      <HeroSwiperg />

      <section className="mt-14">
        <SectionHead title="Категории" action={<MoreLink to="/categories">Весь каталог</MoreLink>} />
        <CatalogRow>
          {categories.map((item) => (
            <CatalogCard key={item.id} item={item} count={products.filter((p) => p.category === item.id).length} />
          ))}
        </CatalogRow>
      </section>

      {sale.length > 0 && (
        <section className="mt-14">
          <SectionHead title="Самые большие скидки" action={<MoreLink to="/actions">Все акции</MoreLink>} />
          <ProductGrid products={sale} />
        </section>
      )}

      <section className="mt-14">
        <SectionHead title="Все товары" note={loading ? null : goods(products.length)} />
        <ProductGrid products={products} loading={loading} empty={<p className="text-ink-mute">Товары скоро появятся.</p>} />
      </section>
    </div>
  )
}

export default Home
