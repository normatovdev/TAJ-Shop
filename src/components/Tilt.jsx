import { useEffect, useRef } from "react";

// Объёмный наклон картинки товара.
// Мышь — товар поворачивается за курсором над областью [data-tilt-area].
// touch — на телефоне товар крутится пальцем (горизонтальный жест, вертикальный скроллит страницу).
// gyro — на телефоне товар наклоняется вместе с самим телефоном.
// askMotion — на iPhone датчик наклона требует разрешения: спрашиваем при первом касании.
// Значения пишутся CSS-переменными на область, без перерисовки React:
// --rx/--ry поворот, --tx/--ty сдвиг от -1 до 1 (для тени), --gx/--gy/--go блик.

const clamp = (v) => Math.max(-1, Math.min(1, v));

export default function Tilt({ children, className = "", max = 14, touch = false, gyro = false, askMotion = false, glareMask }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const area = el.closest("[data-tilt-area]") || el.parentElement;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let frame = 0;
    let target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let drag = null;
    let base = null;

    const paint = () => {
      cur.x += (target.x - cur.x) * 0.14;
      cur.y += (target.y - cur.y) * 0.14;
      const s = area.style;
      s.setProperty("--rx", `${(-cur.y * max).toFixed(2)}deg`);
      s.setProperty("--ry", `${(cur.x * max).toFixed(2)}deg`);
      s.setProperty("--tx", cur.x.toFixed(3));
      s.setProperty("--ty", cur.y.toFixed(3));
      s.setProperty("--gx", `${(50 + cur.x * 45).toFixed(1)}%`);
      s.setProperty("--gy", `${(50 + cur.y * 45).toFixed(1)}%`);
      s.setProperty("--go", Math.min(1, Math.hypot(cur.x, cur.y) * 1.3).toFixed(3));
      const moving = Math.abs(target.x - cur.x) > 0.002 || Math.abs(target.y - cur.y) > 0.002;
      frame = moving ? requestAnimationFrame(paint) : 0;
    };
    const aim = (x, y) => {
      target = { x: clamp(x), y: clamp(y) };
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onMove = (e) => {
      const r = area.getBoundingClientRect();
      if (e.pointerType === "mouse") {
        aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      } else if (drag) {
        aim(drag.x + (e.clientX - drag.cx) / (r.width * 0.45), drag.y + (e.clientY - drag.cy) / (r.height * 0.6));
      }
    };
    const onLeave = (e) => {
      if (e.pointerType === "mouse") aim(0, 0);
    };
    const onDown = (e) => {
      if (touch && e.pointerType !== "mouse") drag = { cx: e.clientX, cy: e.clientY, x: target.x, y: target.y };
    };
    const onUp = () => {
      if (!drag) return;
      drag = null;
      aim(0, 0);
      if (askMotion && typeof DeviceOrientationEvent?.requestPermission === "function" && !onUp.asked) {
        onUp.asked = true;
        DeviceOrientationEvent.requestPermission().catch(() => {});
      }
    };
    const onOrient = (e) => {
      if (drag || e.gamma == null || e.beta == null) return;
      // Точка покоя медленно подстраивается под то, как человек держит телефон
      if (!base) base = { b: e.beta, g: e.gamma };
      base.b += (e.beta - base.b) * 0.015;
      base.g += (e.gamma - base.g) * 0.015;
      aim((e.gamma - base.g) / 18, (e.beta - base.b) / 18);
    };

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    area.addEventListener("pointerdown", onDown);
    area.addEventListener("pointerup", onUp);
    area.addEventListener("pointercancel", onUp);
    const useGyro = gyro && coarse && "DeviceOrientationEvent" in window;
    if (useGyro) window.addEventListener("deviceorientation", onOrient);

    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      area.removeEventListener("pointerdown", onDown);
      area.removeEventListener("pointerup", onUp);
      area.removeEventListener("pointercancel", onUp);
      if (useGyro) window.removeEventListener("deviceorientation", onOrient);
    };
  }, [max, touch, gyro, askMotion]);

  return (
    <div ref={ref} className={`tilt ${className}`}>
      {children}
      <span
        aria-hidden
        className="tilt-glare"
        style={glareMask ? { maskImage: `url("${glareMask}")`, WebkitMaskImage: `url("${glareMask}")` } : undefined}
      />
    </div>
  );
}
