import React from 'react'
import { ADDRESS, PHONE, EMAIL } from "../data/Shop.js";

const items = [
  { title: "Адрес", text: ADDRESS, href: "" },
  { title: "Телефон", text: PHONE, href: `tel:${PHONE.replace(/\s/g, "")}` },
  { title: "Email", text: EMAIL, href: `mailto:${EMAIL}` },
]

const Contact = () => {
  return (
    <div className='w-[85%] max-w-[1400px] m-auto'>
      <h1 className="text-[28px] md:text-[40px] font-[500]">Контакты</h1>
      <p className="text-gray-500 mb-[30px]">Свяжитесь с нами любым удобным способом</p>
      <div className="flex flex-wrap justify-center gap-[20px]">
        {items.map((item) => (
          <div key={item.title} className="flex flex-col gap-2 w-[300px] max-w-full rounded-3xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
            <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
            {item.href ? (
              <a href={item.href} className="text-green-600 break-words hover:text-green-700">{item.text}</a>
            ) : (
              <p className="text-gray-500">{item.text}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Contact
