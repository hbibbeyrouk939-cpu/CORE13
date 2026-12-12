import { describe, expect, it } from 'vitest';
import { resolveProductionOrigin, resolveRouteFromHash } from '../utils/routing';
import {
  buildMultiPagePdfFromJpegs,
  getCoachPdfFilename,
} from '../utils/coachPdfExport';

describe('App Hash Routing & Production Origin Guard', () => {
  it('resolves all storefront, coach, trust, and hero hash routes accurately', () => {
    expect(resolveRouteFromHash('#catalog')).toEqual({ view: 'store', section: 'catalog' });
    expect(resolveRouteFromHash('#why-protein')).toEqual({
      view: 'store',
      section: 'why-protein',
    });
    expect(resolveRouteFromHash('#why-creatine')).toEqual({
      view: 'store',
      section: 'why-creatine',
    });
    expect(resolveRouteFromHash('#coach')).toEqual({ view: 'coach', section: null });
    expect(resolveRouteFromHash('#coach-result')).toEqual({ view: 'coach', section: null });
    expect(resolveRouteFromHash('#trust-delivery')).toEqual({
      view: 'trust-delivery',
      section: null,
    });
    expect(resolveRouteFromHash('')).toEqual({ view: 'hero', section: null });
    expect(resolveRouteFromHash('#top')).toEqual({ view: 'hero', section: null });
    expect(resolveRouteFromHash('#unknown-page')).toEqual({ view: 'hero', section: null });
  });

  it('normalizes uppercase, whitespace, and encoded hash values safely', () => {
    expect(resolveRouteFromHash('  #COACH-RESULT  ')).toEqual({ view: 'coach', section: null });
    expect(resolveRouteFromHash('#%63%61%74%61%6C%6F%67')).toEqual({
      view: 'store',
      section: 'catalog',
    });
    // Malformed percent-encoding must never throw
    expect(resolveRouteFromHash('#%E0%A4%A')).toEqual({ view: 'hero', section: null });
  });

  it('validates HTTPS production origins and blocks localhost/http/example domains', () => {
    expect(resolveProductionOrigin('https://corestore-tan.vercel.app/store')).toBe(
      'https://corestore-tan.vercel.app'
    );
    expect(resolveProductionOrigin('http://corestore-tan.vercel.app')).toBeNull();
    expect(resolveProductionOrigin('https://localhost:5173')).toBeNull();
    expect(resolveProductionOrigin('https://127.0.0.1')).toBeNull();
    expect(resolveProductionOrigin('https://example.com')).toBeNull();
    expect(resolveProductionOrigin('https://shop.example.com')).toBeNull();
    expect(resolveProductionOrigin('not-a-url')).toBeNull();
    expect(resolveProductionOrigin(undefined)).toBeNull();
  });
});

describe('Coach CORE Pure TypeScript PDF-1.4 Builder', () => {
  it('returns localized filenames for Arabic and French PDF exports', () => {
    expect(getCoachPdfFilename('ar')).toBe('CORE-Coach-Plan-AR.pdf');
    expect(getCoachPdfFilename('fr')).toBe('CORE-Coach-Plan-FR.pdf');
  });

  it('builds a structurally valid 2-page A4 PDF-1.4 binary with xref and EOF', async () => {
    // Minimal synthetic JPEG SOI..EOI bytes for binary structure verification
    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const pdfBlob = buildMultiPagePdfFromJpegs([
      { jpegBytes: fakeJpeg, widthPx: 1240, heightPx: 1754 },
      { jpegBytes: fakeJpeg, widthPx: 1240, heightPx: 1754 },
    ]);

    expect(pdfBlob.type).toBe('application/pdf');
    expect(pdfBlob.size).toBeGreaterThan(400);

    const bytes = new Uint8Array(await pdfBlob.arrayBuffer());
    const ascii = new TextDecoder('latin1').decode(bytes);

    expect(ascii.startsWith('%PDF-1.4\n')).toBe(true);
    expect(ascii).toContain('/Type /Catalog /Pages 2 0 R');
    expect(ascii).toContain('/Type /Pages /Kids [3 0 R 6 0 R] /Count 2');
    expect(ascii).toContain('/MediaBox [0 0 595.28 841.89]');
    expect(ascii).toContain('/Subtype /Image /Width 1240 /Height 1754');
    expect(ascii).toContain('/Filter /DCTDecode');
    expect(ascii).toContain('xref\n0 9\n');
    expect(ascii).toContain('trailer\n<< /Size 9 /Root 1 0 R >>');
    expect(ascii.endsWith('%%EOF')).toBe(true);
  });
});
