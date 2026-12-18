import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { money } from '../data/Shop.js'
import { CITY, ORDER_STATUS, PAYMENT, formatDate } from '../lib/order.js'

const fetchOrders = async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(300)
    return error ? { error: error.message } : { orders: data }
}

const filters = [["active", "В работе"], ["all", "Все"], ...Object.entries(ORDER_STATUS).map(([k, s]) => [k, s.label])]

const AdminOrders = () => {
    const [result, setResult] = useState(null)
    const [filter, setFilter] = useState("active")
    const [savingId, setSavingId] = useState(null)
    const [message, setMessage] = useState("")

    const load = () => fetchOrders().then(setResult)

    useEffect(() => {
        fetchOrders().then(setResult)
    }, [])

    const setStatus = async (order, status) => {
        setSavingId(order.id)
        setMessage("")
        const { error } = await supabase.from("orders").update({ status }).eq("id", order.id)
        setSavingId(null)
        if (error) setMessage("Ошибка: " + error.message)
        else load()
    }

    if (!result) return <p className="mt-[30px] text-gray-500">Загружаем заказы…</p>
    if (result.error) {
        return (
            <p className="mt-[30px] rounded-2xl bg-red-50 p-4 text-red-600">
                Не удалось загрузить заказы: {result.error}. Если таблицы ещё нет, выполните supabase/orders.sql в SQL Editor.
            </p>
        )
    }

    const orders = result.orders
    const shown = orders.filter((o) =>
        filter === "all" ? true : filter === "active" ? ["new", "confirmed", "delivering"].includes(o.status) : o.status === filter
    )
    const countOf = (key) =>
        key === "all" ? orders.length
            : key === "active" ? orders.filter((o) => ["new", "confirmed", "delivering"].includes(o.status)).length
                : orders.filter((o) => o.status === key).length

    return (
        <div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[22px] font-bold md:text-[25px]">Заказы</h2>
                <button onClick={load} className="rounded-xl border border-gray-300 bg-white px-4 py-2 hover:bg-gray-50">Обновить</button>
            </div>
            <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
                {filters.map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => setFilter(key)}
                        className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${filter === key ? "bg-black text-white" : "bg-white border border-gray-300"}`}
                    >
                        {label} · {countOf(key)}
                    </button>
                ))}
            </div>
            {message && <p className="mt-3 text-red-500">{message}</p>}

            <div className="mt-[15px] flex flex-col gap-3">
                {shown.length === 0 && <p className="text-gray-500">Заказов нет</p>}
                {shown.map((o) => (
                    <div key={o.id} className={`rounded-2xl bg-white p-4 md:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.08)] ${o.status === "new" ? "ring-2 ring-green-500" : ""}`}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <p className="text-lg font-bold">№{o.id} · {formatDate(o.created_at)}</p>
                                <p className="mt-1">
                                    <b>{o.customer_name}</b>, <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="text-green-700 underline">{o.phone}</a>
                                </p>
                                <p className="break-words text-gray-600">{CITY[o.city] ? `${CITY[o.city]}: ` : ""}{o.address}</p>
                                {o.comment && <p className="mt-1 rounded-lg bg-yellow-50 px-2 py-1 text-sm">💬 {o.comment}</p>}
                            </div>
                            <div className="w-full sm:w-auto">
                                <select
                                    value={o.status}
                                    disabled={savingId === o.id}
                                    onChange={(e) => setStatus(o, e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-white p-2.5 font-semibold"
                                >
                                    {Object.entries(ORDER_STATUS).map(([k, s]) => (
                                        <option key={k} value={k}>{s.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <ul className="mt-3 space-y-1 border-t border-gray-100 pt-3 text-sm">
                            {o.items.map((i) => (
                                <li key={i.id} className="flex justify-between gap-3">
                                    <span className="min-w-0">{i.name} × {i.qty}</span>
                                    <span className="shrink-0">{money(Number(i.price) * i.qty)}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-3 text-sm text-gray-600">
                            <span>
                                {PAYMENT[o.payment]}
                                {Number(o.discount) > 0 && ` · скидка −${money(Number(o.discount))}`}
                                {` · доставка ${o.delivery == null ? "по договорённости" : Number(o.delivery) ? money(Number(o.delivery)) : "бесплатно"}`}
                            </span>
                            <b className="text-lg text-black">{money(Number(o.total))}</b>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AdminOrders
