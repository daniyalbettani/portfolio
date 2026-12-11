import { useContext } from 'react';
import { SiteMotionContext } from './SiteMotionContext';

export function useSiteMotion() {
  const value = useContext(SiteMotionContext);
  if (!value) {
    throw new Error('useSiteMotion must be used inside SiteMotionProvider');
  }
  return value;
}
