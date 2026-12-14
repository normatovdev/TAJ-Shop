import { useSearchParams } from 'react-router-dom'
import { useCategories } from '../data/useCategories.js'
import { useProducts } from '../data/useProducts.js'
import CatalogCard, { CatalogRow } from '../components/catalogCard.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import { PageHeader, SectionHead } from '../components/PageHeader.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

const Categories = () => {
  const { categories } = useCategories()
  const { products, loading } = useProducts()
  const { t, tp } = useI18n()
  const [searchParams] = useSearchParams()
  const c = Number(searchParams.get("c")) || 0
  const list = c ? products.filter((p) => p.category === c) : products
  const current = categories.find((item) => item.id === c)

  return (
    <div className="wrap">
      <PageHeader title={t("catalog.title")}>{t("catalog.lead")}</PageHeader>
      <CatalogRow>
        {categories.map((item) => (
          <CatalogCard
            key={item.id}
            item={item}
            active={item.id === c}
            count={products.filter((p) => p.category === item.id).length}
          />
        ))}
      </CatalogRow>

      <section className="mt-12">
        <SectionHead title={current ? current.title : t("catalog.all")} note={loading ? null : tp("goods", list.length)} />
        <ProductGrid products={list} loading={loading} empty={<p className="text-ink-mute">{t("catalog.empty")}</p>} />
      </section>
    </div>
  )
}

export default Categories
