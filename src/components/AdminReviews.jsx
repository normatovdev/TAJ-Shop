import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { formatDate } from '../lib/order.js'

// Отзывы покупателей. Оставить отзыв может только тот, кому товар доставили
// (заказ в статусе «Доставлен»). Админ может удалить отзыв, например со спамом.

const fetchReviews = async () => {
    const { data, error } = await supabase
        .from("reviews")
        .select("id, author, rating, body, created_at, product_id, product:products(name)")
        .order("created_at", { ascending: false })
        .limit(300)
    return error ? { error: error.message } : { reviews: data }
}

const AdminReviews = () => {
    const [result, setResult] = useState(null)
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchReviews().then(setResult)
    }, [])

    const remove = async (r) => {
        if (!confirm(`Удалить отзыв «${r.author}» о товаре «${r.product?.name || r.product_id}»?`)) return
        setMessage("")
        const { error } = await supabase.rpc("delete_review", { p_id: r.id })
        if (error) setMessage("Ошибка: " + error.message)
        else fetchReviews().then(setResult)
    }

    if (!result) return <p className="mt-6 text-gray-500">Загружаем отзывы…</p>
    if (result.error) {
        return (
            <p className="mt-6 rounded-2xl bg-red-50 p-4 text-red-600">
                Не удалось загрузить отзывы: {result.error}. Выполните файл supabase/shop_v2.sql в Supabase → SQL Editor.
            </p>
        )
    }

    const list = result.reviews

    return (
        <div>
            <h2 className="mt-4 text-[22px] font-bold md:text-[25px]">Отзывы ({list.length})</h2>
            <p className="text-sm text-gray-500">
                Отзыв может оставить только покупатель, которому товар доставили. Чтобы покупатель мог оценить товар,
                поставьте его заказу статус «Доставлен».
            </p>
            {message && <p className="mt-3 text-red-500">{message}</p>}
            <div className="mt-[15px] flex flex-col gap-3">
                {list.length === 0 && <p className="text-gray-500">Отзывов пока нет</p>}
                {list.map((r) => (
                    <div key={r.id} className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.08)]">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="font-semibold">{r.product?.name || `Товар №${r.product_id}`}</p>
                                <p className="text-sm text-gray-500">
                                    <span className="text-yellow-500">{"★".repeat(r.rating)}</span>
                                    <span className="text-gray-300">{"★".repeat(5 - r.rating)}</span>
                                    {" · "}{r.author} · {formatDate(r.created_at)}
                                </p>
                            </div>
                            <button onClick={() => remove(r)} className="w-full rounded-xl border border-red-400 px-4 py-2 text-red-500 hover:bg-red-50 sm:w-auto">Удалить</button>
                        </div>
                        {r.body && <p className="mt-2 whitespace-pre-line text-gray-700">{r.body}</p>}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default AdminReviews
