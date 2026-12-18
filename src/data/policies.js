// Тексты страниц «Условия покупки», «Возврат и гарантия», «Конфиденциальность».
// Подстановки: {phone} {email} {address} — из админки (Настройки),
// {free} {fee} {other} — условия доставки оттуда же.
// Это шаблон: перед запуском прочитайте и поправьте под свой магазин.

export const POLICY_UPDATED = "2026-12-19";

export const POLICY_LINKS = [
  { doc: "terms", to: "/terms", key: "policy.terms" },
  { doc: "returns", to: "/returns", key: "policy.returns" },
  { doc: "privacy", to: "/privacy", key: "policy.privacy" },
];

export const POLICIES = {
  terms: {
    ru: {
      title: "Условия покупки",
      lead: "Как оформить заказ, как платить и что будет после заказа.",
      sections: [
        ["Общее", [
          "TajShop — интернет-магазин техники в Худжанде. Оформляя заказ на сайте, вы соглашаетесь с этими условиями.",
          "Если что-то непонятно, позвоните нам: {phone}.",
        ]],
        ["Заказ", [
          "Заказ можно оформить без регистрации. Если войти в аккаунт, заказы будут видны в разделе «Мои заказы».",
          "После оформления оператор звонит, чтобы подтвердить наличие, цену и время доставки. Заказ принят, когда мы подтвердили его по телефону.",
        ]],
        ["Цены", [
          "Цены указаны в сомони и действуют на момент оформления заказа.",
          "Если цена или наличие изменились, оператор скажет об этом до доставки — вы решите, оставлять ли заказ.",
        ]],
        ["Оплата", [
          "Оплата при получении: наличными или картой курьеру. Предоплату мы не просим.",
        ]],
        ["Доставка", [
          "По Худжанду — бесплатно при заказе от {free}, если заказ меньше — {fee}.",
          "В другие города — {other}.",
          "Курьер звонит перед приездом. Проверьте товар при курьере: внешний вид, комплект и работу.",
        ]],
        ["Отмена заказа", [
          "Отменить заказ можно бесплатно, пока его не передали курьеру. Просто позвоните нам.",
        ]],
        ["Гарантия и возврат", [
          "Гарантия 12 месяцев и возврат в течение 14 дней — подробно на странице «Возврат и гарантия».",
        ]],
      ],
    },
    tg: {
      title: "Шартҳои харид",
      lead: "Чӣ тавр фармоиш додан, чӣ тавр пардохт кардан ва баъди фармоиш чӣ мешавад.",
      sections: [
        ["Умумӣ", [
          "TajShop — мағозаи интернетии техника дар Хуҷанд. Бо фармоиш додан дар сайт шумо бо ин шартҳо розӣ мешавед.",
          "Агар чизе фаҳмо набошад, ба мо занг занед: {phone}.",
        ]],
        ["Фармоиш", [
          "Фармоишро бе бақайдгирӣ додан мумкин аст. Агар ба аккаунт ворид шавед, фармоишҳо дар бахши «Фармоишҳои ман» намоён мешаванд.",
          "Пас аз фармоиш оператор занг мезанад, то мавҷудият, нарх ва вақти расониданро тасдиқ кунад. Фармоиш баъди тасдиқ тавассути телефон қабул шуда ҳисоб мешавад.",
        ]],
        ["Нархҳо", [
          "Нархҳо бо сомонӣ нишон дода шудаанд ва дар лаҳзаи фармоиш амал мекунанд.",
          "Агар нарх ё мавҷудият тағйир ёбад, оператор то расонидан хабар медиҳад — шумо қарор медиҳед, ки фармоишро нигоҳ доред ё не.",
        ]],
        ["Пардохт", [
          "Пардохт ҳангоми гирифтан: бо пули нақд ё корт ба хаткашон. Мо пешпардохт намехоҳем.",
        ]],
        ["Расонидан", [
          "Дар Хуҷанд — ҳангоми фармоиш аз {free} ройгон, агар фармоиш камтар бошад — {fee}.",
          "Ба шаҳрҳои дигар — {other}.",
          "Хаткашон пеш аз омадан занг мезанад. Молро дар назди хаткашон санҷед: намуди зоҳирӣ, пуррагӣ ва кор кардани он.",
        ]],
        ["Бекор кардани фармоиш", [
          "То ба хаткашон супоридан фармоишро ройгон бекор кардан мумкин аст. Танҳо ба мо занг занед.",
        ]],
        ["Кафолат ва баргардонидан", [
          "Кафолати 12 моҳа ва баргардонидан дар давоми 14 рӯз — муфассал дар саҳифаи «Баргардонидан ва кафолат».",
        ]],
      ],
    },
    en: {
      title: "Terms of purchase",
      lead: "How to place an order, how to pay and what happens next.",
      sections: [
        ["General", [
          "TajShop is an online electronics store in Khujand. By placing an order on the site you agree to these terms.",
          "If anything is unclear, call us: {phone}.",
        ]],
        ["Orders", [
          "You can order without registering. If you log in, your orders appear under “My orders”.",
          "After you order, our operator calls to confirm availability, price and delivery time. The order is accepted once we confirm it by phone.",
        ]],
        ["Prices", [
          "Prices are in somoni and apply at the time of ordering.",
          "If a price or availability changes, the operator will tell you before delivery and you decide whether to keep the order.",
        ]],
        ["Payment", [
          "Pay on delivery, in cash or by card to the courier. We never ask for prepayment.",
        ]],
        ["Delivery", [
          "In Khujand — free on orders over {free}, otherwise {fee}.",
          "To other cities — {other}.",
          "The courier calls before arriving. Check the item in front of the courier: appearance, contents and that it works.",
        ]],
        ["Cancelling", [
          "You can cancel free of charge until the order is handed to the courier. Just call us.",
        ]],
        ["Warranty and returns", [
          "12-month warranty and 14-day returns — see the “Returns and warranty” page for details.",
        ]],
      ],
    },
  },

  returns: {
    ru: {
      title: "Возврат и гарантия",
      lead: "Что делать, если товар не подошёл или сломался.",
      sections: [
        ["Гарантия 12 месяцев", [
          "На всю технику из каталога действует гарантия 12 месяцев со дня получения, если в описании товара не сказано иначе.",
          "Гарантия покрывает заводские неисправности.",
        ]],
        ["Что не входит в гарантию", [
          "Удары, падения, трещины, попадание воды или другой жидкости.",
          "Вскрытие или ремонт не у нас, неоригинальные зарядки, нарушение правил из инструкции.",
          "Обычный износ: царапины, потёртости, расход аккумулятора со временем.",
        ]],
        ["Возврат в течение 14 дней", [
          "Если товар не подошёл, его можно вернуть в течение 14 дней со дня получения.",
          "Условия: товаром не пользовались, сохранены вид, упаковка, полный комплект и документы о покупке.",
        ]],
        ["Если товар неисправен", [
          "Позвоните {phone} и назовите номер заказа. Мы проверим товар и, в зависимости от результата, отремонтируем его, заменим или вернём деньги.",
        ]],
        ["Как вернуть деньги", [
          "После проверки товара вернём деньги тем же способом, которым вы платили: наличными или на карту.",
        ]],
        ["Как связаться", [
          "Телефон: {phone}. Почта: {email}. Адрес: {address}.",
        ]],
      ],
    },
    tg: {
      title: "Баргардонидан ва кафолат",
      lead: "Агар мол мувофиқ наояд ё вайрон шавад, чӣ бояд кард.",
      sections: [
        ["Кафолати 12 моҳа", [
          "Ба ҳамаи техникаи каталог аз рӯзи гирифтан 12 моҳ кафолат амал мекунад, агар дар тавсифи мол чизи дигар гуфта нашуда бошад.",
          "Кафолат нуқсонҳои заводиро фаро мегирад.",
        ]],
        ["Чӣ ба кафолат дохил намешавад", [
          "Зарба, афтидан, кафидан, ворид шудани об ё дигар моеъ.",
          "Кушодан ё таъмир на дар назди мо, заряддиҳандаҳои ғайриаслӣ, вайрон кардани қоидаҳои дастурамал.",
          "Фарсудашавии муқаррарӣ: харошидан, соидашавӣ, кам шудани ғунҷоиши батарея бо мурури вақт.",
        ]],
        ["Баргардонидан дар давоми 14 рӯз", [
          "Агар мол мувофиқ наояд, онро дар давоми 14 рӯз аз рӯзи гирифтан баргардонидан мумкин аст.",
          "Шартҳо: мол истифода нашудааст, намуд, қуттӣ, пуррагӣ ва ҳуҷҷатҳои харид нигоҳ дошта шудаанд.",
        ]],
        ["Агар мол носозӣ дошта бошад", [
          "Ба {phone} занг занед ва рақами фармоишро гӯед. Мо молро месанҷем ва вобаста ба натиҷа онро таъмир мекунем, иваз мекунем ё пулро бармегардонем.",
        ]],
        ["Чӣ тавр пул баргардонида мешавад", [
          "Пас аз санҷиши мол пулро бо ҳамон роҳе, ки пардохт кардед, бармегардонем: нақд ё ба корт.",
        ]],
        ["Чӣ тавр тамос гирифтан", [
          "Телефон: {phone}. Почта: {email}. Суроға: {address}.",
        ]],
      ],
    },
    en: {
      title: "Returns and warranty",
      lead: "What to do if an item doesn't suit you or breaks.",
      sections: [
        ["12-month warranty", [
          "All electronics in the catalog come with a 12-month warranty from the day you receive them, unless the product description says otherwise.",
          "The warranty covers manufacturing defects.",
        ]],
        ["What the warranty doesn't cover", [
          "Impacts, drops, cracks, water or other liquid damage.",
          "Opening or repairs done elsewhere, non-original chargers, use against the manual.",
          "Normal wear: scratches, scuffs, battery capacity dropping over time.",
        ]],
        ["14-day returns", [
          "If an item doesn't suit you, you can return it within 14 days of receiving it.",
          "Conditions: the item hasn't been used, and its look, box, full contents and proof of purchase are kept.",
        ]],
        ["If the item is faulty", [
          "Call {phone} and give your order number. We'll check the item and, depending on the result, repair it, replace it or refund you.",
        ]],
        ["Refunds", [
          "After checking the item we refund you the same way you paid: in cash or to your card.",
        ]],
        ["Contact us", [
          "Phone: {phone}. Email: {email}. Address: {address}.",
        ]],
      ],
    },
  },

  privacy: {
    ru: {
      title: "Конфиденциальность",
      lead: "Какие данные мы получаем от вас и что с ними делаем.",
      sections: [
        ["Что мы получаем", [
          "При заказе: имя, телефон, город и адрес доставки, комментарий к заказу.",
          "При регистрации: имя и почту. При отзыве: имя и текст отзыва — их видят все посетители.",
        ]],
        ["Зачем", [
          "Чтобы доставить заказ и связаться с вами, показать историю заказов в вашем аккаунте и опубликовать ваш отзыв.",
        ]],
        ["Кто видит ваши данные", [
          "Сотрудники магазина и курьер, который везёт заказ. О новых заказах сотрудникам приходит сообщение в Telegram.",
          "Данные хранятся на защищённых серверах нашего поставщика базы данных. Мы не продаём их и не передаём для рекламы.",
        ]],
        ["Что хранится в браузере", [
          "Корзина, избранное, язык и тема сайта. Рекламных и следящих cookie на сайте нет.",
        ]],
        ["Как удалить данные", [
          "Напишите на {email} или позвоните {phone} — удалим аккаунт и ваши данные. Сведения о заказах можем хранить, пока действует гарантия.",
        ]],
      ],
    },
    tg: {
      title: "Махфият",
      lead: "Мо аз шумо кадом маълумотро мегирем ва бо он чӣ мекунем.",
      sections: [
        ["Мо чӣ мегирем", [
          "Ҳангоми фармоиш: ном, телефон, шаҳр ва суроғаи расонидан, шарҳ ба фармоиш.",
          "Ҳангоми бақайдгирӣ: ном ва почта. Ҳангоми навиштани назар: ном ва матни назар — онҳоро ҳамаи меҳмонон мебинанд.",
        ]],
        ["Барои чӣ", [
          "Барои расонидани фармоиш ва тамос бо шумо, нишон додани таърихи фармоишҳо дар аккаунт ва нашри назари шумо.",
        ]],
        ["Маълумоти шуморо кӣ мебинад", [
          "Кормандони мағоза ва хаткашоне, ки фармоишро мебарад. Дар бораи фармоишҳои нав ба кормандон дар Telegram паём меояд.",
          "Маълумот дар серверҳои ҳифзшудаи таъминкунандаи пойгоҳи додаҳои мо нигоҳ дошта мешавад. Мо онро намефурӯшем ва барои реклама намедиҳем.",
        ]],
        ["Дар браузер чӣ нигоҳ дошта мешавад", [
          "Сабад, интихобшудаҳо, забон ва мавзӯи сайт. Дар сайт cookie-ҳои рекламавӣ ва пайгирикунанда нестанд.",
        ]],
        ["Чӣ тавр маълумотро нест кардан", [
          "Ба {email} нависед ё ба {phone} занг занед — аккаунт ва маълумоти шуморо нест мекунем. Маълумоти фармоишҳоро то тамом шудани кафолат нигоҳ дошта метавонем.",
        ]],
      ],
    },
    en: {
      title: "Privacy",
      lead: "What data we get from you and what we do with it.",
      sections: [
        ["What we collect", [
          "When you order: name, phone, city and delivery address, order comment.",
          "When you register: name and email. When you leave a review: your name and the review text, visible to all visitors.",
        ]],
        ["Why", [
          "To deliver your order and contact you, show your order history in your account and publish your review.",
        ]],
        ["Who sees your data", [
          "Store staff and the courier delivering your order. Staff get a Telegram message about each new order.",
          "Data is stored on the secure servers of our database provider. We don't sell it or share it for advertising.",
        ]],
        ["What's stored in your browser", [
          "Your cart, favorites, language and theme. The site has no advertising or tracking cookies.",
        ]],
        ["Deleting your data", [
          "Email {email} or call {phone} and we'll delete your account and data. We may keep order records while the warranty is valid.",
        ]],
      ],
    },
  },
};
