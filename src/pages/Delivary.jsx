import { FREE_DELIVERY_FROM, DELIVERY_PRICE, money } from "../data/Shop.js";
import { PageHeader } from "../components/PageHeader.jsx";

const rows = [
  { title: "Доставка по Душанбе", value: "Бесплатно", note: `При заказе от ${money(FREE_DELIVERY_FROM)}` },
  { title: "Если заказ меньше", value: money(DELIVERY_PRICE), note: `Для заказов дешевле ${money(FREE_DELIVERY_FROM)}` },
  { title: "Гарантия", value: "12 месяцев", note: "На всю технику из каталога" },
  { title: "Возврат", value: "14 дней", note: "Если товар не подошёл" },
];

const Delivary = () => {
  return (
    <div className="wrap">
      <PageHeader title="Доставка и гарантия">Сколько стоит доставка, сколько действует гарантия и как вернуть товар.</PageHeader>
      <div className="overflow-hidden rounded-[22px] bg-white">
        {rows.map((r, i) => (
          <div
            key={r.title}
            className={`grid gap-1 px-6 py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8 md:px-8 ${i > 0 ? "border-t border-line" : ""}`}
          >
            <div>
              <p className="text-[17px] font-semibold">{r.title}</p>
              <p className="mt-0.5 text-sm text-ink-mute">{r.note}</p>
            </div>
            <p className="price text-[26px] font-semibold md:text-right md:text-[34px]">{r.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Delivary;
