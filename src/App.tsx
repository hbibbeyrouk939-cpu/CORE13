import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Globe, Menu } from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  BRAND_LINKS,
  COPY,
  Category,
  Lang,
  Product,
  VISIBLE_PRODUCTS,
  isProductVisible,
} from './data/storeData';
import { useIsMobileViewport, useReducedMotionSafe } from './hooks/useReducedMotionSafe';
import { CoreLogo, WhatsAppIcon } from './components/BrandAssets';
import { HeroGateway } from './components/HeroGateway';
import { MobileMenu, NavTarget } from './components/MobileMenu';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductStageModal } from './components/ProductStageModal';
import { EducationalFeatureSection } from './components/EducationalFeatureSection';
import { TrustDeliveryView } from './components/TrustDeliveryView';
import { CoachCoreView } from './components/CoachCoreView';

export type ActiveView = 'hero' | 'store' | 'coach' | 'trust-delivery';
type StoreSectionId = 'catalog' | 'why-protein' | 'why-creatine';

const LANG_STORAGE_KEY = 'core_storefront_lang';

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

function resolveRouteFromHash(rawHash: string): {
  view: ActiveView;
  section: StoreSectionId | null;
} {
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

function snapWindowTopInstant(): void {
  const rootEl = document.documentElement;
  const prev = rootEl.style.scrollBehavior;
  rootEl.style.scrollBehavior = 'auto';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  rootEl.style.scrollBehavior = prev;
}

function scrollToStoreSection(section: StoreSectionId | null, behavior: ScrollBehavior): void {
  if (!section || section === 'catalog') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(section);
  if (!el) return;
  const headerEl = document.querySelector('header');
  const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 64;
  const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight));
  window.scrollTo({ top, behavior });
}

