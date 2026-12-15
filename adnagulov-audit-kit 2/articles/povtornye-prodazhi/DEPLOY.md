# Деплой статьи №3 (15.12.2026)

Статья №3 готова: «Повторные продажи клиентам: как вернуть деньги из действующей базы».

---

## 1. Добавить (один новый файл)

```
articles/povtornye-prodazhi/index.html
```

## 2. Заменить (обновлённые файлы)

| Файл | Что изменилось |
|---|---|
| `articles/index.html` | карточка «Скоро: как вернуть деньги из базы» заменена на реальную ссылку на статью №3 |
| `llms.txt` | добавлена строка про статью №3 |

## 3. Править вручную (sitemap.xml)

Добавить один блок (остальные URL уже есть):

```xml
<url><loc>https://adnagulov.ru/articles/povtornye-prodazhi/</loc><lastmod>2026-12-15</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>
```

## 4. Проверка

- `adnagulov.ru/articles/povtornye-prodazhi/` → 200
- `adnagulov.ru/articles/` → три карточки: аудит, KPI, повторные продажи
- статьи в тёмной теме ОС → светлый фон (уже вшито `data-theme="light"`)

## 5. Индексация

Яндекс Вебмастер → «Переобход страниц» → `https://adnagulov.ru/articles/povtornye-prodazhi/`
Google Search Console → «Запросить индексирование» для того же URL.
