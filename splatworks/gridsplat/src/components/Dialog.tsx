import { openModal } from './openModal';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  title: string;
  variant?: 'default' | 'wide';
}

export function Dialog({
  children,
  isOpen,
  onClose,
  title,
  variant = 'default',
}: DialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <dialog
      ref={openModal}
      className="dialog-backdrop"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <section
        className={variant === 'wide' ? 'dialog dialog-wide' : 'dialog'}
      >
        <header className="dialog-header">
          <h2 id="dialog-title">{title}</h2>
          <button
            aria-label="Close dialog"
            className="dialog-close"
            type="button"
            onClick={onClose}
          >
            <X aria-hidden="true" size={24} />
          </button>
        </header>
        <div className="dialog-body">{children}</div>
      </section>
    </dialog>
  );
}
