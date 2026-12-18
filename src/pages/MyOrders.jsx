import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { DoorOpen, User } from "@boxicons/react";
import { supabase } from "../lib/supabase.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { ORDER_STATUS } from "../lib/order.js";

const fetchMyOrders = async (userId) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return error ? { error: error.message } : { orders: data };
};

const MyOrders = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { t, money, date } = useI18n();
  const [result, setResult] = useState(null);
  const userId = user?.id;

  useEffect(() => {
    if (userId) fetchMyOrders(userId).then(setResult);
  }, [userId]);

  if (!loading && !user) return <Navigate to="/login" replace />;

  const orders = result?.orders || [];

  return (
    <div className="wrap">
      <PageHeader title={t("orders.title")} />

      {user && (
        <section aria-label={t("profile.label")} className="mb-4 flex flex-wrap items-center gap-4 rounded-[22px] bg-surface p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-taj text-black">
            <User width={24} height={24} fill="currentColor" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{user.user_metadata?.name || user.email}</p>
            {user.user_metadata?.name && <p className="truncate text-sm text-ink-mute">{user.email}</p>}
          </div>
          <button
            onClick={() => {
              // Сначала уходим со страницы, иначе она сама перекинет на вход
              navigate("/");
              logout();
            }}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#e0243c] px-5 font-semibold text-white transition-colors hover:bg-[#c41a30] sm:w-auto"
          >
            <DoorOpen width={20} height={20} fill="currentColor" />
            {t("header.logout")}
          </button>
        </section>
      )}
      {!result ? (
        <div className="h-[200px] animate-pulse rounded-[22px] bg-paper-deep" />
      ) : result.error ? (
        <p className="rounded-[22px] bg-surface p-6 text-anor">{t("orders.loadErr")}</p>
      ) : orders.length === 0 ? (
        <div className="rounded-[22px] bg-surface px-6 py-16 text-center">
          <p className="font-display text-xl font-bold">{t("orders.empty")}</p>
          <p className="mt-2 text-ink-mute">{t("orders.emptyHint")}</p>
          <Link to="/categories" className="mt-6 inline-flex h-12 items-center rounded-full bg-taj px-6 font-semibold text-black hover:bg-taj-hover">
            {t("catalog.open")}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((o) => {
            const status = ORDER_STATUS[o.status] ? o.status : "new";
            return (
              <article key={o.id} className="rounded-[22px] bg-surface p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[18px] font-bold tracking-[-0.02em]">{t("orders.order", { id: o.id })}</h2>
                    <p className="text-sm text-ink-mute">{date(o.created_at)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${ORDER_STATUS[status].tone}`}>{t(`status.${status}`)}</span>
                </div>
                {status === "done" && <p className="mt-3 text-sm text-taj-deep">{t("orders.reviewHint")}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {o.items.map((i) => (
                    <Link key={i.id} to={`/product/${i.id}`} title={i.name} className="relative h-16 w-16 rounded-[14px] bg-well p-1.5">
                      <img src={i.image_url} alt={i.name} className="h-full w-full object-contain mix-blend-multiply" />
                      {i.qty > 1 && (
                        <span className="absolute -right-1 -top-1 rounded-full bg-ink px-1.5 text-[11px] font-bold text-on-ink">{i.qty}</span>
                      )}
                    </Link>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4 text-sm text-ink-soft">
                  <p>
                    {o.address}
                    <br />
                    {t(`pay.${o.payment}`)}
                  </p>
                  <p className="text-right">
                    <span className="price block text-[22px] font-semibold text-taj-deep">{money(Number(o.total))}</span>
                    {o.city === "other" && o.delivery == null && <span className="text-[13px] text-ink-mute">{t("orders.plusDelivery")}</span>}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
