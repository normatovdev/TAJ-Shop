import { useProducts } from '../data/useProducts.js'
import ProductGrid from '../components/ProductGrid.jsx'
import { PageHeader } from '../components/PageHeader.jsx'

const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100)

const Actions = () => {
  const { products, loading } = useProducts()
  const sorted = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => discountOf(b) - discountOf(a))

  return (
    <div className="wrap">
      <PageHeader title="Акции">
        {sorted.length > 0
          ? `Скидки до ${discountOf(sorted[0])}%. Сначала показываем самые выгодные.`
          : "Здесь появятся товары со скидкой."}
      </PageHeader>
      <ProductGrid
        products={sorted}
        loading={loading}
        empty={<p className="text-ink-mute">Сейчас акций нет. Новые скидки появятся здесь.</p>}
      />
    </div>
  )
}

export default Actions
