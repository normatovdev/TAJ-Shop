import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { products } from "../data/Products.js";
import ProductCards from '../components/ProductCards.jsx'

const normalize = (s) => s.toLowerCase().replace(/ё/g, "е").trim()

// общая сетка карточек
const gridClass =
  "grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4 justify-items-center"

const benefits = [
  { title: "Бесплатная доставка", text: "От порога суммы заказа" },
  { title: "Гарантия 12 месяцев", text: "На всю технику" },
  { title: "Возврат 14 дней", text: "Без лишних вопросов" },
  { title: "Оригинальная техника", text: "Проверенные бренды" },
]

const Home = () => {
  const [searchParams] = useSearchParams()
  const q = searchParams.get("q") || ""

  // ---------- поиск ----------
  const filtered = products.filter((p) => {
    const text = normalize(`${p.name} ${p.description} ${p.keywords}`)
    return normalize(q)
      .split(" ")
      .every((word) => text.includes(word))
  })

  // ---------- режим поиска: только результаты ----------
  if (q) {
    return (
      <div className="mx-auto w-[92%] max-w-[1100px]">
        <h2 className="mb-6 text-2xl font-extrabold">Результаты поиска: «{q}»</h2>
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-gray-500">Ничего не найдено</p>
        ) : (
          <div className={gridClass}>
            {filtered.map((p) => (
              <ProductCards key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    )
  }

  // ---------- данные для секций ----------
  const byId = (id) => products.find((p) => p.id === id)
  const hero = byId(6) // iPhone 18 Pro Max

  const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100)
  const maxDiscount = Math.max(...products.map(discountOf))

  const hits = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4)

  // плитки: id товара берём из массива, чтобы картинки были твои
  const tiles = [
    { title: "Galaxy Watch7", text: "Часы, которые чувствуют вас.", id: 2, to: "/?q=часы", dark: false },
    { title: "PlayStation 5 Slim", text: "Играйте без границ.", id: 3, to: "/?q=playstation", dark: true },
    { title: "AirPods Pro 2", text: "Звук, в который погружаешься.", id: 1, to: "/?q=airpods", dark: false },
  ]

  return (
    <div>
      {/* ---------- Первый экран ---------- */}
      <section className="mx-auto w-[92%] max-w-[1100px] pt-6 text-center sm:pt-12">
        <p className="text-base font-semibold text-green-700 sm:text-lg">Новинка</p>
        <h1 className="mt-1 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl lg:text-[88px]">
          {hero?.name}
        </h1>
        <p className="mt-3 text-xl sm:text-2xl">Мощь, которая вдохновляет.</p>
        <div className="mt-6 flex items-center justify-center gap-6">
          <Link
            to="/?q=iphone"
            className="rounded-full bg-green-700 px-6 py-3 text-base font-semibold text-white hover:bg-green-800"
          >
            Купить
          </Link>
          <Link to="/?q=iphone" className="text-base text-green-700 hover:underline">
            Подробнее ›
          </Link>
        </div>
        {hero && (
          <img
            src={hero.image}
            alt={hero.name}
            className="mx-auto mt-8 h-[300px] object-contain sm:h-[440px]"
          />
        )}
      </section>

      {/* ---------- Плитки ---------- */}
      <section className="mx-auto mt-8 grid w-[92%] max-w-[1100px] gap-4 md:grid-cols-2">
        {tiles.map((t) => {
          const p = byId(t.id)
          return (
            <div
              key={t.title}
              className={`flex min-h-[440px] flex-col items-center overflow-hidden rounded-[28px] px-6 pt-10 text-center md:min-h-[520px] ${
                t.dark ? "bg-black text-white" : "bg-[#f5f5f7] text-[#1d1d1f]"
              }`}
            >
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title}</h2>
              <p className="mt-2 text-lg">{t.text}</p>
              <div className={`mt-4 flex gap-6 text-base ${t.dark ? "text-green-400" : "text-green-700"}`}>
                <Link to={t.to} className="hover:underline">Подробнее ›</Link>
                <Link to={t.to} className="hover:underline">Купить ›</Link>
              </div>
              {p && (
                <img
                  src={p.image}
                  alt={p.name}
                  className="mt-auto h-[220px] object-contain pb-6 sm:h-[260px]"
                />
              )}
            </div>
          )
        })}

        {/* плитка со скидками */}
        <div className="flex min-h-[440px] flex-col items-center overflow-hidden rounded-[28px] bg-green-900 px-6 pt-10 text-center text-white md:min-h-[520px]">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Скидки до {maxDiscount}%
          </h2>
          <p className="mt-2 text-lg">Лучшие цены сезона.</p>
          <Link to="/actions" className="mt-4 text-base text-green-300 hover:underline">
            Смотреть акции ›
          </Link>
          <p className="mt-auto pb-10 text-[96px] font-extrabold leading-none tracking-tighter sm:text-[140px]">
            −{maxDiscount}%
          </p>
        </div>
      </section>

      {/* ---------- Хиты продаж ---------- */}
      <section className="mt-16 bg-[#f5f5f7] py-12 sm:py-16">
        <div className="mx-auto w-[92%] max-w-[1100px]">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Хиты продаж</h2>
            <Link to="/categories" className="text-base text-green-700 hover:underline">
              Смотреть все ›
            </Link>
          </div>
          <div className={gridClass}>
            {hits.map((p) => (
              <ProductCards key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Преимущества ---------- */}
      <section className="mx-auto grid w-[92%] max-w-[1100px] grid-cols-2 gap-8 py-14 text-center lg:grid-cols-4">
        {benefits.map((b) => (
          <div key={b.title}>
            <p className="text-lg font-semibold sm:text-xl">{b.title}</p>
            <p className="mt-2 text-sm text-gray-500">{b.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export default Home