export default function App() {
  const reducedMotion = useReducedMotionSafe();
  const isMobile = useIsMobileViewport(768);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    if (typeof window === 'undefined') return 'hero';
    return resolveRouteFromHash(window.location.hash).view;
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [category, setCategory] = useState<Category>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isLightHeader, setIsLightHeader] = useState(false);

  const pendingSectionRef = useRef<StoreSectionId | null>(
    typeof window !== 'undefined' ? resolveRouteFromHash(window.location.hash).section : null
  );
  const selectedProductRef = useRef<Product | null>(null);

  useEffect(() => {
    selectedProductRef.current = selectedProduct;
  }, [selectedProduct]);

  const t = COPY[lang];

  useEffect(() => {
    if (activeView !== 'store') {
      setScrolled(false);
      setIsLightHeader(false);
      return;
    }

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
  }, [activeView]);

  useEffect(() => {
    if (activeView !== 'store') return;
    const section = pendingSectionRef.current;
    pendingSectionRef.current = null;

    let frame2 = 0;
    const frame1 = window.requestAnimationFrame(() => {
      frame2 = window.requestAnimationFrame(() => {
        scrollToStoreSection(section, 'auto');
      });
    });

    return () => {
      window.cancelAnimationFrame(frame1);
      if (frame2) window.cancelAnimationFrame(frame2);
    };
  }, [activeView]);

  useEffect(() => {
    const syncFromLocation = (event?: Event) => {
      if (event?.type === 'popstate' && selectedProductRef.current) {
        setSelectedProduct(null);
        return;
      }

      const route = resolveRouteFromHash(window.location.hash);
      setMobileMenuOpen(false);
      setSelectedProduct(null);

      if (route.view === 'store') {
        pendingSectionRef.current = route.section;
        setActiveView((prev) => {
          if (prev === 'store') {
            window.requestAnimationFrame(() => {
              scrollToStoreSection(route.section, reducedMotion ? 'auto' : 'smooth');
            });
            pendingSectionRef.current = null;
          }
          return 'store';
        });
        return;
      }

      pendingSectionRef.current = null;
      setActiveView(route.view);
      snapWindowTopInstant();
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [reducedMotion]);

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

  const filteredProducts = useMemo(() => {
    return VISIBLE_PRODUCTS.filter((p) => category === 'all' || p.category === category);
  }, [category]);

  const navigateToHero = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedProduct(null);
    pendingSectionRef.current = null;
    if (window.location.hash && window.location.hash !== '#top') {
      window.history.pushState({ view: 'hero' }, '', `${window.location.pathname}${window.location.search}`);
    }
    setActiveView('hero');
    snapWindowTopInstant();
  }, []);

  const navigateToStore = useCallback(
    (section: StoreSectionId = 'catalog') => {
      setMobileMenuOpen(false);
      setSelectedProduct(null);
      const nextHash = `#${section}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState({ view: 'store', section }, '', nextHash);
      }

      if (activeView === 'store') {
        scrollToStoreSection(section, reducedMotion ? 'auto' : 'smooth');
        return;
      }

      pendingSectionRef.current = section;
      setActiveView('store');
    },
    [activeView, reducedMotion]
  );

  const navigateToCoach = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedProduct(null);
    pendingSectionRef.current = null;
    if (window.location.hash !== '#coach') {
      window.history.pushState({ view: 'coach' }, '', '#coach');
    }
    setActiveView('coach');
    snapWindowTopInstant();
  }, []);

  const navigateToTrustDelivery = useCallback(() => {
    setMobileMenuOpen(false);
    setSelectedProduct(null);
    pendingSectionRef.current = null;
    if (window.location.hash !== '#trust-delivery') {
      window.history.pushState({ view: 'trust-delivery' }, '', '#trust-delivery');
    }
    setActiveView('trust-delivery');
    snapWindowTopInstant();
  }, []);

  const handleNavigateTarget = useCallback(
    (target: NavTarget) => {
      if (target === 'hero') {
        navigateToHero();
      } else if (target === 'coach') {
        navigateToCoach();
      } else if (target === 'trust-delivery') {
        navigateToTrustDelivery();
      } else {
        navigateToStore(target);
      }
    },
    [navigateToHero, navigateToStore, navigateToCoach, navigateToTrustDelivery]
  );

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

  const hasActiveOverlay = mobileMenuOpen || Boolean(selectedProduct);

  return (
    <div className="min-h-screen bg-[#050D20] text-[#141413] overflow-x-clip">
      <div aria-hidden={hasActiveOverlay || undefined}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[60] focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0B132B] focus:shadow-lg"
        >
          {t.skipToContent}
        </a>

        {/* VIEW 1: Standalone Cinematic 100dvh Hero Gateway (Zero Scroll Indicator) */}
        {activeView === 'hero' && (
          <HeroGateway
            lang={lang}
            reducedMotion={reducedMotion}
            menuOpen={mobileMenuOpen}
            onEnterStore={() => navigateToStore('catalog')}
            onOpenMenu={() => setMobileMenuOpen(true)}
            onToggleLang={toggleLang}
            onNavigateCoach={navigateToCoach}
            onNavigateSection={(sec) => navigateToStore(sec)}
            onNavigateTrust={navigateToTrustDelivery}
          />
        )}

        {/* VIEW 2: Main Storefront (Catalog -> Why Protein -> Why Creatine ONLY) */}
        {activeView === 'store' && (
          <>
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
                <button
                  type="button"
                  onClick={navigateToHero}
                  aria-label={t.nav.homeLabel}
                  className={`inline-flex items-center min-h-[44px] shrink-0 touch-manipulation rounded-lg core-logo-adaptive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
                    isLightHeader
                      ? 'core-logo-adaptive--dark focus-visible:ring-offset-[#F8FAFC]'
                      : 'drop-shadow-[0_2px_8px_rgba(8,17,32,0.55)] focus-visible:ring-offset-[#081120]'
                  }`}
                >
                  <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
                </button>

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
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToStore('catalog');
                    }}
                    className={`min-h-[44px] inline-flex items-center transition-colors ${
                      isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                    }`}
                  >
                    {t.nav.catalog}
                  </a>
                  <a
                    href="#coach"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToCoach();
                    }}
                    className={`min-h-[44px] inline-flex items-center transition-colors ${
                      isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                    }`}
                  >
                    {t.nav.coach}
                  </a>
                  <a
                    href="#why-protein"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToStore('why-protein');
                    }}
                    className={`min-h-[44px] inline-flex items-center transition-colors ${
                      isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                    }`}
                  >
                    {t.nav.whyProtein}
                  </a>
                  <a
                    href="#why-creatine"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToStore('why-creatine');
                    }}
                    className={`min-h-[44px] inline-flex items-center transition-colors ${
                      isLightHeader ? 'hover:text-[#081120]' : 'hover:text-white'
                    }`}
                  >
                    {t.nav.whyCreatine}
                  </a>
                  <a
                    href="#trust-delivery"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToTrustDelivery();
                    }}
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
                        ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120] hover:text-white focus-visible:ring-offset-[#F8FAFC]'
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
                      isLightHeader
                        ? 'focus-visible:ring-offset-[#F8FAFC]'
                        : 'focus-visible:ring-offset-[#081120]'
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
                        ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120]/10 focus-visible:ring-offset-[#F8FAFC]'
                        : 'border-white/25 bg-[#081120]/35 backdrop-blur-md text-white hover:bg-white/15 focus-visible:ring-offset-[#081120]'
                    }`}
                  >
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </header>

            <main id="main-content" tabIndex={-1} className="core-desktop-view-enter focus:outline-none">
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
            </main>
          </>
        )}

        {/* VIEW 3: Dedicated Coach CORE View */}
        {activeView === 'coach' && (
          <CoachCoreView
            lang={lang}
            disableEscape={hasActiveOverlay}
            onToggleLang={toggleLang}
            onBackToStore={() => navigateToStore('catalog')}
            onNavigateHero={navigateToHero}
            onOpenMenu={() => setMobileMenuOpen(true)}
            onNavigateSection={(sec) => navigateToStore(sec)}
            onNavigateTrust={navigateToTrustDelivery}
          />
        )}

        {/* VIEW 4: Dedicated Full-Screen Trust & Delivery View */}
        {activeView === 'trust-delivery' && (
          <TrustDeliveryView
            lang={lang}
            disableEscape={hasActiveOverlay}
            onBackToStore={() => navigateToStore('catalog')}
            onNavigateHero={navigateToHero}
            onToggleLang={toggleLang}
          />
        )}
      </div>

      <MobileMenu
        open={mobileMenuOpen}
        lang={lang}
        reducedMotion={reducedMotion}
        onClose={handleCloseMobileMenu}
        onNavigate={handleNavigateTarget}
      />

      <ProductStageModal
        product={selectedProduct}
        lang={lang}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        onClose={handleCloseModal}
      />
    </div>
  );
}
