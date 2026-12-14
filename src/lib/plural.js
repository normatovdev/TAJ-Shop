// plural(5, "товар", "товара", "товаров") → "товаров"
export const plural = (n, one, few, many) => {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
};

export const goods = (n) => `${n} ${plural(n, "товар", "товара", "товаров")}`;
