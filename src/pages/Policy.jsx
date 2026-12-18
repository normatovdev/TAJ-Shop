import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader.jsx";
import { useShop } from "../context/SettingsContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";
import { POLICIES, POLICY_LINKS, POLICY_UPDATED } from "../data/policies.js";

// Страницы для покупателей: /terms, /returns, /privacy. Тексты — data/policies.js.

const Policy = ({ doc }) => {
  const { t, lang, money } = useI18n();
  const shop = useShop();
  const page = POLICIES[doc][lang] || POLICIES[doc].ru;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${page.title} — TajShop`;
    return () => {
      document.title = "TAJShop.tj";
    };
  }, [page.title]);

  const vars = {
    phone: shop.phone || "—",
    email: shop.email || "—",
    address: shop.address || "—",
    free: money(shop.free_from),
    fee: money(shop.khujand_fee),
    other: shop.other_fee == null ? t("delivery.agreed") : money(shop.other_fee),
  };
  const fill = (text) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  const updated = new Date(POLICY_UPDATED).toLocaleDateString(lang === "en" ? "en-GB" : "ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });

  return (
    <div className="wrap">
      <PageHeader title={page.title}>{page.lead}</PageHeader>

      <div className="rounded-[22px] bg-surface px-6 py-2 md:px-10">
        {page.sections.map(([title, paragraphs], i) => (
          <section key={title} className={`py-6 ${i > 0 ? "border-t border-line" : ""}`}>
            <h2 className="font-display text-[19px] font-bold tracking-[-0.02em]">{title}</h2>
            {paragraphs.map((p) => (
              <p key={p} className="mt-2 max-w-[70ch] text-[16px] leading-relaxed text-ink-soft">{fill(p)}</p>
            ))}
          </section>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t("footer.buyers")} className="flex flex-wrap gap-2">
          {POLICY_LINKS.filter((l) => l.doc !== doc).map((l) => (
            <Link key={l.to} to={l.to} className="rounded-full bg-surface px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-ink hover:text-on-ink">
              {t(l.key)}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-ink-mute">{t("policy.updated", { date: updated })}</p>
      </div>
    </div>
  );
};

export default Policy;
