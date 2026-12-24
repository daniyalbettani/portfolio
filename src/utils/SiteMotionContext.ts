import { createContext } from 'react';
import type { RefObject } from 'react';

export interface PointerPosition {
  x: number;
  y: number;
  inside: boolean;
}

export type PointerSubscriber = (position: PointerPosition) => void;

export interface SiteMotionValue {
  pointer: RefObject<PointerPosition>;
  subscribe: (subscriber: PointerSubscriber) => () => void;
  scrollTo: (
    target: HTMLElement | string | number,
    options?: { immediate?: boolean; offset?: number },
  ) => void;
  pauseScroll: (paused: boolean) => void;
}

export const SiteMotionContext = createContext<SiteMotionValue | null>(null);
