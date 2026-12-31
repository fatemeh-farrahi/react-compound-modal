import { useId, useRef, useState } from 'react';
import { Modal, useModal } from './components/Modal';

const sample = `<Modal defaultOpen={false}>
  <Modal.Trigger>Open</Modal.Trigger>

  <Modal.Content>
    <Modal.Header>
      <Modal.Title>Edit profile</Modal.Title>
      <Modal.Description>
        Update your information.
      </Modal.Description>
    </Modal.Header>
    <Modal.Body>Form fields...</Modal.Body>
    <Modal.Footer>
      <Modal.Close>Cancel</Modal.Close>
    </Modal.Footer>
  </Modal.Content>
</Modal>`;

function CloseIcon() {
  return <span aria-hidden="true" className="close-symbol">×</span>;
}

function ProfileForm({ profile, onSave, initialFocusRef }) {
  const { requestOpen } = useModal();
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const nameId = useId();
  const roleId = useId();

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), role });
    requestOpen(false, 'submit');
  }

  return (
    <form onSubmit={submit}>
      <Modal.Body>
        <div className="field">
          <label htmlFor={nameId}>نام و نام خانوادگی</label>
          <input ref={initialFocusRef} id={nameId} value={name} onChange={e => setName(e.target.value)} required maxLength={60} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor={roleId}>نقش</label>
          <select id={roleId} value={role} onChange={e => setRole(e.target.value)}>
            <option>توسعه‌دهندهٔ فرانت‌اند</option>
            <option>توسعه‌دهندهٔ ارشد</option>
            <option>رهبر فنی</option>
          </select>
        </div>
        <div className="form-hint">تغییرات صرفاً در نسخهٔ نمایشی ذخیره می‌شوند.</div>
      </Modal.Body>
      <Modal.Footer>
        <Modal.Close className="button secondary">انصراف</Modal.Close>
        <button type="submit" className="button primary" disabled={!name.trim()}>ذخیره تغییرات</button>
      </Modal.Footer>
    </form>
  );
}

function ProfileExample({ notify }) {
  const [profile, setProfile] = useState({ name: 'علی رضایی', role: 'توسعه‌دهندهٔ فرانت‌اند' });
  const inputRef = useRef(null);
  const [reason, setReason] = useState('هنوز باز نشده');

  return (
    <section className="example-card">
      <div className="example-heading">
        <div>
          <span className="kind">Uncontrolled</span>
          <h2>ویرایش پروفایل</h2>
          <p>وضعیت باز یا بسته بودن داخل خود Modal مدیریت می‌شود.</p>
        </div>
      </div>
      <div className="profile-preview">
        <div className="avatar" aria-hidden="true">{profile.name.trim().charAt(0)}</div>
        <div className="item-text"><strong>{profile.name}</strong><span>{profile.role}</span></div>
      </div>
      <Modal defaultOpen={false} onOpenChange={(next, why) => setReason((next ? 'open' : 'close') + ' · ' + why)}>
        <Modal.Trigger className="button primary full">ویرایش اطلاعات</Modal.Trigger>
        <Modal.Content initialFocusRef={inputRef}>
          <Modal.Header>
            <div>
              <Modal.Title>ویرایش پروفایل</Modal.Title>
              <Modal.Description>اطلاعات موردنظر را تغییر دهید.</Modal.Description>
            </div>
            <Modal.Close className="icon-button" aria-label="بستن پنجره ویرایش"><CloseIcon /></Modal.Close>
          </Modal.Header>
          <ProfileForm
            profile={profile}
            initialFocusRef={inputRef}
            onSave={value => {
              setProfile(value);
              notify('اطلاعات پروفایل ذخیره شد.');
            }}
          />
        </Modal.Content>
      </Modal>
      <div className="event-row"><span>آخرین رویداد</span><code dir="ltr">{reason}</code></div>
    </section>
  );
}

