import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase.js";
import { DEFAULT_SETTINGS } from "../data/Shop.js";
import { useI18n } from "../i18n/I18nContext.jsx";

// Контакты и условия доставки из базы. Последние полученные значения
// хранятся в браузере, чтобы при следующем заходе они были видны сразу.

const SettingsContext = createContext(null);
const KEY = "shopSettings";

const num = (v, fallback) => (v === null || v === undefined || v === "" || isNaN(Number(v)) ? fallback : Number(v));

const normalize = (row) => ({
  ...DEFAULT_SETTINGS,
  ...row,
  free_from: num(row.free_from, DEFAULT_SETTINGS.free_from),
  khujand_fee: num(row.khujand_fee, DEFAULT_SETTINGS.khujand_fee),
  other_fee: num(row.other_fee, null),
});

const saved = () => {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY)) || {});
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

const fetchSettings = async () => {
  const { data, error } = await supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle();
  return error || !data ? null : normalize(data);
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(saved);

  const apply = useCallback((next) => {
    if (!next) return;
    setSettings(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const reload = useCallback(() => fetchSettings().then(apply), [apply]);

  useEffect(() => {
    fetchSettings().then(apply);
  }, [apply]);

  const value = useMemo(() => ({ settings, reload }), [settings, reload]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

// Настройки магазина + адрес на языке сайта
// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  const { settings, reload } = useContext(SettingsContext);
  const { lang } = useI18n();
  const address = settings[`address_${lang}`] || settings.address_ru;
  return { ...settings, address, reload };
}
