# Ruobr Theme

Неофициальная тёмная тема и фоновое фото для электронного дневника [cabinet.ruobr.ru](https://cabinet.ruobr.ru).
Unofficial dark theme and background photo for the [cabinet.ruobr.ru](https://cabinet.ruobr.ru) school diary.

![Ruobr Theme](icon-128.png)

## Русский

### Возможности

- Своё фоновое фото или картинка, режимы «заполнить» и «вписать».
- Затемнение и размытие фона, размытие подложек под текстом.
- Настройка прозрачности, цвета и обводки текста.
- Увеличение шрифта и межстрочного интервала.
- Выбор цвета через палитру и HEX-ввод, сброс настроек.
- Настройки открываются из попапа на панели браузера и хранятся локально.
- При удалении открывается короткая анонимная форма обратной связи.

Дополнение не связано с Ruobr и не является его официальным продуктом.

### Установка

**Firefox** — из [Firefox Add-ons](https://addons.mozilla.org/ru/firefox/addon/ruobr-theme/) после одобрения модерацией, либо вручную из ZIP-архива `ruobr-theme-11.1-firefox.zip` в разделе Releases (`about:addons` → шестерёнка → «Установить дополнение из файла»). Для неподписанной сборки в Firefox Developer Edition нужно `xpinstall.signatures.required = false` в `about:config`.

**Chrome / Edge / другие Chromium-браузеры** — распакуй `ruobr-theme-11.1-chromium.zip`, открой `chrome://extensions` (или `edge://extensions`), включи «Режим разработчика» и нажми «Загрузить распакованное», выбрав папку с `manifest.json`. Публикация в Chrome Web Store и Edge Add-ons готовится.

После установки открой `cabinet.ruobr.ru` и нажми на иконку расширения, чтобы настроить тему.

### Сборка

Сборка не требуется: `manifest.json`, JavaScript и HTML — обычные читаемые файлы без минификации и бандлеров. В корне лежит манифест для Firefox, в `chromium/` — для Chromium. Пакет для магазина — это содержимое соответствующей папки:

```sh
# Firefox / AMO
zip -r ruobr-theme.zip manifest.json background.js content.js popup.html popup.js settings.html settings.js icon-*.png

# Chromium / Chrome Web Store / Edge Add-ons
cd chromium && zip -r ../ruobr-theme-chromium.zip .
```

### Приватность

Расширение не собирает и не передаёт данные, не делает сетевых запросов. Настройки и фоновое изображение хранятся только локально. При удалении браузер открывает короткую форму обратной связи на Google Forms; её заполнение добровольно. Подробнее: [PRIVACY.md](PRIVACY.md).

### Лицензия

[MIT](LICENSE) © 2026 ufint.

## English

### Features

- Custom background image with "cover" and "contain" fitting.
- Background dimming and blur, plus blur behind text blocks.
- Adjustable opacity, text color, and text outline.
- Larger font size and line spacing.
- Color picker with HEX input and a settings reset.
- Settings open from the toolbar popup and are stored locally.
- Uninstalling opens a short anonymous feedback form.

This extension is not affiliated with Ruobr and is not an official Ruobr product.

### Installation

**Firefox** — from [Firefox Add-ons](https://addons.mozilla.org/ru/firefox/addon/ruobr-theme/) once reviewed, or manually from the `ruobr-theme-11.1-firefox.zip` release asset (`about:addons` → gear → "Install Add-on From File"). Unsigned builds in Firefox Developer Edition require `xpinstall.signatures.required = false` in `about:config`.

**Chrome / Edge / other Chromium browsers** — unpack `ruobr-theme-11.1-chromium.zip`, open `chrome://extensions` (or `edge://extensions`), enable Developer mode, click "Load unpacked", and select the folder containing `manifest.json`. Chrome Web Store and Edge Add-ons listings are in preparation.

After installing, open `cabinet.ruobr.ru` and click the toolbar icon to customize the theme.

### Build

No build step: the manifest, JavaScript, and HTML are plain readable files with no minification or bundlers. The root manifest targets Firefox; `chromium/` targets Chromium. A store package is simply the contents of the matching folder (see the commands above).

### Privacy

The extension collects and transmits no data and makes no network requests. Settings and the background image stay in local storage. On uninstall, the browser opens a short Google Forms feedback page; filling it in is optional. See [PRIVACY.md](PRIVACY.md).

### License

[MIT](LICENSE) © 2026 ufint.
