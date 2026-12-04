# BasketDraft

Баскетбольное приложение на Angular 21 + Ionic 8 + Capacitor 8.

---


## Стек

| Инструмент | Версия |
|---|---|
| Node.js | 24+ |
| npm | 11+ |
| Angular CLI | 21+ |
| Java JDK | 17+ (для Android) |
| Android SDK | API 34+ (для Android) |
| Android Studio | Hedgehog+ (опционально, для эмулятора) |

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
