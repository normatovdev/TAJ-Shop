export const commonFields = [
  { label: "Цвет", options: ["Чёрный", "Белый", "Серый", "Серебристый", "Синий", "Зелёный", "Красный"] },
];

const groups = [
  {
    match: /смартф|телефон/i,
    fields: [
      { label: "Встроенная память", options: ["64 ГБ", "128 ГБ", "256 ГБ", "512 ГБ", "1 ТБ"] },
      { label: "Основная камера", options: ["12 МП", "48 МП", "50 МП", "108 МП", "200 МП"] },
      { label: "Диагональ экрана", options: ['6.1"', '6.4"', '6.7"', '6.9"'] },
      { label: "Оперативная память", options: ["4 ГБ", "6 ГБ", "8 ГБ", "12 ГБ", "16 ГБ"] },
      { label: "Аккумулятор", options: ["4000 мАч", "5000 мАч", "6000 мАч", "7000 мАч"] },
      { label: "Сеть", options: ["4G", "5G"] },
    ],
  },
  {
    match: /ноутбук/i,
    fields: [
      { label: "Процессор", options: ["Intel Core i5", "Intel Core i7", "AMD Ryzen 5", "AMD Ryzen 7", "Apple M-серии"] },
      { label: "Оперативная память", options: ["8 ГБ", "16 ГБ", "32 ГБ"] },
      { label: "Накопитель SSD", options: ["256 ГБ", "512 ГБ", "1 ТБ"] },
      { label: "Диагональ экрана", options: ['13"', '14"', '15.6"', '16"'] },
      { label: "Видеокарта", options: ["Встроенная", "NVIDIA RTX"] },
      { label: "Время работы", options: [] },
    ],
  },
  {
    match: /час/i,
    fields: [
      { label: "Размер корпуса", options: ["40 мм", "42 мм", "44 мм", "46 мм"] },
      { label: "Совместимость", options: ["iOS", "Android", "iOS и Android"] },
      { label: "Водозащита", options: ["Есть", "Нет"] },
      { label: "Время работы", options: [] },
    ],
  },
  {
    match: /науш/i,
    fields: [
      { label: "Тип", options: ["Вкладыши (TWS)", "Накладные", "Полноразмерные"] },
      { label: "Подключение", options: ["Bluetooth", "Проводные"] },
      { label: "Шумоподавление", options: ["Есть", "Нет"] },
      { label: "Время работы", options: [] },
    ],
  },
  {
    match: /игров/i,
    fields: [
      { label: "Платформа", options: ["PlayStation", "Xbox", "ПК"] },
      { label: "Тип", options: ["Консоль", "Геймпад", "Игра"] },
      { label: "Накопитель", options: ["512 ГБ", "825 ГБ", "1 ТБ"] },
    ],
  },
  {
    match: /аксесс/i,
    fields: [
      { label: "Тип", options: ["Зарядка", "Чехол", "Кабель"] },
      { label: "Мощность", options: ["20 Вт", "30 Вт", "65 Вт"] },
      { label: "Совместимость", options: [] },
    ],
  },
];

export const fieldsFor = (title = "") => groups.find((g) => g.match.test(title))?.fields || [];