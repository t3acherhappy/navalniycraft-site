# NAVALNYCRAFT — сайт политического Minecraft-сервера

Одностраничный сайт (лендинг) Minecraft-сервера **NAVALNYCRAFT** про свободный политический мир:
игроки сразу основывают свои страны, делят границы, строят заводы и договариваются в парламенте.
Никаких выборов и партий — только договорённости игроков.

Бэкенд — **C# (ASP.NET Core, `net10.0`)**, канонический фронтенд — статический одностраничник в `docs/`.
Внешних NuGet-пакетов, CDN и сборщиков нет.

- Статическая версия (GitHub Pages): **https://t3acherhappy.github.io/navalniycraft-site/**
- Исходный код: `https://github.com/t3acherhappy/navalniycraft-site` (локально — папка с `NavalniyCraft.csproj`).

## Концепция

- **Свободный мир.** Заходи и сразу основывай страну: название, столица, границы. Выборов, партий и
  президентов нет.
- **Парламент** — общая площадка (совет стран), где обсуждают общие правила, спорные границы и стройки.
  **Дипломатия** — союзы, торговля, переговоры. **Законы** — то, о чём договорились страны.
- **Налогов как таковых нет**: никаких автоматических сборов и дани, экономика и порядки — внутри стран и
  по договорённостям игроков.
- **Заявок на сайте нет.** Ни форм, ни личных кабинетов, ни админки: вся жизнь сообщества и приём в игру —
  в Discord, канал `#заявки`. Сервер ещё не открыт: заявки принимаются уже сейчас, а вайтлист админ
  пополняет вручную после запуска.
- **Сервер бесплатный**: без доната, кейсов и преимуществ за деньги.
- **Своя сборка модов, часть из них — кастомные**, написанные под этот мир. Точное число модов пока
  неизвестно, поэтому на сайте оно не указывается.

### Мир и ресурсы (игровой лор)

Эти данные — авторский контент, их легко заменить в `docs/index.html` (секция `#world` и ответы в `#faq`):

| Тема | Что написано на сайте |
| --- | --- |
| Карта | Верхний мир — 8 000 × 8 000 блоков, Ад — тоже 8 000 × 8 000 в масштабе 1:1 (без сжатия 1:8), Энд отключён |
| Генерация | Континенты и проливы, мир похож на настоящую планету |
| Ресурсы | Нефть — только в горах, тайге, пустынях и саваннах; в пустынях и саваннах почти нет воды |
| Промышленность | Заводы, трубы, нефтепереработка, кастомные крафты оружия и обвесов (Create) |
| Ад | Незеритовых жил мало, за них придётся договариваться, торговать или воевать |
| Транспорт | Элитры вырезаны, шалкеры не нужны: поезда, самолёты, грузовые корабли и хранилища Create |
| Детали | Миникарта не показывает пещеры; рации — связь на расстоянии с радиусом действия; алкогольных модов много |
| Карта мира на сайте | Блок «Карта сервера» (`#map`): после открытия там появится живая карта BlueMap (биомы, рельеф, границы стран и постройки игроков); пока — большое превью биомов (вид сверху) и заглушка «Скоро» |
| Экономика | Налогов нет |

## Стек

- C#, ASP.NET Core (`net10.0`), без внешних NuGet-пакетов
- Фронтенд: один `docs/index.html`, `docs/assets/style.css`, `docs/assets/app.js`, `docs/assets/config.js`
- Шрифты self-hosted (OFL): Oswald, Golos Text, Caveat — `docs/assets/fonts/`, лицензии в
  `docs/assets/fonts/LICENSES.txt`
- Тёмная палитра (`#161616`–`#1B1B1B`, панели `#1F1F1F`/`#292929`, текст `#F2EFE9`, акценты
  оранжево-красный `#FF5A36` и лайм `#D9FF4B`), крупная типографика, зерно, анимации, адаптив,
  `prefers-reduced-motion`

## Запуск

Из корня проекта (папка с `NavalniyCraft.csproj`):

```powershell
dotnet run
```

Сайт откроется на `http://localhost:5080` (профиль `http` в `Properties/launchSettings.json`).

Если браузер не нужен или порт занят:

```powershell
dotnet run --no-launch-profile --urls http://127.0.0.1:5080
```

