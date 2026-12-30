import clsx from 'clsx';
import type { ReactNode } from 'react';

const TONE_CLASS_NAMES = { ink: 'bg-ink', basting: 'bg-basting' };

interface BadgeProps {
  tone: keyof typeof TONE_CLASS_NAMES;
  children: ReactNode;
}

export function Badge({ tone, children }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-block px-2 py-0.5 text-small leading-normal font-semibold text-surface',
        TONE_CLASS_NAMES[tone],
      )}
    >
      {children}
    </span>
  );
}
