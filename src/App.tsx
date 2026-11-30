import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Globe, Menu, Truck } from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  AVAILABLE_GOALS,
  BRAND_LINKS,
  COPY,
  Category,
  Goal,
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

export default function App() {
  const reducedMotion = useReducedMotionSafe();
  const isMobile = useIsMobileViewport(768);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [category, setCategory] = useState<Category>('all');
  const [goal, setGoal] = useState<Goal>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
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
    if (!AVAILABLE_CATEGORIES.includes(category)) {
      setCategory('all');
    }
  }, [category]);

  useEffect(() => {
    if (!AVAILABLE_GOALS.includes(goal)) {
      setGoal('all');
    }
  }, [goal]);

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
    return VISIBLE_PRODUCTS.filter((p) => {
      const catOk = category === 'all' || p.category === category;
      const goalOk = goal === 'all' || p.goals.includes(goal);
      return catOk && goalOk;
    });
  }, [category, goal]);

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
      <div className="min-h-screen bg-[#060D1F] text-[#141413] overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0B132B] focus:shadow-lg"
        >
          {t.skipToContent}
        </a>

        {/* One-Time Desktop Session Reveal (<= 460ms, preserved pending owner approval on LCP impact) */}
        <AnimatePresence>
          {showIntro && !reducedMotion && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060D1F]"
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

        {/* Clean Sticky Header — Safe at 320px in AR (RTL) & FR (LTR) with >= 44px Hit Targets */}
        <header className="sticky top-0 z-40 bg-[#060D1F]/95 backdrop-blur-lg border-b border-white/10">
          <div className="mx-auto max-w-6xl px-3 min-[360px]:px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
            <a
              href="#top"
              aria-label={t.nav.homeLabel}
              className="inline-flex items-center min-h-[44px] shrink-0 touch-manipulation rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
            >
              <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
            </a>

            <nav
              aria-label={t.nav.ariaLabel}
              className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-bold text-white/80"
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

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={t.nav.switchLang}
                className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-2.5 min-[360px]:px-3.5 text-xs font-bold text-white hover:bg-white hover:text-[#0B132B] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
              >
                <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
              </button>

              <a
                href={BRAND_LINKS.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-emerald-500 px-4 text-xs font-bold text-[#060D1F] hover:bg-emerald-400 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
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
                className="md:hidden inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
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
          onToggleLang={toggleLang}
        />

        <main id="main-content" tabIndex={-1} className="focus:outline-none">
          <HeroProductStage
            product={HERO_PRODUCT}
            lang={lang}
            reducedMotion={reducedMotion}
          />

          {/* 5-Stop Vertical Transition: Midnight Navy -> Off-White */}
          <div aria-hidden="true" className="h-28 sm:h-40 lg:h-44 w-full section-transition-dark-to-light" />

          <ProductCatalog
            products={filteredProducts}
            lang={lang}
            category={category}
            goal={goal}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            inspectedProductId={selectedProduct?.id ?? null}
            onCategoryChange={setCategory}
            onGoalChange={setGoal}
            onResetFilters={() => {
              setCategory('all');
              setGoal('all');
            }}
            onInspect={handleInspectProduct}
          />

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

          <section id="trust-delivery" className="scroll-mt-20 py-14 sm:py-20 bg-[#F7F6F2] text-[#0B132B]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-bold tracking-widest text-[#1D4ED8] uppercase">
                  {t.trust.eyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold [text-wrap:balance]">
                  {t.trust.title}
                </h2>
                <p className="text-sm sm:text-base text-[#57554F] leading-relaxed">
                  {t.trust.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {t.trust.pillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      className="rounded-3xl bg-white border border-black/[0.08] p-5 flex flex-col justify-between gap-4"
                    >
                      <span dir="ltr" className="font-display text-xs font-bold text-[#1D4ED8]">
                        {pillar.index}
                      </span>
                      <div className="space-y-1.5">
                        <h3 className="text-base font-bold text-[#0B132B]">{pillar.title}</h3>
                        <p className="text-xs sm:text-sm text-[#57554F] leading-relaxed">
                          {pillar.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden lg:block lg:col-span-5">
                  <DeliverySignalCard lang={lang} />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 5-Stop Vertical Transition: Off-White -> Midnight Navy */}
        <div aria-hidden="true" className="h-28 sm:h-40 lg:h-44 w-full section-transition-light-to-dark" />

        {/* UI-08 & ART-16: Polished Editorial Footer (Mobile merges free delivery + floating delivery backdrop) */}
        <footer className="relative overflow-hidden bg-[#050D20] text-white pt-12 sm:pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          {/* Mobile-Only Atmospheric Delivery Handover Backdrop swimming softly behind the merged section */}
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

          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-8 sm:space-y-10">
            {/* Mobile-Only Integrated Delivery Signal (Replaces standalone card on mobile) */}
            <div className="lg:hidden space-y-3 pb-6 border-b border-white/12">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-bold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{t.trust.deliveryCard.status}</span>
              </div>
              <h3 className="text-xl font-extrabold leading-snug text-white [text-wrap:balance]">
                {t.trust.deliveryCard.title}
              </h3>
              <p className="text-sm text-white/80 leading-relaxed">
                {t.trust.deliveryCard.desc}
              </p>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#050D20]/60 backdrop-blur-sm px-4 py-3 text-xs font-bold">
                <span className="inline-flex items-center gap-2 text-white">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
                    <Truck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{t.trust.deliveryCard.origin}</span>
                </span>
                <span className="flex-1 border-t border-dashed border-white/25" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span>{t.trust.deliveryCard.destination}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-7 space-y-4">
                <CoreLogo className="h-9" color="white" showSubtitle ariaLabel="CORE" />
                <h2 className="text-2xl sm:text-3xl font-extrabold pt-2 [text-wrap:balance]">
                  {t.footer.headline}
                </h2>
                <p className="text-sm sm:text-base text-white/80 max-w-lg leading-relaxed">
                  {t.footer.sub}
                </p>
                <p className="hidden lg:inline-flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
                  <span>{t.footer.deliveryNote}</span>
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-3">
                <a
                  href={BRAND_LINKS.whatsappBase}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[54px] inline-flex items-center justify-between gap-3 rounded-2xl bg-emerald-500 px-4 sm:px-5 py-3.5 text-[#060D1F] hover:bg-emerald-400 active:scale-[0.99] transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                >
                  <span className="inline-flex items-center gap-2.5 sm:gap-3 text-sm font-bold min-w-0">
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <span className="truncate">{t.footer.whatsappLabel}</span>
                  </span>
                  <span className="font-display text-sm font-bold tracking-wider shrink-0" dir="ltr">
                    {BRAND_LINKS.whatsappDisplay}
                  </span>
                </a>

                <a
                  href={BRAND_LINKS.snapchatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[50px] inline-flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.04] px-4 sm:px-5 py-3 text-white hover:border-[#FFFC00]/70 hover:bg-white/[0.08] active:scale-[0.99] transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                >
                  <span className="inline-flex items-center gap-2.5 sm:gap-3 text-sm font-semibold min-w-0">
                    <SnapchatIcon className="h-5 w-5 text-[#FFFC00] shrink-0" />
                    <span className="truncate">{t.footer.snapchatLabel}</span>
                  </span>
                  <span className="font-display text-sm font-bold text-white/85 shrink-0" dir="ltr">
                    {BRAND_LINKS.snapchatHandle}
                  </span>
                </a>
              </div>
            </div>

            {/* Structured Secondary Navigation + Bilingual Utility Bar */}
            <div className="pt-6 border-t border-white/10 flex flex-col gap-4">
              <nav
                aria-label={t.nav.ariaLabel}
                className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1 text-xs font-semibold text-white/75"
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

              <div className="flex items-center justify-center sm:justify-start text-xs text-white/65">
                <p className="text-center sm:text-start">{t.footer.rights}</p>
              </div>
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
