import { Link } from "react-router-dom";

// Заголовок внутренней страницы: путь, название и короткое пояснение.
export const PageHeader = ({ title, children, crumb = title }) => (
  <div className="pb-8 pt-8 md:pt-12">
    <nav aria-label="Путь" className="text-sm text-ink-mute">
      <Link to="/" className="hover:text-black">Главная</Link>
      <span className="mx-2">/</span>
      <span className="text-ink-soft">{crumb}</span>
    </nav>
    <h1 className="mt-3 font-display text-[32px] font-bold leading-[1.05] tracking-[-0.035em] md:text-[48px]">{title}</h1>
    {children && <p className="mt-3 max-w-[560px] text-[16px] text-ink-soft">{children}</p>}
  </div>
);

// Заголовок блока на странице: название слева, ссылка справа.
export const SectionHead = ({ title, note, action }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 className="font-display text-[22px] font-bold tracking-[-0.03em] md:text-[28px]">{title}</h2>
      {note && <p className="mt-1 text-[15px] text-ink-mute">{note}</p>}
    </div>
    {action}
  </div>
);
