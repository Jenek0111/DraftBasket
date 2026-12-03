# BasketDraft

Баскетбольное приложение на Angular 21 + Ionic 8 + Capacitor 8.

---

## Гайд для новичков — с нуля до запуска

> Если ты впервые запускаешь этот проект и не уверен, что у тебя установлено всё нужное — читай этот раздел по порядку.

---

### Шаг 1. Установи Node.js

Node.js — это среда выполнения JavaScript, которая нужна для запуска Angular и установки зависимостей.

1. Открой [https://nodejs.org](https://nodejs.org) и скачай версию **LTS** (не Current).
2. Запусти установщик и пройди все шаги с настройками по умолчанию.
3. После установки открой терминал (PowerShell или CMD) и проверь:

```bash
node -v
# должно показать: v24.x.x или выше

npm -v
# должно показать: 11.x.x или выше
```

---

### Шаг 2. Установи Angular CLI

Angular CLI — инструмент командной строки для работы с Angular-проектами.

```bash
npm install -g @angular/cli
```

Проверь установку:

```bash
ng version
# должно показать Angular CLI версию 21+
```

---

### Шаг 3. Установи Java JDK 17

Java нужна для сборки Android-приложения.

1. Открой [https://adoptium.net](https://adoptium.net) и скачай **Temurin JDK 17** (LTS).
2. Установи с настройками по умолчанию. На странице выбора компонентов убедись, что **"Set JAVA_HOME variable"** включён (галочка должна быть).
3. Проверь установку:

```bash
java -version
# должно показать: openjdk version "17.x.x"
```

Если команда не найдена — нужно вручную добавить переменную среды `JAVA_HOME`:

- Найди папку установки JDK, например `C:\Program Files\Eclipse Adoptium\jdk-17.x.x`
- Открой **"Переменные среды"** (поиск в Windows → "Изменить системные переменные среды" → кнопка "Переменные среды")
- В разделе "Системные переменные" нажми **"Создать"**: имя `JAVA_HOME`, значение — путь к папке JDK
- Найди переменную `Path`, нажми "Изменить" и добавь строку `%JAVA_HOME%\bin`
- Нажми OK везде и перезапусти терминал

---

### Шаг 4. Установи Android Studio

Android Studio — официальная IDE для разработки Android-приложений. В ней встроены Android SDK и эмулятор.

1. Открой [https://developer.android.com/studio](https://developer.android.com/studio) и скачай установщик.
2. Установи с настройками по умолчанию. Обязательно оставь галочку **"Android Virtual Device"** (эмулятор).
3. При первом запуске пройди мастер настройки — он автоматически скачает Android SDK.

После установки нужно добавить переменные среды для Android SDK:

- Открой **"Переменные среды"** (как в шаге 3)
- Создай переменную `ANDROID_HOME` со значением пути к SDK, обычно:
  `C:\Users\<ТвоёИмя>\AppData\Local\Android\Sdk`
- В переменную `Path` добавь строки:
  - `%ANDROID_HOME%\tools`
  - `%ANDROID_HOME%\tools\bin`
  - `%ANDROID_HOME%\platform-tools`
- Перезапусти терминал и проверь:

```bash
adb version
# должно показать версию Android Debug Bridge
```

---

### Шаг 5. Установи зависимости проекта

Перейди в папку проекта (там, где лежит этот README) и выполни:

```bash
npm install
```

Эта команда скачает все библиотеки из `package.json` в папку `node_modules`. Это займёт 1–3 минуты. После завершения ошибок быть не должно (предупреждения — норма).

---

### Шаг 6. Запусти проект в браузере

Самый простой способ проверить, что всё работает:

```bash
npm start
```

Подожди несколько секунд — в терминале появится строка вроде:
```
✔ Compiled successfully.
```

Открой браузер по адресу **http://localhost:4200** — ты увидишь приложение.

Чтобы остановить сервер — нажми `Ctrl + C` в терминале.

---

### Шаг 7. Собери проект для Android

После того как убедился, что браузер работает, собери web-часть:

```bash
ng build
```

Дождись завершения (обычно 15–30 секунд). В конце должно быть:
```
✔ Building...
Application bundle generation complete.
```

Затем синхронизируй собранные файлы с Android-проектом:

```bash
npx cap sync android
```

---

### Шаг 8. Открой проект в Android Studio

```bash
npx cap open android
```

Эта команда автоматически откроет папку `android/` в Android Studio.

**При первом открытии Android Studio скажет "Gradle sync required" — нажми OK или "Sync Now".** Синхронизация может занять 2–5 минут — он скачивает нужные компоненты Android.

---

### Шаг 9. Запусти на эмуляторе или устройстве

#### Запуск на эмуляторе

1. В Android Studio нажми **"Device Manager"** (иконка телефона справа или меню `View → Tool Windows → Device Manager`)
2. Нажми **"+"** → **"Create Virtual Device"**
3. Выбери телефон, например **Pixel 6**, нажми Next
4. Выбери образ системы, например **API 34 (Android 14)**, нажми Download, дождись загрузки, нажми Next → Finish
5. Нажми кнопку **▶ (Run)** рядом с созданным устройством — запустится эмулятор

#### Запуск на реальном устройстве (Android)

1. На телефоне зайди в **Настройки → О телефоне** и нажми **"Номер сборки"** 7 раз — разблокируются "Параметры разработчика"
2. Зайди в **Настройки → Параметры разработчика** и включи **"Отладка по USB"**
3. Подключи телефон к компьютеру кабелем — на телефоне появится запрос "Разрешить отладку по USB", нажми **OK**

#### Запуск приложения

В Android Studio:
1. В выпадающем меню вверху (рядом с кнопкой ▶) выбери нужное устройство или эмулятор
2. Нажми кнопку **▶ Run** (или `Shift + F10`)
3. Приложение установится и откроется на устройстве

---

### Шаг 10. Сборка APK-файла

Чтобы получить APK-файл (установщик приложения):

1. В Android Studio открой меню **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Дождись завершения сборки (внизу будет прогресс-бар)
3. Когда появится уведомление **"Build successful"** — нажми **"locate"**, чтобы найти файл
4. APK будет по пути: `android/app/build/outputs/apk/debug/app-debug.apk`

Этот файл можно скинуть на телефон и установить вручную.

---

### Проверка окружения

Если что-то не работает, выполни:

```bash
npx cap doctor
```

Эта команда проверит всё окружение и покажет, что не так (Java, Android SDK, переменные среды и т.д.).

---

## Требования

| Инструмент | Версия |
|---|---|
| Node.js | 24+ |
| npm | 11+ |
| Angular CLI | 21+ |
| Java JDK | 17+ (для Android) |
| Android SDK | API 34+ (для Android) |
| Android Studio | Hedgehog+ (опционально, для эмулятора) |

---

## Установка зависимостей

```bash
npm install
```

---

## Способы запуска

### 1. Браузер (разработка)

Самый быстрый способ — live-reload в браузере:

```bash
npm start
# или
ng serve
```

Откроется на `http://localhost:4200`. С автооткрытием браузера:

```bash
ng serve --open
```

---

### 2. Браузер с production-конфигом

```bash
ng serve --configuration production
```

---

### 3. Android — через Android Studio (рекомендуется)

**Шаг 1.** Сбилдить Angular:

```bash
ng build
```

**Шаг 2.** Синхронизировать с Capacitor:

```bash
npx cap sync android
```

**Шаг 3.** Открыть в Android Studio:

```bash
npx cap open android
```

В Android Studio нажать **Run ▶** — запустит на подключённом устройстве или эмуляторе.

---

### 4. Android — напрямую через CLI

Нужно подключённое устройство (USB Debugging включён) или запущенный эмулятор:

```bash
ng build && npx cap sync android && npx cap run android
```

Посмотреть список доступных устройств:

```bash
npx cap run android --list
```

Запустить на конкретном устройстве:

```bash
npx cap run android --target <DEVICE_ID>
```

---

### 5. Android — live-reload на устройстве

Изменения сразу отображаются на устройстве без пересборки:

```bash
npx cap run android --livereload --external
```

> Устройство и компьютер должны быть в одной Wi-Fi сети.

---

## Сборка (Build)

### Production-сборка для браузера

```bash
ng build
```

Результат в `dist/basketdraft/browser/`.

---

### Production APK / AAB (Android)

```bash
ng build
npx cap sync android
npx cap open android
```

В Android Studio:
- **APK**: `Build → Build Bundle(s) / APK(s) → Build APK(s)`
- **AAB** (для Google Play): `Build → Generate Signed Bundle / APK → Android App Bundle`

---

## Полезные команды

| Команда | Описание |
|---|---|
| `ng serve` | Дев-сервер в браузере |
| `ng build` | Production-сборка |
| `ng build --watch` | Пересборка при изменениях |
| `npx cap sync` | Синхронизировать web-assets в Android |
| `npx cap open android` | Открыть проект в Android Studio |
| `npx cap run android` | Запустить на устройстве/эмуляторе |
| `npx cap run android --livereload --external` | Live-reload на устройстве |
| `npx cap doctor` | Проверить окружение Capacitor |

---

## Структура проекта

```
src/
  app/
    features/
      auth/          # Логин, регистрация
      home/          # Главная страница
    shared/
      components/    # Переиспользуемые компоненты (AppButton и др.)
  styles/
    _typography.scss # CSS-переменные шрифтов
  styles.scss        # Глобальные стили, импорт шрифтов
android/             # Capacitor Android проект
capacitor.config.ts  # Конфиг Capacitor (appId, webDir)
```

---

## App ID

`com.basketdraft.app`

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
