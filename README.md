# Modal Lab — پروژه کامل React Compound Component

<div dir="rtl">

یک پروژهٔ آموزشی و قابل اجرا برای ساخت Modal قابل استفادهٔ مجدد با **Compound Component Pattern**، React 19، JavaScript و Vite. رابط کاربری فارسی، راست‌چین و responsive است.

## اجرای سریع

اگر فقط می‌خواهید دمو را ببینید، فایل `dist/index.html` را مستقیماً در یک مرورگر مدرن باز کنید. این خروجی یک فایل مستقل است؛ React، JavaScript و CSS درون همان فایل قرار دارند و نیاز به نصب یا اینترنت ندارد. تغییرات نمایشی بعد از refresh پاک می‌شوند.

برای توسعه، ابتدا ZIP را استخراج کنید، سپس در ترمینال وارد پوشهٔ پروژه شوید. نسخهٔ Node.js سازگار با Vite 7 لازم است: Node 20.19 یا جدیدتر در شاخهٔ 20، یا Node 22.12 به بالا. Node 22 LTS یا 24 مناسب است.

</div>

```bash
cd modal-compound-react
npm ci
npm run dev
```

<div dir="rtl">

آدرسی را که Vite در ترمینال نشان می‌دهد در مرورگر باز کنید (معمولاً `http://localhost:5173`). برای نسخهٔ production و اجرای تست:

</div>

```bash
npm run build
npm run preview
npm test
npm run test:watch
```

<div dir="rtl">

## ساختار پروژه

</div>

```text
modal-compound-react/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── styles.css
│   ├── components/
│   │   └── Modal/
│   │       ├── Modal.jsx
│   │       └── index.js
│   └── test/
│       ├── setup.js
│       └── Modal.test.jsx
├── dist/
│   └── index.html
└── README.md
```

<div dir="rtl">

## چرا Compound Component؟

کامپوننت اصلی `Modal` مالک وضعیت باز یا بسته (`open`) و تابع درخواست تغییر آن (`requestOpen`) است. بخش‌های `Trigger`، `Content`، `Title`، `Description` و `Close` مستقل‌اند و اطلاعات مشترک را با Hook اختصاصی `useModal()` از Context دریافت می‌کنند. `Header`، `Body` و `Footer` صرفاً مسئول چیدمان و Composition هستند. نتیجه API خواناتر و انعطاف‌پذیرتر است؛ لازم نیست برای هر چینش جدید props جدیدی به Root اضافه کنیم.

### مثال ۱: حالت Uncontrolled

وضعیت باز یا بسته در خود Modal ذخیره می‌شود؛ `defaultOpen` صرفاً مقدار اولیه است:

</div>

```jsx
import { Modal } from './components/Modal';

function Example() {
  return (
    <Modal defaultOpen={false}>
      <Modal.Trigger>باز کردن</Modal.Trigger>
      <Modal.Content>
        <Modal.Header>
          <div>
            <Modal.Title>نمونه مودال</Modal.Title>
            <Modal.Description>این یک پنجره قابل استفادهٔ مجدد است.</Modal.Description>
          </div>
          <Modal.Close aria-label="بستن">×</Modal.Close>
        </Modal.Header>
        <Modal.Body>محتوای دلخواه شما</Modal.Body>
        <Modal.Footer>
          <Modal.Close>انصراف</Modal.Close>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
```

<div dir="rtl">

### مثال ۲: حالت Controlled

در حالت Controlled، منبع حقیقت بیرون Modal در کامپوننت مصرف‌کننده است. Trigger و Close تنها درخواست تغییر می‌دهند؛ والد می‌تواند درخواست را بپذیرد یا رد کند.

</div>

```jsx
import { useState } from 'react';
import { Modal } from './components/Modal';

function ControlledExample() {
  const [open, setOpen] = useState(false);

  function onChange(next, reason) {
    console.log(reason);
    setOpen(next);
  }

  return (
    <Modal open={open} onOpenChange={onChange}>
      <Modal.Trigger>حذف</Modal.Trigger>
      <Modal.Content closeOnBackdrop={false}>
        <Modal.Header>
          <Modal.Title>تأیید حذف</Modal.Title>
          <Modal.Description>آیا مطمئن هستید؟</Modal.Description>
        </Modal.Header>
        <Modal.Footer>
          <Modal.Close>انصراف</Modal.Close>
          <button onClick={() => setOpen(false)}>تأیید</button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
```

