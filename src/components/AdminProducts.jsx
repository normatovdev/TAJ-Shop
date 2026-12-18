import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { commonFields, fieldsFor } from '../data/specFields.js'
import { uploadImage } from '../lib/uploadImage.js'

const fetchProducts = async () => {
    const { data } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id")
    return data || []
}

const emptyForm = {
    name: "", description: "", price: "", discount: false, sale: "",
    category: "", badge: "", brand: "", stock: "", keywords: "",
    specs: {}, custom: [],
}

const badgePresets = ["Хит", "Новинка"]

// На телефоне каждое поле во всю ширину, с 640px — в ряд
const field = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[200px] sm:flex-1"
const wide = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[260px] sm:flex-[2]"

const fmt = (v) => (v === "" ? "" : Number(v).toLocaleString("ru-RU"))
const digits = (v) => v.replace(/\D/g, "")
const uniq = (list) => [...new Set(list.filter(Boolean))]

const autoWords = (parts) =>
    uniq(
        parts
            .join(" ")
            .toLowerCase()
            .split(/[\s·,.;:()/"]+/)
            .filter((w) => w.length > 1)
    )

const Spinner = () => (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
)

const SelectAdd = ({ label, none, value, options, onChange }) => {
    const [adding, setAdding] = useState(false)
    const [text, setText] = useState("")
    const [extra, setExtra] = useState([])
    const list = uniq([...options, ...extra, value])

    const confirmAdd = () => {
        const v = text.trim()
        if (!v) return
        setExtra([...extra, v])
        onChange(v)
        setText("")
        setAdding(false)
    }

    const choose = (e) => {
        if (e.target.value === "__add") {
            setAdding(true)
        } else {
            setAdding(false)
            onChange(e.target.value)
        }
    }

    return (
        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:min-w-[200px] sm:flex-1">
            <span className="text-sm text-gray-500">{label}</span>
            <select value={adding ? "__add" : value} onChange={choose} className="rounded-xl border border-gray-300 bg-white p-3">
                <option value="">{none}</option>
                {list.map((o) => (
                    <option key={o} value={o}>{o}</option>
                ))}
                <option value="__add">+ Добавить новое...</option>
            </select>
            {adding && (
                <div className="flex gap-2">
                    <input
                        autoFocus
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault()
                                confirmAdd()
                            }
                        }}
                        placeholder="Новое значение"
                        className="min-w-0 flex-1 rounded-xl border border-gray-300 p-2"
                    />
                    <button type="button" onClick={confirmAdd} className="rounded-xl bg-green-600 px-4 text-white hover:bg-green-700">OK</button>
                    <button type="button" onClick={() => { setAdding(false); setText("") }} className="rounded-xl border border-gray-300 px-3 hover:bg-gray-50">✕</button>
                </div>
            )}
        </div>
    )
}

// Остаток прямо в списке: поменяли число — Enter или клик мимо сохраняет
const StockInput = ({ product, onSaved, onError }) => {
    const initial = product.stock == null ? "" : String(product.stock)
    const [value, setValue] = useState(initial)
    const [saving, setSaving] = useState(false)

    const save = async () => {
        if (value === initial || saving) return
        setSaving(true)
        const { error } = await supabase.from("products").update({ stock: value === "" ? null : Number(value) }).eq("id", product.id)
        setSaving(false)
        if (error) {
            onError("Ошибка: " + error.message)
            setValue(initial)
        } else {
            onSaved()
        }
    }

    const n = value === "" ? null : Number(value)
    const tone = n === null ? "border-gray-300 text-gray-500" : n === 0 ? "border-red-400 bg-red-50 text-red-600" : n <= 5 ? "border-amber-400 bg-amber-50 text-amber-700" : "border-green-500 text-green-700"

    return (
        <label className="flex items-center gap-2 text-sm text-gray-500">
            Остаток
            <input
                value={value}
                onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
                onBlur={save}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                inputMode="numeric"
                placeholder="—"
                title={n === null ? "Остаток не считается" : n === 0 ? "Нет в наличии" : `${n} шт.`}
                disabled={saving}
                className={`w-[72px] rounded-xl border-2 p-2 text-center font-semibold ${tone}`}
            />
        </label>
    )
}

