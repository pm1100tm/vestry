import { useModalDialog } from '@/shared/lib/react-hooks';
import { Button } from '../button/Button';

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 묻는다. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  isOpen,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useModalDialog(isOpen);
  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[min(24rem,100vw-2rem)] bg-surface p-6 text-ink backdrop:bg-ink/45"
      aria-label={title}
      onClose={onCancel}
    >
      <h2 className="text-lead font-bold">{title}</h2>
      <p className="mt-2">{description}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
