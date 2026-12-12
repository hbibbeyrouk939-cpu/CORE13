import { describe, expect, it } from 'vitest';
import {
  AVAILABLE_CATEGORIES,
  BRAND_LINKS,
  BUNDLE_OFFER,
  COPY,
  HERO_PRODUCT,
  PRODUCTS,
  VISIBLE_PRODUCTS,
  buildWhatsAppBundleOrderUrl,
  buildWhatsAppOrderUrl,
  formatPriceMru,
  getContrastTextColor,
} from '../data/storeData';

describe('CORE Storefront Data, Pricing & WhatsApp Order URLs', () => {
  it('exposes valid visible products with unique IDs, prices, and bilingual metadata', () => {
    expect(VISIBLE_PRODUCTS.length).toBeGreaterThanOrEqual(4);
    expect(VISIBLE_PRODUCTS.length).toBe(PRODUCTS.length);
    expect(HERO_PRODUCT).toBeDefined();

    const ids = new Set<string>();
    for (const product of VISIBLE_PRODUCTS) {
      expect(ids.has(product.id)).toBe(false);
      ids.add(product.id);

      expect(product.priceMru).toBeGreaterThan(0);
      expect(product.image.startsWith('/images/')).toBe(true);
      expect(product.name.ar.trim().length).toBeGreaterThan(0);
      expect(product.name.fr.trim().length).toBeGreaterThan(0);
      expect(product.shortDesc.ar.trim().length).toBeGreaterThan(0);
      expect(product.shortDesc.fr.trim().length).toBeGreaterThan(0);
      expect(product.pills.ar.length).toBeGreaterThan(0);
      expect(product.pills.fr.length).toBeGreaterThan(0);
      expect(product.macros.length).toBeGreaterThan(0);
    }

    // Coach CORE cross-referenced product IDs must always exist
    expect(ids.has('whey-large-76')).toBe(true);
    expect(ids.has('whey-medium-choco-32')).toBe(true);
    expect(ids.has('creatine-ocn-120')).toBe(true);
  });

  it('formats MRU prices cleanly in Arabic and French', () => {
    expect(formatPriceMru(2000, 'ar')).toBe('2,000 MRU');
    expect(formatPriceMru(490, 'ar')).toBe('490 MRU');
    expect(formatPriceMru(1150, 'fr')).toMatch(/^1[\s\u00A0\u202F]150 MRU$/);
  });

  it('computes high-contrast WCAG text colors for light and dark hex values', () => {
    expect(getContrastTextColor('#060B16')).toBe('#FFFFFF');
    expect(getContrastTextColor('#071D3F')).toBe('#FFFFFF');
    expect(getContrastTextColor('#FFFFFF')).toBe('#060D1F');
    expect(getContrastTextColor('#F8FAFC')).toBe('#060D1F');
    expect(getContrastTextColor('invalid')).toBe('#FFFFFF');
  });

  it('builds properly URL-encoded WhatsApp links for every product and bundle in AR & FR', () => {
    for (const product of VISIBLE_PRODUCTS) {
      for (const lang of ['ar', 'fr'] as const) {
        const url = buildWhatsAppOrderUrl(product, lang);
        expect(url.startsWith(`${BRAND_LINKS.whatsappBase}?text=`)).toBe(true);

        const parsed = new URL(url);
        const text = parsed.searchParams.get('text') ?? '';
        expect(text).toContain(product.name[lang]);
        expect(text).toContain('MRU');
        expect(text).toContain('CORE');
      }
    }

    for (const lang of ['ar', 'fr'] as const) {
      const bundleUrl = buildWhatsAppBundleOrderUrl(BUNDLE_OFFER, lang);
      expect(bundleUrl.startsWith(`${BRAND_LINKS.whatsappBase}?text=`)).toBe(true);

      const parsed = new URL(bundleUrl);
      const text = parsed.searchParams.get('text') ?? '';
      expect(text).toContain(BUNDLE_OFFER.title[lang]);
      expect(text).toContain('MRU');
    }
  });

  it('keeps category filters synced with visible products and AR/FR copy keys in parity', () => {
    expect(AVAILABLE_CATEGORIES[0]).toBe('all');
    expect(AVAILABLE_CATEGORIES).toContain('protein');
    expect(AVAILABLE_CATEGORIES).toContain('creatine');
    expect(AVAILABLE_CATEGORIES).toContain('accessories');

    expect(Object.keys(COPY.ar).sort()).toEqual(Object.keys(COPY.fr).sort());
    expect(Object.keys(COPY.ar.nav).sort()).toEqual(Object.keys(COPY.fr.nav).sort());
    expect(Object.keys(COPY.ar.footer).sort()).toEqual(Object.keys(COPY.fr.footer).sort());
  });
});
