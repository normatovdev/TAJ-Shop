import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase.js";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useShop } from "../context/SettingsContext.jsx";
import { useProducts } from "../data/useProducts.js";
import { useI18n, rich } from "../i18n/I18nContext.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { cartItems, orderTotals } from "../lib/order.js";

const input =
  "h-13 w-full rounded-full bg-paper px-5 text-[16px] outline-none transition-shadow placeholder:text-ink-mute focus:ring-2 focus:ring-ink";

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-[13px] text-ink-mute">{hint}</span>}
  </label>
);

const Spinner = () => <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />;

// Ошибки из базы (supabase/shop_v2.sql) приходят по-русски — переводим их
const errorKey = (error) => {
  const m = error?.message || "";
  if (m.includes("place_order") || m.includes("schema cache")) return "checkout.errOff";
  if (m.includes("Failed to fetch") || m.includes("NetworkError")) return "checkout.errNet";
  if (m.includes("Нет в наличии") || m.includes("Недостаточно товара")) return "checkout.errStock";
  if (m.includes("Укажите имя")) return "checkout.errName";
  if (m.includes("телефон")) return "checkout.errPhone";
  if (m.includes("город")) return "checkout.errCity";
  if (m.includes("адрес")) return "checkout.errAddress";
  if (m.includes("больше нет") || m.includes("Корзина пуста")) return "checkout.errGone";
  return "checkout.errGeneric";
};

const PAYMENTS = ["cash", "card"];
const CITIES = ["khujand", "other"];