<div dir="rtl">

### مثال ۳: بستن مودال بعد از ذخیره فرم

از Hook در کامپوننتی که داخل Modal است استفاده کنید. کامپوننت اصلی نیازی به شناخت فرم ندارد:

</div>

```jsx
import { useModal } from './components/Modal';

function SaveButton({ onSave }) {
  const { requestOpen } = useModal();

  async function save() {
    await onSave();
    requestOpen(false, 'submit');
  }

  return <button onClick={save}>ذخیره</button>;
}
```

<div dir="rtl">

در کار واقعی برای عملیات asynchronous، pending state، خطای API و جلوگیری از ارسال دوباره را نیز مدیریت کنید. دمو برای یادگیری است و درخواست شبکه یا ذخیره‌سازی دائمی ندارد.

## قرارداد API

| کامپوننت / Hook | مسئولیت |
| --- | --- |
| `Modal` | Provider و مالک/واسط State مشترک |
| `Modal.Trigger` | دکمه باز کردن، دارای aria-haspopup |
| `Modal.Content` | Portal و native dialog در body |
| `Modal.Header` | چیدمان عنوان و دکمه بستن |
| `Modal.Title` | عنوان الزامی برای نام قابل دسترس |
| `Modal.Description` | توضیح قابل دسترس |
| `Modal.Body` | محتوای آزاد مانند فرم یا متن |
| `Modal.Footer` | دکمه‌های عملیات |
| `Modal.Close` | درخواست بستن با علت |
| `useModal()` | دریافت open و requestOpen و اطلاعات Context |

پارامترهای Root:
- `open?: boolean`: حالت Controlled. در طول عمر یک نمونه بین Controlled و Uncontrolled جابه‌جا نشوید.
- `defaultOpen?: boolean`: مقدار اولیه Uncontrolled؛ پیش‌فرض false.
- `onOpenChange?: (open, reason) => void`: اطلاع از درخواست تغییر؛ علت‌های نمونه: trigger، escape، backdrop، close-button و submit.

پارامترهای Content:
- `closeOnEscape`: پیش‌فرض true. در حالت false رویداد بومی cancel مهار می‌شود؛ همیشه مسیر واضح برای بستن فراهم کنید.
- `closeOnBackdrop`: پیش‌فرض true. برای فرم یا تأیید عملیات حساس می‌توانید false بگذارید.
- `initialFocusRef`: ref عنصر موردنظر برای فوکوس اولیه؛ مثلاً ورودی فرم یا دکمه انصراف.
- `fallbackFocusRef`: ref مقصد فوکوس در صورتی که trigger/عنصر قبلی حذف شده باشد.
- `ariaLabel`: اگر عنوان تصویری ندارید، نام قابل دسترس صریح بدهید؛ در حالت عادی Modal.Title کافی است.
- `described`: پیش‌فرض true؛ یک Modal.Description در محتوا قرار دهید یا در صورت عدم نیاز مقدار false بدهید.
- `className`: استایل اضافی.

## جریان باز و بسته‌شدن

۱. کاربر روی Modal.Trigger کلیک می‌کند؛ کامپوننت trigger ذخیره شده و requestOpen(true) فراخوانی می‌شود.

۲. Root در حالت Uncontrolled وضعیت را تغییر می‌دهد و در حالت Controlled از طریق onOpenChange درخواست را به والد می‌رساند.

۳. Modal.Content با تغییر Context دوباره محاسبه می‌شود؛ زمانی که open=true باشد، با createPortal محتوای native dialog را به document.body منتقل می‌کند.

۴. useLayoutEffect با showModal پنجره را در لایه مودال مرورگر قرار می‌دهد و فوکوس اولیه را اعمال می‌کند.

