export const homeScrollStorageKey = 'portfolio-home-scroll-position';

export interface SavedHomeScrollPosition {
  locationKey: string;
  scrollY: number;
  sectionId: string;
}

export function saveHomeScrollPosition(
  locationKey: string,
  scrollY: number,
  sectionId: string,
) {
  const savedPosition: SavedHomeScrollPosition = {
    locationKey,
    scrollY,
    sectionId,
  };
  sessionStorage.setItem(homeScrollStorageKey, JSON.stringify(savedPosition));
}

export function readHomeScrollPosition(): SavedHomeScrollPosition | null {
  const serializedPosition = sessionStorage.getItem(homeScrollStorageKey);
  if (!serializedPosition) return null;

  try {
    const savedPosition = JSON.parse(
      serializedPosition,
    ) as Partial<SavedHomeScrollPosition>;
    if (
      typeof savedPosition.locationKey !== 'string' ||
      typeof savedPosition.scrollY !== 'number' ||
      !Number.isFinite(savedPosition.scrollY) ||
      typeof savedPosition.sectionId !== 'string'
    ) {
      return null;
    }

    return savedPosition as SavedHomeScrollPosition;
  } catch {
    sessionStorage.removeItem(homeScrollStorageKey);
    return null;
  }
}

export function getHomeReturnState(sectionId: string) {
  const savedPosition = readHomeScrollPosition();
  return {
    scrollToSection: sectionId,
    ...(savedPosition ? { scrollToY: savedPosition.scrollY } : {}),
  };
}
