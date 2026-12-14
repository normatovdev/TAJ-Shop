import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { useSlides } from "../data/useSlides.js";
import { slideThemes } from "../data/slideThemes.js";

export default function HeroSwiperg() {
  const { slides } = useSlides();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [animating, setAnimating] = useState(false);
  const touch = useRef(null);

  if (slides.length === 0) return null;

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

  const onTouchStart = (e) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setPaused(true);
  };

  const onTouchEnd = (e) => {
    setPaused(false);
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  const slide = slides[active] || slides[0];
  const theme = slideThemes[slide.theme] || slideThemes.green;
  const dark = theme.dark;
  const hasOld = slide.old_price > slide.price;
  const percent = hasOld ? Math.round((1 - slide.price / slide.old_price) * 100) : 0;

  return (
    <section className="w-[100%] mx-auto mt-6">
      <div
        className={`relative touch-pan-y md:max-h-[700px] overflow-hidden rounded-[30px] bg-gradient-to-br ${theme.bg} transition-all duration-700 shadow-[0_20px_60px_rgba(0,0,0,0.08)]`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-[#0A9A3A]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center gap-6 px-6 pt-10 pb-24 md:px-12 md:pt-6 md:pb-16">
          <div
            key={slide.id}
            className={`md:flex-[1.05] min-w-0 transition-all duration-500  ${
              animating ? "opacity-0 translate-y-4 scale-[0.98]" : "opacity-100 translate-y-0 scale-100"
            }`}>
            {slide.badge && (
              <span className=" mb-[20px] inline-flex items-center gap-1.5 bg-[#0A9A3A] text-white text-xs font-extrabold tracking-widest uppercase px-4 py-2 rounded-full shadow-lg shadow-green-600/30">
                {slide.badge}
              </span>
            )}

            <h1
              className={`mt-[30px] md:mt-[50px] text-[34px] md:text-[50px] leading-[0.95] font-black tracking-tight drop-shadow-sm ${
                dark ? "text-white" : "text-[#0F2A18]"
              }`}
            >
              {slide.title}
              {slide.accent && (
                <>
                  <br />
                  <span className="bg-gradient-to-r from-[#0A9A3A] to-[#00C853] bg-clip-text text-transparent">
                    {slide.accent}
                  </span>
                </>
              )}
            </h1>

            {slide.description && (
              <p
                className={`mt-4 text-base md:text-lg leading-relaxed max-w-[520px] font-medium ${
                  dark ? "text-white/85" : "text-[#2E4A35]"
                }`}
              >
                {slide.description}
              </p>
            )}

            {slide.price != null && (
              <div className="mt-6 inline-flex flex-wrap items-center gap-3 bg-white/90 backdrop-blur px-5 py-3 rounded-2xl shadow-md">
                <span className="text-[26px] md:text-[34px] font-black text-[#0F2A18] leading-none">
                  {slide.price.toLocaleString("ru-RU")}
                  <span className="text-base font-extrabold text-[#0A9A3A] ml-2">сомони</span>
                </span>
                {hasOld && (
                  <>
                    <span className="text-base text-[#8A9A8F] line-through font-medium">
                      {slide.old_price.toLocaleString("ru-RU")} с.
                    </span>
                    <span className="bg-red-500 text-white text-base font-extrabold px-2.5 py-1 rounded-full">
                      -{percent}%
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {slide.button_text && (
                <Link
                  to={slide.link || "/"}
                  className="bg-[#0A9A3A] hover:bg-[#078A32] hover:scale-[1.03] active:scale-95 text-white font-extrabold text-base px-8 py-4 rounded-full shadow-xl shadow-green-600/30 transition"
                >
                  {slide.button_text} →
                </Link>
              )}
              <Link
                to="/categories"
                className={`px-7 py-4 rounded-full font-bold text-base border-2 transition hover:scale-[1.02] ${
                  dark
                    ? "border-white/40 text-white hover:bg-white/10"
                    : "border-[#0A9A3A]/30 bg-white text-[#0F2A18] hover:border-[#0A9A3A]"
                }`}
              >
                Все товары
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center w-full md:flex-[0.95] min-w-0">
            <div className="absolute w-[80%] aspect-square bg-white/70 rounded-full blur-3xl" />
            <img
              key={slide.id}
              src={slide.image_url}
              alt={slide.title}
              className={`relative z-[1] w-full max-w-[420px] max-h-[420px] object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.25)] transition-all duration-500 ${
                animating ? "opacity-0 translate-x-6 scale-[0.96]" : "opacity-100 translate-x-0 scale-100"
              }`}
              draggable={false}
            />
          </div>
        </div>

        <div className="absolute bottom-4 left-6 md:left-12 right-6 md:right-12 flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={`Слайд ${i + 1}`}
                className="flex-1 max-w-[70px] py-3"
              >
                <span className={`relative block h-1.5 w-full overflow-hidden rounded-full ${dark ? "bg-white/30" : "bg-black/20"}`}>
                  {i < active && <span className="absolute inset-y-0 left-0 w-full bg-[#0A9A3A]" />}
                  {i === active && (
                    <span
                      key={active}
                      className="absolute inset-y-0 left-0 bg-[#0A9A3A]"
                      style={{
                        animation: `slideProgress ${slide.duration || 6}s linear forwards`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={next}
                    />
                  )}
                </span>
              </button>
            ))}
            <span className={`ml-2 text-sm font-bold ${dark ? "text-white/80" : "text-black/50"}`}>
              {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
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
