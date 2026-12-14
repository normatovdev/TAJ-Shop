import { useSearchParams } from 'react-router-dom'
import { useCategories } from '../data/useCategories.js'
import { useProducts } from '../data/useProducts.js'
import CatalogCard, { CatalogRow } from '../components/catalogCard.jsx'
import ProductGrid from '../components/ProductGrid.jsx'
import { PageHeader, SectionHead } from '../components/PageHeader.jsx'
import { goods } from '../lib/plural.js'

const Categories = () => {
  const { categories } = useCategories()
  const { products, loading } = useProducts()
  const [searchParams] = useSearchParams()
  const c = Number(searchParams.get("c")) || 0
  const list = c ? products.filter((p) => p.category === c) : products
  const current = categories.find((item) => item.id === c)

  return (
    <div className="wrap">
      <PageHeader title="Каталог">Выберите категорию, чтобы увидеть только нужные товары.</PageHeader>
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
        <SectionHead title={current ? current.title : "Все товары"} note={loading ? null : goods(list.length)} />
        <ProductGrid
          products={list}
          loading={loading}
          empty={<p className="text-ink-mute">В этой категории пока нет товаров. Загляните в другие разделы.</p>}
        />
      </section>
    </div>
  )
}

export default Categories
