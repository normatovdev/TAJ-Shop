import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

const load = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => load("cart", []));

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Промокода больше нет — убираем то, что могло остаться в браузере
  useEffect(() => {
    localStorage.removeItem("promo");
  }, []);

  // max — сколько всего можно положить (остаток на складе, но не больше 99)
  const addToCart = (id, max = 99, qty = 1) => {
    setCart((prev) =>
      prev.some((item) => item.id === id)
        ? prev.map((item) => (item.id === id ? { ...item, qty: Math.min(item.qty + qty, max, 99) } : item))
        : max > 0
          ? [...prev, { id, qty: Math.min(qty, max) }]
          : prev
    );
  };

  const decrease = (id) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty - 1 } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, decrease, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
