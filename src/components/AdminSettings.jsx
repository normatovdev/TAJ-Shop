import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useShop } from '../context/SettingsContext.jsx'
import { handle } from '../data/Shop.js'

// Настройки магазина: контакты, доставка, уведомления о заказах в Telegram.

const input = "w-full min-w-0 rounded-xl border border-gray-300 bg-white p-3"
const card = "mt-4 rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)] md:p-6"
const btn = "flex items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
const btnLight = "rounded-xl border border-gray-300 bg-white px-5 py-3 font-semibold hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"

const Field = ({ label, hint, children }) => (
    <label className="block min-w-0">
        <span className="mb-1 block text-sm text-gray-500">{label}</span>
        {children}
        {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
)

const digits = (v) => v.replace(/[^\d]/g, "")
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Запрос к Telegram идёт из базы (pg_net): ждём ответ до ~10 секунд
const askTelegram = async (method) => {
    const { data: id, error } = await supabase.rpc("telegram_request", { p_method: method })
    if (error) return { error: error.message }
    for (let i = 0; i < 12; i++) {
        await wait(900)
        const { data, error: e } = await supabase.rpc("telegram_response", { p_id: id })
        if (e) return { error: e.message }
        if (data) {
            let body = null
            try { body = JSON.parse(data.body) } catch { /* не JSON */ }
            if (data.status === 200 && body?.ok) return { body }
            return { error: body?.description || data.error || `Telegram ответил кодом ${data.status}` }
        }
    }
    return { error: "Telegram не ответил. Попробуйте ещё раз через минуту." }
}

const tgError = (msg) => {
    if (/Unauthorized|Not Found/i.test(msg)) return "Неверный токен бота. Скопируйте его из @BotFather ещё раз."
    if (/chat not found/i.test(msg)) return "Чат не найден. Напишите боту /start и выберите чат заново."
    if (/blocked/i.test(msg)) return "Вы заблокировали бота. Разблокируйте его в Telegram."
    return msg
}

const AdminSettings = () => {
    const { reload } = useShop()
    const [form, setForm] = useState(null)
    const [loadError, setLoadError] = useState("")
    const [saving, setSaving] = useState(false)
    const [note, setNote] = useState({ text: "", ok: true })

    const [token, setToken] = useState("")
    const [chatId, setChatId] = useState("")
    const [savedTg, setSavedTg] = useState({ token: "", chat: "" })
    const [chats, setChats] = useState(null)
    const [tgBusy, setTgBusy] = useState("")
    const [tgNote, setTgNote] = useState({ text: "", ok: true })

    useEffect(() => {
        Promise.all([
            supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle(),
            supabase.from("shop_secrets").select("*").eq("id", 1).maybeSingle(),
        ]).then(([s, sec]) => {
            if (s.error || !s.data) {
                setLoadError(s.error?.message || "нет строки настроек")
                return
            }
            const d = s.data
            setForm({
                phone: d.phone || "", email: d.email || "",
                address_ru: d.address_ru || "", address_tg: d.address_tg || "", address_en: d.address_en || "",
                free_from: String(d.free_from ?? ""), khujand_fee: String(d.khujand_fee ?? ""),
                otherAgreed: d.other_fee == null, other_fee: d.other_fee == null ? "" : String(d.other_fee),
                // поля появляются после supabase/socials.sql
                hasSocial: "telegram" in d,
                telegram: d.telegram ? "@" + d.telegram : "", instagram: d.instagram ? "@" + d.instagram : "",
            })
            const tk = sec.data?.telegram_token || ""
            const ch = sec.data?.telegram_chat_id || ""
            setToken(tk)
            setChatId(ch)
            setSavedTg({ token: tk, chat: ch })
        })
    }, [])

    if (loadError) {
        return (
            <p className="mt-6 rounded-2xl bg-red-50 p-4 text-red-600">
                Не удалось загрузить настройки: {loadError}. Выполните файл supabase/shop_v2.sql в Supabase → SQL Editor.
            </p>
        )
    }
    if (!form) return <p className="mt-6 text-gray-500">Загружаем настройки…</p>

    const set = (key, value) => setForm({ ...form, [key]: value })

    const save = async (e) => {
        e.preventDefault()
        if (saving) return
        if (form.free_from === "" || form.khujand_fee === "" || (!form.otherAgreed && form.other_fee === "")) {
            setNote({ text: "Заполните суммы доставки", ok: false })
            return
        }
        setSaving(true)
        setNote({ text: "", ok: true })
        const { error } = await supabase.from("shop_settings").update({
            phone: form.phone.trim(),
            email: form.email.trim(),
            address_ru: form.address_ru.trim(),
            address_tg: form.address_tg.trim(),
            address_en: form.address_en.trim(),
            free_from: Number(form.free_from),
            khujand_fee: Number(form.khujand_fee),
            other_fee: form.otherAgreed ? null : Number(form.other_fee),
            ...(form.hasSocial && { telegram: handle(form.telegram), instagram: handle(form.instagram) }),
        }).eq("id", 1)
        setSaving(false)
        if (error) {
            setNote({ text: "Ошибка: " + error.message, ok: false })
        } else {
            reload()
            setNote({ text: "Сохранено ✓ На сайте уже новые данные", ok: true })
            setTimeout(() => setNote({ text: "", ok: true }), 4000)
        }
    }

    const saveSecrets = async (next) => {
        const { error } = await supabase.from("shop_secrets").update(next).eq("id", 1)
        if (error) {
            setTgNote({ text: "Ошибка: " + error.message, ok: false })
            return false
        }
        setSavedTg({
            token: "telegram_token" in next ? next.telegram_token || "" : savedTg.token,
            chat: "telegram_chat_id" in next ? next.telegram_chat_id || "" : savedTg.chat,
        })
        return true
    }

    const findChats = async () => {
        if (!token.trim()) {
            setTgNote({ text: "Вставьте токен бота", ok: false })
            return
        }
        setTgBusy("find")
        setTgNote({ text: "", ok: true })
        setChats(null)
        if (token.trim() !== savedTg.token && !(await saveSecrets({ telegram_token: token.trim() }))) {
            setTgBusy("")
            return
        }
        const { body, error } = await askTelegram("getUpdates")
        setTgBusy("")
        if (error) {
            setTgNote({ text: tgError(error), ok: false })
            return
        }
        const found = new Map()
        for (const u of body.result || []) {
            const chat = (u.message || u.channel_post || u.my_chat_member)?.chat
            if (chat) found.set(String(chat.id), chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || chat.username || String(chat.id))
        }
        if (found.size === 0) {
            setTgNote({ text: "Бот пока не получил сообщений. Напишите ему /start в Telegram и нажмите «Найти мой чат» ещё раз.", ok: false })
            return
        }
        setChats([...found.entries()])
    }

    const chooseChat = async (id) => {
        setChatId(id)
        setChats(null)
        if (await saveSecrets({ telegram_token: token.trim(), telegram_chat_id: id })) {
            setTgNote({ text: "Чат выбран ✓ Теперь нажмите «Отправить проверку»", ok: true })
        }
    }

    const test = async () => {
        setTgBusy("test")
        setTgNote({ text: "", ok: true })
        const changed = token.trim() !== savedTg.token || chatId.trim() !== savedTg.chat
        if (changed && !(await saveSecrets({ telegram_token: token.trim(), telegram_chat_id: chatId.trim() }))) {
            setTgBusy("")
            return
        }
        const { error } = await askTelegram("test")
        setTgBusy("")
        setTgNote(error
            ? { text: tgError(error), ok: false }
            : { text: "Сообщение отправлено ✓ Проверьте Telegram. Теперь о каждом заказе будет приходить уведомление.", ok: true })
    }

    const turnOff = async () => {
        if (!confirm("Отключить уведомления о заказах в Telegram?")) return
        if (await saveSecrets({ telegram_token: null, telegram_chat_id: null })) {
            setToken("")
            setChatId("")
            setSavedTg({ token: "", chat: "" })
            setTgNote({ text: "Уведомления отключены", ok: true })
        }
    }

    const tgOn = savedTg.token && savedTg.chat

    return (
        <div>
            <h2 className="mt-4 text-[22px] font-bold md:text-[25px]">Настройки магазина</h2>

            <form onSubmit={save}>
                <section className={card}>
                    <h3 className="text-lg font-bold">Контакты</h3>
                    <p className="text-sm text-gray-500">Показываются в шапке, подвале, на странице «Контакты» и после заказа.</p>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <Field label="Телефон">
                            <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+992 92 000 00 00" inputMode="tel" className={input} />
                        </Field>
                        <Field label="Почта">
                            <input value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="info@tajshop.tj" type="email" className={input} />
                        </Field>
                        <Field label="Адрес (русский)">
                            <input value={form.address_ru} onChange={(e) => set("address_ru", e.target.value)} placeholder="г. Худжанд, ул. …" className={input} />
                        </Field>
                        <Field label="Адрес (тоҷикӣ)" hint="Если пусто — покажем русский">
                            <input value={form.address_tg} onChange={(e) => set("address_tg", e.target.value)} placeholder="ш. Хуҷанд, кӯч. …" className={input} />
                        </Field>
                        <Field label="Адрес (English)" hint="Если пусто — покажем русский">
                            <input value={form.address_en} onChange={(e) => set("address_en", e.target.value)} placeholder="… St, Khujand" className={input} />
                        </Field>
                    </div>
                    {form.hasSocial ? (
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                            <Field label="Telegram" hint="@имя или ссылка t.me/… Пусто — не показываем">
                                <input value={form.telegram} onChange={(e) => set("telegram", e.target.value)} placeholder="@tajshop" className={input} />
                            </Field>
                            <Field label="Instagram" hint="@имя или ссылка instagram.com/… Пусто — не показываем">
                                <input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@tajshop" className={input} />
                            </Field>
                        </div>
                    ) : (
                        <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                            Чтобы добавить Telegram и Instagram, выполните файл supabase/socials.sql в Supabase → SQL Editor.
                        </p>
                    )}
                </section>

                <section className={card}>
                    <h3 className="text-lg font-bold">Доставка</h3>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <Field label="По Худжанду бесплатно от, с.">
                            <input value={form.free_from} onChange={(e) => set("free_from", digits(e.target.value))} inputMode="numeric" className={input} />
                        </Field>
                        <Field label="По Худжанду, если заказ меньше, с.">
                            <input value={form.khujand_fee} onChange={(e) => set("khujand_fee", digits(e.target.value))} inputMode="numeric" className={input} />
                        </Field>
                    </div>
                    <p className="mt-4 text-sm text-gray-500">В другие города</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <label className="flex items-center gap-2">
                            <input type="radio" checked={form.otherAgreed} onChange={() => set("otherAgreed", true)} />
                            По договорённости (оператор скажет цену)
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="radio" checked={!form.otherAgreed} onChange={() => set("otherAgreed", false)} />
                            Фиксированная цена
                        </label>
                        {!form.otherAgreed && (
                            <input value={form.other_fee} onChange={(e) => set("other_fee", digits(e.target.value))} inputMode="numeric" placeholder="Цена, с." className="w-[140px] rounded-xl border border-gray-300 bg-white p-2.5" />
                        )}
                    </div>
                </section>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button disabled={saving} className={btn}>{saving ? "Сохраняем..." : "Сохранить контакты и доставку"}</button>
                    {note.text && <p className={note.ok ? "text-green-600" : "text-red-500"}>{note.text}</p>}
                </div>
            </form>

            <section className={`${card} mb-10`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">Уведомления о заказах в Telegram</h3>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${tgOn ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {tgOn ? "Включены" : "Выключены"}
                    </span>
                </div>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-600">
                    <li>В Telegram откройте <b>@BotFather</b>, отправьте <b>/newbot</b>, придумайте имя — он пришлёт токен.</li>
                    <li>Вставьте токен ниже.</li>
                    <li>Откройте своего нового бота и отправьте ему <b>/start</b>. Для группы — добавьте бота в группу и напишите там что-нибудь.</li>
                    <li>Нажмите «Найти мой чат», выберите чат, затем «Отправить проверку».</li>
                </ol>
                <div className="mt-4 grid gap-3 md:grid-cols-[2fr_1fr]">
                    <Field label="Токен бота">
                        <input value={token} onChange={(e) => setToken(e.target.value)} placeholder="1234567890:AA…" autoComplete="off" spellCheck={false} className={`${input} font-mono text-sm`} />
                    </Field>
                    <Field label="ID чата" hint="Заполнится сам после «Найти мой чат»">
                        <input value={chatId} onChange={(e) => setChatId(e.target.value)} placeholder="123456789" autoComplete="off" className={`${input} font-mono text-sm`} />
                    </Field>
                </div>
                {chats && (
                    <div className="mt-3 rounded-xl bg-gray-50 p-3">
                        <p className="text-sm text-gray-600">Выберите, куда присылать заказы:</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {chats.map(([id, title]) => (
                                <button key={id} type="button" onClick={() => chooseChat(id)} className="rounded-xl border border-green-600 bg-white px-4 py-2 text-green-700 hover:bg-green-50">
                                    {title} <span className="text-xs text-gray-500">({id})</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={findChats} disabled={!!tgBusy} className={btnLight}>
                        {tgBusy === "find" ? "Ищем…" : "Найти мой чат"}
                    </button>
                    <button type="button" onClick={test} disabled={!!tgBusy || !token.trim() || !chatId.trim()} className={btn}>
                        {tgBusy === "test" ? "Отправляем…" : "Отправить проверку"}
                    </button>
                    {tgOn && (
                        <button type="button" onClick={turnOff} disabled={!!tgBusy} className="rounded-xl border border-red-400 px-5 py-3 font-semibold text-red-500 hover:bg-red-50">
                            Отключить
                        </button>
                    )}
                </div>
                {tgNote.text && <p className={`mt-3 ${tgNote.ok ? "text-green-600" : "text-red-500"}`}>{tgNote.text}</p>}
            </section>
        </div>
    )
}

export default AdminSettings
