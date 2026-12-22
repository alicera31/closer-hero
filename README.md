# CLOSER — Private Observatory

Учебный сайт частной обсерватории с восемью экранами, адаптивным меню и демонстрационной формой бронирования. Версия соответствует тегу `final-visual-approved` в основном репозитории CLOSER (коммит `24fc6b1`).

Исходная версия проекта — тег `hero-responsive-approved`, коммит `1fc40d81f65cd7a18ab5020338f11edaf4d8ad38`. Стек — React, TypeScript, Vite, Tailwind CSS и GSAP.

## Локальный просмотр

В корне репозитория с Node.js 24 и npm выполните:

```sh
npm ci
npm run dev
```

Откройте путь `/closer-hero/` на локальном адресе Vite. Для проверки статической версии используйте `npm run build`, затем `npm run preview`. Готовые файлы появятся в `dist/`.

## GitHub Pages

Для репозитория `closer-hero` путь `/closer-hero/` задан в `vite.config.ts`. В Settings → Pages выберите GitHub Actions. После подтверждения прав на медиа запустите **Publish CLOSER to GitHub Pages** вручную во вкладке Actions. Workflow собирает проект из lock-файла и передаёт Pages содержимое `dist/`. Адрес учебной версии — `https://alicera31.github.io/closer-hero/`.

## Шрифт и материалы

Cabinet Grotesk Medium и Bold — Indian Type Foundry, © 2017–2021. Сборка включает локальные файлы Cabinet Grotesk. [Семейство Cabinet Grotesk](https://www.fontshare.com/fonts/cabinet-grotesk) · [Условия Fontshare](https://www.fontshare.com/licenses).

Видеоролики, постеры и векторная графика взяты из исходного проекта CLOSER. В исходных материалах отсутствует отдельная лицензия на их распространение. До размещения файлов в публичном репозитории владелец должен подтвердить право на такое размещение и показ на GitHub Pages.
