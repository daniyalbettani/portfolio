export interface PortfolioOrigin {
  page: 'home' | 'all-projects';
  section?: 'projects' | 'skills';
  slug: string;
  scrollY: number;
}

const originKey = 'origin';

export function saveOrigin(origin: PortfolioOrigin) {
  sessionStorage.setItem(originKey, JSON.stringify(origin));
}

export function readOrigin(): PortfolioOrigin | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(originKey) ?? 'null');
    if (
      value &&
      (value.page === 'home' || value.page === 'all-projects') &&
      typeof value.slug === 'string'
    ) {
      return value as PortfolioOrigin;
    }
  } catch {
    return null;
  }
  return null;
}
