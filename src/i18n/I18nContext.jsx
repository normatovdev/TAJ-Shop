import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DICT, LANGS } from "./dict.js";

const I18nContext = createContext(null);

const fill = (str, vars = {}) => str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

const initialLang = () => {
  const saved = localStorage.getItem("lang");
  if (DICT[saved]) return saved;
  const nav = (navigator.language || "").slice(0, 2);
  if (nav === "tg") return "tg";
  if (nav === "en") return "en";
  return "ru";
};

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLang);
  const meta = LANGS.find((l) => l.code === lang);

  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const str = DICT[lang][key] ?? DICT.ru[key] ?? key;
      return typeof str === "string" ? fill(str, vars) : key;
    },
    [lang]
  );

  const num = useCallback((n) => Number(n).toLocaleString(meta.numberLocale), [meta]);

  // Форма слова по числу: tp("goods", 5) → «5 товаров» / «5 items» / «5 мол»
  const tp = useCallback(
    (key, n, vars) => {
      const forms = DICT[lang][key] ?? DICT.ru[key];
      const rule = lang === "tg" ? "other" : new Intl.PluralRules(meta.locale).select(n);
      return fill(forms[rule] ?? forms.other, { ...vars, n: num(n) });
    },
    [lang, meta, num]
  );

  const money = useCallback((n) => `${num(n)} ${DICT[lang].cur}`, [lang, num]);

  const date = useCallback(
    (iso) =>
      new Date(iso).toLocaleString(lang === "tg" ? "ru-RU" : meta.locale,
        lang === "tg"
          ? { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }
          : { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }),
    [lang, meta]
  );

  const value = useMemo(() => ({ lang, setLang, t, tp, num, money, date, cur: DICT[lang].cur }), [lang, t, tp, num, money, date]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n() {
  return useContext(I18nContext);
}

// Подставляет в перевод React-элементы: rich(t("done.call"), { phone: <b>…</b> })
// eslint-disable-next-line react-refresh/only-export-components
export function rich(str, parts) {
  return str.split(/(\{\w+\})/g).map((piece, i) => {
    const key = piece.match(/^\{(\w+)\}$/)?.[1];
    return key && key in parts ? <span key={i}>{parts[key]}</span> : piece;
  });
}