const Choice = ({ name, checked, onChange, title, note }) => (
  <label
    className={`flex cursor-pointer items-start gap-3 rounded-[18px] border-2 p-4 transition-colors ${
      checked ? "border-ink" : "border-line hover:border-ink-mute"
    }`}
  >
    <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
    <span>
      <span className="block font-semibold">{title}</span>
      {note && <span className="mt-0.5 block text-[13px] text-ink-mute">{note}</span>}
    </span>
  </label>
);

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, clearCart } = useCart();
  const shop = useShop();
  const { products, loading } = useProducts();
  const { t, money } = useI18n();

  const [name, setName] = useState(user?.user_metadata?.name || "");
  const [phone, setPhone] = useState("+992 ");
  const [city, setCity] = useState("khujand");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [payment, setPayment] = useState("cash");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const items = cartItems(cart, products);
  const totals = orderTotals(items, city, shop);

  if (!loading && items.length === 0 && !sending) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!name.trim()) return setError(t("checkout.errName"));
    if (phone.replace(/\D/g, "").length < 9) return setError(t("checkout.errPhone"));
    if (!address.trim()) return setError(t("checkout.errAddress"));

    setSending(true);
    setError("");
    const { data, error } = await supabase.rpc("place_order", {
      p_name: name.trim(),
      p_phone: phone.trim(),
      p_city: city,
      p_address: address.trim(),
      p_comment: comment.trim(),
      p_payment: payment,
      p_items: cart.map(({ id, qty }) => ({ id, qty })),
    });
    if (error) {
      setSending(false);
      setError(t(errorKey(error)));
      return;
    }
    clearCart();
    navigate(`/order/${data.id}`, {
      replace: true,
      state: { order: { ...data, name: name.trim(), phone: phone.trim(), address: address.trim(), payment } },
    });
  };

  const otherNote = shop.other_fee == null ? t("checkout.otherAgreed") : t("checkout.otherFee", { fee: money(shop.other_fee) });
  const deliveryText = totals.delivery == null ? t("delivery.agreed") : totals.delivery ? money(totals.delivery) : t("delivery.free");

  return (
    <div className="wrap">
      <PageHeader title={t("checkout.title")} crumb={t("checkout.crumb")}>
        {t("checkout.lead")}
      </PageHeader>

      <form onSubmit={submit} className="flex flex-col items-start gap-4 lg:flex-row" noValidate>
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          <section className="rounded-[22px] bg-surface p-6 md:p-8">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.03em]">{t("checkout.recipient")}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label={t("checkout.name")}>
                <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              </Field>
              <Field label={t("checkout.phone")}>
                <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" required />
              </Field>
            </div>
          </section>

          <section className="rounded-[22px] bg-surface p-6 md:p-8">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.03em]">{t("checkout.delivery")}</h2>
            <p className="mt-5 text-sm font-medium text-ink-soft">{t("checkout.city")}</p>
            <div className="mt-1.5 grid gap-3 md:grid-cols-2" role="radiogroup" aria-label={t("checkout.city")}>
              {CITIES.map((key) => (
                <Choice
                  key={key}
                  name="city"
                  checked={city === key}
                  onChange={() => setCity(key)}
                  title={t(key === "khujand" ? "checkout.cityKhujand" : "checkout.cityOther")}
                  note={key === "khujand"
                    ? t("checkout.khujandNote", { sum: money(shop.free_from), fee: money(shop.khujand_fee) })
                    : otherNote}
                />
              ))}
            </div>
            <div className="mt-5 grid gap-4">
              <Field label={t("checkout.address")} hint={t(city === "khujand" ? "checkout.addressHint" : "checkout.addressOtherHint")}>
                <input className={input} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder={t("checkout.addressPh")} required />
              </Field>
              <Field label={t("checkout.comment")}>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder={t("checkout.commentPh")}
                  className="w-full resize-none rounded-[20px] bg-paper px-5 py-3.5 text-[16px] outline-none placeholder:text-ink-mute focus:ring-2 focus:ring-ink"
                />
              </Field>
            </div>
          </section>

          <section className="rounded-[22px] bg-surface p-6 md:p-8">
            <h2 className="font-display text-[20px] font-bold tracking-[-0.03em]">{t("checkout.payTitle")}</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2" role="radiogroup" aria-label={t("checkout.payTitle")}>
              {PAYMENTS.map((key) => (
                <Choice key={key} name="payment" checked={payment === key} onChange={() => setPayment(key)} title={t(`pay.${key}`)} />
              ))}
            </div>
          </section>
        </div>

        <aside className="w-full lg:sticky lg:top-36 lg:w-[380px] lg:shrink-0">
          <div className="rounded-[22px] bg-surface p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-[22px] font-bold tracking-[-0.03em]">{t("cart.summary")}</h2>
              <Link to="/cart" className="text-sm font-medium text-ink-mute hover:text-ink">{t("checkout.edit")}</Link>
            </div>

            <ul className="mt-5 space-y-3">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <span className="h-14 w-14 shrink-0 rounded-[12px] bg-well p-1.5">
                    <img src={i.image} alt="" className="h-full w-full object-contain mix-blend-multiply" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-[15px] font-medium">{i.name}</span>
                    <span className="text-[13px] text-ink-mute">{t("pcs", { n: i.qty })}</span>
                  </span>
                  <span className="shrink-0 text-[15px] font-semibold text-taj-deep">{money(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-line pt-5 text-[15px] text-ink-soft">
              <div className="flex justify-between gap-4">
                <span>{t("cart.items", { n: totals.qty })}</span>
                <span className="font-semibold text-ink">{money(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>{t("cart.delivery")}</span>
                <span className="text-right font-semibold text-ink">{deliveryText}</span>
              </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-5">
              <span className="font-semibold">{t("checkout.toPay")}</span>
              <span className="price text-[30px] font-semibold leading-none text-taj-deep">{money(totals.total)}</span>
            </div>

            {error && (
              <p role="alert" className="mt-5 rounded-[16px] bg-anor/10 px-4 py-3 text-sm text-anor">
                {error}
              </p>
            )}

            <button
              disabled={sending || items.length === 0}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-taj text-[16px] font-semibold text-black transition-colors hover:bg-taj-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending && <Spinner />}
              {sending ? t("checkout.sending") : t("checkout.submit")}
            </button>
            <p className="mt-3 text-center text-[13px] text-ink-mute">
              {user ? t("checkout.hintUser") : t("checkout.hintGuest")}
            </p>
            <p className="mt-2 text-center text-[13px] text-ink-mute">
              {rich(t("checkout.agree"), {
                terms: <Link to="/terms" target="_blank" className="underline hover:text-ink">{t("checkout.agreeTerms")}</Link>,
                privacy: <Link to="/privacy" target="_blank" className="underline hover:text-ink">{t("checkout.agreePrivacy")}</Link>,
              })}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
