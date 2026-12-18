import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "@boxicons/react";
import { useSlides } from "../data/useSlides.js";
import { slideThemes } from "../data/slideThemes.js";
import { useTheme } from "../theme/ThemeContext.jsx";
import { useI18n } from "../i18n/I18nContext.jsx";
import Tilt from "./Tilt.jsx";

export default function HeroSwiperg() {
  const { slides } = useSlides();
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const { theme: uiTheme } = useTheme();
  const { t, num, cur } = useI18n();

  if (slides.length === 0) {
    return <div className="mt-6 h-[520px] animate-pulse rounded-[36px] bg-paper-deep" aria-hidden />;
  }

  const count = slides.length;
  const index = active % count;
  // cycle перезапускает таймер, даже если слайд один и индекс не меняется
  const goTo = (i) => {
    setActive((i + count) % count);
    setCycle((c) => c + 1);
  };
  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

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

  const slide = slides[index];
  const theme = slideThemes[slide.theme] || slideThemes.green;
  const night = uiTheme === "dark";
  const dark = theme.dark || night;
  const panel = night ? theme.bgNight : theme.bg;
  const stage = night ? theme.stageNight : theme.stage;
  const hasOld = slide.old_price > slide.price;
  const percent = hasOld ? Math.round((1 - slide.price / slide.old_price) * 100) : 0;

  const text = dark ? "text-white" : "text-black";
  const soft = dark ? "text-white/70" : "text-ink-soft";

  return (
    <section aria-roledescription="карусель" aria-label={t("hero.label")} className="hero-scroll mt-6">
      <div
        data-tilt-area
        className={`hero-panel relative touch-pan-y overflow-hidden rounded-[36px] transition-colors duration-700 ${panel}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid md:min-h-[540px] md:grid-cols-[1.1fr_1fr]">
          {/* Текст */}
          {/* Внешняя обёртка — анимация при прокрутке, внутренняя — появление при смене слайда */}
          <div className="hero-text order-2 flex md:order-1">
          <div key={`t${slide.id}`} className="flex flex-1 animate-fade flex-col justify-center px-6 pb-28 pt-2 md:px-14 md:pb-32 md:pt-14">
            {slide.badge && (
              <span className={`mb-5 w-fit rounded-full px-3.5 py-1.5 text-sm font-semibold ${dark ? "bg-taj text-black" : "bg-black text-white"}`}>
                {slide.badge}
              </span>
            )}

            <h1 className={`font-display text-[32px] font-bold leading-[1.04] tracking-[-0.035em] md:text-[52px] lg:text-[58px] ${text}`}>
              {slide.title}
              {slide.accent && <span className="block font-light">{slide.accent}</span>}
            </h1>

            {slide.description && (
              <p className={`mt-5 max-w-[460px] text-[16px] leading-relaxed md:text-[17px] ${soft}`}>{slide.description}</p>
            )}

            {slide.price != null && (
              <div className="mt-7 flex flex-wrap items-end gap-x-4 gap-y-2">
                <span className={`price text-[40px] font-semibold leading-none md:text-[60px] ${dark ? "text-taj" : "text-[#08792c]"}`}>
                  {num(slide.price)}
                  <span className="ml-2 text-[0.45em] font-medium">{cur}</span>
                </span>
                {hasOld && (
                  <span className="flex items-center gap-2 pb-1">
                    <s className={`text-base ${dark ? "text-[#ff6b7d]" : "text-[#e0243c]"}`}>{num(slide.old_price)} {cur}</s>
                    <span className="rounded-full bg-anor px-2.5 py-1 text-sm font-bold text-white">−{percent}%</span>
                  </span>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {slide.button_text && (
                <Link
                  to={slide.link || "/"}
                  className="flex h-14 items-center rounded-full bg-taj px-8 text-[16px] font-semibold text-black transition hover:bg-taj-hover active:scale-[0.98]"
                >
                  {slide.button_text}
                </Link>
              )}
              <Link
                to="/categories"
                className={`flex h-14 items-center rounded-full border-2 px-7 text-[16px] font-semibold transition-colors ${
                  dark ? "border-white/30 text-white hover:border-white" : "border-black/15 text-black hover:border-black"
                }`}
              >
                {t("hero.allProducts")}
              </Link>
            </div>
          </div>
          </div>

          {/* Подиум с товаром */}
          <div className="hero-stage relative order-1 flex h-[300px] items-end justify-center md:order-2 md:h-auto md:pb-24">
            <div className={`absolute left-1/2 top-1/2 aspect-square w-[78%] max-w-[460px] -translate-x-1/2 -translate-y-[58%] rounded-full ${dark ? "bg-white/5" : "bg-white/45"}`} />
            <div className="absolute bottom-[14%] left-1/2 h-[64px] w-[70%] max-w-[420px] -translate-x-1/2 md:bottom-[18%] md:h-[90px]">
              <div className={`tilt-shadow animate-float-shadow h-full w-full rounded-[50%] ${stage}`} />
            </div>
            <div className="hero-product relative z-[1] mb-[7%] max-w-[80%] md:mb-[9%]">
            <Tilt gyro max={16} glareMask={slide.image_url} className="animate-float">
              <img
                key={`i${slide.id}`}
                src={slide.image_url}
                alt={slide.title}
                draggable={false}
                className="tilt-drop block max-h-[250px] w-auto max-w-full animate-rise object-contain md:max-h-[400px]"
              />
            </Tilt>
            </div>
          </div>
        </div>

        {/* Миниатюры следующих товаров и стрелки */}
        <div className="absolute inset-x-6 bottom-6 z-20 flex items-end justify-between gap-4 md:inset-x-14 md:bottom-8">
          <div className="flex gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => goTo(i)}
                aria-label={t("hero.show", { title: s.title })}
                aria-current={i === index}
                className={`relative h-14 w-14 overflow-hidden rounded-2xl p-1.5 transition md:h-16 md:w-16 ${
                  i === index
                    ? dark ? "bg-white/20 ring-2 ring-white" : "bg-white ring-2 ring-black"
                    : dark ? "bg-white/10 opacity-60 hover:opacity-100" : "bg-white/50 opacity-70 hover:opacity-100"
                }`}
              >
                <img src={s.image_url} alt="" className="h-full w-full object-contain" draggable={false} />
                {i === index && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-black/10">
                    <span
                      key={cycle}
                      data-timer
                      className="block h-full bg-taj"
                      style={{
                        animation: `slideProgress ${slide.duration || 6}s linear forwards`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={next}
                    />
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="hidden gap-2 sm:flex">
            <button
              onClick={prev}
              aria-label={t("hero.prev")}
              className={`flex h-12 w-12 items-center justify-center rounded-full transition ${dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white text-black hover:bg-white/70"}`}
            >
              <ChevronLeft width={26} height={26} fill="currentColor" />
            </button>
            <button
              onClick={next}
              aria-label={t("hero.next")}
              className={`flex h-12 w-12 items-center justify-center rounded-full transition ${dark ? "bg-taj text-black hover:bg-taj-hover" : "bg-black text-white hover:bg-black/80"}`}
            >
              <ChevronRight width={26} height={26} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
