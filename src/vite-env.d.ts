/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Verified production HTTPS origin (e.g. https://your-domain.com).
   * Leave unset until the real production domain is confirmed (SEO-01).
   */
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
