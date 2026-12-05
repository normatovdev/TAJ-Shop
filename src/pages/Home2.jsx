import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { products } from "../data/Products.js";
import HeroSwiperg from '../components/HeroSwiperg.jsx';
import ProductCards from '../components/ProductCards.jsx'

// ---------- данные для секций ----------
const benefits = [
  { icon: "🚚", title: "Бесплатная доставка", text: "При заказе от суммы порога" },
  { icon: "🛡️", title: "Гарантия 12 месяцев", text: "На всю технику" },
  { icon: "↩️", title: "Возврат 14 дней", text: "Без лишних вопросов" },
  { icon: "✅", title: "Оригинальная техника", text: "Только проверенные бренды" },
]

// q — это слово, которое подставится в поиск при клике на плитку
const categories = [
  { icon: "📱", name: "Смартфоны", q: "смартфон" },
  { icon: "💻", name: "Ноутбуки", q: "ноутбук" },
  { icon: "🎧", name: "Наушники", q: "наушники" },
  { icon: "⌚", name: "Смарт-часы", q: "часы" },
  { icon: "🔌", name: "Аксессуары", q: "зарядка" },
]

const normalize = (s) => s.toLowerCase().replace(/ё/g, "е").trim()

// общая сетка карточек
const gridClass =
  "grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4 justify-items-center"

// заголовок секции + ссылка «Смотреть все»
const SectionTitle = ({ title, to }) => (
  <div className="mb-6 flex items-end justify-between">
    <h2 className="text-2xl font-extrabold text-green-950 sm:text-3xl">
      {title}
    </h2>
    {to && (
      <Link
        to={to}
        className="text-sm font-semibold text-green-700 hover:underline"
      >
        Смотреть все →
      </Link>
    )}
  </div>
)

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

  // ---------- секции ----------
  // хиты: больше всего отзывов
  const hits = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 4)
  const hitIds = hits.map((p) => p.id)

  // скидки: считаем процент по ценам, самые большие первыми, без повторов с хитами
  const discountOf = (p) => Math.round((1 - p.price / p.oldPrice) * 100)
  const sale = products
    .filter((p) => !hitIds.includes(p.id))
    .sort((a, b) => discountOf(b) - discountOf(a))
    .slice(0, 4)

  const maxDiscount = Math.max(...products.map(discountOf))

  // ---------- режим поиска: только результаты ----------
  if (q) {
    return (
      <div className="m-auto w-[92%] lg:w-[80%]">
        <h2 className="mb-6 text-2xl font-extrabold text-green-950">
          Результаты поиска: «{q}»
        </h2>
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

  // ---------- обычная главная ----------
  return (
    <div className="m-auto w-[92%] lg:w-[80%]">
      <HeroSwiperg />

      {/* Преимущества */}
      <section className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {benefits.map((b) => (
          <div
            key={b.title}
            className="flex items-center gap-3 rounded-2xl bg-green-50 p-4"
          >
            <span className="text-3xl">{b.icon}</span>
            <div>
              <p className="text-sm font-bold text-green-950">{b.title}</p>
              <p className="text-xs text-gray-500">{b.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Категории */}
      <section className="mt-12 sm:mt-16">
        <SectionTitle title="Категории" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.name}
              to={`/?q=${encodeURIComponent(c.q)}`}
              className="group flex flex-col items-center gap-2 rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <span className="text-4xl transition-transform duration-300 group-hover:scale-110">
                {c.icon}
              </span>
              <span className="text-sm font-bold text-green-950">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Хиты продаж */}
      <section className="mt-12 sm:mt-16">
        <SectionTitle title="Хиты продаж" to="/categories" />
        <div className={gridClass}>
          {hits.map((p) => (
            <ProductCards key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Промо-баннер */}
      <section className="mt-12 overflow-hidden rounded-3xl bg-gradient-to-r from-green-700 to-green-500 px-6 py-10 text-white sm:mt-16 sm:px-12 sm:py-14">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-100">
          Горячее предложение
        </p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-5xl">
          Скидки до {maxDiscount}%
        </h2>
        <p className="mt-3 max-w-md text-green-50">
          Смартфоны, наушники и умные часы по лучшим ценам. Успейте выбрать.
        </p>
        <Link
          to="/actions"
          className="mt-6 inline-block rounded-full bg-white px-7 py-3 text-sm font-bold text-green-700 transition hover:bg-green-50"
        >
          Смотреть акции
        </Link>
      </section>

      {/* Скидки */}
      <section className="mt-12 sm:mt-16">
        <SectionTitle title="Выгодные предложения" to="/actions" />
        <div className={gridClass}>
          {sale.map((p) => (
            <ProductCards key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}

export default Home
