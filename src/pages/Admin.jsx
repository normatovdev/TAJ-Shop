import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import AdminProducts from '../components/AdminProducts.jsx'
import Logo from '../assets/Logo.png'
import AdminSlides from '../components/AdminSlides.jsx'

const Spinner = () => (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
)

const Admin = () => {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [tab, setTab] = useState("categories")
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

    const loadCategories = async () => {
        const { data } = await supabase.from("categories").select("*").order("id")
        setCategories(data || [])
    }

    useEffect(() => {
        supabase.auth.getSession().then(async ({ data }) => {
            if (!data.session) {
                navigate("/login")
                return
            }
            const { data: row } = await supabase
                .from("admins")
                .select("user_id")
                .eq("user_id", data.session.user.id)
                .maybeSingle()
            if (!row) {
                navigate("/")
                return
            }
            setUser(data.session.user)
            loadCategories()
        })
    }, [])

    const uploadImage = async (img) => {
        const ext = img.name.split(".").pop()
        const path = `${Date.now()}.${ext}`
        const { error } = await supabase.storage.from("images").upload(path, img)
        if (error) return { error }
        return { url: supabase.storage.from("images").getPublicUrl(path).data.publicUrl }
    }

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
        await supabase.auth.signOut()
        navigate("/login")
    }

    if (!user) return null

    return (
        <div className="w-[95%] max-w-[1400px] m-auto">
            <div className="flex flex-wrap justify-between items-center gap-[15px]">
                <div className='flex justify-between items-center w-[100%]'>
                    <img src={Logo} alt="Logo" className='w-[300px]' />
                    <div className="flex justify-center flex-col items-center mr-[80px]">
                        <h1 className="text-[28px] md:text-[40px] font-[500]">Админ-панель</h1>
                        <p className="text-gray-500">Вы вошли как {user.email}</p>
                    </div>
                    <button onClick={logout} className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700">Выйти</button>
                </div>
            </div>

            <div className="flex gap-3 mt-[20px]">
                <button onClick={() => setTab("categories")} className={`rounded-xl px-5 py-2 font-semibold ${tab === "categories" ? "bg-green-600 text-white" : "border border-gray-300"}`}>Категории</button>
                <button onClick={() => setTab("products")} className={`rounded-xl px-5 py-2 font-semibold ${tab === "products" ? "bg-green-600 text-white" : "border border-gray-300"}`}>Товары</button>
                <button onClick={() => setTab("slides")} className={`rounded-xl px-5 py-2 font-semibold ${tab === "slides" ? "bg-green-600 text-white" : "border border-gray-300"}`}>Слайдер</button>
            </div>

            {tab === "categories" && (
                <>
                    <h2 className="text-[25px] font-bold mt-[30px]">Категории</h2>
                    <form onSubmit={addCategory} className="flex flex-wrap gap-3 mt-[15px]">
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Название новой категории"
                            className="flex-1 min-w-[240px] rounded-xl border border-gray-300 p-3"
                        />
                        <input
                            key={inputKey}
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFile(e.target.files[0])}
                            className="flex-1 min-w-[240px] rounded-xl border border-gray-300 p-3"
                        />
                        <button disabled={adding} className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed">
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
                                        <div className="flex flex-wrap flex-1 items-center gap-3">
                                            {item.image_url && <img src={item.image_url} alt={item.title} className="h-[50px] w-[50px] object-contain" />}
                                            <input
                                                value={editTitle}
                                                onChange={(e) => setEditTitle(e.target.value)}
                                                className="flex-1 min-w-[200px] rounded-xl border border-gray-300 p-2"
                                            />
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setEditFile(e.target.files[0])}
                                                className="flex-1 min-w-[200px] rounded-xl border border-gray-300 p-2"
                                            />
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => saveCategory(item)} disabled={savingId !== null} className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed">
                                                {savingId === item.id && <Spinner />}
                                                {savingId === item.id ? "Сохраняем..." : "Сохранить"}
                                            </button>
                                            <button onClick={() => setEditingId(null)} disabled={savingId !== null} className="rounded-xl border border-gray-300 px-4 py-2 hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed">Отмена</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-3">
                                            {item.image_url && <img src={item.image_url} alt={item.title} className="h-[50px] w-[50px] object-contain" />}
                                            <span className="font-semibold">{item.title}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => startEdit(item)} className="rounded-xl border border-green-600 px-4 py-2 text-green-600 hover:bg-green-50">Изменить</button>
                                            <button onClick={() => deleteCategory(item.id)} className="rounded-xl border border-red-400 px-4 py-2 text-red-500 hover:bg-red-50">Удалить</button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}

            {tab === "products" && <AdminProducts />}
            {tab === "slides" && <AdminSlides />}
        </div>
    )
}

export default Admin