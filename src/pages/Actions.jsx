import { useProducts } from '../data/useProducts.js'
import ProductGrid from '../components/ProductGrid.jsx'
import { PageHeader } from '../components/PageHeader.jsx'
import { useI18n } from '../i18n/I18nContext.jsx'

const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100)

const Actions = () => {
  const { products, loading } = useProducts()
  const { t } = useI18n()
  const sorted = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => discountOf(b) - discountOf(a))

  return (
    <div className="wrap">
      <PageHeader title={t("actions.title")}>
        {sorted.length > 0 ? t("actions.lead", { p: discountOf(sorted[0]) }) : t("actions.none")}
      </PageHeader>
      <ProductGrid products={sorted} loading={loading} empty={<p className="text-ink-mute">{t("actions.empty")}</p>} />
    </div>
  )
}

export default Actions
