import React from 'react'
import { Link } from 'react-router-dom'

const CatalogCard = ({ item, count, active }) => {
  return (
    <Link
      to={`/categories?c=${item.id}`}
      className={`flex flex-col items-center justify-between w-[150px] h-[190px] rounded-3xl bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.08)] transition-all duration-300 hover:scale-[1.04] ${active ? "ring-2 ring-green-600" : ""}`}
    >
      <img src={item.img} alt={item.title} className="h-[110px] w-full object-contain" />
      <h3 className="text-base font-semibold text-gray-900 text-center">{item.title}</h3>
      <p className="text-sm text-gray-500">{count} шт.</p>
    </Link>
  )
}

export default CatalogCard
