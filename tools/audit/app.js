/* Самодиагностика отдела продаж — adnagulov.ru/tools/audit
   Статический инструмент: расчёт только в браузере, без backend. */

(function () {
  'use strict';

  var STORE_ANSWERS = 'adn_audit_answers_v2';
  var STORE_REVIEW = 'adn_audit_review_v2';
  var COUNTER_ID = 114235901;

  /* ------------------------------------------------------------------ */
  /* Данные диагностики                                                  */
  /* ------------------------------------------------------------------ */

  var BLOCKS = [
    {
      key: 'metrics',
      n: '01',
      title: 'Общие метрики и ответственность',
      short: 'метрики',
      verdict: {
        ok: 'Показатели определены и сопоставимы: собственник и РОП говорят на одном языке, а цифра ведёт к конкретному решению.',
        attn: 'Общие ориентиры есть, но связь между показателями и решениями требует проверки: часть цифр считается по-разному или обсуждается нерегулярно.',
        crit: 'Метрики не образуют системы: цифры есть, но каждый понимает их по-своему, а управленческое решение из показателя не следует.',
        unk: 'По этому направлению слишком мало ответов, чтобы делать вывод. Сначала нужно зафиксировать, что и как считается.'
      }
    },
    {
      key: 'rhythm',
      n: '02',
      title: 'Ритм управления',
      short: 'ритм управления',
      verdict: {
        ok: 'Есть устойчивый управленческий цикл: регулярные встречи, one‑to‑one, фиксация договорённостей и контроль исполнения.',
        attn: 'Ритм существует, но держится на дисциплине отдельных людей: встречи нерегулярны, договорённости теряются, контроль возвращается от случая к случаю.',
        crit: 'Управление идёт в ручном режиме: встречи ситуативные, договорённости не фиксируются, предыдущие решения никто не проверяет.',
        unk: 'По этому направлению слишком мало ответов, чтобы делать вывод. Нужно проверить, как на самом деле устроен ритм встреч и контроля.'
      }
    },
    {
      key: 'funnel',
      n: '03',
      title: 'Достоверность воронки',
      short: 'воронка',
      verdict: {
        ok: 'Воронка разделена по процессам, критерии этапов едины, а данные пригодны для анализа и проверки выборки.',
        attn: 'Воронка в целом структурирована, но нужно проверить полноту учёта, единые критерии перехода и причины отказов.',
        crit: 'Данные воронки недостоверны: смешанные процессы и разные критерии этапов дают конверсию, на которую нельзя опираться в решениях.',
        unk: 'По этому направлению слишком мало ответов, чтобы делать вывод. Сначала нужно понять, что именно фиксируется в CRM.'
      }
    },
    {
      key: 'base',
      n: '04',
      title: 'Клиентская база и маржа',
      short: 'база и маржа',
      verdict: {
        ok: 'Маржа, средний чек и повторные продажи видны в цифрах, база сегментирована, а возврат клиентов — управляемый процесс.',
        attn: 'Экономика сделки и база видны частично: маржа или повторные продажи считаются, но решения на этих цифрах принимаются нерегулярно.',
        crit: 'Деньги в действующей базе не управляются: маржа и средний чек не измеряются, повторные продажи идут общим потоком.',
        unk: 'По этому направлению слишком мало ответов. Сначала нужно понять, что известно про маржу, средний чек и действующую базу.'
      }
    }
  ];

  var QUESTIONS = [
    {
      b: 0,
      text: 'Формулировки ключевых показателей РОПа и РОМа одинаковы с формулировками собственника ключевых показателей по этим руководителям?',
      hint: 'Сравните ответы независимо друг от друга, не подсказывая формулировки.',
      options: [
        { v: 2, t: 'Да, называют одни и те же' },
        { v: 1, t: 'Примерно, но формулировки расходятся' },
        { v: 0, t: 'Нет, у каждого свой набор' }
      ],
      action: 'Собственнику и РОПу независимо выписать по две главные цифры и сравнить формулировки. Расхождения зафиксировать и свести к одному определению.',
      editor: '«Одинаково называют» — разговорная формулировка. Проверка честная только при независимом ответе: сначала РОП, потом собственник. Возможно, стоит вынести это в инструкцию к вопросу.'
    },
    {
      b: 0,
      text: 'У каждого ключевого показателя есть понятное определение, единый способ расчёта и зафиксированный регламент?',
      hint: 'Проверьте на примере: «лид», «квалифицированный лид», «встреча», «сделка».',
      options: [
        { v: 2, t: 'Да, определения зафиксированы' },
        { v: 1, t: 'Определения есть, но трактуются по-разному' },
        { v: 0, t: 'Нет, считаем как получится' }
      ],
      action: 'Составить глоссарий: определение и формула каждого показателя, кто считает и где смотреть. Начать с пяти ключевых.',
      editor: 'Ключевое слово — «зафиксированы». Без этого ответ «да» ничего не значит. Можно добавить в подсказку: регламент, дашборд или CRM.'
    },
    {
      b: 0,
      text: 'Вы регулярно обсуждаете не только итоговую выручку и конверсию, но и действия команды, которые на них влияют?',
      hint: 'Речь о причинно-следственной связи: какое действие привело к изменению цифры.',
      options: [
        { v: 2, t: 'Да, на каждой встрече' },
        { v: 1, t: 'Иногда, когда цифры падают' },
        { v: 0, t: 'Нет, обсуждаем только результат' }
      ],
      action: 'Ввести правило: на встрече разбирать не только результат, но и действие, которое на него повлияло. Один показатель — одно действие.',
      editor: 'Самый широкий вопрос блока: «действия команды» каждый поймёт по-своему. Есть риск социально желаемого ответа.'
    },
    {
      b: 0,
      text: 'Показатели собственника, РОПа и маркетинга можно сопоставить без ручного выяснения, почему цифры различаются?',
      hint: 'Если у маркетинга 200 лидов, а у продаж 150 — ответ должен быть в системе, а не в переписке.',
      options: [
        { v: 2, t: 'Да, источники и логика совпадают' },
        { v: 1, t: 'Сводим вручную, расхождения объясняем' },
        { v: 0, t: 'Нет, у каждого своя правда' }
      ],
      action: 'Сверить выгрузки маркетинга и продаж за один период. Найти, где теряются или дублируются лиды, и устранить расхождение в источнике.',
      editor: 'Сильный вопрос: проверяет не наличие отчётов, а сопоставимость данных. Если функции маркетинга нет, вопрос может быть нерелевантен — стоит разрешить пропуск.'
    },
    {
      b: 0,
      text: 'Если показатель изменился, вы понимаете, какое управленческое решение нужно принять?',
      hint: 'У каждой цифры должен быть смысл для конкретного решения.',
      options: [
        { v: 2, t: 'Да, решение определено заранее' },
        { v: 1, t: 'Понимаем причину, но решение обсуждаем каждый раз' },
        { v: 0, t: 'Нет, видим цифру, но не знаем, что делать' }
      ],
      action: 'Для каждого показателя заранее определить порог и управленческое решение: что делаем, если ниже, и что — если выше.',
      editor: 'Проверяет главное — связь цифры с решением. Но «да» легко сказать декларативно. Можно попросить пример в подсказке.'
    },

    {
      b: 1,
      text: 'У РОПа есть регулярная еженедельная встреча со всей командой продаж?',
      hint: 'Встреча проходит по расписанию, а не только когда возникла проблема.',
      options: [
        { v: 2, t: 'Да, по фиксированному расписанию' },
        { v: 1, t: 'Проводим, но нерегулярно' },
        { v: 0, t: 'Нет, собираемся от случая к случаю' }
      ],
      action: 'Зафиксировать еженедельную встречу в календаре на восемь недель вперёд и согласовать постоянную повестку.',
      editor: 'Проверяет факт встречи, а не её качество. Если все пять вопросов блока про ритм, отдел может получить высокий балл при пустых встречах.'
    },
    {
      b: 1,
      text: 'РОП проводит индивидуальные one‑to‑one с каждым менеджером?',
      hint: 'Важны не только встречи, но и регулярность и содержание.',
      options: [
        { v: 2, t: 'Да, у каждого есть свой ритм' },
        { v: 1, t: 'Только с отдельными сотрудниками или по проблеме' },
        { v: 0, t: 'Нет, общаемся в рабочем чате' }
      ],
      action: 'Составить график one‑to‑one и провести первые встречи по единому сценарию: цифры, препятствия, договорённости.',
      editor: '«One-to-one» понятен аудитории, но без частоты ответ «да» будет формальным. Добавить в подсказку: не реже раза в две недели.'
    },
    {
      b: 1,
      text: 'По итогам встреч записываются конкретные договорённости, ответственные и сроки?',
      hint: 'Можно открыть запись прошлой встречи и проверить.',
      options: [
        { v: 2, t: 'Да, есть протокол или задачи с дедлайнами' },
        { v: 1, t: 'Записываем, но не всегда со сроками' },
        { v: 0, t: 'Нет, обсуждаем устно' }
      ],
      action: 'Ввести протокол встречи из четырёх полей: договорённость, ответственный, срок, статус. Проверить на следующей встрече.',
      editor: 'Самый проверяемый вопрос блока: можно открыть протокол и убедиться. Оставить.'
    },
    {
      b: 1,
      text: 'РОП получает информацию о работе менеджеров в едином формате?',
      hint: 'Данные не собираются каждый раз по-разному и не зависят только от устных отчётов.',
      options: [
        { v: 2, t: 'Да, единый отчёт или CRM-вид' },
        { v: 1, t: 'Формат есть, но соблюдается не всеми' },
        { v: 0, t: 'Нет, у каждого свой способ' }
      ],
      action: 'Утвердить единый формат отчёта менеджера — пять-семь полей, не больше — и перевести команду на него.',
      editor: '«Единый формат» расплывчат. Уточнить: отчёт, CRM-вид, дашборд — иначе вопрос допускает удобную трактовку.'
    },
    {
      b: 1,
      text: 'На следующей встрече проверяется выполнение предыдущих договорённостей?',
      hint: 'Встреча заканчивается не только обсуждением, но и последующим контролем.',
      options: [
        { v: 2, t: 'Да, начинаем с проверки прошлых задач' },
        { v: 1, t: 'Иногда вспоминаем' },
        { v: 0, t: 'Нет, каждый раз начинаем с нуля' }
      ],
      action: 'Начинать каждую встречу с разбора прошлых договорённостей: выполнено, не выполнено, почему.',
      editor: 'Проверяет замкнутость цикла управления. Сильный вопрос, дублирования нет.'
    },

    {
      b: 2,
      text: 'Сделки с разными процессами продаж учитываются отдельно?',
      hint: 'Например, тендеры не смешиваются с обычными B2B-продажами, если процессы существенно различаются.',
      options: [
        { v: 2, t: 'Да, по каждому процессу своя воронка' },
        { v: 1, t: 'Часть процессов разделена, часть — нет' },
        { v: 0, t: 'Нет, всё в одной воронке' }
      ],
      action: 'Разделить в CRM воронки или типы сделок по процессам продаж. Проверить, что менеджеры работают в правильной.',
      editor: 'Ключевой для проектного B2B. Возможно, стоит привести примеры в подсказке: тендеры, госзакупки, повторные продажи.'
    },
    {
      b: 2,
      text: 'Для этапов воронки есть единые критерии перехода?',
      hint: 'Менеджеры одинаково понимают, когда сделка действительно перешла на следующий этап.',
      options: [
        { v: 2, t: 'Да, критерии описаны и применяются' },
        { v: 1, t: 'Критерии есть, но трактуются по-разному' },
        { v: 0, t: 'Нет, каждый двигает этапы по-своему' }
      ],
      action: 'Описать критерии перехода между этапами и проверить десять случайных сделок: соответствуют ли они этим критериям.',
      editor: 'Критерии перехода — фундамент достоверности воронки. Оставить.'
    },
    {
      b: 2,
      text: 'В CRM фиксируются проигранные сделки и причины отказа, а не только перспективные возможности?',
      hint: 'Проверьте, не возникает ли выборочного учёта.',
      options: [
        { v: 2, t: 'Да, причины отказа заполняются' },
        { v: 1, t: 'Фиксируем, но причины заполняются формально' },
        { v: 0, t: 'Нет, видим только активные сделки' }
      ],
      action: 'Сделать причину отказа обязательным полем при закрытии сделки. Раз в месяц разбирать топ-3 причины.',
      editor: 'Сильный вопрос: большинство компаний не фиксирует отказы. Оставить.'
    },
    {
      b: 2,
      text: 'Вы можете проследить путь сделки от первого обращения до результата за выбранный период?',
      hint: 'Данные позволяют проверить выборку и понять, из чего получилась конверсия.',
      options: [
        { v: 2, t: 'Да, в CRM есть полная история' },
        { v: 1, t: 'В основном да, но часть данных теряется' },
        { v: 0, t: 'Нет, восстанавливаем вручную' }
      ],
      action: 'Проверить десять сделок на полноту истории. Восстановить пропущенные этапы и понять, где данные теряются.',
      editor: 'Проверяет прослеживаемость сделки. Самый сложный для ответа «да» — и самый показательный.'
    },
    {
      b: 3,
      text: 'Вы знаете маржинальность по направлениям или типам сделок, а не только общую прибыль компании?',
      hint: 'Проверьте на трёх-пяти последних сделках: сколько осталось после прямых затрат и скидки.',
      options: [
        { v: 2, t: 'Да, видим по направлениям и сделкам' },
        { v: 1, t: 'Знаем по направлениям, но не по каждой сделке' },
        { v: 0, t: 'Пока смотрим только общую прибыль' }
      ],
      action: 'Посчитать маржинальность по 3–5 последним сделкам: цена, скидка, прямые затраты. Найти сделки с минимальной маржой и обсудить, почему так.',
      editor: 'Для собственника это ключевая цифра, но она может быть вне зоны РОПа. Если ответ «пока смотрим общую прибыль», это пробел управленческого учёта, а не провал отдела.'
    },
    {
      b: 3,
      text: 'Средний чек считается регулярно и в динамике — отдельно по новым и повторным клиентам?',
      hint: 'Средний чек по всей выручке скрывает разницу между новыми и повторными продажами.',
      options: [
        { v: 2, t: 'Да, по месяцам и сегментам' },
        { v: 1, t: 'Считаем, но нерегулярно' },
        { v: 0, t: 'Смотрим в основном выручку' }
      ],
      action: 'Добавить средний чек в недельную панель и смотреть его отдельно по новым и повторным клиентам.',
      editor: 'Средний чек — прокси качества продажи. Важно не смешивать новых и повторных: у них разная экономика.'
    },
    {
      b: 3,
      text: 'Повторные продажи выделены в отдельный поток с собственной целью и ответственным?',
      hint: 'Если повторная сделка — просто «ещё одна» в общей воронке, её никто не планирует.',
      options: [
        { v: 2, t: 'Да, отдельная цель и ответственный' },
        { v: 1, t: 'Считаем, но специально не управляем' },
        { v: 0, t: 'Идут общим потоком' }
      ],
      action: 'Выделить повторные продажи в отдельный поток: цель на месяц, ответственный, список клиентов и ритм контакта.',
      editor: 'Повторные продажи легко спрятать в общей выручке. Тогда их никто не планирует и не замечает, когда они падают.'
    },
    {
      b: 3,
      text: 'База клиентов разделена по активности и ценности, и это влияет на действия?',
      hint: 'Например: активные, спящие, разовые, стратегические. Сегментация должна менять рассылку и звонки.',
      options: [
        { v: 2, t: 'Да, сегменты понятны и используются' },
        { v: 1, t: 'Сегменты есть, но работаем со всеми похоже' },
        { v: 0, t: 'Пока это один список' }
      ],
      action: 'Разметить базу по активности и ценности. Начать с трёх сегментов: активные, спящие 3–12 месяцев, потерянные.',
      editor: 'Сегментация — не отчёт, а выбор действия. Если сегменты не меняют рассылку и звонки, это просто ярлыки.'
    },
    {
      b: 3,
      text: 'Есть регулярный процесс возврата клиентов, которые давно не покупали?',
      hint: 'Например, ежемесячный список клиентов без покупок шесть месяцев и понятный сценарий контакта.',
      options: [
        { v: 2, t: 'Да, регулярный процесс с метрикой возврата' },
        { v: 1, t: 'Делаем время от времени' },
        { v: 0, t: 'Пока не делаем регулярно' }
      ],
      action: 'Запустить месячный цикл возврата: список спящих, 10 контактов в неделю, фиксация причин отказа и возврата.',
      editor: 'Самый быстрый источник денег, но требует дисциплины. Не превращать в массовую рассылку «мы скучаем».'
    },
    {
      b: 3,
      text: 'Вы знаете средний срок жизни клиента и оцениваете доход за всё время, а не только по первой сделке?',
      hint: 'Средний срок жизни помогает понять, сколько денег приносит клиент за всё сотрудничество, а не за одну сделку.',
      options: [
        { v: 2, t: 'Да, знаем срок жизни и считаем доход за всё время' },
        { v: 1, t: 'Срок знаем примерно, доход не считаем' },
        { v: 0, t: 'Смотрим в основном первую сделку' }
      ],
      action: 'Определить средний срок жизни клиента и доход за всё время по 10 клиентам. Сравнить с затратами на привлечение.',
      editor: 'Срок жизни без затрат на привлечение — половина картины. Если данных нет, начните с 10 клиентов и среднего срока.'
    }
  ];

  var BAND = {
    ok: 'Система сформирована',
    attn: 'Требует внимания',
    crit: 'Критическая зона',
    unk: 'Недостаточно данных'
  };

  var DEMO_ANSWERS = [2, 1, 2, 1, 1, 1, 1, 0, 1, 0, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1];

  /* ------------------------------------------------------------------ */
  /* Состояние                                                           */
  /* ------------------------------------------------------------------ */

  var state = {
    view: 'intro',
    i: 0,
    answers: loadAnswers(),
    demo: false,
    filter: 'all',
    review: loadReview()
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function loadAnswers() {
    try {
      var raw = sessionStorage.getItem(STORE_ANSWERS);
      if (!raw) return new Array(QUESTIONS.length).fill(null);
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr) || arr.length !== QUESTIONS.length) return new Array(QUESTIONS.length).fill(null);
      return arr.map(function (v) {
        return v === 2 || v === 1 || v === 0 || v === -1 ? v : null;
      });
    } catch (e) {
      return new Array(QUESTIONS.length).fill(null);
    }
  }

  function saveAnswers() {
    try { sessionStorage.setItem(STORE_ANSWERS, JSON.stringify(state.answers)); } catch (e) {}
  }

  function loadReview() {
    var base = {};
    QUESTIONS.forEach(function (_, i) {
      base[i] = { decision: null, comment: '' };
    });
    try {
      var raw = localStorage.getItem(STORE_REVIEW);
      if (raw) {
        var obj = JSON.parse(raw);
        Object.keys(base).forEach(function (k) {
          if (obj && obj[k]) {
            var d = obj[k].decision;
            base[k] = {
              decision: d === 'keep' || d === 'rewrite' || d === 'remove' ? d : null,
              comment: typeof obj[k].comment === 'string' ? obj[k].comment : ''
            };
          }
        });
      }
    } catch (e) {}
    return base;
  }

  function saveReview() {
    try { localStorage.setItem(STORE_REVIEW, JSON.stringify(state.review)); } catch (e) {}
  }

  /* ------------------------------------------------------------------ */
  /* Утилиты                                                             */
  /* ------------------------------------------------------------------ */

  function showView(name) {
    state.view = name;
    $$('.view').forEach(function (el) {
      el.hidden = el.getAttribute('data-view') !== name;
    });
    window.scrollTo(0, 0);
  }

  function track(goal) {
    try {
      if (window.ym) window.ym(COUNTER_ID, 'reachGoal', goal);
    } catch (e) {}
  }

  function setNoindex(on) {
    var m = document.querySelector('meta[name="robots"]');
    if (!m) return;
    m.setAttribute('content', on ? 'noindex,follow' : 'index,follow');
  }

  function cleanUrl() {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }

  function flash(message) {
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('in'); }, 10);
    setTimeout(function () {
      el.classList.remove('in');
      setTimeout(function () { el.remove(); }, 220);
    }, 2200);
  }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  /* ------------------------------------------------------------------ */
  /* Диагностика: старт и вопросы                                        */
  /* ------------------------------------------------------------------ */

  function partialProgress() {
    return state.answers.some(function (v) { return v !== null; }) &&
      state.answers.some(function (v) { return v === null; });
  }

  function start() {
    var firstUnanswered = state.answers.indexOf(null);
    if (firstUnanswered === -1) {
      state.answers = new Array(QUESTIONS.length).fill(null);
      state.i = 0;
    } else {
      state.i = firstUnanswered;
    }
    state.demo = false;
    saveAnswers();
    cleanUrl();
    setNoindex(false);
    track('audit_start');
    showView('quiz');
    renderQuestion();
  }

  function blockOf(i) { return QUESTIONS[i].b; }

  function renderQuestion() {
    var i = state.i;
    var q = QUESTIONS[i];
    var block = BLOCKS[q.b];
    var answered = state.answers[i];
    var host = $('#quizHost');

    var rail = BLOCKS.map(function (b, bi) {
      var cls = bi < q.b ? 'done' : bi === q.b ? 'active' : '';
      return '<div class="seg ' + cls + '"></div>';
    }).join('');

    host.innerHTML =
      '<div class="quiz-wrap">' +
        '<div class="quiz-top">' +
          '<div class="blockrail" aria-hidden="true">' + rail + '</div>' +
          '<div class="qcount">' + String(i + 1).padStart(2, '0') + ' / ' + QUESTIONS.length + '</div>' +
        '</div>' +
        '<div class="qblock"><span class="dot"></span>Блок ' + (q.b + 1) + ' из ' + BLOCKS.length + ' · ' + block.title + '</div>' +
        '<div class="qcard">' +
          '<h1 class="qtext" id="qtext" tabindex="-1">' + q.text + '</h1>' +
          '<p class="qhint">' + q.hint + '</p>' +
          '<div class="options" role="radiogroup" aria-labelledby="qtext">' +
            q.options.map(function (o, oi) {
              return '<button type="button" class="opt" role="radio" aria-checked="' + (answered === o.v) + '" data-v="' + o.v + '">' +
                '<span class="dot" aria-hidden="true"></span>' +
                '<span class="txt">' + o.t + '</span>' +
                '<span class="kbd" aria-hidden="true">' + (oi + 1) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<button type="button" class="unknown' + (answered === -1 ? ' on' : '') + '" data-unknown>Затрудняюсь ответить</button>' +
          '<div class="qnav">' +
            '<button type="button" class="btn ghost" data-back' + (i === 0 ? ' disabled' : '') + '>Назад</button>' +
            '<button type="button" class="btn" data-next' + (answered === null ? ' disabled' : '') + '>' +
              (i === QUESTIONS.length - 1 ? 'Показать результат' : 'Далее') +
            '</button>' +
          '</div>' +
          '<p class="privacy">Ответы не отправляются на сервер. Расчёт идёт в браузере.</p>' +
        '</div>' +
      '</div>';

    $$('.opt', host).forEach(function (btn) {
      btn.addEventListener('click', function () {
        choose(parseInt(btn.getAttribute('data-v'), 10));
      });
    });
    $('[data-unknown]', host).addEventListener('click', function () { choose(-1); });
    $('[data-back]', host).addEventListener('click', back);
    $('[data-next]', host).addEventListener('click', next);

    var h = $('#qtext');
    if (h) h.focus({ preventScroll: true });
  }

  function choose(v) {
    state.answers[state.i] = v;
    saveAnswers();
    var host = $('#quizHost');
    $$('.opt', host).forEach(function (btn) {
      btn.setAttribute('aria-checked', String(parseInt(btn.getAttribute('data-v'), 10) === v));
    });
    var unk = $('[data-unknown]', host);
    if (unk) unk.classList.toggle('on', v === -1);
    var nextBtn = $('[data-next]', host);
    if (nextBtn) nextBtn.disabled = false;
  }

  function back() {
    if (state.i === 0) return;
    state.i -= 1;
    renderQuestion();
  }

  function next() {
    if (state.answers[state.i] === null) return;
    if (state.i === QUESTIONS.length - 1) {
      finish();
      return;
    }
    state.i += 1;
    renderQuestion();
  }

  function finish() {
    if (state.answers.some(function (v) { return v === null; })) return;
    track('audit_complete');
    cleanUrl();
    setNoindex(false);
    renderResult(state.answers, false);
  }

  /* ------------------------------------------------------------------ */
  /* Расчёт и результат                                                  */
  /* ------------------------------------------------------------------ */

  function compute(answers) {
    var blocks = BLOCKS.map(function (b, bi) {
      var idx = [];
      QUESTIONS.forEach(function (q, i) { if (q.b === bi) idx.push(i); });
      var unknown = idx.filter(function (i) { return answers[i] === -1; }).length;
      var knownCount = idx.length - unknown;
      var score = idx.reduce(function (s, i) { return s + (answers[i] > 0 ? answers[i] : 0); }, 0);
      var max = idx.length * 2;
      var ratio = max ? score / max : 0;
      var band;
      if (knownCount < 3) band = 'unk';
      else if (ratio >= 0.75) band = 'ok';
      else if (ratio >= 0.45) band = 'attn';
      else band = 'crit';
      return { bi: bi, b: b, idx: idx, score: score, max: max, unknown: unknown, knownCount: knownCount, ratio: ratio, band: band };
    });

    var known = blocks.filter(function (b) { return b.band !== 'unk'; });
    var sortedWeak = known.slice().sort(function (a, b) { return a.ratio - b.ratio || a.bi - b.bi; });
    var weakest = sortedWeak[0] || blocks[0];
    var strongest = known.slice().sort(function (a, b) { return b.ratio - a.ratio || a.bi - b.bi; })[0];

    var crit = blocks.filter(function (b) { return b.band === 'crit'; }).length;
    var unkBlocks = blocks.filter(function (b) { return b.band === 'unk'; }).length;
    var unknownAnswers = answers.filter(function (v) { return v === -1; }).length;

    var headline;
    if (unkBlocks >= 2) headline = 'Пока это не диагноз: не хватает данных';
    else if (crit === 4) headline = 'Управление коммерцией держится на ручном режиме';
    else if (crit === 3) headline = 'Три зоны выпадают из системы управления';
    else if (crit === 2) headline = 'Система работает неравномерно: две зоны выпадают';
    else if (crit === 1) headline = 'Одна зона выпадает из системы управления';
    else if (blocks.every(function (b) { return b.band === 'ok'; })) headline = 'Система управления продажами сформирована';
    else headline = 'Система в целом работает, но есть точки напряжения';

    var summary;
    if (known.length >= 2 && strongest.ratio === weakest.ratio) {
      summary = known.length === BLOCKS.length
        ? 'Все направления находятся на одном уровне.'
        : 'Оценённые направления находятся на одном уровне.';
    } else if (known.length >= 2) {
      summary = 'Сильнее всего — ' + strongest.b.short + ', слабее всего — ' + weakest.b.short + '.';
    } else if (known.length === 1) {
      summary = 'Уверенно можно оценить только направление «' + known[0].b.title.toLowerCase() + '».';
    } else {
      summary = 'Ответов слишком мало, чтобы сравнить направления между собой.';
    }
    if (unknownAnswers > 0) {
      summary += ' Без ответа: ' + unknownAnswers + ' ' + plural(unknownAnswers, 'вопрос', 'вопроса', 'вопросов') + ' — оценка по этим пунктам неполная.';
    }

    var actions;
    if (known.length === 0) {
      actions = [
        'Проведите по одному разговору с РОПом и двумя менеджерами: какие цифры они называют главными и как принимают решения.',
        'Выгрузите воронку за последний месяц и проверьте, у скольких сделок заполнена причина отказа и сохранена история.',
        'Зафиксируйте определения пяти ключевых показателей и вернитесь к диагностике через неделю.'
      ];
    } else if (blocks.every(function (b) { return b.band === 'ok' && b.ratio === 1; })) {
      actions = [
        'Проверьте систему на прочность: проведите новичка по вашему ритму встреч и отчётности. Где он споткнётся — там скрытая зависимость от вас.',
        'Свяжите метрики с решениями: для каждой цифры зафиксируйте порог и решение, чтобы управление не возвращалось в ручной режим.',
        'Сделайте диагностику повторяемой: пройдите её через квартал и сравните не баллы, а качество решений.'
      ];
    } else {
      actions = weakest.idx.slice().sort(function (a, b) {
        var av = answers[a] === -1 ? 3 : answers[a];
        var bv = answers[b] === -1 ? 3 : answers[b];
        return av - bv || a - b;
      }).slice(0, 3).map(function (i) { return QUESTIONS[i].action; });
    }

    return {
      blocks: blocks,
      headline: headline,
      summary: summary,
      weakest: weakest,
      strongest: strongest,
      crit: crit,
      unknownBlocks: unkBlocks,
      unknownAnswers: unknownAnswers,
      actions: actions
    };
  }

  function renderResult(answers, demo) {
    var r = compute(answers);
    var host = $('#resultHost');

    var grid = r.blocks.map(function (x) {
      var pct = Math.round(x.ratio * 100);
      return '<article class="res-card ' + x.band + '">' +
        '<span class="band ' + x.band + '">' + BAND[x.band] + '</span>' +
        '<h3>' + x.b.title + '</h3>' +
        '<div class="res-score">' + (x.band === 'unk' ? '—' : x.score + '<small>/ ' + x.max + '</small>') + '</div>' +
        (x.band === 'unk' ? '' : '<div class="res-bar"><i style="--v:' + pct + '%"></i></div>') +
        '<p>' + x.b.verdict[x.band] + '</p>' +
        (x.unknown > 0 ? '<span class="res-flag">' + x.unknown + ' ' + plural(x.unknown, 'вопрос', 'вопроса', 'вопросов') + ' без ответа</span>' : '') +
      '</article>';
    }).join('');

    var actions = r.actions.map(function (a, i) {
      return '<li><span class="n">0' + (i + 1) + '</span><span>' + a + '</span></li>';
    }).join('');

    var demoNote = demo ?
      '<div class="demo-note no-print"><span>Демонстрационный пример: ответы сгенерированы, чтобы показать формат результата.</span><button type="button" class="linklike" data-action="start">Пройти свою диагностику</button></div>' : '';

    host.innerHTML =
      '<div class="res-wrap">' +
        '<p class="print-only print-brand">adnagulov.ru · Самодиагностика отдела продаж · Винер Аднагулов</p>' +
        demoNote +
        '<div class="res-hero">' +
          '<p class="eyebrow">' + (demo ? 'Пример результата' : 'Результат диагностики') + '</p>' +
          '<h1>' + r.headline + '</h1>' +
          '<p>' + r.summary + '</p>' +
          '<div class="res-meta">' +
            '<span><b>' + QUESTIONS.length + '</b> ответов</span>' +
            '<span><b>' + BLOCKS.length + '</b> направления</span>' +
            '<span>' + new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span>' +
            '<span>Оценка: доля от максимума блока</span>' +
          '</div>' +
        '</div>' +

        '<div class="res-grid">' + grid + '</div>' +

        '<div class="plan">' +
          '<div>' +
            '<p class="eyebrow">Что делать дальше</p>' +
            '<h2>Три действия на эту неделю</h2>' +
            '<p class="lead-sm">Самая слабая зона — «' + r.weakest.b.title.toLowerCase() + '». Не пытайтесь чинить всё сразу: сначала одно, но до конца.</p>' +
            '<ol class="actions">' + actions + '</ol>' +
          '</div>' +
          '<aside class="mini-card">' +
            '<h3>Как читать результат</h3>' +
            '<p>Баллы показывают зрелость управления, а не качество людей. Один и тот же счёт может означать разные причины — это повод для разбора, а не приговор.</p>' +
            '<ul>' +
              '<li>0–44% — зона неуправляема или данных нет</li>' +
              '<li>45–74% — работает частично, держится на людях</li>' +
              '<li>75–100% — есть процесс, который можно масштабировать</li>' +
            '</ul>' +
          '</aside>' +
        '</div>' +

        '<div class="money no-print">' +
          '<div class="money-head">' +
            '<p class="eyebrow">Ориентир в деньгах · необязательно</p>' +
            '<h2>Сколько стоит одна сделка</h2>' +
            '<p>Это не прогноз потерь и не оценка отдела. Просто ориентир, чтобы понять масштаб: сколько маржи приносит одна сделка и как выглядит диапазон, если в месяц не доходит одна–три такие сделки.</p>' +
          '</div>' +
          '<div class="money-form">' +
            '<label class="money-field">Средний чек, ₽<input id="moneyCheck" type="number" min="0" step="1000" inputmode="numeric" placeholder="например, 300 000"></label>' +
            '<label class="money-field">Маржинальность, %<input id="moneyMargin" type="number" min="1" max="100" step="1" inputmode="numeric" placeholder="например, 25"></label>' +
            '<div class="money-out" id="moneyOut" aria-live="polite"><p class="money-placeholder">Введите две цифры — покажем арифметику одной сделки.</p></div>' +
          '</div>' +
          '<p class="money-note">Сценарий, а не прогноз. Не учитывает стоимость привлечения, постоянные расходы и скидки. Проверять масштаб лучше на своих данных вместе с человеком, который видит воронку целиком.</p>' +
        '</div>' +

        '<div class="cta">' +
          '<p class="eyebrow">Следующий шаг</p>' +
          '<h2>Вы увидели, где проседает система. Дальше — понять почему</h2>' +
          '<p>Самодиагностика показывает зону, но не объясняет причину и не считает цену ошибки. На бесплатном разговоре (30–60 минут) сопоставим ваши цифры и определим, что чинить первым.</p>' +
          '<p><strong>Принесите три цифры за последние три месяца:</strong> лиды, встречи или счета, закрытые сделки. Остальное разберём на встрече.</p>' +
          '<div class="row no-print">' +
            '<a class="btn" href="https://t.me/adnagulov?text=%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D1%81%D1%82%D0%B2%D1%83%D0%B9%D1%82%D0%B5%2C%20%D0%92%D0%B8%D0%BD%D0%B5%D1%80%21%20%D0%9F%D1%80%D0%BE%D1%88%D1%91%D0%BB%20%D1%81%D0%B0%D0%BC%D0%BE%D0%B4%D0%B8%D0%B0%D0%B3%D0%BD%D0%BE%D1%81%D1%82%D0%B8%D0%BA%D1%83%20%D0%BE%D1%82%D0%B4%D0%B5%D0%BB%D0%B0%20%D0%BF%D1%80%D0%BE%D0%B4%D0%B0%D0%B6%20%D0%BD%D0%B0%20%D1%81%D0%B0%D0%B9%D1%82%D0%B5%2C%20%D1%85%D0%BE%D1%87%D1%83%20%D1%80%D0%B0%D0%B7%D0%BE%D0%B1%D1%80%D0%B0%D1%82%D1%8C%20%D1%80%D0%B5%D0%B7%D1%83%D0%BB%D1%8C%D1%82%D0%B0%D1%82." target="_blank" rel="noopener" data-goal="audit_cta">Обсудить диагностику</a>' +
            '<a class="btn ghost" href="tel:+79277407274" data-goal="audit_phone">Позвонить</a>' +
          '</div>' +
          '<p class="mini">Первый разговор бесплатный. В конце скажу прямо, подхожу ли вам.</p>' +
          '<p class="print-only print-contact">Обсудить диагностику: t.me/adnagulov · +7 (927) 740-72-74 · adnagulov.ru</p>' +
        '</div>' +

        '<div class="res-actions no-print">' +
          '<button type="button" class="btn ink btn-sm" data-action="print">Сохранить в PDF</button>' +
          '<button type="button" class="btn ghost btn-sm" data-action="copy">Скопировать результат</button>' +
          '<span class="sep"></span>' +
          '<button type="button" class="linklike" data-action="start">Пройти заново</button>' +
        '</div>' +

        '<p class="method">Это авторская экспресс-диагностика управляемости, а не валидированная методика и не отраслевой бенчмарк. Баллы носят ориентировочный характер и не являются прогнозом выручки. Инструмент не заменяет аудит и не оценивает работу сотрудников.</p>' +
      '</div>';

    showView('result');
    state.demo = demo;
    initMoney();
  }


  function formatMoney(n) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' ₽';
  }

  function initMoney() {
    var check = $('#moneyCheck');
    var margin = $('#moneyMargin');
    var out = $('#moneyOut');
    if (!check || !margin || !out) return;
    var tracked = false;
    var placeholder = '<p class="money-placeholder">Введите две цифры — покажем арифметику одной сделки.</p>';

    try {
      var saved = JSON.parse(sessionStorage.getItem('adn_audit_money') || '{}');
      if (saved.check) check.value = saved.check;
      if (saved.margin) margin.value = saved.margin;
    } catch (e) {}

    function calc() {
      var c = parseFloat(String(check.value).replace(/\s/g, '').replace(',', '.'));
      var m = parseFloat(String(margin.value).replace(/\s/g, '').replace(',', '.'));
      if (!c || c <= 0) {
        out.innerHTML = placeholder;
        return;
      }
      if (!m || m <= 0 || m > 100) {
        out.innerHTML = '<p class="money-placeholder">Добавьте маржинальность от 1 до 100% — без неё это будет выручка, а не деньги.</p>';
        return;
      }
      var per = c * m / 100;
      out.innerHTML =
        '<p class="money-big"><b>' + formatMoney(per) + '</b> маржи с одной сделки</p>' +
        '<p class="money-range">Если в месяц не доходит 1–3 такие сделки, за год это ориентировочно <b>' +
          formatMoney(per * 12) + ' – ' + formatMoney(per * 36) + '</b>.</p>';
      if (!tracked) {
        tracked = true;
        track('audit_money');
      }
    }

    function save() {
      try {
        sessionStorage.setItem('adn_audit_money', JSON.stringify({ check: check.value, margin: margin.value }));
      } catch (e) {}
    }

    check.addEventListener('input', function () { save(); calc(); });
    margin.addEventListener('input', function () { save(); calc(); });
    calc();
  }

  function resultText() {
    var r = compute(state.answers);
    var lines = [];
    lines.push('Самодиагностика отдела продаж — adnagulov.ru/tools/audit');
    lines.push('');
    lines.push(r.headline);
    lines.push(r.summary);
    lines.push('');
    r.blocks.forEach(function (x) {
      lines.push(x.b.title + ': ' + (x.band === 'unk' ? '—' : x.score + '/' + x.max) + ' — ' + BAND[x.band]);
      lines.push(x.b.verdict[x.band]);
      lines.push('');
    });
    lines.push('Три действия на неделю:');
    r.actions.forEach(function (a, i) { lines.push((i + 1) + '. ' + a); });
    lines.push('');
    lines.push('Баллы — ориентировочная авторская оценка, не отраслевой норматив.');
    return lines.join('\n');
  }

  function copyResult() {
    var text = resultText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        flash('Результат скопирован');
      }).catch(function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
    track('audit_copy');
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); flash('Результат скопирован'); }
    catch (e) { flash('Не удалось скопировать'); }
    ta.remove();
  }

  /* ------------------------------------------------------------------ */
  /* Режим модерации                                                     */
  /* ------------------------------------------------------------------ */

  function openReview(fromUrl) {
    setNoindex(true);
    renderReview();
    showView('review');
    if (!fromUrl) {
      try { history.replaceState(null, '', '?review=1'); } catch (e) {}
    }
    track('audit_review_open');
  }

  function renderReview() {
    var host = $('#reviewHost');
    var cards = QUESTIONS.map(function (q, i) {
      var block = BLOCKS[q.b];
      var rev = state.review[i];
      var answers = q.options.map(function (o) {
        return '<span><span class="v">' + o.v + '</span><b>' + o.t + '</b></span>';
      }).join('') + '<span><span class="v">?</span><b>Затрудняюсь ответить</b> — отдельная отметка, не входит в балл</span>';
      return '<article class="rev-card" id="rq' + (i + 1) + '" data-id="' + i + '"' +
        (rev.decision ? ' data-decision="' + rev.decision + '"' : '') + '>' +
          '<div class="rev-top"><span class="rev-num">' + String(i + 1).padStart(2, '0') + '</span>' +
            '<span>Блок ' + (q.b + 1) + ' · ' + block.title + '</span></div>' +
          '<h3>' + q.text + '</h3>' +
          '<p class="rev-hint">' + q.hint + '</p>' +
          '<div class="rev-answers">' + answers + '</div>' +
          '<p class="rev-editor"><b>Вопрос редактора</b><br>' + q.editor + '</p>' +
          '<div class="rev-controls">' +
            '<div class="decide-row"><span class="decide-label">Решение</span>' +
              '<div class="seg" role="group" aria-label="Решение по вопросу ' + (i + 1) + '">' +
                '<button type="button" data-d="keep" aria-pressed="' + (rev.decision === 'keep') + '">Оставить</button>' +
                '<button type="button" data-d="rewrite" aria-pressed="' + (rev.decision === 'rewrite') + '">Переформулировать</button>' +
                '<button type="button" data-d="remove" aria-pressed="' + (rev.decision === 'remove') + '">Убрать</button>' +
              '</div>' +
            '</div>' +
            '<textarea data-comment rows="2" placeholder="Ваша формулировка или комментарий…">' + escapeHtml(rev.comment) + '</textarea>' +
            '<div class="rev-save" data-saved></div>' +
          '</div>' +
        '</article>';
    }).join('');

    host.innerHTML =
      '<div class="rev-wrap">' +
        '<nav class="crumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span>/</span><span>Модерация вопросов</span></nav>' +
        '<p class="eyebrow" style="margin-top:26px">Черновик · версия 1.0</p>' +
        '<h1>Модерация 20 вопросов</h1>' +
        '<p class="rev-lede">Это весь инструмент целиком, а не только формулировки. Отметьте решение по каждому вопросу и напишите, что изменить. Протокол можно скачать в Markdown и вернуть правки одним файлом.</p>' +
        '<p class="rev-lede rev-lede-sm">Шкала: 2 — работает системно, 1 — частично, 0 — нет. Блок с менее чем тремя ответами получает «Недостаточно данных». 75% — граница «сформирована», 45% — граница критической зоны; это не норматив, а настройка подсветки.</p>' +
        '<p style="margin:-8px 0 0"><button type="button" class="linklike" data-action="backIntro">← К диагностике</button></p>' +
        '<details class="rev-note">' +
          '<summary>Четыре вещи, которые я бы решил до публикации</summary>' +
          '<ol>' +
            '<li>Вопрос 13 убран; воронка осталась с четырьмя вопросами, а блок «Клиентская база и маржа» добавлен отдельно — шесть вопросов. Проверьте, не стал ли инструмент слишком финансовым для РОПа.</li>' +
            '<li>В новом блоке шесть вопросов: маржа, средний чек, повторные продажи, сегментация, реактивация и годовой доход. Если покажется много, можно оставить пять.</li>' +
            '<li>Часть формулировок допускает социально желаемый ответ «да» (1, 3, 5, 9). Стоит усилить проверяемость — или принять как ограничение метода.</li>' +
            '<li>Денежный ориентир в результате — сценарий, не прогноз. Сейчас он показывает только арифметику одной сделки; проверьте мягкость формулировок.</li>' +
          '</ol>' +
        '</details>' +
        '<div class="rev-tools">' +
          '<div class="rev-count" id="revCount"></div>' +
          '<div class="filters" role="group" aria-label="Фильтр вопросов">' +
            '<button type="button" class="fchip" data-filter="all" aria-pressed="true">Все 20</button>' +
            '<button type="button" class="fchip" data-filter="undecided" aria-pressed="false">Без решения</button>' +
            '<button type="button" class="fchip" data-filter="comments" aria-pressed="false">С комментарием</button>' +
            '<button type="button" class="btn ghost btn-sm" data-action="download" style="margin-left:4px">Скачать</button>' +
          '</div>' +
        '</div>' +
        '<div id="revList">' + cards + '</div>' +
        '<div class="rev-empty" id="revEmpty" hidden>По этому фильтру вопросов нет.</div>' +
        '<div class="rev-bottom">' +
          '<div class="left">' +
            '<button type="button" class="btn btn-sm" data-action="download">Скачать протокол</button>' +
            '<button type="button" class="btn ghost btn-sm" data-action="copyProtocol">Скопировать</button>' +
            '<button type="button" class="btn ghost btn-sm" data-action="markAll">Оставить все</button>' +
            '<button type="button" class="linklike" data-action="resetReview">Сбросить</button>' +
          '</div>' +
          '<span class="rev-count">Сохраняется в этом браузере</span>' +
        '</div>' +
      '</div>';

    $$('.rev-card', host).forEach(function (card) {
      var i = parseInt(card.getAttribute('data-id'), 10);
      $$('.seg button', card).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var d = btn.getAttribute('data-d');
          state.review[i].decision = state.review[i].decision === d ? null : d;
          saveReview();
          syncCard(card, i);
          updateReviewCounts();
        });
      });
      var ta = $('textarea', card);
      var saved = $('[data-saved]', card);
      var timer;
      ta.addEventListener('input', function () {
        state.review[i].comment = ta.value;
        saveReview();
        updateReviewCounts();
        if (saved) saved.textContent = 'Сохраняем…';
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (saved) saved.textContent = 'Сохранено';
        }, 400);
      });
    });

    $$('.fchip', host).forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.filter = chip.getAttribute('data-filter');
        $$('.fchip', host).forEach(function (c) {
          c.setAttribute('aria-pressed', String(c === chip));
        });
        applyFilter();
      });
    });

    updateReviewCounts();
    applyFilter();
  }

  function syncCard(card, i) {
    var d = state.review[i].decision;
    if (d) card.setAttribute('data-decision', d);
    else card.removeAttribute('data-decision');
    $$('.seg button', card).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-d') === d));
    });
  }

  function updateReviewCounts() {
    var decided = 0, keep = 0, rewrite = 0, remove = 0, comments = 0;
    QUESTIONS.forEach(function (_, i) {
      var r = state.review[i];
      if (r.decision) {
        decided += 1;
        if (r.decision === 'keep') keep += 1;
        if (r.decision === 'rewrite') rewrite += 1;
        if (r.decision === 'remove') remove += 1;
      }
      if (r.comment.trim()) comments += 1;
    });
    var el = $('#revCount');
    if (el) {
      el.innerHTML = 'Решено <b>' + decided + ' / ' + QUESTIONS.length + '</b> · оставить ' + keep + ' · переформулировать ' + rewrite +
        ' · убрать ' + remove + (comments ? ' · <span class="warn">' + comments + ' ' + plural(comments, 'комментарий', 'комментария', 'комментариев') + '</span>' : '');
    }
  }

  function applyFilter() {
    var visible = 0;
    $$('.rev-card').forEach(function (card) {
      var i = parseInt(card.getAttribute('data-id'), 10);
      var r = state.review[i];
      var ok = true;
      if (state.filter === 'undecided') ok = !r.decision;
      if (state.filter === 'comments') ok = !!r.comment.trim();
      card.hidden = !ok;
      if (ok) visible += 1;
    });
    var empty = $('#revEmpty');
    if (empty) empty.hidden = visible !== 0;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function protocol() {
    var date = new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    var counts = { keep: 0, rewrite: 0, remove: 0, none: 0 };
    QUESTIONS.forEach(function (_, i) {
      var d = state.review[i].decision;
      counts[d || 'none'] += 1;
    });
    var out = [];
    out.push('# Модерация вопросов — «Самодиагностика отдела продаж»');
    out.push('');
    out.push('Дата: ' + date);
    out.push('Версия: 1.0 (черновик)');
    out.push('');
    out.push('## Сводка');
    out.push('');
    out.push('- Оставить: ' + counts.keep);
    out.push('- Переформулировать: ' + counts.rewrite);
    out.push('- Убрать: ' + counts.remove);
    out.push('- Без решения: ' + counts.none);
    out.push('');
    out.push('## Вопросы');
    out.push('');
    BLOCKS.forEach(function (b, bi) {
      out.push('### Блок ' + (b.n) + '. ' + b.title);
      out.push('');
      QUESTIONS.forEach(function (q, i) {
        if (q.b !== bi) return;
        var r = state.review[i];
        var label = r.decision === 'keep' ? 'Оставить' : r.decision === 'rewrite' ? 'Переформулировать' : r.decision === 'remove' ? 'Убрать' : '— не решено';
        out.push('**' + (i + 1) + '. ' + q.text + '**');
        out.push('');
        out.push('- Решение: ' + label);
        out.push('- Комментарий / новая формулировка: ' + (r.comment.trim() ? r.comment.trim() : '—'));
        out.push('- Текущие ответы: ' + q.options.map(function (o) { return o.v + ' — ' + o.t; }).join('; '));
        out.push('');
      });
    });
    out.push('---');
    out.push('Протокол сформирован на adnagulov.ru/tools/audit');
    return out.join('\n');
  }

  function downloadProtocol() {
    var text = protocol();
    var blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    var a = document.createElement('a');
    var d = new Date();
    var name = 'moderaciya-audit-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.md';
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    flash('Протокол скачан');
    track('audit_review_download');
  }

  function copyProtocol() {
    var text = protocol();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { flash('Протокол скопирован'); }).catch(function () { legacyCopy(text); });
    } else {
      legacyCopy(text);
    }
  }

  function markAll() {
    if (!window.confirm('Отметить все вопросы без решения как «оставить»?')) return;
    QUESTIONS.forEach(function (_, i) {
      if (!state.review[i].decision) state.review[i].decision = 'keep';
    });
    saveReview();
    state.filter = 'all';
    renderReview();
    flash('Отмечено как «оставить»');
  }

  function resetReview() {
    if (!window.confirm('Сбросить все решения и комментарии? Это действие нельзя отменить.')) return;
    QUESTIONS.forEach(function (_, i) { state.review[i] = { decision: null, comment: '' }; });
    saveReview();
    state.filter = 'all';
    renderReview();
    flash('Модерация сброшена');
  }

  /* ------------------------------------------------------------------ */
  /* События                                                             */
  /* ------------------------------------------------------------------ */

  document.addEventListener('click', function (e) {
    var goalEl = e.target.closest && e.target.closest('[data-goal]');
    if (goalEl) track(goalEl.getAttribute('data-goal'));

    var el = e.target.closest && e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');
    if (action === 'start') { start(); }
    if (action === 'demo') {
      state.answers = DEMO_ANSWERS.slice();
      setNoindex(true);
      renderResult(state.answers, true);
      try { history.replaceState(null, '', '?preview=result'); } catch (err) {}
      track('audit_demo');
    }
    if (action === 'review') { openReview(false); }
    if (action === 'backIntro') {
      cleanUrl();
      setNoindex(false);
      showView('intro');
      if (partialProgress()) {
        $$('[data-action="start"]').forEach(function (b) {
          b.innerHTML = 'Продолжить диагностику <span aria-hidden="true">→</span>';
        });
      }
    }
    if (action === 'print') { track('audit_pdf'); setTimeout(function () { window.print(); }, 80); }
    if (action === 'copy') { copyResult(); }
    if (action === 'download') { downloadProtocol(); }
    if (action === 'copyProtocol') { copyProtocol(); }
    if (action === 'markAll') { markAll(); }
    if (action === 'resetReview') { resetReview(); }
  });

  document.addEventListener('keydown', function (e) {
    if (state.view !== 'quiz') return;
    var t = e.target;
    if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT')) return;
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      var idx = parseInt(e.key, 10) - 1;
      var q = QUESTIONS[state.i];
      if (q.options[idx]) choose(q.options[idx].v);
    }
    if (e.key === 'ArrowLeft') back();
  });

  /* ------------------------------------------------------------------ */
  /* Инициализация                                                       */
  /* ------------------------------------------------------------------ */

  function init() {
    var params = new URLSearchParams(location.search);
    if (params.get('theme') === 'light' || params.get('theme') === 'dark') {
      document.documentElement.setAttribute('data-theme', params.get('theme'));
    }
    if (params.get('preview') === 'result') {
      state.answers = DEMO_ANSWERS.slice();
      setNoindex(true);
      renderResult(state.answers, true);
      return;
    }
    if (params.get('preview') === 'question') {
      var n = parseInt(params.get('n'), 10);
      state.i = isNaN(n) ? 0 : Math.min(Math.max(n - 1, 0), QUESTIONS.length - 1);
      state.answers[state.i] = null;
      setNoindex(true);
      showView('quiz');
      renderQuestion();
      return;
    }
    showView('intro');
    if (partialProgress()) {
      $$('[data-action="start"]').forEach(function (btn) {
        btn.innerHTML = 'Продолжить диагностику <span aria-hidden="true">→</span>';
      });
    }
  }

  /* Метрика — только при согласии, которое уже дано на основном сайте. */
  function initMetrika() { return; /* запуск Метрики перенесён в общий скрипт согласия в index.html */
    try {
      if (localStorage.getItem('cc_ym') !== '1') return;
      (function (m, e, t, r, i, k, a) {
        m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
        m[i].l = 1 * new Date();
        for (var j = 0; j < document.scripts.length; j++) {
          if (document.scripts[j].src === r) return;
        }
        k = e.createElement(t); a = e.getElementsByTagName(t)[0];
        k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
      })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + COUNTER_ID, 'ym');
      window.ym(COUNTER_ID, 'init', {
        ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer',
        referrer: document.referrer, url: location.href,
        accurateTrackBounce: true, trackLinks: true
      });
    } catch (e) {}
  }

  initMetrika();
  init();
})();
