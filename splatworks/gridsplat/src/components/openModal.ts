// A native modal shields the workspace and the launcher outside the React root.
export function openModal(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  const previous = document.activeElement;
  dialog.showModal();
  dialog.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  return () => {
    dialog.close();
    if (previous === document.body && !document.querySelector('dialog[open]')) {
      document.querySelector<HTMLElement>('.header-actions button')?.focus({ preventScroll: true });
    }
  };
}
