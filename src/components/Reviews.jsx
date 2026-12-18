import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";

// Отзывы о товаре. Оставить отзыв может только покупатель, которому товар
// доставили — это проверяет база (функции review_state и save_review).

const StarRow = ({ value, size = "text-base" }) => (
  <span className={`${size} leading-none tracking-[0.08em]`} aria-hidden>
    <span className="text-tilla">{"★".repeat(value)}</span>
    <span className="text-line">{"★".repeat(5 - value)}</span>
  </span>
);

const StarPicker = ({ value, onChange, label, starLabel }) => (
  <div role="radiogroup" aria-label={label} className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button
        key={n}
        type="button"
        role="radio"
        aria-checked={value === n}
        aria-label={starLabel(n)}
        onClick={() => onChange(n)}
        className={`text-[34px] leading-none transition-colors ${n <= value ? "text-tilla" : "text-line hover:text-tilla/60"}`}
      >
        ★
      </button>
    ))}
  </div>
);

const fetchReviews = async (productId) => {
  const [reviews, mine] = await Promise.all([
    supabase
      .from("reviews")
      .select("id, author, rating, body, created_at")
      .eq("product_id", productId)
      .order("created_at", { ascending: false }),
    supabase.rpc("review_state", { p_product: productId }),
  ]);
  return { reviews: reviews.error ? [] : reviews.data, mine: mine.error ? null : mine.data };
};

const Reviews = ({ productId }) => {
  const { user } = useAuth();
  const { t, tp, lang } = useI18n();
  const [list, setList] = useState(null);
  const [state, setState] = useState(null);
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const apply = useCallback(({ reviews, mine }) => {
    setList(reviews);
    setState(mine);
  }, []);

  const load = () => fetchReviews(productId).then(apply);

  // Новый товар — новый компонент (key в Product.jsx), а вход и выход перечитывают права
  useEffect(() => {
    fetchReviews(productId).then(apply);
  }, [productId, apply, user?.id]);

  const startEdit = () => {
    setRating(state?.mine?.rating || 0);
    setBody(state?.mine?.body || "");
    setError("");
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (rating < 1) return setError(t("reviews.errRate"));
    setSending(true);
    setError("");
    const { error } = await supabase.rpc("save_review", {
      p_product: productId,
      p_rating: rating,
      p_body: body.trim(),
      p_author: user?.user_metadata?.name || "",
    });
    setSending(false);
    if (error) return setError(t("reviews.err"));
    setEditing(false);
    load();
  };

  const remove = async () => {
    if (!state?.mine || !confirm(t("reviews.deleteConfirm"))) return;
    await supabase.rpc("delete_review", { p_id: state.mine.id });
    load();
  };

  const fmtDate = (iso) =>
    new Date(iso).toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU",
      lang === "tg" ? { day: "2-digit", month: "2-digit", year: "numeric" } : { day: "numeric", month: "long", year: "numeric" });

  const count = list?.length || 0;
  const avg = count ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
  const showForm = state?.can && (editing || state.reason === "ok");

  return (
    <section id="reviews" className="mt-4 rounded-[36px] bg-surface p-6 md:p-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">{t("reviews.title")}</h2>
        {count > 0 && (
          <p className="flex items-center gap-2 text-[15px]">
            <span className="text-tilla" aria-hidden>★</span>
            <span className="font-semibold">{avg.toFixed(1)}</span>
            <span className="text-ink-mute">{tp("reviews", count)}</span>
          </p>
        )}
      </div>

      {/* Что может сделать этот покупатель */}
      <div className="mt-5">
        {showForm ? (
          <form onSubmit={save} className="rounded-[22px] bg-paper p-5">
            <p className="font-semibold">{t("reviews.write")}</p>
            <div className="mt-3">
              <StarPicker value={rating} onChange={setRating} label={t("reviews.rate")} starLabel={(n) => t("reviews.star", { n })} />
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              rows={3}
              placeholder={t("reviews.bodyPh")}
              className="mt-3 w-full resize-none rounded-[18px] bg-surface px-4 py-3 text-[16px] outline-none placeholder:text-ink-mute focus:ring-2 focus:ring-ink"
            />
            {error && <p role="alert" className="mt-2 text-sm text-anor">{error}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button disabled={sending} className="h-11 rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover disabled:opacity-60">
                {sending ? t("reviews.sending") : state.reason === "mine" ? t("reviews.save") : t("reviews.send")}
              </button>
              {editing && state.reason === "mine" && (
                <button type="button" onClick={() => setEditing(false)} className="h-11 rounded-full bg-surface px-6 font-semibold hover:bg-paper-deep">
                  {t("reviews.cancel")}
                </button>
              )}
            </div>
          </form>
        ) : state?.reason === "mine" ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[22px] bg-paper px-5 py-4">
            <span className="font-semibold">{t("reviews.write")}</span>
            <StarRow value={state.mine.rating} />
            <span className="ml-auto flex gap-2">
              <button onClick={startEdit} className="rounded-full bg-surface px-4 py-1.5 text-sm font-semibold hover:bg-paper-deep">{t("reviews.edit")}</button>
              <button onClick={remove} className="rounded-full px-4 py-1.5 text-sm font-semibold text-anor hover:bg-anor/10">{t("reviews.delete")}</button>
            </span>
          </div>
        ) : state?.reason === "login" ? (
          <p className="text-[15px] text-ink-soft">
            <Link to="/login" className="font-semibold text-ink underline decoration-taj decoration-2 underline-offset-2">{t("reviews.login")}</Link>
          </p>
        ) : state?.reason === "not_bought" ? (
          <p className="text-[15px] text-ink-mute">{t("reviews.notBought")}</p>
        ) : null}
      </div>

      {list && count === 0 && (
        <div className="mt-6 rounded-[22px] border border-dashed border-line px-5 py-8 text-center">
          <p className="font-semibold">{t("reviews.none")}</p>
          <p className="mt-1 text-sm text-ink-mute">{t("reviews.noneHint")}</p>
        </div>
      )}

      {count > 0 && (
        <ul className="mt-6">
          {list.map((r, i) => (
            <li key={r.id} className={`py-5 ${i > 0 ? "border-t border-line" : ""}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{r.author}</span>
                <StarRow value={r.rating} />
                <span className="text-sm text-ink-mute">{fmtDate(r.created_at)}</span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-taj-deep">✓ {t("reviews.verified")}</p>
              {r.body && <p className="mt-2 max-w-[70ch] whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{r.body}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Reviews;
