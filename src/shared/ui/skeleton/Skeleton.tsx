import type { CSSProperties } from 'react';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  aspectRatio?: CSSProperties['aspectRatio'];
}

export function Skeleton({ width = '100%', height, aspectRatio }: SkeletonProps) {
  return (
    <span
      className="block animate-skeleton bg-studio-light"
      style={{ width, height, aspectRatio }}
      aria-hidden="true"
    />
  );
}
