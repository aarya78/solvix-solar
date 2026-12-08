import type { ComponentType, CSSProperties, ReactNode } from 'react';

export type MasonryItem = {
  id: string | number;
  img: string;
  title?: string;
  description?: string;
  alt?: string;
  url?: string;
  width?: number;
  height?: number;
  span?: number;
  [key: string]: unknown;
};

export type MasonryProps = {
  items?: MasonryItem[];
  columns?: number | 'auto';
  columnWidth?: number;
  gap?: number;
  radius?: number;
  animateFrom?: 'bottom' | 'top' | 'left' | 'right' | 'center' | 'random' | 'none';
  stagger?: number;
  duration?: number;
  bounce?: number;
  blurToFocus?: boolean;
  revealOnScroll?: boolean;
  hoverEffect?: 'zoom' | 'lift' | 'tilt' | 'none';
  focusOnHover?: boolean;
  captions?: 'hover' | 'always' | 'none';
  parallax?: number;
  lightbox?: boolean;
  draggable?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

declare const Masonry: ComponentType<MasonryProps>;
export default Masonry;
