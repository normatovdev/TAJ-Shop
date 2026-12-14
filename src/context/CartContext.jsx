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
  const [promo, setPromo] = useState(() => load("promo", ""));

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("promo", JSON.stringify(promo));
  }, [promo]);

  const addToCart = (id, qty = 1) => {
    setCart((prev) =>
      prev.some((item) => item.id === id)
        ? prev.map((item) => (item.id === id ? { ...item, qty: Math.min(item.qty + qty, 99) } : item))
        : [...prev, { id, qty }]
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

  const clearCart = () => {
    setCart([]);
    setPromo("");
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, decrease, removeFromCart, clearCart, promo, setPromo }}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
