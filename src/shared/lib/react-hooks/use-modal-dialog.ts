import { useEffect, useRef } from 'react';

/** 브라우저 기본 dialog 를 써서 초점 가두기와 Esc 닫기를 맡긴다. */
export function useModalDialog(isOpen: boolean) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return dialogRef;
}