В режиме разработки (`dotnet run` по умолчанию) статика отдаётся напрямую из `docs/` с `Cache-Control:
no-cache`, поэтому правки HTML/CSS/JS видны после обновления страницы без пересборки. Для режима без
пересборки удобно запускать `dotnet run --no-build --no-launch-profile --urls http://127.0.0.1:5080`.

Сборка отдельно:

```powershell
dotnet build
```

## API

| Метод | Адрес | Назначение |
| --- | --- | --- |
| `GET` | `/api/health` | Проверка живости: `{ "ok": true, "service": "navalniycraft" }` |
| `GET` | `/api/server` | Публичные данные сервера из `appsettings.json` → `Server` |
| `GET` | `/` | Одностраничник `docs/index.html` |
| `GET` | `/assets/...`, `/favicon.svg` | Статика из `docs/` |

`/api/server` возвращает: `name`, `ip`, `port`, `address` (IP с портом, если порт нестандартный; пока
IP не задан — пустые строки), `version`, `edition`, `modsCount`, `modsLabel` (пусто, пока число модов
неизвестно), `modpack`, `modes`, `statusLabel`, `launchNote`, `developmentProgress`, `progressPercent`,
`discordUrl`.

CORS открыт (`AllowAnyOrigin`) — API можно вызывать и со статической копии сайта. Cookie, пользовательских
данных и форм на сервере нет.

Фронтенд при загрузке запрашивает `/api/server` и подставляет значения во все элементы с атрибутом
`data-server="поле"` (прогресс — `data-progress-bar`, `data-progress-label`, `data-progress-track`).
Если API недоступен (например, сайт открыт как статический файл), остаются значения из HTML.

## Что и где менять

| Что | Где |
| --- | --- |
| Название, IP (когда появится), порт, версия, издание, подпись сборки, режим, статус, готовность, Discord | `appsettings.json` → раздел `Server` (значения по умолчанию — `Models/Options.cs`) |
| Ссылка на Discord | `appsettings.json` → `Server:DiscordUrl`, `Models/Options.cs` (значение по умолчанию) и атрибуты `data-discord-link` в `docs/index.html` (сейчас везде `https://discord.gg/7t4kYtuPXP`) |
| Тексты лендинга, лор, FAQ, заголовки, дисклеймер | `docs/index.html` |
| Мир и ресурсы: размеры карты, биомы, транспорт, «Налогов нет» | `docs/index.html`, секция `#world`, плюс ответы в `#faq` (ищите «8 000 × 8 000», «Энд», «незерит») |
| Блок «Карта сервера» (заглушка «Скоро», тексты, превью) | `docs/index.html`, секция `#map`, стили `.mapapp*` и `.map-feature*` в `docs/assets/style.css` |
| Ссылка на живую карту мира (BlueMap) | `docs/assets/config.js` → `mapUrl: 'https://map.example.ru'` — карта автоматически встроится в блок `#map` вместо заглушки (см. ниже) |
| Картинка и скриншоты для Discord-вебхука | `docs/assets/webhook/` (`banner-application.png`, `screenshots/`, исходник баннера `banner-application.html`) |
| Стили и палитра | `docs/assets/style.css` (токены в `:root`, секция «Мир и ресурсы» — `.world-*`) |
| Скрипты (загрузка `/api/server`, встраивание карты, мобильное меню, reveal, FAQ, год; тост и копирование IP — на будущее) | `docs/assets/app.js` |
| Настройки фронтенда для статической версии | `docs/assets/config.js` (`apiBase`, `discordUrl`, `mapUrl`) |
| Иконки-символы | SVG-спрайт в начале `docs/index.html` (`#i-*`) |
| Фавиконка | `docs/favicon.svg` |
| Шрифты и лицензии | `docs/assets/fonts/` (`LICENSES.txt`) |

### Демо-значения, которые стоит заменить на реальные

В `appsettings.json` сейчас стоят плейсхолдеры:

- `Ip` — пусто: IP ещё неизвестен и на сайте не публикуется (появится после открытия — тогда можно
  вписать его в `appsettings.json` и вернуть показ IP в HTML);
- `ModsCount` — `0`: точное число модов пока неизвестно, поэтому на сайте оно не выводится (когда тех
  админ назовёт число, поле можно заполнить), `DevelopmentProgress` — `65`, `StatusLabel` —
  «В разработке», `LaunchNote` — «Скоро открытие»;
