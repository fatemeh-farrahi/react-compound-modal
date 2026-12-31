import { StrictMode, useRef, useState } from 'react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Modal, useModal } from '../components/Modal';
import App from '../App.jsx';

afterEach(cleanup);

function Demo({ rootProps = {}, contentProps = {}, title = 'نمونه مودال' }) {
  const focusRef = useRef(null);
  return (
    <Modal {...rootProps}>
      <Modal.Trigger>باز کردن {title}</Modal.Trigger>
      <Modal.Content initialFocusRef={focusRef} {...contentProps}>
        <Modal.Header>
          <Modal.Title>{title}</Modal.Title>
          <Modal.Description>توضیح پنجره</Modal.Description>
        </Modal.Header>
        <Modal.Body><label>نام <input ref={focusRef} /></label></Modal.Body>
        <Modal.Footer><Modal.Close>انصراف</Modal.Close></Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}

describe('Modal compound API', () => {
  it('opens, exposes accessible labeling, portals content, and closes', async () => {
    const user = userEvent.setup();
    const { container } = render(<Demo />);
    const trigger = screen.getByRole('button', { name: 'باز کردن نمونه مودال' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'نمونه مودال' });
    expect(dialog).toHaveAccessibleDescription('توضیح پنجره');
    expect(dialog.parentElement).toBe(document.body);
    expect(container.contains(dialog)).toBe(false);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await user.click(within(dialog).getByRole('button', { name: 'انصراف' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('moves focus to requested field and restores it after close in StrictMode', async () => {
    const user = userEvent.setup();
    render(<StrictMode><Demo /></StrictMode>);
    const button = screen.getByRole('button', { name: 'باز کردن نمونه مودال' });
    await user.click(button);
    expect(screen.getByRole('textbox', { name: 'نام' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'انصراف' }));
    expect(button).toHaveFocus();
  });

  it('allows the controlled owner to accept or reject requests', async () => {
    const user = userEvent.setup();
    const callback = vi.fn();
    const { rerender } = render(<Demo rootProps={{ open: false, onOpenChange: callback }} />);
    await user.click(screen.getByRole('button', { name: 'باز کردن نمونه مودال' }));
    expect(callback).toHaveBeenCalledWith(true, 'trigger');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    rerender(<Demo rootProps={{ open: true, onOpenChange: callback }} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'انصراف' }));
    expect(callback).toHaveBeenLastCalledWith(false, 'close-button');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    rerender(<Demo rootProps={{ open: false, onOpenChange: callback }} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('handles the native Escape/cancel event', async () => {
    const callback = vi.fn();
    render(<Demo rootProps={{ defaultOpen: true, onOpenChange: callback }} />);
    const dialog = screen.getByRole('dialog');
    const event = new Event('cancel', { cancelable: true });
    fireEvent(dialog, event);
    expect(event.defaultPrevented).toBe(true);
    expect(callback).toHaveBeenCalledWith(false, 'escape');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('can disable Escape dismissal', () => {
    render(<Demo rootProps={{ defaultOpen: true }} contentProps={{ closeOnEscape: false }} />);
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('gives independent instances unique title and description IDs', () => {
    render(<><Demo rootProps={{ defaultOpen: true }} title="اول" /><Demo rootProps={{ defaultOpen: true }} title="دوم" /></>);
    const a = screen.getByRole('dialog', { name: 'اول' });
    const b = screen.getByRole('dialog', { name: 'دوم' });
    expect(a.getAttribute('aria-labelledby')).not.toEqual(b.getAttribute('aria-labelledby'));
    expect(a.getAttribute('aria-describedby')).not.toEqual(b.getAttribute('aria-describedby'));
  });

  it('closes programmatically from a nested consumer', async () => {
    function Save() {
      const { requestOpen } = useModal();
      return <button onClick={() => requestOpen(false, 'submit')}>ذخیره</button>;
    }
    const onChange = vi.fn();
    render(<Modal defaultOpen onOpenChange={onChange}><Modal.Content><Modal.Title>ذخیره</Modal.Title><Modal.Description>توضیح</Modal.Description><Save /></Modal.Content></Modal>);
    await userEvent.click(screen.getByRole('button', { name: 'ذخیره' }));
    expect(onChange).toHaveBeenCalledWith(false, 'submit');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('demo integration', () => {
  it('updates the profile and cancels without saving the next draft', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'ویرایش اطلاعات' }));
    const dialog = screen.getByRole('dialog', { name: 'ویرایش پروفایل' });
    const input = within(dialog).getByRole('textbox', { name: 'نام و نام خانوادگی' });
    await user.clear(input);
    await user.type(input, 'مریم احمدی');
    await user.click(within(dialog).getByRole('button', { name: 'ذخیره تغییرات' }));
    expect(screen.getByText('مریم احمدی')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'ویرایش اطلاعات' }));
    const input2 = screen.getByRole('textbox', { name: 'نام و نام خانوادگی' });
    await user.clear(input2);
    await user.type(input2, 'پیش نویس');
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'انصراف' }));
    expect(screen.getByText('مریم احمدی')).toBeInTheDocument();
    expect(screen.queryByText('پیش نویس')).not.toBeInTheDocument();
  });

  it('requires confirmation, deletes the example file and can restore it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'حذف فایل نمونه' }));
    expect(screen.getByRole('button', { name: 'انصراف' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'انصراف' }));
    expect(screen.getByRole('button', { name: 'حذف فایل نمونه' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'حذف فایل نمونه' }));
    await user.click(screen.getByRole('button', { name: 'تأیید حذف' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'بازگردانی فایل نمونه' }));
    expect(screen.getByRole('button', { name: 'حذف فایل نمونه' })).toBeInTheDocument();
  });
});
