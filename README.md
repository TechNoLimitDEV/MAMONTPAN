# MAMONTPAN — Учебная лаборатория

Открытая учебная страница добровольного участия. Сервер хранит код группы и суммарное число подтверждений. Нет сбора данных аккаунтов, скрытого отслеживания или имитации чужих сервисов. Провайдеры хостинга могут вести технические журналы. Счётчик не измеряет уникальных людей.

## Публикация
В [Settings → Pages](https://github.com/TechNoLimitDEV/MAMONTPAN/settings/pages) выберите Deploy from a branch, main, / (root), Save. Ожидаемый адрес: https://technolimitdev.github.io/MAMONTPAN/

## Сервер статистики
Требуются Node.js, npm и аккаунт Cloudflare. В локальной копии репозитория откройте папку backend:

```sh
npx wrangler login
npx wrangler d1 create college-study-counts
```

Замените database_id в wrangler.toml на UUID созданной базы. SITE_ORIGIN уже установлен для стандартного адреса Pages.

```sh
npx wrangler d1 execute college-study-counts --remote --file=schema.sql
npx wrangler secret put ADMIN_SECRET
npx wrangler deploy
```

Задайте длинный случайный секрет, не публикуйте его. В корневом config.js укажите HTTPS-адрес Worker без завершающего слеша и сохраните изменение в GitHub.

## Проверка
Откройте главную страницу, введите секрет организатора и создайте учебную группу. Откройте общую ссылку в другом браузере. До согласия счётчик не меняется. Подтвердите участие, обновите статистику, скачайте CSV. Повторные запросы и подтверждения с других браузеров могут исказить статистику: это не защищённое голосование.

Документация: https://developers.cloudflare.com/d1/get-started/
