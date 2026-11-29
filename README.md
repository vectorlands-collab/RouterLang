# RouterLang — Переводчик китайских роутеров Xiaomi и TP-Link (Multilingual)

Расширение для браузеров на базе Chromium (Google Chrome, Яндекс Браузер, Microsoft Edge, Brave и др.), которое автоматически переводит китайский веб-интерфейс роутеров **Xiaomi** (`miwifi.com`) и **TP-Link** (`tplogin.cn`) на **русский, английский, казахский и другие языки**.

---

## Основные возможности / Features

* **Поддержка двух брендов в одном расширении / Xiaomi & TP-Link Support:**
  * Работает с прошивками Xiaomi (`miwifi.com`, `192.168.31.1`) и китайскими сериями TP-Link XDR / EasyMesh (`tplogin.cn`, `192.168.1.1`, `192.168.0.1`).
* **Гибридный движок перевода / Hybrid Translation Engine:**
  * **Для русского языка (`ru`):** встроенный выверенный словарь на **1 100+ сетевых терминов** (`lang/ru.json`) для мгновенного локального перевода + автоматический доперевод незнакомых фраз с кэшированием.
  * **Для остальных языков (`en`, `kk`, `de`, `es`, `fr`, `pt`, `tr`, `pl`, `it`, `uk`):** перевод через фоновый Service Worker (`js/background.js`) с кэшированием в `localStorage`.
* **Без CORS-ошибок / Zero CORS Errors (Manifest V3):**
  * Все сетевые запросы к Google Translate изолированы в фоновом воркере расширения, поэтому консоль браузера остаётся чистой при работе с локальным IP роутера.
* **Удобное меню управления / Popup Menu:**
  * Переключение языка на лету, быстрый возврат к оригиналу (`中文`) и кнопка включения/выключения перевода в один клик.

---

## Установка / Installation

1. Скачайте архив с проектом (**Code → Download ZIP**) или со страницы [Releases](https://github.com/vectorlands-collab/RouterLang/releases) и распакуйте в любую папку (например, `C:\RouterLang`).
2. Откройте страницу управления расширениями в вашем браузере:
   * **Google Chrome:** `chrome://extensions/`
   * **Яндекс Браузер:** `browser://extensions/`
   * **Microsoft Edge:** `edge://extensions/`
3. Включите переключатель **«Режим разработчика» / «Developer mode»** в правом верхнем углу.
4. Нажмите **«Загрузить распакованное расширение» / «Load unpacked»** и укажите распакованную папку `RouterLang` (где лежит `manifest.json`).
5. Откройте админ-панель роутера и нажмите `Ctrl + F5`.

---

## Как добавить свой IP роутера / Custom Router IP

Если ваш роутер открывается по нестандартному локальному адресу (например, `192.168.50.1`), добавьте его по аналогии в:
1. `manifest.json` — в секции `"host_permissions"`, `"web_accessible_resources"` и `"content_scripts"`.
2. `js/content.js` — в проверку `isPossibleRouter` в самом начале файла.

---

## ☕ Поддержать проект / Buy Me a Coffee

Если расширение помогло настроить роутер и сэкономило время, вы можете угостить автора чашкой кофе:

* **USDT (TRC-20 / Tron):** `TW8CV9rDK4J7TRwXanwa9UhMY5dUvWZASM`
* **PERL (Pearl):** `prl1pg8yara8lcwjemlp6mf2lfggwup78cwm3dd92ycs5rmzrgvt4zprsq2elhg`

---

## Благодарности и лицензия / Credits & License

* Вдохновлено идеей проекта [RUMIWIFI](https://github.com/AndreCrimea/RUMIWIFI) (оригинальное расширение для роутеров Xiaomi).
* Распространяется под свободной лицензией **MIT** — см. файл [LICENSE](LICENSE).
