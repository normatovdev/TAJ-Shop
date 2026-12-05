import React from 'react'
import { FREE_DELIVERY_FROM, DELIVERY_PRICE, money } from "../data/Shop.js";

const items = [
  { title: "Бесплатная доставка", text: `При заказе от ${money(FREE_DELIVERY_FROM)}` },
  { title: "Стоимость доставки", text: `${money(DELIVERY_PRICE)}, если сумма заказа меньше` },
  { title: "Гарантия 12 месяцев", text: "На всю технику" },
  { title: "Возврат 14 дней", text: "Без лишних вопросов" },
]

const Delivary = () => {
  return (
    <div className='w-[85%] max-w-[1400px] m-auto'>
      <h1 className="text-[28px] md:text-[40px] font-[500]">Доставка</h1>
      <p className="text-gray-500 mb-[30px]">Условия доставки, гарантии и возврата</p>
      <div className="flex flex-wrap justify-center gap-[20px]">
        {items.map((item) => (
          <div key={item.title} className="flex flex-col gap-2 w-[300px] max-w-full rounded-3xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
            <p className="text-gray-500">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Delivary
