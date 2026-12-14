// Фон слайда. Ключи хранятся в базе (slides.theme), их не переименовывать.
// bg — цвет панели, stage — цвет подиума под товаром, dark — светлый текст.
export const slideThemes = {
  green: { name: "Зелёная", bg: "bg-[#d4f5dc]", stage: "bg-[#b4ecc2]", dark: false },
  blue: { name: "Синяя", bg: "bg-[#dbe4ff]", stage: "bg-[#c2d1ff]", dark: false },
  gray: { name: "Серая", bg: "bg-[#e3e7e9]", stage: "bg-[#cdd4d8]", dark: false },
  pink: { name: "Розовая", bg: "bg-[#fbe1e8]", stage: "bg-[#f6c7d4]", dark: false },
  sky: { name: "Небесная", bg: "bg-[#d3ecfb]", stage: "bg-[#b5ddf6]", dark: false },
  night: { name: "Тёмная", bg: "bg-[#16191d]", stage: "bg-[#2a2f35]", dark: true },
};