const AdminProducts = () => {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [form, setForm] = useState(emptyForm)
    const [editingId, setEditingId] = useState(null)
    const [file, setFile] = useState(null)
    const [inputKey, setInputKey] = useState(0)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")
    const [success, setSuccess] = useState("")

    const loadProducts = () => fetchProducts().then(setProducts)

    useEffect(() => {
        fetchProducts().then(setProducts)
        supabase.from("categories").select("*").order("id").then(({ data }) => setCategories(data || []))
    }, [])

    const set = (name, value) => setForm({ ...form, [name]: value })
    const change = (e) => set(e.target.name, e.target.value)

    const titleOf = (id) => categories.find((c) => String(c.id) === String(id))?.title || ""
    const categoryTitle = titleOf(form.category)
    const catFields = fieldsFor(categoryTitle)
    const fields = [...catFields, ...commonFields]

    const brands = uniq(products.map((p) => p.brand)).sort()
    const badges = uniq([...badgePresets, ...products.map((p) => p.badge).filter((b) => b && !/^-\d+%$/.test(b))])
    const optionsFor = (f) =>
        uniq([...f.options, ...products.flatMap((p) => (p.specs || []).filter((s) => s.label === f.label).map((s) => s.value))])

    const specsList = [
        ...fields.map((f) => ({ label: f.label, value: (form.specs[f.label] || "").trim() })),
        ...form.custom.map((c) => ({ label: c.label.trim(), value: c.value.trim() })),
    ].filter((s) => s.label && s.value)

    const auto = autoWords([form.name, form.brand, categoryTitle, form.description, ...specsList.map((s) => s.value)])
    const percent = form.discount && Number(form.sale) > 0 && Number(form.sale) < Number(form.price)
        ? Math.round((1 - Number(form.sale) / Number(form.price)) * 100)
        : 0

    const setCustom = (i, key, value) =>
        set("custom", form.custom.map((c, j) => (j === i ? { ...c, [key]: value } : c)))
    const addCustom = () => set("custom", [...form.custom, { label: "", value: "" }])
    const removeCustom = (i) => set("custom", form.custom.filter((_, j) => j !== i))

    const reset = () => {
        setForm(emptyForm)
        setEditingId(null)
        setFile(null)
        setInputKey(inputKey + 1)
    }

    const startEdit = (p) => {
        const onSale = p.old_price != null && p.old_price > p.price
        const known = [...fieldsFor(titleOf(p.category)), ...commonFields].map((f) => f.label)
        const specs = {}
        const custom = []
            ; (p.specs || []).forEach((s) => {
                if (known.includes(s.label)) specs[s.label] = s.value
                else custom.push({ label: s.label, value: s.value })
            })
        setEditingId(p.id)
        setForm({
            name: p.name || "",
            description: p.description || "",
            price: (onSale ? p.old_price : p.price) ?? "",
            discount: onSale,
            sale: onSale ? p.price : "",
            category: p.category ?? "",
            badge: p.badge && !/^-\d+%$/.test(p.badge) ? p.badge : "",
            brand: p.brand || "",
            stock: p.stock == null ? "" : String(p.stock),
            keywords: p.keywords || "",
            specs,
            custom,
        })
        setFile(null)
        setInputKey(inputKey + 1)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const submit = async (e) => {
        e.preventDefault()
        if (saving) return
        const price = Number(form.price)
        const sale = Number(form.sale)
        if (!form.name.trim() || form.price === "") {
            setMessage("Укажите название и цену")
            return
        }
        if (form.discount && !(sale > 0 && sale < price)) {
            setMessage("Цена со скидкой должна быть меньше обычной")
            return
        }
        if (!editingId && !file) {
            setMessage("Выберите фото товара")
            return
        }
        setSaving(true)
        setMessage("")
        setSuccess("")
        let image_url
        if (file) {
            const { url, error: uploadError } = await uploadImage(file)
            if (uploadError) {
                setMessage("Ошибка загрузки: " + uploadError.message)
                setSaving(false)
                return
            }
            image_url = url
        }
        // В базе price — цена, по которой продаём; old_price — зачёркнутая обычная цена.
        const row = {
            name: form.name.trim(),
            description: form.description.trim() || null,
            price: form.discount ? sale : price,
            old_price: form.discount ? price : null,
            category: form.category === "" ? null : Number(form.category),
            badge: form.badge || (percent > 0 ? `-${percent}%` : null),
            brand: form.brand || null,
            specs: specsList,
            stock: form.stock === "" ? null : Number(form.stock),
            keywords: uniq([...auto, ...form.keywords.toLowerCase().split(/\s+/)]).join(" ") || null,
        }
        if (image_url) row.image_url = image_url
        const { error } = editingId
            ? await supabase.from("products").update(row).eq("id", editingId)
            : await supabase.from("products").insert(row)
        setSaving(false)
        if (error) {
            setMessage("Ошибка: " + error.message)
        } else {
            setSuccess(editingId ? "Изменения сохранены ✓" : "Товар добавлен ✓")
            setTimeout(() => setSuccess(""), 3000)
            reset()
            loadProducts()
        }
    }

    const remove = async (id) => {
        if (!confirm("Удалить товар?")) return
        const { error } = await supabase.from("products").delete().eq("id", id)
        if (error) {
            setMessage("Ошибка: " + error.message)
        } else {
            loadProducts()
        }
    }

    return (
        <div>
            <h2 className="mt-4 text-[22px] font-bold md:text-[25px]">{editingId ? "Изменить товар" : "Добавить товар"}</h2>
            <form onSubmit={submit} className="flex flex-wrap gap-3 mt-[15px]">
                <input name="name" value={form.name} onChange={change} placeholder="Название *" className={wide} />
                <input name="description" value={form.description} onChange={change} placeholder="Описание (необязательно)" className={wide} />

                <select name="category" value={form.category} onChange={change} className={field}>
                    <option value="">Категория не выбрана</option>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
                <SelectAdd label="Бренд" none="Не выбран" value={form.brand} options={brands} onChange={(v) => set("brand", v)} />
                <SelectAdd label="Метка" none="Авто (по скидке)" value={form.badge} options={badges} onChange={(v) => set("badge", v)} />

                <input value={fmt(form.price)} onChange={(e) => set("price", digits(e.target.value))} inputMode="numeric" placeholder="Обычная цена, с. *" className={field} />
                <label className="flex w-full items-center gap-2 p-3 sm:w-auto sm:min-w-[200px] sm:flex-1">
                    <input
                        type="checkbox"
                        checked={form.discount}
                        onChange={(e) => setForm({ ...form, discount: e.target.checked, sale: e.target.checked ? form.sale : "" })}
                    />
                    Товар со скидкой
                </label>
                {form.discount && (
                    <div className="flex basis-full flex-wrap items-center gap-3">
                        <input value={fmt(form.sale)} onChange={(e) => set("sale", digits(e.target.value))} inputMode="numeric" placeholder="Цена со скидкой, с. *" className={field} />
                        {percent > 0 && <span className="font-semibold text-green-600">Скидка: -{percent}%</span>}
                    </div>
                )}

                <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:min-w-[200px] sm:flex-1">
                    <span className="text-sm text-gray-500">Остаток на складе, шт.</span>
                    <input value={form.stock} onChange={(e) => set("stock", digits(e.target.value))} inputMode="numeric" placeholder="Пусто — не считать остаток" className="rounded-xl border border-gray-300 bg-white p-3" />
                </div>
                <p className="basis-full text-sm text-gray-500">Оценку и отзывы ставят покупатели после доставки — вручную их больше не вписать.</p>

                <p className="basis-full pt-2 font-semibold">
                    {catFields.length > 0 ? `Характеристики: ${categoryTitle}` : "Характеристики"}
                </p>
                {catFields.length === 0 && (
                    <p className="basis-full text-sm text-gray-500">Для этой категории нет готового набора. Выберите цвет и добавьте свои характеристики ниже.</p>
                )}
                {fields.map((f) => (
                    <SelectAdd
                        key={f.label}
                        label={f.label}
                        none="Не указано"
                        value={form.specs[f.label] || ""}
                        options={optionsFor(f)}
                        onChange={(v) => set("specs", { ...form.specs, [f.label]: v })}
                    />
                ))}

                <div className="flex basis-full flex-col gap-2">
                    <p className="font-semibold">Дополнительные характеристики</p>
                    {form.custom.map((c, i) => (
                        <div key={i} className="flex flex-wrap gap-2 rounded-xl border border-dashed border-gray-300 p-2 sm:border-0 sm:p-0">
                            <input value={c.label} onChange={(e) => setCustom(i, "label", e.target.value)} placeholder="Название (например: Материал)" className={field} />
                            <input value={c.value} onChange={(e) => setCustom(i, "value", e.target.value)} placeholder="Значение" className={field} />
                            <button type="button" onClick={() => removeCustom(i)} className="rounded-xl border border-red-400 px-4 text-red-500 hover:bg-red-50">✕</button>
                        </div>
                    ))}
                    <button type="button" onClick={addCustom} className="self-start rounded-xl border border-green-600 px-4 py-2 text-green-600 hover:bg-green-50">+ Добавить характеристику</button>
                </div>

                <div className="flex basis-full flex-col gap-2">
                    <input name="keywords" value={form.keywords} onChange={change} placeholder="Свои слова для поиска через пробел (необязательно)" className="rounded-xl border border-gray-300 p-3" />
                    <p className="text-sm text-gray-500">
                        Добавятся автоматически: {auto.length > 0 ? auto.join(" ") : "заполните название, бренд или характеристики"}
                    </p>
                </div>

                <input
                    key={inputKey}
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                    className={wide}
                />
                <div className="flex basis-full gap-2 [&>button]:flex-1 sm:[&>button]:flex-none">
                    <button disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                        {saving && <Spinner />}
                        {saving ? "Сохраняем..." : editingId ? "Сохранить" : "Добавить"}
                    </button>
                    {editingId && (
                        <button type="button" onClick={reset} disabled={saving} className="rounded-xl border border-gray-300 px-6 py-3 hover:bg-gray-50">Отмена</button>
                    )}
                </div>
            </form>
            {message && <p className="mt-3 text-red-500">{message}</p>}
            {success && <p className="mt-3 text-green-600">{success}</p>}

            <h2 className="mt-8 text-[22px] font-bold md:text-[25px]">Товары ({products.length})</h2>
            <div className="mt-[15px] flex flex-col gap-3">
                {products.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            {p.image_url && <img src={p.image_url} alt={p.name} className="h-[60px] w-[60px] shrink-0 object-contain" />}
                            <div className="min-w-0">
                                <p className="font-semibold">{p.name}</p>
                                <p className="text-sm text-gray-500">
                                    {Number(p.price).toLocaleString("ru-RU")} с. · {titleOf(p.category) || "Без категории"}
                                    {p.reviews > 0 && ` · ★ ${Number(p.rating)} (${p.reviews})`}
                                </p>
                            </div>
                        </div>
                        <StockInput key={p.stock ?? "none"} product={p} onSaved={loadProducts} onError={setMessage} />
                        <div className="flex w-full gap-2 sm:w-auto [&>button]:flex-1 sm:[&>button]:flex-none">
                            <button onClick={() => startEdit(p)} className="rounded-xl border border-green-600 px-4 py-2 text-green-600 hover:bg-green-50">Изменить</button>
                            <button onClick={() => remove(p.id)} className="rounded-xl border border-red-400 px-4 py-2 text-red-500 hover:bg-red-50">Удалить</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AdminProducts