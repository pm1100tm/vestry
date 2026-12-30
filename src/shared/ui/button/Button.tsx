import clsx from 'clsx';
import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import styles from './Button.module.css';

interface ButtonAppearance {
  variant?: 'primary' | 'secondary' | 'quiet';
  size?: 'medium' | 'large';
  isFullWidth?: boolean;
}

const toClassName = (
  { variant = 'primary', size = 'medium', isFullWidth = false }: ButtonAppearance,
  className?: string,
) => clsx(styles.button, styles[variant], styles[size], isFullWidth && styles.fullWidth, className);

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
