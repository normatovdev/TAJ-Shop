import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { slideThemes } from '../data/slideThemes.js'
import { uploadImage } from '../lib/uploadImage.js'

const fetchSlides = async () => {
  const { data } = await supabase.from("slides").select("*").order("position").order("id")
  return data || []
}

const emptyForm = {
  badge: "", title: "", accent: "", description: "", price: "", old_price: "",
  theme: "green", button_text: "", link: "/categories", duration: "6", active: true,
}

// На телефоне каждое поле во всю ширину, с 640px — в ряд
const field = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[200px] sm:flex-1"
const wide = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3 sm:w-auto sm:min-w-[260px] sm:flex-[2]"

const fmt = (v) => (v === "" || v === null ? "" : Number(v).toLocaleString("ru-RU"))
const digits = (v) => v.replace(/\D/g, "")

const Spinner = () => (
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
)

const AdminSlides = () => {
  const [slides, setSlides] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [file, setFile] = useState(null)
  const [inputKey, setInputKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState("")

  const loadSlides = () => fetchSlides().then(setSlides)

  useEffect(() => {
    fetchSlides().then(setSlides)
    supabase.from("categories").select("*").order("id").then(({ data }) => setCategories(data || []))
  }, [])

  const set = (name, value) => setForm({ ...form, [name]: value })
  const change = (e) => set(e.target.name, e.target.value)

  const links = [
    { value: "/", title: "Главная" },
    { value: "/categories", title: "Все товары" },
    { value: "/actions", title: "Акции" },
    ...categories.map((c) => ({ value: `/categories?c=${c.id}`, title: `Категория: ${c.title}` })),
  ]

  const reset = () => {
    setForm(emptyForm)
    setEditingId(null)
    setFile(null)
    setInputKey(inputKey + 1)
  }

  const startEdit = (s) => {
    setEditingId(s.id)
    setForm({
      badge: s.badge || "",
      title: s.title || "",
      accent: s.accent || "",
      description: s.description || "",
      price: s.price ?? "",
      old_price: s.old_price ?? "",
      theme: s.theme || "green",
      button_text: s.button_text || "",
      link: s.link || "",
      duration: String(s.duration ?? 6),
      active: s.active,
    })
    setFile(null)
    setInputKey(inputKey + 1)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (saving) return
    const price = form.price === "" ? null : Number(form.price)
    const oldPrice = form.old_price === "" ? null : Number(form.old_price)
    const duration = Number(form.duration)
    if (!form.title.trim()) {
      setMessage("Укажите заголовок")
      return
    }
    if (oldPrice !== null && (price === null || !(oldPrice > price))) {
      setMessage("Старая цена должна быть больше цены")
      return
    }
    if (isNaN(duration) || duration < 2 || duration > 60) {
      setMessage("Время показа: от 2 до 60 секунд")
      return
    }
    if (!editingId && !file) {
      setMessage("Выберите картинку слайда")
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
    const row = {
      badge: form.badge.trim() || null,
      title: form.title.trim(),
      accent: form.accent.trim() || null,
      description: form.description.trim() || null,
      price,
      old_price: oldPrice,
      theme: form.theme,
      button_text: form.button_text.trim() || null,
      link: form.link || null,
      duration,
      active: form.active,
    }
    if (!editingId) row.position = slides.length ? Math.max(...slides.map((s) => s.position)) + 1 : 1
    if (image_url) row.image_url = image_url
    const { error } = editingId
      ? await supabase.from("slides").update(row).eq("id", editingId)
      : await supabase.from("slides").insert(row)
    setSaving(false)
    if (error) {
      setMessage("Ошибка: " + error.message)
    } else {
      setSuccess(editingId ? "Изменения сохранены ✓" : "Слайд добавлен ✓")
      setTimeout(() => setSuccess(""), 3000)
      reset()
      loadSlides()
    }
  }

  const toggle = async (s) => {
    await supabase.from("slides").update({ active: !s.active }).eq("id", s.id)
    loadSlides()
  }

  const move = async (i, dir) => {
    const a = slides[i]
    const b = slides[i + dir]
    if (!b) return
    await Promise.all([
      supabase.from("slides").update({ position: b.position }).eq("id", a.id),
      supabase.from("slides").update({ position: a.position }).eq("id", b.id),
    ])
    loadSlides()
  }

  const remove = async (id) => {
    if (!confirm("Удалить слайд?")) return
    const { error } = await supabase.from("slides").delete().eq("id", id)
    if (error) {
      setMessage("Ошибка: " + error.message)
    } else {
      loadSlides()
    }
  }

  return (
    <div>
      <h2 className="mt-4 text-[22px] font-bold md:text-[25px]">{editingId ? "Изменить слайд" : "Добавить слайд"}</h2>
      <form onSubmit={submit} className="flex flex-wrap gap-3 mt-[15px]">
        <input name="title" value={form.title} onChange={change} placeholder="Заголовок *" className={wide} />
        <input name="accent" value={form.accent} onChange={change} placeholder="Подзаголовок (цветной текст)" className={wide} />
        <input name="badge" value={form.badge} onChange={change} placeholder="Бейдж (например: 🔥 ХИТ)" className={field} />
        <input name="description" value={form.description} onChange={change} placeholder="Описание" className={wide} />

        <input value={fmt(form.price)} onChange={(e) => set("price", digits(e.target.value))} inputMode="numeric" placeholder="Цена, с." className={field} />
        <input value={fmt(form.old_price)} onChange={(e) => set("old_price", digits(e.target.value))} inputMode="numeric" placeholder="Старая цена, с. (если есть скидка)" className={field} />

        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:min-w-[200px] sm:flex-1">
          <span className="text-sm text-gray-500">Цвет фона</span>
          <select name="theme" value={form.theme} onChange={change} className="rounded-xl border border-gray-300 bg-white p-3">
            {Object.entries(slideThemes).map(([key, t]) => (
              <option key={key} value={key}>{t.name}</option>
            ))}
          </select>
          <div className={`h-6 rounded-lg ${(slideThemes[form.theme] || slideThemes.green).bg}`} />
        </div>

        <input name="button_text" value={form.button_text} onChange={change} placeholder="Текст кнопки (например: Купить)" className={field} />
        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:min-w-[200px] sm:flex-1">
          <span className="text-sm text-gray-500">Кнопка ведёт на</span>
          <select name="link" value={form.link} onChange={change} className="rounded-xl border border-gray-300 bg-white p-3">
            {links.map((l) => (
              <option key={l.value} value={l.value}>{l.title}</option>
            ))}
          </select>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-1 sm:w-auto sm:min-w-[200px] sm:flex-1">
          <span className="text-sm text-gray-500">Время показа, секунд</span>
          <input name="duration" type="number" min="2" max="60" value={form.duration} onChange={change} className="rounded-xl border border-gray-300 bg-white p-3" />
        </div>

        <label className="flex w-full items-center gap-2 p-3 sm:w-auto sm:min-w-[200px] sm:flex-1">
          <input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
          Показывать на сайте
        </label>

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

      <h2 className="mt-8 text-[22px] font-bold md:text-[25px]">Слайды ({slides.length})</h2>
      <div className="mt-[15px] flex flex-col gap-3">
        {slides.map((s, i) => (
          <div key={s.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)] ${s.active ? "" : "opacity-60"}`}>
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {s.image_url && <img src={s.image_url} alt={s.title} className="h-[60px] w-[60px] shrink-0 object-contain" />}
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-gray-500">{s.duration} сек · {s.active ? "Показывается" : "Скрыт"}</p>
              </div>
            </div>
            <div className="grid w-full grid-cols-[auto_auto_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-1.5 text-sm sm:flex sm:w-auto sm:gap-2 sm:text-base [&>button]:px-2 sm:[&>button]:px-4">
              <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-xl border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:opacity-40">↑</button>
              <button onClick={() => move(i, 1)} disabled={i === slides.length - 1} className="rounded-xl border border-gray-300 px-3 py-2 hover:bg-gray-50 disabled:opacity-40">↓</button>
              <button onClick={() => toggle(s)} className="rounded-xl border border-gray-300 px-4 py-2 hover:bg-gray-50">{s.active ? "Скрыть" : "Показать"}</button>
              <button onClick={() => startEdit(s)} className="rounded-xl border border-green-600 px-4 py-2 text-green-600 hover:bg-green-50">Изменить</button>
              <button onClick={() => remove(s.id)} className="rounded-xl border border-red-400 px-4 py-2 text-red-500 hover:bg-red-50">Удалить</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminSlides
