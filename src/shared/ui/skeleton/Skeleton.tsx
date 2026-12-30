import type { CSSProperties } from 'react';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  aspectRatio?: CSSProperties['aspectRatio'];
}

export function Skeleton({ width = '100%', height, aspectRatio }: SkeletonProps) {
  return (
    <span className={styles.skeleton} style={{ width, height, aspectRatio }} aria-hidden="true" />
  );
}
