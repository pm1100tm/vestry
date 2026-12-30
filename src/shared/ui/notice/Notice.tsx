import type { ReactNode } from 'react';
import styles from './Notice.module.css';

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
    <div className={styles.notice} role={isUrgent ? 'alert' : undefined}>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {action}
    </div>
  );
}
