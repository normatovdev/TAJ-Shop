import { Phone, Envelope, LocationPin } from "@boxicons/react";
import { telHref } from "../data/Shop.js";
import { useShop } from "../context/SettingsContext.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";

const Contact = () => {
  const { t } = useI18n();
  const shop = useShop();
  const items = [
    shop.phone && { Icon: Phone, title: t("contact.call"), text: shop.phone, href: telHref(shop.phone), big: true },
    shop.email && { Icon: Envelope, title: t("contact.mail"), text: shop.email, href: `mailto:${shop.email}` },
    shop.address && { Icon: LocationPin, title: t("contact.visit"), text: shop.address },
  ].filter(Boolean);

  return (
    <div className="wrap">
      <PageHeader title={t("contact.title")}>{t("contact.lead")}</PageHeader>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map(({ Icon, title, text, href, big }) => {
          const body = (
            <>
              <span className={`flex h-12 w-12 items-center justify-center rounded-full ${big ? "bg-taj text-black" : "bg-paper"}`}>
                <Icon width={24} height={24} fill="currentColor" />
              </span>
              <p className={`mt-8 text-sm ${big ? "opacity-60" : "text-ink-mute"}`}>{title}</p>
              <p className="mt-1 break-words font-display text-[20px] font-semibold tracking-[-0.02em]">{text}</p>
            </>
          );
          const cls = `rounded-[22px] p-6 transition-colors ${big ? "bg-ink text-on-ink hover:bg-ink-soft" : "bg-surface"} ${href && !big ? "hover:bg-paper-deep" : ""}`;
          return href ? (
            <a key={title} href={href} className={cls}>{body}</a>
          ) : (
            <div key={title} className={cls}>{body}</div>
          );
        })}
      </div>
    </div>
  );
};

export default Contact;
