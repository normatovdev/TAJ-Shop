import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import AdminProducts from '../components/AdminProducts.jsx'
import Logo from '../assets/Logo.png'
import AdminSlides from '../components/AdminSlides.jsx'
import AdminOrders from '../components/AdminOrders.jsx'
import AdminReviews from '../components/AdminReviews.jsx'
import AdminSettings from '../components/AdminSettings.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { uploadImage } from '../lib/uploadImage.js'

const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("*").order("id")
    return data || []
}

const tabs = [["orders", "Заказы"], ["categories", "Категории"], ["products", "Товары"], ["slides", "Слайдер"], ["reviews", "Отзывы"], ["settings", "Настройки"]]

const Spinner = () => (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
)

const Admin = () => {
    const navigate = useNavigate()
    const { user, isAdmin, loading, logout: signOut } = useAuth()
    const [tab, setTab] = useState("orders")
    const [categories, setCategories] = useState([])
    const [title, setTitle] = useState("")
    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState("")
    const [adding, setAdding] = useState(false)
    const [savingId, setSavingId] = useState(null)
    const [file, setFile] = useState(null)
    const [inputKey, setInputKey] = useState(0)
    const [editingId, setEditingId] = useState(null)
    const [editTitle, setEditTitle] = useState("")
    const [editFile, setEditFile] = useState(null)

    const loadCategories = () => fetchCategories().then(setCategories)

    useEffect(() => {
        if (loading) return
        if (!user) navigate("/login")
        else if (!isAdmin) navigate("/")
    }, [loading, user, isAdmin, navigate])

    useEffect(() => {
        if (isAdmin) fetchCategories().then(setCategories)
    }, [isAdmin])

    const addCategory = async (e) => {
        e.preventDefault()
        if (!title.trim() || adding) return
        setAdding(true)
        setMessage("")
        setSuccess("")
        let image_url = null
        if (file) {
            const { url, error: uploadError } = await uploadImage(file)
            if (uploadError) {
                setMessage("Ошибка загрузки: " + uploadError.message)
                setAdding(false)
                return
            }
            image_url = url
        }
        const { error } = await supabase.from("categories").insert({ title: title.trim(), image_url })
        setAdding(false)
        if (error) {
            setMessage("Ошибка: " + error.message)
        } else {
            setTitle("")
            setFile(null)
            setInputKey(inputKey + 1)
            loadCategories()
            setSuccess("Категория добавлена ✓")
            setTimeout(() => setSuccess(""), 3000)
        }
    }


    const startEdit = (item) => {
        setEditingId(item.id)
        setEditTitle(item.title)
        setEditFile(null)
    }

    const saveCategory = async (item) => {
        if (!editTitle.trim() || savingId !== null) return
        setSavingId(item.id)
        setMessage("")
        setSuccess("")
        let image_url = item.image_url
        if (editFile) {
            const { url, error: uploadError } = await uploadImage(editFile)
            if (uploadError) {
                setMessage("Ошибка загрузки: " + uploadError.message)
                setSavingId(null)
                return
            }
            image_url = url
        }
        const { error } = await supabase
            .from("categories")
            .update({ title: editTitle.trim(), image_url })
            .eq("id", item.id)
        setSavingId(null)
        if (error) {
            setMessage("Ошибка: " + error.message)
        } else {
            setEditingId(null)
            loadCategories()
            setSuccess("Изменения сохранены ✓")
            setTimeout(() => setSuccess(""), 3000)
        }
    }

    const deleteCategory = async (id) => {
        if (!confirm("Удалить категорию?")) return
        const { error } = await supabase.from("categories").delete().eq("id", id)
        if (error) {
            setMessage("Ошибка: " + error.message)
        } else {
            loadCategories()
        }
    }

    const logout = async () => {
        await signOut()
        navigate("/login")
    }

    if (loading || !isAdmin) return null

    return (
        <div className="mx-auto w-full max-w-[1400px] px-4 md:px-6">
            <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <img src={Logo} alt="TajShop" className="w-[120px] shrink-0 md:w-[180px]" />
                <div className="order-last min-w-0 basis-full md:order-none md:basis-auto md:flex-1">
                    <h1 className="text-[24px] font-bold leading-tight md:text-[32px]">Админ-панель</h1>
                    <p className="truncate text-sm text-gray-500">Вы вошли как {user.email}</p>
                </div>
                <div className="ml-auto flex shrink-0 gap-2">
                    <Link to="/" className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold hover:bg-gray-50">На сайт</Link>
                    <button onClick={logout} className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Выйти</button>
                </div>
            </header>

            {/* На телефоне вкладки прокручиваются вбок и остаются вверху экрана */}
            <nav className="sticky top-0 z-30 -mx-4 mt-4 flex gap-2 overflow-x-auto bg-[#f2f4f1]/95 px-4 py-3 backdrop-blur [scrollbar-width:none] md:-mx-6 md:px-6">
                {tabs.map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => setTab(key)}
                        className={`shrink-0 rounded-xl px-5 py-2 font-semibold ${tab === key ? "bg-green-600 text-white" : "border border-gray-300 bg-white"}`}
                    >
                        {label}
                    </button>
                ))}
            </nav>

            {tab === "categories" && (
                <>
                    <h2 className="mt-4 text-[22px] font-bold md:text-[25px]">Категории</h2>
                    <form onSubmit={addCategory} className="flex flex-wrap gap-3 mt-[15px]">
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Название новой категории"
                            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[240px] sm:flex-1"
                        />
                        <input
                            key={inputKey}
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[240px] sm:flex-1"
                        />
                        <button disabled={adding} className="flex w-full items-center sm:w-auto justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed">
                            {adding && <Spinner />}
                            {adding ? "Добавляем..." : "Добавить"}
                        </button>
                    </form>
                    {message && <p className="text-red-500 mt-3">{message}</p>}
                    {success && <p className="text-green-600 mt-3">{success}</p>}

                    <div className="flex flex-col gap-3 mt-[20px]">
                        {categories.map((item) => (
                            <div key={item.id} className="flex flex-wrap justify-between items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
                                {editingId === item.id ? (
                                    <>
                                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                                            {item.image_url && <img src={item.image_url} alt={item.title} className="h-[50px] w-[50px] object-contain" />}
                                            <input
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                className="w-full min-w-0 rounded-xl border border-gray-300 p-2 sm:w-auto sm:min-w-[200px] sm:flex-1"
                                            />
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setEditFile(e.target.files[0])}
                                                className="w-full min-w-0 rounded-xl border border-gray-300 p-2 sm:w-auto sm:min-w-[200px] sm:flex-1"
                                            />
                                        </div>
                                        <div className="flex w-full gap-2 sm:w-auto">
                                            <button onClick={() => saveCategory(item)} disabled={savingId !== null} className="flex flex-1 items-center sm:flex-none justify-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed">
                                                {savingId === item.id && <Spinner />}
                                                {savingId === item.id ? "Сохраняем..." : "Сохранить"}
                                            </button>
                                            <button onClick={() => setEditingId(null)} disabled={savingId !== null} className="flex-1 rounded-xl border border-gray-300 px-4 py-2 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none">Отмена</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex min-w-0 items-center gap-3">
                                            {item.image_url && <img src={item.image_url} alt={item.title} className="h-[50px] w-[50px] shrink-0 object-contain" />}
                                            <span className="break-words font-semibold">{item.title}</span>
                                        </div>
                                        <div className="flex w-full gap-2 sm:w-auto">
                                            <button onClick={() => startEdit(item)} className="flex-1 sm:flex-none rounded-xl border border-green-600 px-4 py-2 text-green-600 hover:bg-green-50">Изменить</button>
                                            <button onClick={() => deleteCategory(item.id)} className="flex-1 sm:flex-none rounded-xl border border-red-400 px-4 py-2 text-red-500 hover:bg-red-50">Удалить</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}

            {tab === "orders" && <AdminOrders />}
            {tab === "products" && <AdminProducts />}
            {tab === "slides" && <AdminSlides />}
            {tab === "reviews" && <AdminReviews />}
            {tab === "settings" && <AdminSettings />}
        </div>
    )
}

export default Admin