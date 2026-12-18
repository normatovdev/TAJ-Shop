// Контакты и условия доставки хранятся в базе (таблица shop_settings) и
// меняются в админке, вкладка «Настройки». Здесь — значения на время загрузки.
export const DEFAULT_SETTINGS = {
  phone: "",
  email: "",
  address_ru: "",
  address_tg: "",
  address_en: "",
  free_from: 99,
  khujand_fee: 10,
  other_fee: null,
  telegram: "",
  instagram: "",
};

export const money = (n) => `${n.toLocaleString("ru-RU")} с.`;

export const telHref = (phone) => `tel:${(phone || "").replace(/[^\d+]/g, "")}`;

// Имя аккаунта из того, что ввели в админке: «@name», «name», «t.me/name» или ссылка целиком
export const handle = (v) =>
  (v || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^(www\.)?(t\.me|telegram\.me|instagram\.com)\//i, "")
    .replace(/^@/, "")
    .split(/[/?#\s]/)[0];

export const tgHref = (v) => `https://t.me/${handle(v)}`;
export const igHref = (v) => `https://instagram.com/${handle(v)}`;
