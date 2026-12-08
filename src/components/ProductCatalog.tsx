import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  BUNDLE_OFFER,
  COPY,
  Category,
  Lang,
  Product,
  VISIBLE_PRODUCTS,
} from '../data/storeData';
import { BundleOfferCard } from './BundleOfferCard';
import { ProductSpotlightCard } from './ProductSpotlightCard';

interface ProductCatalogProps {
  products: Product[];
  lang: Lang;
  category: Category;
  reducedMotion: boolean;
  isMobile: boolean;
  inspectedProductId: string | null;
  onCategoryChange: (cat: Category) => void;
  onResetFilters: () => void;
  onInspect: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  lang,
  category,
  reducedMotion,
  isMobile,
  inspectedProductId,
  onCategoryChange,
  onResetFilters,
  onInspect,
}) => {
  const t = COPY[lang];
  const isUnfiltered = category === 'all';
  const showBundleOffer = isUnfiltered || BUNDLE_OFFER.categories.includes(category);
  const largeWheyProduct = VISIBLE_PRODUCTS.find((p) => p.id === 'whey-large-76') ?? null;

  // Lower horizontal standalone whey-large-76 card removed; represented cleanly by the top BundleOfferCard
  const gridProducts = products.filter((p) => p.id !== 'whey-large-76');
  const totalDisplayedCount = gridProducts.length + (showBundleOffer ? 1 : 0);

  return (
    <section
      id="catalog"
      className="scroll-mt-20 flow-root relative lg:z-10 pt-20 sm:pt-24 pb-14 sm:pb-20 bg-[#F8FAFC] text-[#0B132B]"
    >
      {/* Full-Quality Original Gym Backdrop (100% lossless PNG, softly veiled behind header, filters & card gaps) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-clip select-none"
      >
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
          <img
            src="/images/catalog-gym-bg.png"
            alt=""
            width={941}
            height={1672}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-[0.86]"
          />
          {/* Balanced bright-white/ice atmospheric veil so header & text stay razor-sharp */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(245, 250, 255, 0.62) 0%, rgba(242, 248, 255, 0.44) 36%, rgba(243, 249, 255, 0.54) 72%, rgba(248, 250, 252, 0.80) 100%)',
            }}
          />
        </div>

        {/* Seamless bottom melt into EducationalFeatureSection (#F8FAFC) */}
        <div
          className="absolute inset-x-0 bottom-0 h-24 sm:h-32"
          style={{
            background:
              'linear-gradient(180deg, rgba(248, 250, 252, 0) 0%, rgba(248, 250, 252, 0.82) 60%, #F8FAFC 100%)',
          }}
        />
      </div>

      <div className="relative z-[2] mx-auto max-w-5xl px-3.5 min-[380px]:px-4 sm:px-6">
        {/* Centered Luxury Header */}
        <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
          <span
            aria-hidden="true"
            className="h-[3px] w-11 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#0284C7] to-[#38BDF8]"
          />

          <div className="space-y-1.5">
            <h2 className="text-[1.85rem] min-[380px]:text-[2.05rem] sm:text-4xl font-extrabold tracking-tight leading-tight text-[#0B132B] [text-wrap:balance]">
              {t.catalog.title}
            </h2>
            <p className="text-xs min-[380px]:text-[13.5px] sm:text-[15px] font-medium text-[#334155] leading-relaxed max-w-[310px] sm:max-w-lg mx-auto">
              {t.catalog.subtitle}
            </p>
          </div>

          {/* Crisp Pill Filter Bar (>= 40px comfortable targets) */}
          <div
            className="pt-1 flex flex-wrap items-center justify-center gap-1.5 min-[380px]:gap-2"
            role="group"
            aria-label={t.catalog.categoryGroupLabel}
          >
            {AVAILABLE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`min-h-[40px] sm:min-h-[44px] rounded-full px-3.5 min-[380px]:px-4 sm:px-5 py-1.5 text-xs sm:text-[13px] font-bold touch-manipulation transition-[background-color,color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                    active
                      ? 'bg-gradient-to-b from-[#0F2447] to-[#08152C] text-white border border-[#38BDF8]/35 shadow-[0_6px_18px_rgba(2,132,199,0.28)]'
                      : 'bg-white/[0.92] text-[#0B132B] border border-white/95 ring-1 ring-[#0B132B]/[0.08] shadow-[0_3px_10px_rgba(11,19,43,0.06)] hover:bg-white hover:ring-[#0284C7]/35'
                  }`}
                >
                  {t.catalog.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Top Horizontal Card (Large Whey 76 + Protein OCN Shaker — 2,000 MRU) */}
        {showBundleOffer ? (
          <div className="mt-4 sm:mt-5">
            <BundleOfferCard
              offer={BUNDLE_OFFER}
              lang={lang}
              reducedMotion={reducedMotion}
              onInspect={largeWheyProduct ? () => onInspect(largeWheyProduct) : undefined}
            />
          </div>
        ) : null}

        {/* Result Counter Row */}
        <div className="mt-4 sm:mt-5 flex items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E293B]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
            <span>{t.catalog.resultsCount(totalDisplayedCount)}</span>
          </p>

          {!isUnfiltered ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 text-xs font-bold text-[#0B132B] ring-1 ring-[#0B132B]/10 hover:text-[#0284C7] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          ) : null}
        </div>

        {/* Balanced 2-Column Mobile / 4-Column Desktop Product Grid (Zero Duplicate Lower Horizontal Card) */}
        {totalDisplayedCount === 0 ? (
          <div className="mt-5 rounded-[24px] border border-white/90 ring-1 ring-[#0B132B]/[0.07] bg-white/[0.95] p-10 text-center space-y-4 shadow-[0_10px_28px_rgba(11,19,43,0.07)]">
            <h3 className="text-xl font-bold text-[#0B132B]">{t.catalog.emptyTitle}</h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto">{t.catalog.emptyDesc}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#0B132B] px-6 py-2 text-sm font-bold text-white hover:bg-[#12234A] transition-colors touch-manipulation"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          </div>
        ) : gridProducts.length > 0 ? (
          <div className="mt-3 sm:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 min-[380px]:gap-3 sm:gap-5">
            {gridProducts.map((product) => (
              <ProductSpotlightCard
                key={product.id}
                product={product}
                lang={lang}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                isInspected={inspectedProductId === product.id}
                onInspect={onInspect}
                featured={false}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};
