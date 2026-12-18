import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../data/useProducts.js'
import HeroSwiperg from '../components/HeroSwiperg.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import CatalogCard, { CatalogRow } from '../components/catalogCard.jsx'
import { SectionHead, MoreLink } from '../components/PageHeader.jsx'
import { useCategories } from '../data/useCategories.js'
import { useI18n } from '../i18n/I18nContext.jsx'

const normalize = (s) => (s || "").toLowerCase().replace(/ё/g, "е").trim()

const Home = () => {
  const { categories } = useCategories()
  const { products, loading } = useProducts()
  const { t, tp } = useI18n()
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
          title={t("search.title", { q })}
          note={loading ? t("search.searching") : t("search.found", { goods: tp("goods", found.length) })}
          action={<MoreLink to="/">{t("search.reset")}</MoreLink>}
        />
        <ProductGrid
          products={found}
          loading={loading}
          empty={
            <>
              <p className="font-display text-xl font-bold">{t("search.nothing")}</p>
              <p className="mt-2 text-ink-mute">{t("search.nothingHint")}</p>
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

      <section className="reveal-3d mt-14">
        <SectionHead title={t("home.categories")} action={<MoreLink to="/categories">{t("home.allCatalog")}</MoreLink>} />
        <CatalogRow>
          {categories.map((item) => (
            <CatalogCard key={item.id} item={item} count={products.filter((p) => p.category === item.id).length} />
          ))}
        </CatalogRow>
      </section>

      {sale.length > 0 && (
        <section className="mt-14">
          <SectionHead title={t("home.deals")} action={<MoreLink to="/actions">{t("home.allDeals")}</MoreLink>} />
          <ProductGrid products={sale} />
        </section>
      )}

      <section className="mt-14">
        <SectionHead title={t("home.allProducts")} note={loading ? null : tp("goods", products.length)} />
        <ProductGrid products={products} loading={loading} empty={<p className="text-ink-mute">{t("home.empty")}</p>} />
      </section>
    </div>
  )
}

export default Home
