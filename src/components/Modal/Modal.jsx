import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

const ModalContext = createContext(null);

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal parts must be rendered inside <Modal>.');
  }
  return context;
}

// Root: تنها منبع وضعیت باز یا بسته بودن مودال.
// open: Controlled | defaultOpen: Uncontrolled
function ModalRoot({ children, open: controlledOpen, defaultOpen = false, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const controlled = controlledOpen !== undefined;
  const open = controlled ? controlledOpen : internalOpen;
  const id = useId();
  const openerRef = useRef(null);

  const requestOpen = useCallback((next, reason = 'programmatic') => {
    if (next === open) return;
    if (!controlled) setInternalOpen(next);
    onOpenChange?.(next, reason);
  }, [controlled, open, onOpenChange]);

  const value = useMemo(() => ({
    open,
    requestOpen,
    openerRef,
    contentId: id + '-dialog',
    titleId: id + '-title',
    descriptionId: id + '-description',
  }), [open, requestOpen, id]);

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

function ModalTrigger({ children, onClick, className = '', ...props }) {
  const modal = useModal();
  return (
    <button
      {...props}
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-expanded={modal.open}
      aria-controls={modal.open ? modal.contentId : undefined}
      onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          modal.openerRef.current = event.currentTarget;
          modal.requestOpen(true, 'trigger');
        }
      }}
    >
      {children}
    </button>
  );
}

// بخش Dialog فقط زمانی mount می‌شود که open=true باشد.
// Portal محتوا را به body می‌برد، ولی Context همچنان در درخت React مشترک است.
function DialogSurface({
  children,
  className,
  initialFocusRef,
  fallbackFocusRef,
  closeOnEscape,
  closeOnBackdrop,
  ariaLabel,
  described,
}) {
  const {
    requestOpen, openerRef, contentId, titleId, descriptionId,
  } = useModal();
  const dialogRef = useRef(null);
  const backdropPointer = useRef(false);
  const latestFallback = useRef(fallbackFocusRef);

  useLayoutEffect(() => {
    latestFallback.current = fallbackFocusRef;
  }, [fallbackFocusRef]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previous = openerRef.current || document.activeElement;

    // showModal بومی مرورگر: top layer، پس‌زمینه inert و مدیریت focus.
    dialog.showModal();
    initialFocusRef?.current?.focus({ preventScroll: true });

    return () => {
      if (dialog.open) dialog.close();
      openerRef.current = null;

      // در حذف یک آیتم ممکن است دکمه فراخوان دیگر در صفحه نباشد.
      if (previous instanceof HTMLElement && previous.isConnected && !previous.matches(':disabled')) {
        previous.focus({ preventScroll: true });
      } else {
        latestFallback.current?.current?.focus({ preventScroll: true });
      }
    };
  }, [openerRef, initialFocusRef]);

  function outsideDialog(event) {
    if (event.target !== event.currentTarget) return false;
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  return (
    <dialog
      ref={dialogRef}
      id={contentId}
      className={['modal-content', className].filter(Boolean).join(' ')}
      aria-modal="true"
      aria-labelledby={ariaLabel ? undefined : titleId}
      aria-label={ariaLabel}
      aria-describedby={described ? descriptionId : undefined}
      onCancel={event => {
        event.preventDefault();
        if (closeOnEscape) requestOpen(false, 'escape');
      }}
      onClose={event => {
        // در صورت بسته‌شدن مستقیم native dialog، وضعیت React را همگام کن.
        if (!event.currentTarget.open) requestOpen(false, 'native-close');
      }}
      onPointerDown={event => {
        backdropPointer.current = outsideDialog(event);
      }}
      onPointerCancel={() => { backdropPointer.current = false; }}
      onClick={event => {
        const startedOutside = backdropPointer.current;
        backdropPointer.current = false;
        if (closeOnBackdrop && startedOutside && outsideDialog(event)) {
          requestOpen(false, 'backdrop');
        }
      }}
    >
      {children}
    </dialog>
  );
}

function ModalContent({
  children,
  className = '',
  initialFocusRef,
  fallbackFocusRef,
  closeOnEscape = true,
  closeOnBackdrop = true,
  ariaLabel,
  described = true,
}) {
  const { open } = useModal();
  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <DialogSurface
      className={className}
      initialFocusRef={initialFocusRef}
      fallbackFocusRef={fallbackFocusRef}
      closeOnEscape={closeOnEscape}
      closeOnBackdrop={closeOnBackdrop}
      ariaLabel={ariaLabel}
      described={described}
    >
      {children}
    </DialogSurface>,
    document.body
  );
}

function ModalHeader({ className = '', children, ...props }) {
  return <div {...props} className={`modal-header ${className}`}>{children}</div>;
}

function ModalTitle({ children, className = '' }) {
  const { titleId } = useModal();
  return <h2 id={titleId} className={`modal-title ${className}`}>{children}</h2>;
}

function ModalDescription({ children, className = '' }) {
  const { descriptionId } = useModal();
  return <p id={descriptionId} className={`modal-description ${className}`}>{children}</p>;
}

function ModalBody({ className = '', children, ...props }) {
  return <div {...props} className={`modal-body ${className}`}>{children}</div>;
}

function ModalFooter({ className = '', children, ...props }) {
  return <div {...props} className={`modal-footer ${className}`}>{children}</div>;
}

function ModalClose({ children, onClick, reason = 'close-button', className = '', ...props }) {
  const { requestOpen } = useModal();
  return (
    <button
      {...props}
      type="button"
      className={className}
      onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented) requestOpen(false, reason);
      }}
    >
      {children}
    </button>
  );
}

// Compound Component API: بخش‌های مستقل با یک Context مشترک.
export const Modal = Object.assign(ModalRoot, {
  Trigger: ModalTrigger,
  Content: ModalContent,
  Header: ModalHeader,
  Title: ModalTitle,
  Description: ModalDescription,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
});