۵. Close، Escape، backdrop (اگر مجاز باشد) و submit تنها درخواست تغییر را ارسال می‌کنند.

۶. وقتی open=false شود، DialogSurface unmount شده و cleanup، dialog را بسته و فوکوس را به عنصر قبلی یا fallback برمی‌گرداند.

**نکته:** Portal مکان DOM را تغییر می‌دهد؛ context و درخت React و انتشار رویداد React حفظ می‌شوند. Portal به تنهایی فوکوس و accessibility ایجاد نمی‌کند. در این پروژه از native dialog و showModal برای modal semantics، top layer، inert background و focus handling بومی استفاده کرده‌ایم.

## تست

تست‌های Vitest و React Testing Library از طریق `npm test` اجرا می‌شوند:
- حالت باز و بسته، نام و توضیح قابل دسترس، Portal واقعی به body، بازگشت فوکوس.
- مدیریت درخواست در حالت Controlled و پذیرش یا رد توسط والد.
- رویداد cancel و امکان غیرفعال‌کردن Escape.
- شناسه‌های یکتا برای چند نمونه.
- درخواست بستن از فرزند با Hook.
- عملکرد واقعی دمو: ذخیره/انصراف پروفایل و حذف/بازگردانی فایل نمونه.

در زمان تحویل، هر ۹ تست Vitest موفق بودند. علاوه بر آن، فایل آفلاین در Chromium واقعی روی اندازه صفحه دسکتاپ (۱۴۴۰×۱۰۰۰) و موبایل (۳۹۰×۸۴۴) اجرا و رفتار ورود فوکوس، Tab، Escape، کلیک پس‌زمینه در دو حالت، ویرایش پروفایل، حذف/بازگردانی و فوکوس fallback بررسی شد. هیچ خطای JavaScript یا درخواست شبکه خارجی مشاهده نشد.

jsdom رفتار top layer، inert و Focus Trap بومی واقعی مرورگر را شبیه‌سازی نمی‌کند؛ در setup تست از یک shim محدود برای وضعیت native dialog استفاده شده است. این تست‌ها جای آزمون screen reader و تست روی مرورگرهای هدف را نمی‌گیرند.

## محدودیت‌ها و تکمیل Production

- این پروژه یک نمونهٔ آموزشی CSR است و به React 19 و مرورگرهای مدرن دارای native dialog وابسته است.
- برای مرورگر قدیمی بدون showModal، به polyfill بررسی‌شده یا یک primitive دسترس‌پذیر نیاز است.
- ساختار برای مودال‌های تک‌سطحی مثال‌زده‌شده طراحی شده است. برای معماری چند مودال تو در تو، رفتار stacking، focus restore و ترتیب dismiss را جدا طراحی و تست کنید.
- از کنترل DOM مستقیم و form method="dialog" در حالت Controlled اجتناب کنید و API requestOpen را منبع تغییر قرار دهید.
- Context value با useMemo پایدار نگه داشته می‌شود؛ تغییر واقعی open همچنان مصرف‌کنندگان Context را به‌روز می‌کند. Memoization را بر اساس Profiler ارزیابی کنید.
- برای Production، wrapperهای TypeScript، آزمایش screen reader، error/loading state واقعی و server validation را متناسب با دامنه برنامه اضافه کنید.

## پاسخ کوتاه سطح Expert برای آزمون

Compound Component یک الگوی طراحی مبتنی بر Composition است که در آن Root و چند Subcomponent مستقل، State و رفتار مشترک دارند. با استفاده از Context و Custom Hook می‌توان رفتار باز/بسته شدن، وضعیت Controlled/Uncontrolled و دامنه State را متمرکز کرد؛ در عین حال ساختار و محتوای داخلی به مصرف‌کننده واگذار می‌شود. در Modal از Portal برای جدا کردن محل رندر DOM، native dialog برای semantics و تعامل مودال، نام قابل دسترس، فوکوس اولیه و بازگردانی فوکوس استفاده می‌کنیم. معیار موفقیت، API خوانا و قابل استفاده مجدد همراه با صحت عملکرد، دسترس‌پذیری، تست و کنترل پیچیدگی است.

</div>
