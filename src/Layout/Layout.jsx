import React, { useState } from 'react'
import logo from '../assets/Logo.png'
import logowhite from '../assets/TajShop_tight_white.png'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { ADDRESS, PHONE, EMAIL } from '../data/Shop.js'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { Cart, Heart, User } from '@boxicons/react'

const Layout = () => {
    const [query, setQuery] = useState("")
    const [menuOpen, setMenuOpen] = useState(false)
    const navigate = useNavigate()
    const handleSearch = () => {
        navigate(`/?q=${encodeURIComponent(query.trim())}`)
    }
    const linkClass = ({ isActive }) =>
        isActive
            ? "text-[rgba(22,160,47,1)] font-bold"
            : "text-[17px] font-[500] text-black"

    const { favorites } = useFavorites()
    const { cart } = useCart()
    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)

    return (
        <div className=''>
            <header className='mb-[30px]'>
                <div className="w-[85%] max-w-[1400px] m-auto">
                    <div className="for img inp action flex flex-wrap justify-between items-center gap-[15px] pt-[15px]">
                        <div className="img">
                            <Link to="/" className=''><img src={logo} alt="GreenShop" className='w-[160px] md:w-[230px] mr-[10px]' /></Link>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault()
                                handleSearch()
                            }}
                            className="inp flex items-center flex-1 min-w-[260px] max-w-[640px] basis-full lg:basis-auto order-last lg:order-none h-[52px] bg-white border border-[#9da0a8] rounded-full pl-6 pr-[5px]"
                        >
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Поиск товаров..."
                                className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-[#7c828a]"
                            />
                            <button
                                type="submit"
                                aria-label="Найти"
                                className="cursor-pointer w-11 h-11 bg-[#16a34a] rounded-full flex items-center justify-center text-white shrink-0"
                            >
                                <i className="bx bx-search text-white text-[25px]" />
                            </button>
                        </form>

                        <div className="action flex justify-center items-center gap-[15px] font-[500] ">
                            <div className="flex justify-center items-center gap-[5px]">
                                <Link to="/favorites" className="flex justify-center items-center gap-[5px]">
                                    <Heart size={36} />
                                    <h4 className="hidden md:block">Избранное</h4>
                                    {favorites.length > 0 && (
                                        <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                            {favorites.length}
                                        </span>
                                    )}
                                </Link>
                            </div>
                            <div className="flex justify-center items-center gap-[5px]">
                                <Link to="/cart" className="flex justify-center items-center gap-[5px]">
                                    <Cart size={36} />
                                    <h4 className="hidden md:block">Корзина</h4>
                                    {cartCount > 0 && (
                                        <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            </div>
                            <div className="flex justify-center items-center gap-[5px]">
                                <User size={36} />
                                <h4 className="hidden md:block">Войти</h4>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-center items-center gap-[10px] mt-[10px]">
                        <button className="md:hidden text-2xl" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
                        <nav className={`${menuOpen ? "flex" : "hidden"} md:flex flex-col md:flex-row gap-4`}>
                            <NavLink to="/" onClick={() => setMenuOpen(false)} end className={linkClass}>Главная</NavLink>
                            <NavLink to="/categories" onClick={() => setMenuOpen(false)}  className={linkClass}>Категории</NavLink>
                            <NavLink to="/actions" onClick={() => setMenuOpen(false)} className={linkClass}>Акции</NavLink>
                            <NavLink to="/delivary" onClick={() => setMenuOpen(false)} className={linkClass}>Доставка</NavLink>
                            <NavLink to="/contact" onClick={() => setMenuOpen(false)} className={linkClass}>Контакты</NavLink>
                        </nav>
                    </div>
                </div>
            </header>

            <main className=''>
                <Outlet />
            </main>

            <footer className="bg-[#122A20] text-white">
                <div className="max-w-[1400px] mx-auto px-6 pt-12 pb-8 flex justify-between items-start gap-10 flex-wrap">


                    <div className=" flex flex-col flex-[1.2] min-w-[75px]">
                        <div className="flex items-center gap-2.5 md:ml-20 mt-5">
                            <img src={logowhite} alt="Logo" className='w-[220px] md:w-[350px] ' />
                        </div>
                    </div>

                    <div className="flex flex-col min-w-">
                        <b className="mb- text-">Навигация</b>
                        <Link to="/" end className="text-[#9AB0A6] mb-2 hover:text-white">Главная</Link>
                        <Link to="/categories" className="text-[#9AB0A6] mb-2 hover:text-white">Категории</Link>
                        <Link to="/actions" className="text-[#9AB0A6] mb-2 hover:text-white">Акции</Link>
                        <Link to="/delivary" className="text-[#9AB0A6] mb-2 hover:text-white">Доставка</Link>
                        <Link to="/contact" className="text-[#9AB0A6] mb-2 hover:text-white">Контакты</Link>

                    </div>

                    <div className="flex flex-col min-w-">
                        <b className="mb- text-">Категории</b>
                        {["Смартфоны", "Ноутбуки", "Наушники", "Смарт-часы", "Аксессуары"].map((t) => (
                            <a key={t} href="#" className="text-[#9AB0A6] text- mb-2 hover:text-white">
                                {t}
                            </a>
                        ))}
                    </div>

                    <div className="flex flex-col min-w-">
                        <b className="mb- text-">Контакты</b>
                        <span className="text-[#9AB0A6] text- mb-2">📍 {ADDRESS}</span>
                        <span className="text-[#9AB0A6] text- mb-2">📞 {PHONE}</span>
                        <span className="text-[#9AB0A6] text- mb-">✉️ {EMAIL}</span>
                        <div className="flex gap-2">
                            {["✈️", "📷", "▶️", "🎵"].map((icon, i) => (
                                <span key={i} className="w-8 h-8 bg-[#1E3D2F] rounded-full flex items-center justify-center text-">
                                    {icon}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col min-w- flex-1">
                        <b className="mb-5 text-[17px]">Будьте в курсе новинок и акций!</b>
                        <form className="flex overflow-hidden rounded-full bg-white">
                            <input
                                type="email"
                                placeholder="Ваш email"
                                className="flex-1 border-none outline-none px-4 py-3 text- text-black"
                            />
                            <button className="bg-[#00A651] text-white px-5 text-[20px]">
                                →
                            </button>
                        </form>
                    </div>
                </div>
                <div className="border-t border-white/10">
                    <div className="max-w-[1400px] mx-auto px-6 py-4 flex justify-between flex-wrap gap-3 text- text-[#7A8A80]">
                        <span>© 2026 TAJShop. Все права защищены.</span>
                        <div className="flex gap-6">
                            <a href="#">Политика конфиденциальности</a>
                            <a href="#">Условия использования</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}

export default Layout
