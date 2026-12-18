import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader.jsx";
import { useShop } from "../context/SettingsContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";

const Delivary = () => {
  const { t, money } = useI18n();
  const shop = useShop();
  const free = money(shop.free_from);
  const rows = [
    { title: t("delivery.city"), value: t("delivery.free"), note: t("delivery.cityNote", { sum: free }) },
    { title: t("delivery.small"), value: money(shop.khujand_fee), note: t("delivery.smallNote", { sum: free }) },
    {
      title: t("delivery.other"),
      value: shop.other_fee == null ? t("delivery.agreedValue") : money(shop.other_fee),
      note: t("delivery.otherNote"),
    },
    { title: t("delivery.warranty"), value: t("delivery.warrantyValue"), note: t("promise.warranty.text") },
    { title: t("delivery.return"), value: t("delivery.returnValue"), note: t("promise.return.text") },
  ];

  return (
    <div className="wrap">
      <PageHeader title={t("delivery.title")}>{t("delivery.lead")}</PageHeader>
      <div className="overflow-hidden rounded-[22px] bg-surface">
        {rows.map((r, i) => (
          <div
            key={r.title}
            className={`grid gap-1 px-6 py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8 md:px-8 ${i > 0 ? "border-t border-line" : ""}`}
          >
            <div>
              <p className="text-[17px] font-semibold">{r.title}</p>
              <p className="mt-0.5 text-sm text-ink-mute">{r.note}</p>
            </div>
            <p className="price text-[26px] font-semibold md:text-right md:text-[34px]">{r.value}</p>
          </div>
        ))}
      </div>
      <Link to="/returns" className="mt-4 inline-flex rounded-full bg-surface px-5 py-3 text-[15px] font-semibold transition-colors hover:bg-ink hover:text-on-ink">
        {t("delivery.more")} →
      </Link>
    </div>
  );
};

export default Delivary;
