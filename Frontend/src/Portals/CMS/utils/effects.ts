import type { CSSProperties } from 'react';

export type AnimationType =
  | 'none' | 'fadeIn' | 'slideUp' | 'slideLeft' | 'slideRight' | 'zoomIn';

const ANIMATION_CLASS: Record<Exclude<AnimationType, 'none'>, string> = {
  fadeIn: 'wb-fadeIn',
  slideUp: 'wb-slideUp',
  slideLeft: 'wb-slideLeft',
  slideRight: 'wb-slideRight',
  zoomIn: 'wb-zoomIn',
};

export function getAnimationStyle(style: Record<string, any>, isPreview?: boolean): CSSProperties {
  const type = style?.animation as AnimationType | undefined;
  if (!isPreview || !type || type === 'none') return {};
  const keyframeName = ANIMATION_CLASS[type as Exclude<AnimationType, 'none'>];
  if (!keyframeName) return {};
  const duration = style.animationDuration ?? 600;
  const delay = style.animationDelay ?? 0;
  return { animation: `${keyframeName} ${duration}ms ease ${delay}ms both` };
}

export function getBoxShadow(preset?: string): string {
  switch (preset) {
    case 'sm': return '0 1px 3px rgba(0, 0, 0, 0.12)';
    case 'md': return '0 4px 10px rgba(0, 0, 0, 0.15)';
    case 'lg': return '0 10px 25px rgba(0, 0, 0, 0.2)';
    default: return 'none';
  }
}

export function getImageFilter(preset?: string): string {
  switch (preset) {
    case 'grayscale': return 'grayscale(1)';
    case 'blur': return 'blur(2px)';
    case 'sepia': return 'sepia(0.6)';
    default: return 'none';
  }
}

export function getOpacity(value: number | undefined): number {
  return value == null ? 1 : value / 100;
}