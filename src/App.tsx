import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import {
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  BRAND_LINKS,
  COPY,
  Category,
  HERO_PRODUCT,
  Lang,
  Product,
  VISIBLE_PRODUCTS,
  isProductVisible,
} from './data/storeData';
import { useIsMobileViewport, useReducedMotionSafe } from './hooks/useReducedMotionSafe';
import { CoreLogo, SnapchatIcon, WhatsAppIcon } from './components/BrandAssets';
import { MobileMenu } from './components/MobileMenu';
import { HeroProductStage } from './components/HeroProductStage';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductStageModal } from './components/ProductStageModal';
import { DeliverySignalCard } from './components/DeliverySignalCard';
import { EducationalFeatureSection } from './components/EducationalFeatureSection';

const LANG_STORAGE_KEY = 'core_storefront_lang';
const INTRO_SESSION_KEY = 'core_intro_seen';

/**
 * Accepts only a real HTTPS production origin provided via VITE_SITE_URL.
 * Rejects placeholders (example.com) and local hosts so Schema never emits fake domains (SEO-01).
 */
function resolveProductionOrigin(raw?: string): string | null {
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

function getInitialLang(): Lang {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ar' || saved === 'fr') return saved;
  } catch {
    // Ignore storage restriction
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr')) {
    return 'fr';
  }
  return 'ar';
}

const TRUST_PILLAR_ICONS = [ShieldCheck, PackageCheck, MessageCircle] as const;

