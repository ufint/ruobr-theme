# Ruobr Theme

Неофициальная тёмная тема и фоновое фото для электронного дневника [cabinet.ruobr.ru](https://cabinet.ruobr.ru).
Unofficial dark theme and background photo for the [cabinet.ruobr.ru](https://cabinet.ruobr.ru) school diary.

![Ruobr Theme](icon-128.png)

### Возможности

- Локальный прогноз среднего балла на странице «Все отметки». Включите «Прогноз оценок» в настройках и нажмите на оценку. Shift + клик открывает сведения об уроке. Изменения сохраняются только в этом браузере. Чтобы увидеть оригинал, выключите прогноз.
- Среднее рассчитывается по доступным числовым оценкам без весов работ и может отличаться от расчёта дневника.

- Своё фоновое фото или картинка, режимы «заполнить» и «вписать».
- Затемнение и размытие фона, размытие подложек под текстом.
- Настройка прозрачности, цвета и обводки текста.
- Увеличение шрифта и межстрочного интервала.
- Выбор цвета через палитру и HEX-ввод, сброс настроек.
- Настройки открываются из попапа на панели браузера и хранятся локально.
- При удалении открывается короткая анонимная форма обратной связи.

Дополнение не связано с Ruobr и не является его официальным продуктом.

### Установка

**Firefox** — из [Firefox Add-ons](https://addons.mozilla.org/ru/firefox/addon/ruobr-theme/) после одобрения модерацией, либо вручную из ZIP-архива `ruobr-theme-11.3.6-firefox.zip` в разделе Releases (`about:addons` → шестерёнка → «Установить дополнение из файла»). Для неподписанной сборки в Firefox Developer Edition нужно `xpinstall.signatures.required = false` в `about:config`.

**Chrome / Edge / другие Chromium-браузеры** — распакуй `ruobr-theme-11.3.6-chromium.zip`, открой `chrome://extensions` (или `edge://extensions`), включи «Режим разработчика» и нажми «Загрузить распакованное», выбрав папку с `manifest.json`. Публикация в Chrome Web Store и Edge Add-ons готовится.

После установки открой `cabinet.ruobr.ru` и нажми на иконку расширения, чтобы настроить тему.

### Сборка

Сборка не требуется: `manifest.json`, JavaScript и HTML — обычные читаемые файлы без минификации и бандлеров. В корне лежит манифест для Firefox, в `chromium/` — для Chromium. Пакет для магазина — это содержимое соответствующей папки:

```sh
# Firefox / AMO
zip -r ruobr-theme.zip manifest.json background.js content.js forecast.js popup.html popup.js settings.html settings.js icon-*.png

# Chromium / Chrome Web Store / Edge Add-ons
cd chromium && zip -r ../ruobr-theme-chromium.zip .
```

### Приватность

Расширение не собирает и не передаёт данные, не делает сетевых запросов. Настройки и фоновое изображение хранятся только локально. При удалении браузер открывает короткую форму обратной связи на Google Forms; её заполнение добровольно. Подробнее: [PRIVACY.md](PRIVACY.md).

### Лицензия

[MIT](LICENSE) © 2026 ufint.
