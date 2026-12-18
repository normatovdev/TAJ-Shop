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
};

export const money = (n) => `${n.toLocaleString("ru-RU")} с.`;

export const telHref = (phone) => `tel:${(phone || "").replace(/[^\d+]/g, "")}`;
