import type { ReactNode } from 'react';

interface NoticeProps {
  title: string;
  description?: string;
  action?: ReactNode;
  /** 오류처럼 바로 알려야 하는 내용인지 */
  isUrgent?: boolean;
}

/** 오류나 빈 목록처럼 내용 대신 안내가 필요할 때 쓴다. */
export function Notice({ title, description, action, isUrgent = false }: NoticeProps) {
  return (
    <div
      className="grid justify-items-start gap-3 bg-studio-light p-[clamp(1.5rem,4vw,3rem)]"
      role={isUrgent ? 'alert' : undefined}
    >
      <p className="text-lead font-semibold">{title}</p>
      {description && <p className="max-w-136 text-ink-muted">{description}</p>}
      {action}
    </div>
  );
}