export default function App() {
  const reducedMotion = useReducedMotionSafe();
  const isMobile = useIsMobileViewport(768);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [category, setCategory] = useState<Category>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isLightHeader, setIsLightHeader] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.innerWidth < 768) return false;
    try {
      return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const t = COPY[lang];

  useEffect(() => {
    const updateHeaderState = () => {
      setScrolled(window.scrollY > 36);
      const catalogEl = document.getElementById('catalog');
      if (!catalogEl) {
        setIsLightHeader(false);
        return;
      }
      const rect = catalogEl.getBoundingClientRect();
      const probeY = window.innerWidth < 1024 ? 12 : 44;
      setIsLightHeader(rect.top <= probeY && rect.bottom > probeY);
    };
    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });
    window.addEventListener('resize', updateHeaderState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateHeaderState);
      window.removeEventListener('resize', updateHeaderState);
    };
  }, []);

  useEffect(() => {
    if (!AVAILABLE_CATEGORIES.includes(category)) {
      setCategory('all');
    }
  }, [category]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title = t.metaTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.metaDesc);

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage restriction
    }

    const ldId = 'core-structured-data';
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const productionOrigin = resolveProductionOrigin(import.meta.env.VITE_SITE_URL);

    const organizationNode: Record<string, unknown> = {
      '@type': 'Organization',
      name: 'CORE — Protein & Creatine',
      sameAs: [BRAND_LINKS.snapchatUrl],
    };
    if (productionOrigin) {
      organizationNode.url = productionOrigin;
    }

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        organizationNode,
        {
          '@type': 'ItemList',
          itemListElement: VISIBLE_PRODUCTS.map((p, i) => {
            const productNode: Record<string, unknown> = {
              '@type': 'Product',
              name: p.name[lang],
              description: p.shortDesc[lang],
              offers: {
                '@type': 'Offer',
                priceCurrency: 'MRU',
                price: p.priceMru,
              },
            };
            if (productionOrigin) {
              productNode.image = `${productionOrigin}${p.image}`;
            }
            return {
              '@type': 'ListItem',
              position: i + 1,
              item: productNode,
            };
          }),
        },
      ],
    });
  }, [lang, t.metaTitle, t.metaDesc]);

  useEffect(() => {
    if (reducedMotion || isMobile || !showIntro) {
      setShowIntro(false);
      return;
    }
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restriction
    }
    const timer = window.setTimeout(() => setShowIntro(false), 460);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, isMobile, showIntro]);

  const filteredProducts = useMemo(() => {
    return VISIBLE_PRODUCTS.filter((p) => category === 'all' || p.category === category);
  }, [category]);

  const handleInspectProduct = useCallback((product: Product) => {
    if (!isProductVisible(product)) return;
    setSelectedProduct(product);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const handleCloseMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'ar' ? 'fr' : 'ar'));
  }, []);

  return (
    <LayoutGroup id={`core-layout-${lang}`}>
      <div className="min-h-screen bg-[#050D20] text-[#141413] overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0B132B] focus:shadow-lg"
        >
          {t.skipToContent}
        </a>

        {/* One-Time Desktop Session Reveal (<= 460ms) */}
        <AnimatePresence>
          {showIntro && !reducedMotion && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-[#050D20]"
              aria-hidden="true"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24 }}
              >
                <CoreLogo className="h-14" color="white" showSubtitle decorative />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Adaptive Glassmorphic Header — Smooth 300ms switch to light frost over #F5F7FA catalog */}
        <header
          className={`fixed top-0 inset-x-0 z-40 border-b core-sticky-header ${
            isLightHeader
              ? 'core-sticky-header--light'
              : scrolled
                ? 'bg-[#081120]/35 backdrop-blur-md border-white/[0.06] opacity-90 hover:opacity-100'
                : 'bg-[#081120]/45 backdrop-blur-xl border-white/10'
          }`}
        >
          <div
            className={`mx-auto max-w-6xl px-3 min-[360px]:px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300 ${
              scrolled ? 'h-14' : 'h-16'
            }`}
          >
            <a
              href="#top"
              aria-label={t.nav.homeLabel}
              className={`inline-flex items-center min-h-[44px] shrink-0 touch-manipulation rounded-lg core-logo-adaptive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
                isLightHeader
                  ? 'core-logo-adaptive--dark focus-visible:ring-offset-[#F5F7FA]'
                  : 'drop-shadow-[0_2px_8px_rgba(8,17,32,0.55)] focus-visible:ring-offset-[#081120]'
              }`}
            >
              <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
            </a>

            <nav
              aria-label={t.nav.ariaLabel}
              className={`hidden md:flex items-center gap-6 lg:gap-7 text-xs font-bold transition-colors duration-300 ${
                isLightHeader
                  ? 'text-[#081120]/80'
                  : 'text-white/85 drop-shadow-[0_1px_6px_rgba(8,17,32,0.6)]'
              }`}
            >
              <a
                href="#catalog"
                className={`min-h-[44px] inline-flex items-center transition-colors ${
                  isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                }`}
              >
                {t.nav.catalog}
              </a>
              <a
                href="#why-protein"
                className={`min-h-[44px] inline-flex items-center transition-colors ${
                  isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                }`}
              >
                {t.nav.whyProtein}
              </a>
              <a
                href="#why-creatine"
                className={`min-h-[44px] inline-flex items-center transition-colors ${
                  isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                }`}
              >
                {t.nav.whyCreatine}
              </a>
              <a
                href="#trust-delivery"
                className={`min-h-[44px] inline-flex items-center transition-colors ${
                  isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                }`}
              >
                {t.nav.delivery}
              </a>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={t.nav.switchLang}
                className={`min-h-[40px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 min-[360px]:px-3.5 text-xs font-bold transition-colors duration-300 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
                  isLightHeader
                    ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120] hover:text-white focus-visible:ring-offset-[#F5F7FA]'
                    : 'border-white/25 bg-[#081120]/35 backdrop-blur-md text-white hover:bg-white hover:text-[#081120] focus-visible:ring-offset-[#081120]'
                }`}
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
              </button>

              <a
                href={BRAND_LINKS.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden sm:inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full bg-emerald-500 px-4 text-xs font-bold text-[#081120] hover:bg-emerald-400 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
                  isLightHeader ? 'focus-visible:ring-offset-[#F5F7FA]' : 'focus-visible:ring-offset-[#081120]'
                }`}
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{t.nav.whatsapp}</span>
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={t.nav.openMenu}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                className={`md:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
                  isLightHeader
                    ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120]/10 focus-visible:ring-offset-[#F5F7FA]'
                    : 'border-white/25 bg-[#081120]/35 backdrop-blur-md text-white hover:bg-white/15 focus-visible:ring-offset-[#081120]'
                }`}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>

        <MobileMenu
          open={mobileMenuOpen}
          lang={lang}
          reducedMotion={reducedMotion}
          onClose={handleCloseMobileMenu}
        />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          {/* Unified Hero -> Catalog Stacking Group (Desktop uses .hero-mist-bridge; Mobile uses single unbroken .hero-catalogue-photo-bridge) */}
          <div className="relative isolate">
            <HeroProductStage
              product={HERO_PRODUCT}
              lang={lang}
              reducedMotion={reducedMotion}
            />

            {/* Desktop (>=1024px): Desaturated Editorial Mist Transition Bridge (Unchanged) */}
            <div aria-hidden="true" className="hidden lg:block hero-mist-bridge" />

            {/* Mobile-Only (<1024px): Unified Cinematic Photographic Bridge (Single unbroken image spanning Hero bottom -> Catalog header) */}
            <div
              aria-hidden="true"
              className="lg:hidden relative z-[1] h-[160px] w-full pointer-events-none select-none"
            >
              <div className="hero-catalogue-photo-bridge">
                <img
                  src="/images/hero-catalog-bridge.webp"
                  alt=""
                  loading="eager"
                  decoding="async"
                  className="hero-catalogue-photo-bridge__img"
                />
                <div className="hero-catalogue-photo-bridge__overlay" />
              </div>
            </div>

            <ProductCatalog
              products={filteredProducts}
              lang={lang}
              category={category}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              inspectedProductId={selectedProduct?.id ?? null}
              onCategoryChange={setCategory}
              onResetFilters={() => setCategory('all')}
              onInspect={handleInspectProduct}
            />
          </div>

          <EducationalFeatureSection
            id="why-protein"
            lang={lang}
            variant="protein"
            indexLabel={t.education.protein.index}
            title={t.education.protein.title}
            lead={t.education.protein.lead}
            points={t.education.protein.points}
            disclaimer={t.education.disclaimer}
            imageSrc="/images/why-protein.webp"
            reducedMotion={reducedMotion}
            isMobile={isMobile}
          />

          <EducationalFeatureSection
            id="why-creatine"
            lang={lang}
            variant="creatine"
            indexLabel={t.education.creatine.index}
            title={t.education.creatine.title}
            lead={t.education.creatine.lead}
            points={t.education.creatine.points}
            disclaimer={t.education.disclaimer}
            imageSrc="/images/why-creatine.webp"
            reducedMotion={reducedMotion}
            isMobile={isMobile}
          />

          {/* Seamless Deep-to-Mid-Blue Quality Bridge linking Why Creatine directly into Footer (Zero white gap) */}
          <section
            id="trust-delivery"
            className="scroll-mt-20 relative overflow-hidden py-16 sm:py-24 bg-[#050D20] text-white"
          >
            {/* High-Clarity Atmospheric Supplements Shelf Backdrop (Matched contrast & depth to Delivery Footer) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src="/images/supplements-shelf.webp"
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center opacity-[0.34] contrast-110 scale-105"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.58) 20%, rgba(11,27,58,0.54) 52%, rgba(5,13,32,0.62) 82%, #050D20 98%)',
                }}
              />
            </div>

            <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-9">
              <div className="max-w-2xl space-y-2.5 text-center lg:text-start mx-auto lg:mx-0">
                <p className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-bold tracking-[0.14em] text-sky-300 uppercase">
                  <span aria-hidden="true" className="h-px w-5 bg-sky-400/70" />
                  <span>{t.trust.eyebrow}</span>
                  <span aria-hidden="true" className="lg:hidden h-px w-5 bg-sky-400/70" />
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight [text-wrap:balance]">
                  <span className="block text-white">{t.trust.titleLine1}</span>
                  <span className="block text-sky-300 mt-1">{t.trust.titleLine2}</span>
                </h2>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {t.trust.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                {/* Creative Dark-Glass Editorial Pillars with Luminous Sky Accents & Icons */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {t.trust.pillars.map((pillar, idx) => {
                    const PillarIcon = TRUST_PILLAR_ICONS[idx] ?? ShieldCheck;
                    return (
                      <div
                        key={pillar.index}
                        className="group relative overflow-hidden rounded-3xl border border-sky-300/25 bg-[#050D20]/45 backdrop-blur-sm p-5 flex flex-col justify-between gap-5 transition-colors duration-200 hover:border-sky-300/45"
                      >
                        {/* Top subtle sky hairline */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/55 to-transparent"
                        />

                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-300/25 text-sky-300">
                            <PillarIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span
                            dir="ltr"
                            className="font-display text-2xl font-extrabold text-sky-300/25 tabular-nums select-none"
                          >
                            {pillar.index}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h3 className="text-base font-extrabold text-white leading-snug">
                            {pillar.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                            {pillar.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden lg:block lg:col-span-5">
                  <DeliverySignalCard lang={lang} />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Polished Editorial Footer — Centered Logo, Stretched Sky-Blue Question, Icon-Only WhatsApp & Snapchat */}
        <footer className="relative overflow-hidden bg-[#050D20] text-white pt-10 sm:pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          {/* Mobile-Only Atmospheric Delivery Handover Backdrop swimming softly behind merged section */}
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute inset-0 overflow-hidden"
          >
            <img
              src="/images/delivery-handover.webp"
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-[0.22] scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.68) 26%, rgba(11,27,58,0.62) 58%, #050D20 96%)',
              }}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 space-y-10">
            {/* Mobile-Only Integrated Delivery Signal — Centered & Frameless Route */}
            <div className="lg:hidden space-y-4 pb-8 border-b border-white/15 text-center">
              <div className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3.5 py-1 text-[11px] font-bold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{t.trust.deliveryCard.status}</span>
              </div>

              <h3 className="text-2xl font-extrabold leading-snug [text-wrap:balance]">
                <span className="block text-white">{t.trust.deliveryCard.titleLine1}</span>
                <span className="block text-sky-300 mt-1">{t.trust.deliveryCard.titleLine2}</span>
              </h3>

              <p className="text-sm text-white/80 leading-relaxed max-w-md mx-auto">
                {t.trust.deliveryCard.desc}
              </p>

              {/* Frameless Route: Truck oriented toward Sky-Blue MapPin + 'موقعك' */}
              <div className="max-w-xs mx-auto pt-2 flex items-center justify-between gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-2 text-white shrink-0">
                  <Truck
                    className={`h-5 w-5 text-sky-400 shrink-0 ${lang === 'ar' ? '-scale-x-100' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="font-display tracking-wider">{t.trust.deliveryCard.origin}</span>
                </span>

                <span
                  className="flex-1 border-t border-dashed border-sky-400/45"
                  aria-hidden="true"
                />

                <span className="inline-flex items-center gap-1.5 text-sky-300 shrink-0">
                  <MapPin className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                  <span>{t.trust.deliveryCard.destination}</span>
                </span>
              </div>
            </div>

            {/* Centered Brand Logo + Centered Sky-Blue Stretched Question + Two Minimal Social Icons */}
            <div className="flex flex-col items-center text-center space-y-5">
              <CoreLogo className="h-9 sm:h-10" color="white" showSubtitle ariaLabel="CORE" />

              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug pt-1 [text-wrap:balance]">
                <span className="block text-white">{t.footer.headlineLine1}</span>
                <span className="block text-sky-300 mt-1">{t.footer.headlineLine2}</span>
              </h2>

              <p className="text-sm sm:text-base text-white/80 max-w-lg leading-relaxed">
                {t.footer.sub}
              </p>

              {/* Icon-Only Centered WhatsApp & Snapchat Logos */}
              <div className="flex items-center justify-center gap-5 pt-2">
                <a
                  href={BRAND_LINKS.whatsappBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.footer.whatsappLabel}
                  title={t.footer.whatsappLabel}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D20]"
                >
                  <WhatsAppIcon className="h-7 w-7" />
                </a>

                <a
                  href={BRAND_LINKS.snapchatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.footer.snapchatLabel}
                  title={t.footer.snapchatLabel}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#FFFC00]/35 bg-[#FFFC00]/15 text-[#FFFC00] hover:bg-[#FFFC00] hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D20]"
                >
                  <SnapchatIcon className="h-7 w-7" />
                </a>
              </div>
            </div>

            {/* Centered Secondary Navigation & Copyright */}
            <div className="pt-6 border-t border-white/10 flex flex-col items-center gap-3">
              <nav
                aria-label={t.nav.ariaLabel}
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs font-semibold text-white/75"
              >
                <a
                  href="#catalog"
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.catalog}
                </a>
                <a
                  href="#why-protein"
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.whyProtein}
                </a>
                <a
                  href="#why-creatine"
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.whyCreatine}
                </a>
                <a
                  href="#trust-delivery"
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.delivery}
                </a>
              </nav>

              <p className="text-center text-xs text-white/65">{t.footer.rights}</p>
            </div>
          </div>
        </footer>

        <ProductStageModal
          product={selectedProduct}
          lang={lang}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          onClose={handleCloseModal}
        />
      </div>
    </LayoutGroup>
  );
}