- `DiscordUrl` — `https://discord.gg/7t4kYtuPXP` (уже реальная ссылка).

Менять можно и переменными окружения, например:

```powershell
$env:Server__Ip = "mc.example.ru"
$env:Server__ModsCount = "140"
dotnet run
```

### Карта сервера (BlueMap)

Сейчас на сайте в блоке `#map` стоит заглушка: превью мира, статус «Скоро» и кнопка в Discord. Превью —
`docs/assets/map-preview.webp` (2400 × 1350, ~0,85 МБ): рендер сид-карты Minecraft (Java 26.4, seed `2024`,
cubiomes / mcseedmap.net) без интерфейса, сетки, построек и городов. Это один большой материк: с одной
стороны равнины, леса, тайга и снежные горы, с другой — саванна, пустыня и меса; реки и немного океана по
краям. Вёрстка блока рассчитана на кадр 16:9, поэтому заменить превью можно файлом с тем же именем и
пропорциями.

Когда тех админ поднимет BlueMap и пришлёт ссылку (например, `https://map.navalnycraft.ru`), откройте
`docs/assets/config.js` и впишите её:

```js
window.NC_CONFIG = {
  apiBase: '',
  discordUrl: '',
  mapUrl: 'https://map.navalnycraft.ru'
};
```

После этого скрипт сам встроит карту в блок (`iframe`), уберёт заглушку, поменяет статус на «Онлайн»
и добавит ссылку «Во весь экран». Если BlueMap запрещает встраивание (заголовок `X-Frame-Options`
или `CSP frame-ancestors`), разрешите домен сайта в его настройках или уберите `mapUrl` и поставьте
обычную ссылку в `docs/index.html`.

### Картинки для Discord-вебхука

В `docs/assets/webhook/` лежат готовые материалы в стиле сайта (доступны и по URL GitHub Pages):

- `banner-application.png` (1200 × 630) — баннер для вебхука заявок, исходник —
  `banner-application.html` (откройте в браузере при 1200 × 630 и снимите скриншот, если нужно поменять
  текст);
- `screenshots/01-hero.png`, `02-world.png`, `03-map.png`, `04-join.png` — ключевые экраны сайта
  (1496 × 920) для эмбедов вебхука.

Пример ссылки для эмбеда: `https://t3acherhappy.github.io/navalniycraft-site/assets/webhook/banner-application.png`.

## Скрипты и доступность

- Копирование IP (кнопки с `data-copy-ip` и тост) осталось в `app.js` на будущее: сейчас IP ещё
  неизвестен, поэтому на сайте он не показывается.
- Мобильное меню (`#navToggle` / `#mobileNav`): закрывается по Escape, по клику на ссылку и при
  расширении окна; фокус возвращается на кнопку.
- FAQ на нативном `<details>`: открыт только один пункт, анимация появления ответа.
- Появление блоков `.reveal` через `IntersectionObserver`, активный пункт меню — тоже.
- При `prefers-reduced-motion: reduce` анимации, бегущая строка и плавный скролл отключаются.
- Есть skip-link «Перейти к содержимому», видимые `:focus-visible`, `aria-*` у меню, прогресса и тоста.
- Производительность: у секций ниже первого экрана включён `content-visibility: auto` (`.manifesto`,
  `.power`, `.world`, `.servermap`, `.join`, `.faq`), анимации останавливаются вне экрана и в свёрнутой
  вкладке (`initAnimationPause()` и класс `.is-anim-paused`, включая `.mapapp`), тяжёлые `backdrop-filter`
  и `filter: drop-shadow` убраны, солнце и зерно анимируются через `opacity/transform`. Превью карты
  подгружается лениво (`loading="lazy" decoding="async"`) и отдаётся в WebP.

## Публикация

```powershell
dotnet publish -c Release
```

Результат — в `bin/Release/net10.0/publish` (вместе с папкой `docs/`, она копируется в output и publish).
Запуск на сервере:

```powershell
dotnet NavalniyCraft.dll --urls http://127.0.0.1:5080
```

Приложение рассчитано на работу за reverse proxy (nginx/IIS) с HTTPS: сам `UseHttpsRedirection` не
включён.

### Статическая версия (GitHub Pages)

Сайт можно опубликовать только из папки `docs/` — она полностью статическая, бэкенд для неё не нужен.
В корне проекта уже есть `docs/.nojekyll`, чтобы GitHub Pages не прогонял файлы через Jekyll.

