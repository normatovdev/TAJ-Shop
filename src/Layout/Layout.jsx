import { useState } from 'react'
import logo from '../assets/Logo.png'
import logowhite from '../assets/TajShop_tight_white.png'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { ADDRESS, PHONE, EMAIL, FREE_DELIVERY_FROM, money } from '../data/Shop.js'
import { NavLink, Outlet, useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom'
import {
    Cart, Heart, User, Search, Menu, X, Phone, Envelope, LocationPin,
    Telegram, Instagram, Youtube, Tiktok, Truck, Shield, Undo,
} from '@boxicons/react'

const navItems = [
    { to: "/", label: "Главная", end: true },
    { to: "/categories", label: "Категории" },
    { to: "/actions", label: "Акции" },
    { to: "/delivary", label: "Доставка" },
    { to: "/contact", label: "Контакты" },
]

const socials = [
    { label: "Telegram", Icon: Telegram },
    { label: "Instagram", Icon: Instagram },
    { label: "YouTube", Icon: Youtube },
    { label: "TikTok", Icon: Tiktok },
]

const promises = [
    { Icon: Truck, title: "Бесплатная доставка", text: `По Душанбе при заказе от ${money(FREE_DELIVERY_FROM)}` },
    { Icon: Shield, title: "Гарантия 12 месяцев", text: "На всю технику из каталога" },
    { Icon: Undo, title: "Возврат 14 дней", text: "Если товар не подошёл" },
]

const IconLink = ({ to, label, Icon, count }) => (
    <Link
        to={to}
        aria-label={count ? `${label}: ${count}` : label}
        className="relative flex h-11 items-center gap-2 rounded-full px-3 transition-colors hover:bg-paper"
    >
        <Icon width={24} height={24} fill="currentColor" />
        <span className="hidden text-[15px] font-medium xl:inline">{label}</span>
        {count > 0 && (
            <span
                key={count}
                className="absolute right-0 top-0.5 flex h-5 min-w-5 animate-pop items-center justify-center rounded-full bg-taj px-1.5 text-[11px] font-bold text-black xl:static"
            >
                {count}
            </span>
        )}
    </Link>
)

const SearchForm = () => {
    const navigate = useNavigate()
    const [params] = useSearchParams()
    const [query, setQuery] = useState(params.get("q") || "")

    return (
        <form
            role="search"
            onSubmit={(e) => {
                e.preventDefault()
                const q = query.trim()
                navigate(q ? `/?q=${encodeURIComponent(q)}` : "/")
            }}
            className="flex h-12 flex-1 items-center gap-2 rounded-full bg-paper pl-4 pr-1 transition-shadow focus-within:ring-2 focus-within:ring-black"
        >
            <Search width={22} height={22} fill="currentColor" className="shrink-0 text-ink-mute" />
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="iPhone, наушники, PlayStation…"
                aria-label="Поиск по каталогу"
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-mute"
            />
            <button type="submit" className="h-10 shrink-0 rounded-full bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-ink-soft">
                Найти
            </button>
        </form>
    )
}

const Layout = () => {
    const [menuOpen, setMenuOpen] = useState(false)
    const pathname = useLocation().pathname.toLowerCase()
    const { favorites } = useFavorites()
    const { cart } = useCart()
    const { user, isAdmin, logout } = useAuth()
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

    if (pathname === "/login" || pathname === "/register") {
        return <Outlet />
    }

    if (pathname.startsWith("/admin")) {
        return (
            <main className="py-[30px]">
                <Outlet />
            </main>
        )
    }

    const navClass = ({ isActive }) =>
        `rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
            isActive ? "bg-black text-white" : "text-ink-soft hover:bg-paper hover:text-black"
        }`

    return (
        <div className="flex min-h-screen flex-col">
            <div className="bg-black text-[13px] text-white/80">
                <div className="wrap flex h-9 items-center justify-between gap-4">
                    <span className="truncate">
                        Бесплатная доставка по Душанбе от <b className="font-semibold text-taj">{money(FREE_DELIVERY_FROM)}</b>
                    </span>
                    <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="hidden shrink-0 font-medium text-white hover:text-taj sm:block">
                        {PHONE}
                    </a>
                </div>
            </div>

            <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
                <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
                    <Link to="/" aria-label="TajShop — на главную" className="shrink-0">
                        <img src={logo} alt="TajShop" className="w-[124px] md:w-[150px]" />
                    </Link>

                    <div className="order-last flex basis-full md:order-none md:basis-auto md:flex-1">
                        <SearchForm key={pathname} />
                    </div>

                    <div className="ml-auto flex items-center md:ml-0">
                        <IconLink to="/favorites" label="Избранное" Icon={Heart} count={favorites.length} />
                        <IconLink to="/cart" label="Корзина" Icon={Cart} count={cartCount} />
                        {user ? (
                            <div className="flex items-center">
                                {isAdmin && (
                                    <Link to="/admin" className="hidden rounded-full px-3 py-2 text-[15px] font-semibold text-taj-deep hover:bg-paper sm:block">
                                        Админка
                                    </Link>
                                )}
                                <span className="hidden max-w-[140px] truncate px-2 text-[15px] font-medium lg:block">
                                    {user.user_metadata?.name || user.email}
                                </span>
                                <button onClick={logout} className="h-11 rounded-full px-3 text-sm text-ink-mute hover:bg-paper hover:text-black">
                                    Выйти
                                </button>
                            </div>
                        ) : (
                            <IconLink to="/login" label="Войти" Icon={User} />
                        )}
                        <button
                            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-paper md:hidden"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-expanded={menuOpen}
                            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
                        >
                            {menuOpen ? <X width={26} height={26} fill="currentColor" /> : <Menu width={26} height={26} fill="currentColor" />}
                        </button>
                    </div>
                </div>

                <nav className={`wrap ${menuOpen ? "flex" : "hidden"} flex-col gap-1 pb-3 md:flex md:flex-row md:pb-2.5`}>
                    {navItems.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)} className={navClass}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            <section aria-label="Наши условия" className="wrap mt-20">
                <div className="grid gap-px overflow-hidden rounded-[22px] bg-line md:grid-cols-3">
                    {promises.map(({ Icon, title, text }) => (
                        <div key={title} className="flex items-start gap-4 bg-white p-6">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-taj text-black">
                                <Icon width={24} height={24} fill="currentColor" />
                            </span>
                            <div>
                                <p className="font-semibold">{title}</p>
                                <p className="mt-0.5 text-sm text-ink-mute">{text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <footer className="mt-10 bg-black text-white">
                <div className="wrap grid gap-10 pb-10 pt-14 md:grid-cols-[1.4fr_1fr_1.2fr_1.4fr]">
                    <div>
                        <img src={logowhite} alt="TajShop" className="w-[170px]" />
                        <p className="mt-5 max-w-[300px] text-sm leading-relaxed text-white/60">
                            Смартфоны, ноутбуки, приставки и аксессуары с доставкой по Душанбе.
                        </p>
                    </div>

                    <nav aria-label="Разделы" className="flex flex-col gap-2 text-sm">
                        <p className="mb-1 font-semibold">Разделы</p>
                        {navItems.map((item) => (
                            <Link key={item.to} to={item.to} className="w-fit text-white/60 hover:text-taj">
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-3 text-sm">
                        <p className="font-semibold">Контакты</p>
                        <span className="flex items-start gap-2 text-white/60">
                            <LocationPin width={18} height={18} fill="currentColor" className="mt-px shrink-0" /> {ADDRESS}
                        </span>
                        <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="flex w-fit items-center gap-2 text-white/60 hover:text-taj">
                            <Phone width={18} height={18} fill="currentColor" /> {PHONE}
                        </a>
                        <a href={`mailto:${EMAIL}`} className="flex w-fit items-center gap-2 text-white/60 hover:text-taj">
                            <Envelope width={18} height={18} fill="currentColor" /> {EMAIL}
                        </a>
                    </div>

                    <div>
                        <p className="text-sm font-semibold">Новинки и скидки на почту</p>
                        <form onSubmit={(e) => e.preventDefault()} className="mt-3 flex h-12 items-center rounded-full bg-white/10 pl-4 pr-1 focus-within:ring-2 focus-within:ring-taj">
                            <input
                                type="email"
                                placeholder="Ваш email"
                                aria-label="Ваш email"
                                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
                            />
                            <button className="h-10 rounded-full bg-taj px-5 text-sm font-semibold text-black hover:bg-taj-hover">
                                Подписаться
                            </button>
                        </form>
                        <div className="mt-5 flex gap-2">
                            {socials.map(({ label, Icon }) => (
                                <span key={label} title={label} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80">
                                    <Icon width={20} height={20} fill="currentColor" pack="brands" />
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="border-t border-white/10">
                    <div className="wrap flex flex-wrap justify-between gap-2 py-4 text-xs text-white/40">
                        <span>© 2026 TajShop</span>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-white">Политика конфиденциальности</a>
                            <a href="#" className="hover:text-white">Условия использования</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Layout
