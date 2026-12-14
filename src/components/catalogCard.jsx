import { Link } from 'react-router-dom'
import { goods } from '../lib/plural.js'

const CatalogCard = ({ item, count, active }) => {
  return (
    <Link
      to={active ? "/categories" : `/categories?c=${item.id}`}
      aria-current={active ? "page" : undefined}
      className={`group flex w-[132px] shrink-0 snap-start flex-col items-center rounded-[22px] p-3 text-center transition-colors md:w-auto ${
        active ? "bg-black text-white" : "bg-white hover:bg-paper-deep"
      }`}
    >
      <span className={`flex aspect-square w-full items-center justify-center rounded-full ${active ? "bg-white/10" : "bg-paper"}`}>
        {item.image_url && (
          <img
            src={item.image_url}
            alt=""
            className={`h-[72%] w-[72%] object-contain transition-transform duration-300 group-hover:-translate-y-1 ${active ? "" : "mix-blend-multiply"}`}
          />
        )}
      </span>
      <span className="mt-3 line-clamp-1 text-[15px] font-semibold">{item.title}</span>
      <span className={`text-[13px] ${active ? "text-white/60" : "text-ink-mute"}`}>
        {goods(count)}
      </span>
    </Link>
  )
}

export const CatalogRow = ({ children }) => (
  <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-[repeat(auto-fill,minmax(140px,1fr))] md:overflow-visible md:px-0">
    {children}
  </div>
)

export default CatalogCard
