import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

type ModalProps = { label: string; className?: string; onClose: () => void; children: ReactNode };

export function Modal({ label, className, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog ref={ref} className={className} aria-label={label} onCancel={onClose}>
      {children}
    </dialog>
  );
}
