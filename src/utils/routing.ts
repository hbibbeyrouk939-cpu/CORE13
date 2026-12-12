export type ActiveView = 'hero' | 'store' | 'coach' | 'trust-delivery';
export type StoreSectionId = 'catalog' | 'why-protein' | 'why-creatine';

export interface ResolvedRoute {
  view: ActiveView;
  section: StoreSectionId | null;
}

export function resolveProductionOrigin(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol !== 'https:' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === 'example.com' ||
      host.endsWith('.example.com')
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function resolveRouteFromHash(rawHash: string): ResolvedRoute {
  let clean = '';
  try {
    clean = decodeURIComponent(rawHash.replace(/^#/, '')).trim().toLowerCase();
  } catch {
    clean = rawHash.replace(/^#/, '').trim().toLowerCase();
  }

  if (clean === 'catalog' || clean === 'why-protein' || clean === 'why-creatine') {
    return { view: 'store', section: clean };
  }
  if (clean === 'coach' || clean === 'coach-result') {
    return { view: 'coach', section: null };
  }
  if (clean === 'trust-delivery') {
    return { view: 'trust-delivery', section: null };
  }
  return { view: 'hero', section: null };
}
