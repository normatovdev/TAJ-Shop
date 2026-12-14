// Фон слайда. Ключи хранятся в базе (slides.theme), их не переименовывать.
// bg — цвет панели, stage — цвет подиума под товаром, dark — светлый текст.
// bgNight / stageNight — те же темы для тёмного режима сайта.
export const slideThemes = {
  green: { name: "Зелёная", bg: "bg-[#d4f5dc]", stage: "bg-[#b4ecc2]", bgNight: "bg-[#10291a]", stageNight: "bg-[#1b4029]", dark: false },
  blue: { name: "Синяя", bg: "bg-[#dbe4ff]", stage: "bg-[#c2d1ff]", bgNight: "bg-[#141b33]", stageNight: "bg-[#212c50]", dark: false },
  gray: { name: "Серая", bg: "bg-[#e3e7e9]", stage: "bg-[#cdd4d8]", bgNight: "bg-[#1c2024]", stageNight: "bg-[#2b3137]", dark: false },
  pink: { name: "Розовая", bg: "bg-[#fbe1e8]", stage: "bg-[#f6c7d4]", bgNight: "bg-[#2c141b]", stageNight: "bg-[#45212b]", dark: false },
  sky: { name: "Небесная", bg: "bg-[#d3ecfb]", stage: "bg-[#b5ddf6]", bgNight: "bg-[#0f2231]", stageNight: "bg-[#183449]", dark: false },
  night: { name: "Тёмная", bg: "bg-[#16191d]", stage: "bg-[#2a2f35]", bgNight: "bg-[#16191d]", stageNight: "bg-[#2a2f35]", dark: true },
};