Сайт опубликован из этого репозитория: **https://t3acherhappy.github.io/navalniycraft-site/**.

- Репозиторий: `https://github.com/t3acherhappy/navalniycraft-site` (ветка `main`, папка `/docs`).
- Pages включён в **Settings → Pages → Build and deployment**: Source — **Deploy from a branch**,
  Branch — **`main`**, папка — **`/docs`**.

Чтобы опубликовать заново после правок в `docs/` (или в корне проекта):

```powershell
git add .
git commit -m "Обновление сайта"
git push
```

Pages пересоберётся автоматически за 1–2 минуты.

Если репозиторий нужно поднять с нуля (например, в другом аккаунте):

1. Создать на GitHub **публичный** репозиторий `navalniycraft-site`.
2. В корне проекта (папка с `NavalniyCraft.csproj`) выполнить:

   ```powershell
   git init -b main
   git add .
   git commit -m "Сайт NAVALNYCRAFT"
   git remote add origin https://github.com/<ваш-логин>/navalniycraft-site.git
   git push -u origin main
   ```

   В `git add .` не попадут `bin/`, `obj/` и `.vs/` — они перечислены в `.gitignore`.

3. В репозитории на GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   **Branch: `main`**, папка **`/docs`** → **Save**.
4. Через 1–2 минуты сайт откроется по адресу
   `https://<ваш-логин>.github.io/navalniycraft-site/`.

Через GitHub CLI (`gh`, если установлен и выполнен `gh auth login`) то же самое короче:

```powershell
gh repo create navalniycraft-site --public --source . --remote origin --push
'{"source":{"branch":"main","path":"/docs"}}' | gh api -X POST repos/<ваш-логин>/navalniycraft-site/pages --input -
```

Особенности статической версии:

- Если `apiBase` пустой, сайт работает полностью статически: данные берутся из HTML, ссылки — из
  `index.html` / `discordUrl`. На GitHub Pages запрос `/api/server` просто не найдёт бэкенд — останутся
  значения из HTML и `index.html` (после правок в `appsettings.json` не забудьте обновить fallback-значения
  в `docs/index.html`, либо укажите ниже `apiBase`).
- В `docs/assets/config.js` можно указать:
  - `apiBase: 'https://ваш-сервер.example.ru'` — тогда страница подтянет `/api/server` с C#-бэкенда
    (на бэкенде уже разрешён CORS), и данные будут обновляться из `appsettings.json`;
  - `discordUrl: 'https://discord.gg/...'` — если нужно переопределить ссылку без API.
- Ссылки внутри сайта относительные (`assets/...`, `favicon.svg`), поэтому сайт работает и в подпапке
  `/<репозиторий>/`, и на отдельном домене / своём аккаунте `<логин>.github.io`.

## Дисклеймер

Вся политика на сайте — **игровой лор**: страны, парламент, дипломатия и законы существуют только внутри
Minecraft-сервера. Реальные политики, партии и символика не используются; совпадения с реальностью
случайны. Это указано и в подвале сайта.

## Структура проекта

```
NavalniyCraft.csproj     проект ASP.NET Core (net10.0), копирует docs/** в output и publish
Program.cs               хост, раздача docs/, CORS, маршруты
Api/ServerEndpoints.cs   /api/health и /api/server
Models/Options.cs        ServerOptions (значения по умолчанию и вычисляемые поля)
appsettings.json         настройки, раздел Server
Properties/              launchSettings.json (профиль http://localhost:5080)
docs/
  index.html             одностраничник: hero, тикер, манифест, власть, мир и ресурсы, карта сервера, Discord, FAQ, подвал
  .nojekyll              отключает Jekyll на GitHub Pages
  favicon.svg
  assets/
    style.css            все стили и адаптив
    app.js               интерактив без библиотек
    config.js            window.NC_CONFIG = { apiBase, discordUrl, mapUrl }
    map-preview.webp     превью мира (карта биомов сверху, 2400 × 1350, WebP)
    fonts/               woff2-шрифты и LICENSES.txt
    webhook/             баннер и скриншоты для Discord-вебхука
```

Старый портал услуг (формы, кабинет, админка) заменён этим лендингом; его резервная копия лежит вне
репозитория в `%TEMP%\opencode\navalniycraft-legacy-backup.zip`.
