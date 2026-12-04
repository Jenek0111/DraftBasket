# BasketDraft

Баскетбольний застосунок на Angular 21 + Ionic 8 + Capacitor 8.

---


## Стек

| Інструмент | Версія |
|---|---|
| Node.js | 24+ |
| npm | 11+ |
| Angular CLI | 21+ |
| Java JDK | 17+ (для Android) |
| Android SDK | API 34+ (для Android) |
| Android Studio | Hedgehog+ (опційно, для емулятора) |

---

## Способи запуску

### 1. Браузер (розробка)

Найшвидший спосіб — live-reload у браузері:

```bash
npm start
# або
ng serve
```

Відкриється на `http://localhost:4200`. З автовідкриттям браузера:

```bash
ng serve --open
```

---

### 2. Браузер із production-конфігом

```bash
ng serve --configuration production
```

---

### 3. Android - через Android Studio (рекомендовано)

**Крок 1.** Збілдити Angular:

```bash
ng build
```

**Крок 2.** Синхронізувати з Capacitor:

```bash
npx cap sync android
```

**Крок 3.** Відкрити в Android Studio:

```bash
npx cap open android
```

В Android Studio натиснути **Run ▶** — запустить на підключеному пристрої або емуляторі.

---

### 4. Android - напряму через CLI

Потрібен підключений пристрій (USB Debugging увімкнено) або запущений емулятор:

```bash
ng build && npx cap sync android && npx cap run android
```

Переглянути список доступних пристроїв:

```bash
npx cap run android --list
```

Запустити на конкретному пристрої:

```bash
npx cap run android --target <DEVICE_ID>
```

---

### 5. Android - live-reload на пристрої

Зміни одразу відображаються на пристрої без перезбірки:

```bash
npx cap run android --livereload --external
```

> Пристрій і комп'ютер мають бути в одній Wi-Fi мережі.

---
