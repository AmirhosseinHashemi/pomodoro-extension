# 🍅 تایمر پومودورو · Pomodoro Timer

[فارسی](#فارسی) · [English](#english)

---

<a id="فارسی"></a>

## فارسی

اکستنشن پومودورو برای مرورگرهای Chromium (کروم، اج، بریو) با Manifest V3. تایمر **مستقل از تب** است: با عوض کردن یا بستن تب‌ها، بستن پاپ‌آپ و حتی ری‌استارت مرورگر قطع نمی‌شود.

### تکنیک پومودورو چیست؟

پومودورو (Pomodoro) یک روش مدیریت زمان است که در دهه‌ی ۱۹۸۰ فرانچسکو چیریلو ابداع کرد. نامش از تایمر آشپزخانه‌ی گوجه‌ای‌شکل او آمده است («پومودورو» در ایتالیایی یعنی گوجه‌فرنگی). روش کار:

1. یک کار مشخص انتخاب کنید.
2. تایمر را روی **۲۵ دقیقه** بگذارید و فقط روی همان کار تمرکز کنید.
3. با زنگ تایمر، **۵ دقیقه** استراحت کنید.
4. بعد از هر **۴ دوره**، یک استراحت بلندتر (۱۵ تا ۳۰ دقیقه) داشته باشید.

تقسیم کار به بازه‌های کوتاه شروع را آسان‌تر می‌کند، جلوی اهمال‌کاری و خستگی ذهنی را می‌گیرد و تخمین زمان کارها را دقیق‌تر می‌کند. برای کارهای عمیق مثل برنامه‌نویسی، بعضی‌ها بازه‌های بلندتر (مثلاً ۵۰ دقیقه کار و ۱۰ دقیقه استراحت) را ترجیح می‌دهند. این اکستنشن مدت‌ها را در تنظیمات قابل تغییر می‌کند.

### امکانات

- تایمر کار، استراحت کوتاه و استراحت بلند (پیش‌فرض: ۲۵ / ۵ / ۱۵ دقیقه، استراحت بلند بعد از هر ۴ دوره)
- نمایش دقیقه‌های باقی‌مانده روی آیکن (قرمز برای کار، سبز برای استراحت)
- نوتیف دسکتاپ و بوق کوتاه در پایان هر فاز
- نوشتن نام کار فعلی و شمارنده‌ی پومودوروهای امروز، با دکمه‌ی صفر کردن
- **گزارش روزانه:** خط زمانی تمرکزها و استراحت‌ها (از ساعت … تا ساعت …)، خلاصه به تفکیک کار، مجموع زمان تمرکز و استراحت، و کپی گزارش به‌صورت متن
- رابط فارسی و راست‌چین با فونت وزیرمتن، تاریخ شمسی و رقم‌های فارسی
- تنظیم مدت‌ها در صفحه‌ی تنظیمات

### نصب

1. در مرورگر آدرس `chrome://extensions` را باز کنید (در اج: `edge://extensions`).
2. **Developer mode** را روشن کنید.
3. روی **Load unpacked** بزنید و همین پوشه (`pomodoro-extension`) را انتخاب کنید.
4. آیکن را به نوار ابزار پین کنید.

> پوشه را حذف یا جابه‌جا نکنید، چون مرورگر مستقیم از همان مسیر می‌خواند. بعد از هر تغییر در کد، دکمه‌ی **Reload** کارت اکستنشن را بزنید.

### نحوه‌ی استفاده

- روی آیکن کلیک کنید، نام کار را بنویسید و **شروع** را بزنید. پاپ‌آپ را می‌توانید ببندید.
- با **توقف / ادامه** تایمر را نگه می‌دارید و دوباره ادامه می‌دهید. زمان باقی‌مانده دقیقاً حفظ می‌شود.
- **رد کردن** به فاز بعدی می‌رود و پومودورو حساب نمی‌شود. **ریست** فاز جاری را لغو می‌کند.
- بعد از پایان هر فاز، فاز بعدی خودکار شروع نمی‌شود و منتظر دکمه‌ی شروع می‌ماند.
- **گزارش روز** و **تنظیمات** از لینک‌های پایین پاپ‌آپ باز می‌شوند.

### حریم خصوصی

همه‌ی داده‌ها (تنظیمات، وضعیت تایمر، شمارنده و گزارش‌ها) فقط در `chrome.storage.local` روی دستگاه شما می‌مانند و به هیچ سروری ارسال نمی‌شوند. گزارش‌ها ۹۰ روز نگهداری می‌شوند و بعد از آن پاک می‌شوند.

### مجوزها

| مجوز | دلیل |
|---|---|
| `alarms` | زمان‌بندی پایان فاز (بدون `setInterval`، چون service worker خاموش می‌شود) |
| `storage` | ذخیره‌ی تنظیمات، وضعیت و گزارش‌ها |
| `notifications` | نوتیف پایان فاز |
| `offscreen` | پخش صدا، چون service worker نمی‌تواند صدا پخش کند |

### نحوه‌ی کار

زمان پایان فاز به‌صورت timestamp در `chrome.storage.local` ذخیره می‌شود و یک `chrome.alarms` در همان لحظه فعال می‌شود. با هر بیدار شدن service worker یا شروع مرورگر، وضعیت با timestamp تطبیق داده می‌شود. اگر زمان پایان گذشته باشد، فاز فقط یک بار تمام می‌شود.

### ساختار پروژه

```
pomodoro-extension/
├── manifest.json
├── fonts/Vazirmatn.woff2      فونت وزیرمتن (لایسنس OFL)
├── icons/                     آیکن‌های ۱۶، ۴۸ و ۱۲۸ (طرح موقت)
├── src/
│   ├── timer-core.js          منطق خالص: فازها، زمان، خلاصه‌ی روز (تست‌شده)
│   ├── background.js          service worker: وضعیت، آلارم، نوتیف، لاگ
│   ├── popup.html/js/css      پاپ‌آپ
│   ├── report.html/js         صفحه‌ی گزارش روزانه
│   ├── options.html/js        صفحه‌ی تنظیمات
│   └── offscreen.html/js      پخش صدا
└── tests/timer-core.test.mjs
```

### تست

```bash
node --test pomodoro-extension/tests/timer-core.test.mjs
```

مسیر فایل را بدهید، نه پوشه را (Node 24 پوشه را نمی‌پذیرد). تست‌ها فقط منطق `timer-core.js` را می‌پوشانند. رابط و نوتیف را باید دستی در مرورگر امتحان کنید.

### محدودیت‌ها

- فقط فازهای کاملِ تمام‌شده در گزارش ثبت می‌شوند. فاز لغوشده با ریست یا رد کردن ثبت نمی‌شود.
- مدت هر ردیف در گزارش همان مدت برنامه‌ریزی‌شده است. اگر وسط فاز توقف بزنید، بازه‌ی ساعتی از مدت بلندتر می‌شود.
- سایت‌های حواس‌پرت‌کن مسدود نمی‌شوند.
- فایرفاکس پشتیبانی نمی‌شود (به `offscreen` و service worker نیاز دارد).
- Badge رقم لاتین دارد، چون مرورگر آن را با فونت سیستم می‌کشد.

### انتشار

برای انتشار در Chrome Web Store یا Edge Add-ons، محتوای پوشه را طوری zip کنید که `manifest.json` در ریشه‌ی zip باشد (پوشه‌ی `tests` و این فایل لازم نیستند). قبلش آیکن‌های موقت را با طرح نهایی عوض کنید.

### لایسنس

کد این پروژه تحت لایسنس [MIT](LICENSE) منتشر شده است.
فونت **وزیرمتن** لایسنس جداگانه‌ی خودش را دارد: [SIL OFL 1.1](https://github.com/rastikerdar/vazirmatn/blob/master/OFL.txt).

---

<a id="english"></a>

## English

A Pomodoro extension for Chromium browsers (Chrome, Edge, Brave) built on Manifest V3. The timer is **tab-independent**: it keeps running when you switch or close tabs, close the popup, or even restart the browser.

### What is the Pomodoro Technique?

The Pomodoro Technique is a time-management method developed by Francesco Cirillo in the late 1980s. It is named after his tomato-shaped kitchen timer (*pomodoro* is Italian for tomato). How it works:

1. Pick a single task.
2. Set a timer for **25 minutes** and focus on that task only.
3. When the timer rings, take a **5-minute** break.
4. After every **4 sessions**, take a longer break (15–30 minutes).

Splitting work into short intervals makes it easier to start, helps against procrastination and mental fatigue, and makes time estimates more accurate. For deep work such as programming, some people prefer longer intervals (for example 50 minutes of work and 10 of rest). This extension lets you change the durations in its settings.

### Features

- Work, short break and long break timers (defaults: 25 / 5 / 15 minutes, long break after every 4 sessions)
- Remaining minutes on the toolbar icon (red for work, green for break)
- Desktop notification and a short beep when a phase ends
- Current task name and today's pomodoro counter, with a reset button
- **Daily report:** a timeline of focus and break periods (from … to …), a per-task summary, total focus and break time, and copy-as-text
- Persian, right-to-left UI with the Vazirmatn font, Persian calendar dates and digits
- Configurable durations on the options page

### Install

1. Open `chrome://extensions` (Edge: `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this folder (`pomodoro-extension`).
4. Pin the extension to the toolbar.

> Don't delete or move the folder; the browser loads the extension straight from it. After editing code, click **Reload** on the extension's card.

### Usage

- Click the icon, type what you're working on and press **Start** (شروع). You can close the popup.
- **Pause / Resume** keeps the exact remaining time.
- **Skip** moves to the next phase without counting a pomodoro. **Reset** cancels the current phase.
- When a phase ends, the next one does not start automatically; it waits for you to press Start.
- **Daily report** and **Settings** are linked at the bottom of the popup.

### Privacy

All data (settings, timer state, counters and reports) stays in `chrome.storage.local` on your device and is never sent to any server. Reports are kept for 90 days and then deleted.

### Permissions

| Permission | Why |
|---|---|
| `alarms` | Schedules the end of a phase (no `setInterval`, because the service worker gets suspended) |
| `storage` | Stores settings, state and reports |
| `notifications` | End-of-phase notification |
| `offscreen` | Plays the sound, since a service worker can't play audio |

### How it works

The end of a phase is stored as a timestamp in `chrome.storage.local`, and a `chrome.alarms` alarm fires at that moment. Whenever the service worker wakes up or the browser starts, the state is reconciled against the timestamp. If the end time has already passed, the phase finishes exactly once.

### Project layout

```
pomodoro-extension/
├── manifest.json
├── fonts/Vazirmatn.woff2      Vazirmatn font (OFL license)
├── icons/                     16, 48 and 128 px icons (placeholder art)
├── src/
│   ├── timer-core.js          pure logic: phases, time, day summary (tested)
│   ├── background.js          service worker: state, alarms, notifications, log
│   ├── popup.html/js/css      popup
│   ├── report.html/js         daily report page
│   ├── options.html/js        options page
│   └── offscreen.html/js      sound playback
└── tests/timer-core.test.mjs
```

### Tests

```bash
node --test pomodoro-extension/tests/timer-core.test.mjs
```

Pass the file path, not the folder (Node 24 rejects a directory). The tests cover only the logic in `timer-core.js`; the UI and notifications need to be checked by hand in the browser.

### Limitations

- Only phases that run to completion are logged. A phase cancelled with Reset or Skip is not recorded.
- A report row's length is the planned duration. If you pause mid-phase, the clock range becomes longer than the duration.
- Distracting sites are not blocked.
- Firefox is not supported (it needs `offscreen` and service workers).
- The badge uses Latin digits because the browser draws it with a system font.

### Publishing

To publish to the Chrome Web Store or Edge Add-ons, zip the folder's contents so that `manifest.json` sits at the root of the zip (`tests` and this file aren't needed). Replace the placeholder icons with final artwork first.

### License

The code is released under the [MIT License](LICENSE).
The **Vazirmatn** font has its own license: [SIL OFL 1.1](https://github.com/rastikerdar/vazirmatn/blob/master/OFL.txt).
