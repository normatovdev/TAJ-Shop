import { useState } from 'react'
import logo from '../assets/Logo.png'
import logowhite from '../assets/TajShop_tight_white.png'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useTheme } from '../theme/ThemeContext.jsx'
import { useI18n, rich } from '../i18n/I18nContext.jsx'
import { LANGS } from '../i18n/dict.js'
import { telHref } from '../data/Shop.js'
import { useShop } from '../context/SettingsContext.jsx'
import { NavLink, Outlet, useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom'
import {
    Cart, Heart, User, Search, Menu, X, Phone, Envelope, LocationPin,
    Telegram, Instagram, Youtube, Tiktok, Truck, Shield, Undo, Moon, Sun,
} from '@boxicons/react'

const navItems = [
    { to: "/", key: "nav.home", end: true },
    { to: "/categories", key: "nav.categories" },
    { to: "/actions", key: "nav.actions" },
    { to: "/delivary", key: "nav.delivery" },
    { to: "/contact", key: "nav.contact" },
]

const socials = [
    { label: "Telegram", Icon: Telegram },
    { label: "Instagram", Icon: Instagram },
    { label: "YouTube", Icon: Youtube },
    { label: "TikTok", Icon: Tiktok },
]

const IconLink = ({ to, label, Icon, count }) => {
    const { t } = useI18n()
    return (
        <Link
            to={to}
            aria-label={count ? t("header.count", { label, n: count }) : label}
            className="relative flex h-10 items-center gap-2 rounded-full px-2 transition-colors hover:bg-paper sm:h-11 sm:px-3"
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
}

const SearchForm = () => {
    const navigate = useNavigate()
    const { t } = useI18n()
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
            className="flex h-11 flex-1 items-center gap-2 rounded-full bg-paper pl-4 pr-1 md:h-12 transition-shadow focus-within:ring-2 focus-within:ring-ink"
        >
            <Search width={22} height={22} fill="currentColor" className="shrink-0 text-ink-mute" />
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search.placeholder")}
                aria-label={t("search.label")}
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-mute"
            />
            <button type="submit" className="h-9 shrink-0 rounded-full bg-ink px-4 md:h-10 md:px-5 text-sm font-semibold text-on-ink transition-colors hover:bg-ink-soft">
                {t("search.submit")}
            </button>
        </form>
    )
}

// Переключатель языка и темы в верхней чёрной полосе
const Preferences = () => {
    const { lang, setLang, t } = useI18n()
    const { theme, toggleTheme } = useTheme()
    return (
        <div className="flex shrink-0 items-center gap-1">
            <div role="group" aria-label={t("lang.label")} className="flex rounded-full bg-white/10 p-0.5">
                {LANGS.map((l) => (
                    <button
                        key={l.code}
                        lang={l.code}
                        title={l.name}
                        onClick={() => setLang(l.code)}
                        aria-pressed={lang === l.code}
                        className={`h-6 rounded-full px-2.5 text-[12px] font-semibold transition-colors ${
                            lang === l.code ? "bg-white text-black" : "text-white/70 hover:text-white"
                        }`}
                    >
                        {l.short}
                    </button>
                ))}
            </div>
            <button
                onClick={toggleTheme}
                aria-label={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
                title={theme === "dark" ? t("theme.toLight") : t("theme.toDark")}
                className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
                {theme === "dark" ? <Sun width={18} height={18} fill="currentColor" /> : <Moon width={18} height={18} fill="currentColor" />}
            </button>
        </div>
    )
}

const Layout = () => {
    const [menuOpen, setMenuOpen] = useState(false)
    const pathname = useLocation().pathname.toLowerCase()
    const { favorites } = useFavorites()
    const { cart } = useCart()
    const { user, isAdmin } = useAuth()
    const { t, money } = useI18n()
    const shop = useShop()
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

    if (pathname === "/login" || pathname === "/register") {
        return <Outlet />
    }

    if (pathname.startsWith("/admin")) {
        return (
            <main className="light-scope min-h-screen py-[30px]">
                <Outlet />
            </main>
        )
    }

    const promises = [
        { Icon: Truck, title: t("promise.delivery.title"), text: t("promise.delivery.text", { sum: money(shop.free_from) }) },
        { Icon: Shield, title: t("promise.warranty.title"), text: t("promise.warranty.text") },
        { Icon: Undo, title: t("promise.return.title"), text: t("promise.return.text") },
    ]

    const navClass = ({ isActive }) =>
        `rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
            isActive ? "bg-ink text-on-ink" : "text-ink-soft hover:bg-paper hover:text-ink"
        }`

    return (
        <div className="flex min-h-screen flex-col">
            <div className="bg-black text-[13px] text-white/80">
                <div className="wrap flex h-10 items-center justify-between gap-3">
                    <span className="min-w-0 truncate">
                        {rich(t("top.free"), { sum: <b className="font-semibold text-taj">{money(shop.free_from)}</b> })}
                    </span>
                    <div className="flex shrink-0 items-center gap-4">
                        {shop.phone && (
                            <a href={telHref(shop.phone)} className="hidden font-medium text-white hover:text-taj lg:block">
                                {shop.phone}
                            </a>
                        )}
                        <Preferences />
                    </div>
                </div>
            </div>

            <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur-md">
                <div className="wrap flex flex-wrap items-center gap-x-3 gap-y-2.5 py-2.5 md:gap-x-6 md:gap-y-3 md:py-3">
                    <Link to="/" aria-label={t("header.toHome")} className="shrink-0">
                        <img src={logo} alt="TajShop" className="w-[100px] dark:hidden sm:w-[124px] md:w-[150px]" />
                        <img src={logowhite} alt="TajShop" className="hidden w-[100px] dark:block sm:w-[124px] md:w-[150px]" />
                    </Link>

                    <div className="order-last flex basis-full md:order-none md:basis-auto md:flex-1">
                        <SearchForm key={pathname} />
                    </div>

                    {/* На телефоне логотип и иконки в одной строке, поиск под ними */}
                    <div className="ml-auto flex shrink-0 flex-nowrap items-center md:ml-0">
                        <IconLink to="/favorites" label={t("header.favorites")} Icon={Heart} count={favorites.length} />
                        <IconLink to="/cart" label={t("header.cart")} Icon={Cart} count={cartCount} />
                        {user ? (
                            <div className="flex items-center">
                                {isAdmin && (
                                    <Link to="/admin" className="hidden rounded-full px-3 py-2 text-[15px] font-semibold text-taj-deep hover:bg-paper sm:block">
                                        {t("header.admin")}
                                    </Link>
                                )}
                                <Link to="/orders" aria-label={t("header.myOrders")} title={t("header.myOrders")} className="flex h-10 items-center gap-2 rounded-full px-2 hover:bg-paper sm:h-11 sm:px-3">
                                    <User width={24} height={24} fill="currentColor" />
                                    <span className="hidden max-w-[140px] truncate text-[15px] font-medium lg:block">
                                        {user.user_metadata?.name || user.email}
                                    </span>
                                </Link>
                            </div>
                        ) : (
                            <IconLink to="/login" label={t("header.login")} Icon={User} />
                        )}
                        <button
                            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-paper sm:h-11 sm:w-11 md:hidden"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-expanded={menuOpen}
                            aria-label={menuOpen ? t("header.closeMenu") : t("header.openMenu")}
                        >
                            {menuOpen ? <X width={26} height={26} fill="currentColor" /> : <Menu width={26} height={26} fill="currentColor" />}
                        </button>
                    </div>
                </div>

                <nav className={`wrap ${menuOpen ? "flex" : "hidden"} flex-col gap-1 pb-3 md:flex md:flex-row md:pb-2.5`}>
                    {navItems.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)} className={navClass}>
                            {t(item.key)}
                        </NavLink>
                    ))}
                    {/* На телефоне ссылки на заказы и админку живут в меню: в шапке им не хватает места */}
                    {user && (
                        <NavLink to="/orders" onClick={() => setMenuOpen(false)} className={(s) => `${navClass(s)} md:hidden`}>
                            {t("header.myOrders")}
                        </NavLink>
                    )}
                    {isAdmin && (
                        <Link to="/admin" onClick={() => setMenuOpen(false)} className="mt-1 rounded-full bg-taj px-4 py-2.5 text-[15px] font-semibold text-black sm:hidden">
                            {t("header.admin")}
                        </Link>
                    )}
                </nav>
            </header>

            <main className="flex-1">
                <Outlet />
            </main>

            <section aria-label={t("promise.label")} className="wrap mt-20">
                <div className="grid gap-px overflow-hidden rounded-[22px] bg-line md:grid-cols-3">
                    {promises.map(({ Icon, title, text }) => (
                        <div key={title} className="flex items-start gap-4 bg-surface p-6">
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
                        <p className="mt-5 max-w-[300px] text-sm leading-relaxed text-white/60">{t("footer.about")}</p>
                    </div>

                    <nav aria-label={t("footer.sections")} className="flex flex-col gap-2 text-sm">
                        <p className="mb-1 font-semibold">{t("footer.sections")}</p>
                        {navItems.map((item) => (
                            <Link key={item.to} to={item.to} className="w-fit text-white/60 hover:text-taj">
                                {t(item.key)}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex flex-col gap-3 text-sm">
                        <p className="font-semibold">{t("footer.contacts")}</p>
                        {shop.address && (
                            <span className="flex items-start gap-2 text-white/60">
                                <LocationPin width={18} height={18} fill="currentColor" className="mt-px shrink-0" /> {shop.address}
                            </span>
                        )}
                        {shop.phone && (
                            <a href={telHref(shop.phone)} className="flex w-fit items-center gap-2 text-white/60 hover:text-taj">
                                <Phone width={18} height={18} fill="currentColor" /> {shop.phone}
                            </a>
                        )}
                        {shop.email && (
                            <a href={`mailto:${shop.email}`} className="flex w-fit items-center gap-2 text-white/60 hover:text-taj">
                                <Envelope width={18} height={18} fill="currentColor" /> {shop.email}
                            </a>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-semibold">{t("footer.newsletter")}</p>
                        <form onSubmit={(e) => e.preventDefault()} className="mt-3 flex h-12 items-center rounded-full bg-white/10 pl-4 pr-1 focus-within:ring-2 focus-within:ring-taj">
                            <input
                                type="email"
                                placeholder={t("footer.email")}
                                aria-label={t("footer.email")}
                                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none [--field-bg:#1a1a1a] [--field-fg:#fff] placeholder:text-white/40"
                            />
                            <button className="h-10 rounded-full bg-taj px-5 text-sm font-semibold text-black hover:bg-taj-hover">
                                {t("footer.subscribe")}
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
                            <a href="#" className="hover:text-white">{t("footer.privacy")}</a>
                            <a href="#" className="hover:text-white">{t("footer.terms")}</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Layout
