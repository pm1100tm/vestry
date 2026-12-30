import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../icon/Icon';

interface SideDrawerProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** 브라우저 기본 dialog 를 써서 초점 가두기와 Esc 닫기를 맡긴다. */
export function SideDrawer({ title, isOpen, onClose, children, footer }: SideDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="ml-auto h-dvh max-h-none w-[min(27rem,100vw)] max-w-none overscroll-contain bg-surface text-ink backdrop:bg-ink/45 open:animate-drawer-in"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b-[1.5px] border-ink px-5 py-4">
          <h2 className="text-lead font-bold">{title}</h2>
          <button
            type="button"
            className="-mr-3 grid size-11 place-items-center"
            aria-label="닫기"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="border-t border-line p-5">{footer}</footer>}
      </div>
    </dialog>
  );
}
