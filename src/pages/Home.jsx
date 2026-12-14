import React from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { useProducts } from '../data/useProducts.js';
import { catalogcard } from "../data/Catalog_card.js";
import HeroSwiperg from '../components/HeroSwiperg.jsx';
import ProductCards from '../components/ProductCards.jsx'
import CatalogCard from '../components/catalogCard.jsx';
import { useCategories } from '../data/useCategories.js'
import star from '../assets/icon_star.png'
import { ArrowToRightStroke } from '@boxicons/react';


const Home = () => {
  const { categories } = useCategories()
  const { products, loading} = useProducts()
  const [searchParams] = useSearchParams()
  const q = searchParams.get("q") || ""

  const normalize = (s) => s.toLowerCase().replace(/ё/g, "е").trim()

  const filtered = products.filter((p) => {
    const text = normalize(`${p.name} ${p.description} ${p.keywords}`)
    return normalize(q)
      .split(" ")
      .every((word) => text.includes(word))
  })

  return (
    <div className='w-[85%] max-w-[1400px] m-auto'>
      {!q && <HeroSwiperg />}
      <div className="catalog flex flex-wrap justify-between items-center gap-[15px] m-[30px_0]">
        <div className="div-for-text-and-star flex justify-center items-center">
          <img src={star} alt="star" className='w-[40px] h-[40px] mr-[10px]' />
          <div className="text flex justify-center flex-col items-start">
            <h1 className="text-[25px] font-bold">Популярные Категории</h1>
            <p className="text-gray-500">Хиты продаж которые выберают тысячи</p>
          </div>
        </div>
        <div className="flex justify-around items-center gap-2 text-[17px] font-[500] text-green-600 cursor-pointer">
          <NavLink to="/categories" className="flex justify-around items-center gap-2 text-[17px] font-[500] text-green-600 cursor-pointer transition-all duration-300 ease-in-out hover:scale-[1.025] "> Весь каталог<ArrowToRightStroke fill="#00ab3d" /></NavLink>
        </div>
      </div>
      {!q && (
        <div className="flex flex-wrap justify-center gap-[20px]">
          {categories.map((item) => (
            <CatalogCard
              key={item.id}
              item={item}
              count={products.filter((p) => p.category === item.id).length}
            />
          ))}
        </div>
      )}
      <div className="flex justify-center items-start flex-wrap gap-x-[24px] mt-[50px]">
        {filtered.map((p) => (
          <ProductCards key={p.id} product={p} />
        ))}
      </div>
      {loading && <div className="mx-auto mt-[30px] h-8 w-8 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />}
      {!loading && filtered.length === 0 && (
        <p className="text-center mt-[30px]">Ничего не найдено</p>
      )}
    </div>
  )
}

export default Home
