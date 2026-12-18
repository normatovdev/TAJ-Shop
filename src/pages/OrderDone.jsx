import { Link, useLocation, useParams } from "react-router-dom";
import { Check } from "@boxicons/react";
import { telHref } from "../data/Shop.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useShop } from "../context/SettingsContext.jsx";
import { useI18n, rich } from "../i18n/I18nContext.jsx";

const OrderDone = () => {
  const { id } = useParams();
  const order = useLocation().state?.order;
  const { user } = useAuth();
  const { phone } = useShop();
  const { t, money } = useI18n();

  const city = order?.city === "other" ? null : order?.city === "khujand" ? t("checkout.cityKhujand") : null;
  const delivery = order?.delivery == null ? t("delivery.agreed") : order.delivery ? money(order.delivery) : t("delivery.free");

  return (
    <div className="wrap pt-10">
      <div className="mx-auto max-w-[720px] rounded-[36px] bg-surface p-6 text-center md:p-12">
        <span className="mx-auto flex h-20 w-20 animate-rise items-center justify-center rounded-full bg-taj text-black">
          <Check width={44} height={44} fill="currentColor" />
        </span>
        <h1 className="mt-6 font-display text-[28px] font-bold leading-tight tracking-[-0.035em] md:text-[40px]">{t("done.title", { id })}</h1>
        <p className="mx-auto mt-3 max-w-[460px] text-[16px] text-ink-soft">
          {rich(t("done.call"), { phone: order?.phone ? <b className="font-semibold text-ink">{order.phone}</b> : t("done.you") })}
        </p>

        {order && (
          <div className="mt-8 rounded-[22px] bg-paper p-5 text-left">
            <ul className="space-y-2 text-[15px]">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4">
                  <span className="min-w-0">{i.name} <span className="text-ink-mute">× {i.qty}</span></span>
                  <span className="shrink-0 font-medium">{money(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-[15px] text-ink-soft">
              <p className="flex justify-between gap-4"><span>{t("cart.delivery")}</span><span className="text-right">{delivery}</span></p>
              <p className="flex justify-between gap-4">
                <span>{t("done.address")}</span>
                <span className="max-w-[60%] text-right">{city ? `${city}, ${order.address}` : order.address}</span>
              </p>
              <p className="flex justify-between gap-4"><span>{t("done.payment")}</span><span>{t(`pay.${order.payment}`)}</span></p>
            </div>
            <p className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="font-semibold">{t("checkout.toPay")}</span>
              <span className="price text-[26px] font-semibold text-taj-deep">{money(order.total)}</span>
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="flex h-13 items-center rounded-full bg-taj px-7 font-semibold text-black hover:bg-taj-hover">
            {t("done.back")}
          </Link>
          {user && (
            <Link to="/orders" className="flex h-13 items-center rounded-full bg-paper px-7 font-semibold hover:bg-paper-deep">
              {t("header.myOrders")}
            </Link>
          )}
        </div>
        {phone && (
          <p className="mt-6 text-sm text-ink-mute">
            {t("done.questions")} <a href={telHref(phone)} className="font-medium text-ink hover:underline">{phone}</a>
          </p>
        )}
      </div>
    </div>
  );
};

export default OrderDone;