function DeleteExample({ notify }) {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [reason, setReason] = useState('هنوز باز نشده');
  const cancelRef = useRef(null);
  const itemTitleRef = useRef(null);
  function changeOpen(next, why) {
    setOpen(next);
    setReason((next ? 'open' : 'close') + ' · ' + why);
  }
  function deleteItem() {
    setDeleted(true);
    changeOpen(false, 'confirm');
    notify('فایل نمونه حذف شد. می‌توانید آن را بازگردانید.');
  }

  return (
    <section className="example-card">
      <div className="example-heading">
        <div>
          <span className="kind controlled">Controlled</span>
          <h2>تأیید عملیات حذف</h2>
          <p>State در کامپوننت استفاده‌کننده است؛ Modal تغییر را درخواست می‌کند.</p>
        </div>
      </div>
      <div className={'file-preview ' + (deleted ? 'deleted' : '')}>
        <div className="file-icon" aria-hidden="true"><span>JSON</span></div>
        <div className="item-text">
          <strong ref={itemTitleRef} tabIndex={-1} dir="ltr">report-demo.json</strong>
          <span>{deleted ? 'حذف شده — فقط در دمو' : 'فایل نمونه · آمادهٔ حذف'}</span>
        </div>
      </div>
      <Modal open={open} onOpenChange={changeOpen}>
        {deleted
          ? <button className="button secondary full" onClick={() => { setDeleted(false); notify('فایل نمونه بازگردانده شد.'); }}>بازگردانی فایل نمونه</button>
          : <Modal.Trigger className="button danger-outline full">حذف فایل نمونه</Modal.Trigger>}
        <Modal.Content initialFocusRef={cancelRef} fallbackFocusRef={itemTitleRef} closeOnBackdrop={false}>
          <Modal.Header>
            <div>
              <Modal.Title>فایل حذف شود؟</Modal.Title>
              <Modal.Description>این عملیات فقط دادهٔ نمایشی را تغییر می‌دهد.</Modal.Description>
            </div>
            <Modal.Close className="icon-button" aria-label="بستن پنجره حذف"><CloseIcon /></Modal.Close>
          </Modal.Header>
          <Modal.Body>
            <div className="warning-box">
              <strong>report-demo.json</strong>
              <p>فایل از فهرست نمونه حذف می‌شود. در این دمو امکان بازگردانی وجود دارد.</p>
            </div>
            <p className="form-hint">برای جلوگیری از حذف ناخواسته، کلیک روی پس‌زمینه این پنجره را نمی‌بندد.</p>
          </Modal.Body>
          <Modal.Footer>
            <Modal.Close ref={cancelRef} className="button secondary">انصراف</Modal.Close>
            <button type="button" className="button danger" onClick={deleteItem}>تأیید حذف</button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
      <div className="event-row"><span>آخرین رویداد</span><code dir="ltr">{reason}</code></div>
    </section>
  );
}

function CodeExample() {
  const [copyStatus, setCopyStatus] = useState('');
  const codeRef = useRef(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(sample);
      setCopyStatus('کد کپی شد.');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(codeRef.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCopyStatus('کد انتخاب شد؛ آن را با Ctrl+C کپی کنید.');
    }
  }
  return (
    <section className="code-card">
      <div className="code-heading">
        <div>
          <h2>API کامپوند کامپوننت</h2>
          <p>هر بخش مستقل است و به Context مشترک دسترسی دارد.</p>
        </div>
        <button type="button" className="button secondary small" onClick={copy}>کپی کد</button>
      </div>
      <pre dir="ltr"><code ref={codeRef}>{sample}</code></pre>
      <span className="copy-feedback" role="status">{copyStatus}</span>
    </section>
  );
}

export default function App() {
  const [message, setMessage] = useState('');
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand"><div className="brand-mark" aria-hidden="true"><i /><b /></div><span dir="ltr">Modal Lab</span></div>
          <span className="header-note" dir="ltr">React · Context API · Portal</span>
        </div>
      </header>
      <main className="shell">
        <section className="intro">
          <span className="eyebrow">الگوی طراحی در React</span>
          <h1>یک مودال،<br className="mobile-break" /> <em>چند کاربرد.</em></h1>
          <p>نمونهٔ عملی Compound Component با اجرای واقعی دو حالت Controlled و Uncontrolled، مدیریت فوکوس و کیبورد، و ساختار قابل استفاده مجدد.</p>
        </section>
        <div className="demo-grid">
          <ProfileExample notify={setMessage} />
          <DeleteExample notify={setMessage} />
        </div>
        <div className="notification" role="status" aria-live="polite">
          {message || 'برای مشاهدهٔ نتیجه، یکی از مودال‌ها را باز و عملیاتی انجام دهید.'}
        </div>
        <section className="architecture">
          <h2>ساختار الگو</h2>
          <p>Root مالک وضعیت است، Context آن را به بخش‌ها می‌رساند و Portal پنجره را در DOM صفحه نمایش می‌دهد.</p>
          <div className="diagram" aria-label="Root سپس Context و سه مصرف‌کننده">
            <div className="node root-node" dir="ltr"><strong>Modal Root</strong><span>open · requestOpen</span></div>
            <span className="connector" aria-hidden="true">↓</span>
            <div className="node context-node" dir="ltr"><strong>ModalContext</strong><span>Shared state + actions</span></div>
            <span className="connector" aria-hidden="true">↓</span>
            <div className="nodes">
              <div className="node" dir="ltr"><strong>Trigger</strong><span>Open request</span></div>
              <div className="node" dir="ltr"><strong>Content</strong><span>Portal + dialog</span></div>
              <div className="node" dir="ltr"><strong>Close</strong><span>Close request</span></div>
            </div>
          </div>
        </section>
        <CodeExample />
        <section className="features">
          <h2>رفتارهای پیاده‌سازی‌شده</h2>
          <div className="features-grid">
            <div><strong><kbd>Esc</kbd> مدیریت صفحه‌کلید</strong><p>بستن پنجره با Escape؛ حفظ تعامل درون مودال.</p></div>
            <div><strong>مدیریت فوکوس</strong><p>فوکوس اولیه و بازگرداندن فوکوس پس از بستن.</p></div>
            <div><strong dir="ltr">Native Dialog + Portal</strong><p>پس‌زمینه غیرقابل تعامل در یک مودال بومی مرورگر.</p></div>
          </div>
        </section>
      </main>
      <footer className="site-footer">نمونهٔ آموزشی React · داده‌ها فقط در حافظهٔ این صفحه نگهداری می‌شوند.</footer>
    </>
  );
}
