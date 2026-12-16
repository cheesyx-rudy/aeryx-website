# Aeryx Website

Официальная статическая страница подписок проекта AeryxVPN.

## Содержимое

- Основная подписка AeryxVPN и смешанная подписка AeryxMIX.
- Партнёрские зеркала: Халява VPN, Happ/Incy Keys и V2Ключи.
- Telegram-каналы AeryxVPN и AeryxMIX.
- Контакт разработчика: [@ap_node](https://t.me/ap_node).
- Предупреждение о возможных проблемах импорта в некоторых мобильных сетях при обращении к Cloudflare.

## Публикация через GitHub Pages

Сайт не требует сборки и внешних JavaScript-библиотек. GitHub Actions публикует содержимое корня репозитория в GitHub Pages при каждом push в `main`.

Для первичной инициализации Pages workflow использует секрет `PAGES_TOKEN`. Создай fine-grained personal access token только для репозитория `aeryx-website` с разрешением **Pages: Read and write**, затем добавь его в **Settings → Secrets and variables → Actions** под именем `PAGES_TOKEN`. Сам токен не добавляй в файлы репозитория и не отправляй в переписку.

После добавления секрета открой **Actions → Deploy Aeryx website → Run workflow** или отправь новый коммит в `main`.

Адрес сайта: https://cheesyx-rudy.github.io/aeryx-website/

## Визуальная система

Интерфейс использует Material Design 3 как базовый слой: цветовые роли Surface, типографику Roboto, формы компонентов, навигацию и state layers.

Полупрозрачный glass-слой ограничен плавающими элементами: мобильной Navigation Bar, FAB, раскрывающимся мобильным меню и toast-уведомлением. Основной контент, каталог подписок и секционные поверхности остаются на обычных M3 Surface-токенах.

Анимации используют отдельные M3 motion-токены, включая короткие состояния взаимодействия, появление плавающих элементов, shared-axis переходы между якорными секциями и поддержку `prefers-reduced-motion`.



## Liquid Glass

Liquid Glass применяется только к плавающим элементам: мобильной Navigation Bar, FAB и раскрывающемуся мобильному меню. В Chromium используется SVG `feTurbulence` + `feDisplacementMap` через `backdrop-filter: url(#liquid-glass)`. В Safari, Firefox и браузерах без поддержки SVG backdrop-filter остаётся blur/saturate fallback. Toast использует только blur, чтобы не расходовать дополнительный displacement pass.

Основные секции, карточки источников и M3 Surface остаются без прозрачности и backdrop blur. Цвет стекла берётся из Surface-токенов активной темы; контраст текста проверен для нейтрального предельного фона.
