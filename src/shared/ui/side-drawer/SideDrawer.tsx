import { useRef, type ReactNode } from 'react';
import { useModalDialog } from '@/shared/lib/react-hooks';
import { Icon } from '../icon/Icon';

interface SideDrawerProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function SideDrawer({ title, isOpen, onClose, children, footer }: SideDrawerProps) {
  const dialogRef = useModalDialog(isOpen);
  const isPressStartedOnBackdropRef = useRef(false);

  return (
    <dialog
      ref={dialogRef}
      className="ml-auto h-dvh max-h-none w-[min(27rem,100vw)] max-w-none overscroll-contain bg-surface text-ink backdrop:bg-ink/45 open:animate-drawer-in"
      aria-label={title}
      onClose={onClose}
      onPointerDown={(event) => {
        isPressStartedOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // 입력칸의 글자를 끌어 고르다 바깥에서 손을 떼도 click 은 dialog 에서 일어난다.
        const isBackdropClick = event.target === event.currentTarget;
        if (isBackdropClick && isPressStartedOnBackdropRef.current) onClose();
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
