/**
 * Ensures an external profile URL (like "github.com/username")
 * always starts with "https://" so browser links work properly.
 */
export function toExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}
