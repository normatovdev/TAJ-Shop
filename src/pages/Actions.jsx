import React from 'react'
import { products } from "../data/Products.js";
import ProductCards from '../components/ProductCards.jsx'

const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100)

const Actions = () => {
  const sorted = [...products].sort((a, b) => discountOf(b) - discountOf(a))

  return (
    <div className='w-[85%] max-w-[1400px] m-auto'>
      <h1 className="text-[28px] md:text-[40px] font-[500]">Акции</h1>
      <p className="text-gray-500 mb-[30px]">Скидки до {discountOf(sorted[0])}% на популярную технику</p>
      <div className="flex flex-wrap justify-center gap-x-[24px]">
        {sorted.map((p) => (
          <ProductCards key={p.id} product={p} />
        ))}
      </div>
    </div>
  )
}

export default Actions
