import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement dialog's top-layer or actual focus trapping.
// This shim only models the open attribute, letting tests validate React logic.
Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  configurable: true,
  value() { this.setAttribute('open', ''); },
});
Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  configurable: true,
  value() { this.removeAttribute('open'); },
});
