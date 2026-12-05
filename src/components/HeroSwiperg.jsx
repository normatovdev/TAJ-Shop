import { useState, useEffect } from "react";

import iphoneBurgundy from "../assets/iphone-18-pro-max-burgundy-cutout.png";
import macbook from "../assets/macbook_cutout.png";
import airpods from "../assets/airpods_cutout.png";
import ps5 from "../assets/ps5_cutout.png";
const slides = [
  {
    id: 1,
    badge: "🔥 ХИТ • НОВИНКА",
    title: "iPhone 18 Pro Max",
    accent: "Burgundy",
    desc: "Титановый корпус. Чип A20 Pro. Камера 48 Мп, которая видит в темноте. Цвет, который невозможно перепутать.",
    price: 18800, 
    oldPrice: 22000, 
    discount: "-15%",
    img: iphoneBurgundy,
    bg: "from-[#EAF7EC] via-[#F0F9F1] to-[#CFF0D6]",
    btn: "Купить iPhone",
  },
  {
    id: 2,
    badge: "⚡ Macbook Pro • M5",
    title: "MacBook Pro M5",
    accent: "Монстр мощности",
    desc: "Монтаж 4K без лагов, код, игры. До 24 часов без розетки — и это не шутка.",
    price: 19990, 
    oldPrice: 21990,
    discount: "-10%",
    img: macbook,
    bg: "from-[#E8EEFF] via-[#F2F6FF] to-[#D6E4FF]",
    btn: "Выбрать Macbook Pro M5",
  },
  {
    id: 3,
    badge: "🎧 АУДИО • ТОП",
    title: "AirPods Max",
    accent: "Звук до мурашек",
    desc: "Шумоподавление, которое выключает весь мир. 20 часов музыки без остановки.",
    price: 4990, 
    oldPrice: 6800, 
    discount: "-27%",
    img: airpods,
    bg: "from-[#5A6E80] via-[#D6E0E8] to-[#FFFFFF]",
    btn: "Купить наушники",
  },
  {
    id: 4,
    badge: "🎮 ГЕЙМИНГ • PRO",
    title: "PlayStation 5 Pro",
    accent: "Играй без пределов",
    desc: "4K, 120 FPS, Ray Tracing. Плюс игровые ПК, Steam Deck и все аксессуары.",
    price: 12500, 
    oldPrice: 14000,
    discount: "-11%",
    img: ps5,
    bg: "from-[#5BB8FF] via-[#D6EFFF] to-[#FFFFFF]",
    btn: "В гейминг-зону",
    dark: true,
  },
];

export default function HeroSwiperg() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animating, setAnimating] = useState(false);

  const goTo = (index) => {
    if (index === active || animating) return;
    setAnimating(true);
    setTimeout(() => {
      setActive(index);
      setAnimating(false);
    }, 300);
  };

  const next = () => goTo((active + 1) % slides.length);
  const prev = () => goTo((active - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      next();
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, active]);

  const slide = slides[active];

  return (
    <section className="w-[100%] mx-auto mt-6">
      <div
        className={`relative md:max-h-[700px] overflow-hidden rounded-[30px] bg-gradient-to-br ${slide.bg} transition-all duration-700 shadow-[0_20px_60px_rgba(0,0,0,0.08)]`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-[#0A9A3A]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center gap-6 px-6 pt-10 pb-24 md:px-12 md:pt-6 md:pb-16">
          <div
            key={slide.id}
            className={`md:flex-[1.05] min-w-0 transition-all duration-500  ${
              animating ? "opacity-0 translate-y-4 scale-[0.98]" : "opacity-100 translate-y-0 scale-100"
            }`}>
            <span className=" mb-[20px] inline-flex items-center gap-1.5 bg-[#0A9A3A] text-white text-xs font-extrabold tracking-widest uppercase px-4 py-2 rounded-full shadow-lg shadow-green-600/30">
              {slide.badge}
            </span>

            <h1
              className={`mt-[30px] md:mt-[50px] text-[34px] md:text-[50px] leading-[0.95] font-black tracking-tight drop-shadow-sm ${
                slide.dark ? "text-white" : "text-[#0F2A18]"
              }`}
            >
              {slide.title}
              <br />
              <span className="bg-gradient-to-r from-[#0A9A3A] to-[#00C853] bg-clip-text text-transparent">
                {slide.accent}
              </span>
            </h1>

            <p
              className={`mt-4 text-base md:text-lg leading-relaxed max-w-[520px] font-medium ${
                slide.dark ? "text-white/85" : "text-[#2E4A35]"
              }`}
            >
              {slide.desc}
            </p>
            <div className="mt-6 inline-flex items-center gap-3 bg-white/90 backdrop-blur px-5 py-3 rounded-2xl shadow-md">
              <span className="text-[26px] md:text-[34px] font-black text-[#0F2A18] leading-none">
                {slide.price.toLocaleString("ru-RU")}
                <span className="text-base font-extrabold text-[#0A9A3A] ml-2">сомони</span>
              </span>
              <span className="text-base text-[#8A9A8F] line-through font-medium">
                {slide.oldPrice.toLocaleString("ru-RU")} с.
              </span>
              <span className="bg-red-500 text-white text-base font-extrabold px-2.5 py-1 rounded-full">
                {slide.discount}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button className="bg-[#0A9A3A] hover:bg-[#078A32] hover:scale-[1.03] active:scale-95 text-white font-extrabold text-base px-8 py-4 rounded-full shadow-xl shadow-green-600/30 transition">
                {slide.btn} →
              </button>
              <button
                className={`px-7 py-4 rounded-full font-bold text-base border-2 transition hover:scale-[1.02] ${
                  slide.dark
                    ? "border-white/40 text-white hover:bg-white/10"
                    : "border-[#0A9A3A]/30 bg-white text-[#0F2A18] hover:border-[#0A9A3A]"
                }`}
              >
                Все товары
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center w-full md:flex-[0.95] min-w-0">
            <div className="absolute w-[80%] aspect-square bg-white/70 rounded-full blur-3xl" />
            <img
              key={slide.id}
              src={slide.img}
              alt={slide.title}
              className={`relative z-[1] w-full max-w-[420px] max-h-[420px] object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.25)] transition-all duration-500 ${
                animating ? "opacity-0 translate-x-6 scale-[0.96]" : "opacity-100 translate-x-0 scale-100"
              }`}
              draggable={false}
            />
          </div>
        </div>

        <div className="absolute bottom-6 left-6 md:left-12 right-6 md:right-12 flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Слайд ${i + 1}`}
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  i === active
                    ? "w-10 bg-[#0A9A3A] shadow-md"
                    : "w-2.5 bg-black/25 hover:bg-black/40"
                }`}
              />
            ))}
            <span className={`ml-3 text-sm font-bold ${slide.dark ? "text-white/80" : "text-black/50"}`}>
              0{active + 1} / 0{slides.length}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={prev}
              className="w-11 h-11 bg-white/95 hover:bg-white shadow-lg rounded-full flex items-center justify-center text-base font-bold text-[#0F2A18] hover:scale-110 active:scale-95 transition"
            >
              ←
            </button>
            <button
              onClick={next}
              className="w-11 h-11 bg-[#0A9A3A] hover:bg-[#078A32] shadow-lg shadow-green-600/30 rounded-full flex items-center justify-center text-base font-bold text-white hover:scale-110 active:scale-95 transition"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}