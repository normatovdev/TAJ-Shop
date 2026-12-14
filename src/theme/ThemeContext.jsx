import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

// По умолчанию светлая. Тёмная — только если человек сам её выбрал.
// Тот же выбор делает скрипт в index.html до загрузки React, чтобы не мигало.
const initialTheme = () => (localStorage.getItem("theme") === "dark" ? "dark" : "light");

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0f1110" : "#f2f4f1");
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    setTheme(next);
  };

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext);
}
