import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { products } from "../data/Products.js";
import { catalogcard } from "../data/Catalog_card.js";
import CatalogCard from '../components/catalogCard.jsx'
import ProductCards from '../components/ProductCards.jsx'

const Categories = () => {
  const [searchParams] = useSearchParams()
  const c = Number(searchParams.get("c")) || 0
  const list = c ? products.filter((p) => p.category === c) : products
  const current = catalogcard.find((item) => item.id === c)

  return (
    <div className='w-[85%] max-w-[1400px] m-auto'>
      <h1 className="text-[28px] md:text-[40px] font-[500]">Категории</h1>
      <div className="flex flex-wrap justify-center gap-[20px] mt-[20px]">
        {catalogcard.map((item) => (
          <CatalogCard
            key={item.id}
            item={item}
            active={item.id === c}
            count={products.filter((p) => p.category === item.id).length}
          />
        ))}
      </div>
      <h2 className="text-[25px] font-bold mt-[40px]">{current ? current.title : "Все товары"}</h2>
      <div className="flex flex-wrap justify-center gap-x-[24px] mt-[20px]">
        {list.map((p) => (
          <ProductCards key={p.id} product={p} />
        ))}
      </div>
      {list.length === 0 && (
        <p className="text-center mt-[30px]">В этой категории пока пусто</p>
      )}
    </div>
  )
}

export default Categories
