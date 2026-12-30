import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { Link } from 'react-router';

interface ButtonAppearance {
  variant?: keyof typeof VARIANT_CLASS_NAMES;
  size?: keyof typeof SIZE_CLASS_NAMES;
  isFullWidth?: boolean;
}

const VARIANT_CLASS_NAMES = {
  primary: 'border-transparent bg-tape font-semibold text-ink not-disabled:hover:bg-tape-pressed',
  secondary: 'border-ink font-semibold not-disabled:hover:bg-studio-light',
  quiet: 'border-transparent font-medium not-disabled:hover:bg-studio-light',
};

const SIZE_CLASS_NAMES = {
  medium: 'min-h-11 py-2',
  large: 'min-h-14 py-3 text-lead',
};

const SIDE_PADDING_CLASS_NAMES = { medium: 'px-4.5', large: 'px-7' };

/** 같은 속성의 클래스가 겹치면 순서로 이길 수 없으므로, 속성마다 하나만 고른다. */
const toClassName = (
  { variant = 'primary', size = 'medium', isFullWidth = false }: ButtonAppearance,
  className?: string,
) =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-sm border-[1.5px] text-center leading-[1.2] transition-colors disabled:cursor-not-allowed disabled:opacity-45',
    VARIANT_CLASS_NAMES[variant],
    SIZE_CLASS_NAMES[size],
    variant === 'quiet' ? 'px-3' : SIDE_PADDING_CLASS_NAMES[size],
    isFullWidth && 'w-full',
    className,
  );

export function Button({
  variant,
  size,
  isFullWidth,
  className,
  type = 'button',
  ...buttonProps
}: ButtonAppearance & ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={toClassName({ variant, size, isFullWidth }, className)}
      {...buttonProps}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  isFullWidth,
  className,
  ...linkProps
}: ButtonAppearance & ComponentProps<typeof Link>) {
  return <Link className={toClassName({ variant, size, isFullWidth }, className)} {...linkProps} />;
}
