import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  COPY,
  Category,
  Lang,
  Product,
} from '../data/storeData';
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
  const showFeaturedLayout = isUnfiltered && products.length >= 4;

  return (
    <section
      id="catalog"
      className="scroll-mt-20 flow-root relative lg:z-10 pt-20 sm:pt-24 pb-16 sm:pb-24 bg-[#F8FAFC] text-[#0B132B]"
    >
      <div className="relative z-[2] mx-auto max-w-6xl px-4 sm:px-6">
        {/* Editorial Catalog Header (Aligned with HeroGateway visual language) */}
        <div className="space-y-5 sm:space-y-6">
          <div
            dir="ltr"
            className="flex items-center justify-between gap-4 text-[10.5px] sm:text-xs font-semibold tracking-[0.14em] text-[#475569] uppercase"
          >
            <span>{t.catalog.eyebrow}</span>
            <span>{t.catalog.indexTag}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2">
              <h2 className="text-[1.95rem] min-[380px]:text-[2.2rem] sm:text-4xl font-extrabold tracking-tight leading-tight text-[#0B132B] [text-wrap:balance]">
                {t.catalog.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed max-w-xl">
                {t.catalog.subtitle}
              </p>
            </div>

            {/* Crisp Modern Pill Filter Tabs (>= 44px touch target) */}
            <div
              className="flex flex-wrap items-center gap-2"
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
                    className={`min-h-[44px] rounded-full px-4 sm:px-5 py-2 text-xs sm:text-[13px] font-bold touch-manipulation transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFC] ${
                      active
                        ? 'bg-[#0B132B] text-white border border-[#0B132B] shadow-[0_6px_16px_rgba(11,19,43,0.14)]'
                        : 'bg-white text-[#0B132B] border border-[#CBD5E1] hover:border-[#0B132B]/55 hover:bg-[#F1F5F9]/60'
                    }`}
                  >
                    {t.catalog.categories[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Live Result Counter */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-xs font-semibold text-[#475569]">
            {t.catalog.resultsCount(products.length)}
          </p>
          {!isUnfiltered ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-2 text-xs font-bold text-[#0B132B] hover:text-[#0284C7] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded-lg"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          ) : null}
        </div>

        {/* Pure White Studio Gallery Grid */}
        {products.length === 0 ? (
          <div className="mt-6 rounded-[26px] border border-[#E2E8F0] bg-white p-10 text-center space-y-4 shadow-[0_2px_12px_rgba(11,19,43,0.04)]">
            <h3 className="text-xl font-bold text-[#0B132B]">{t.catalog.emptyTitle}</h3>
            <p className="text-sm text-[#475569] max-w-md mx-auto">{t.catalog.emptyDesc}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-full bg-[#0B132B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#12234A] transition-colors touch-manipulation"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product, idx) => (
              <ProductSpotlightCard
                key={product.id}
                product={product}
                lang={lang}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                isInspected={inspectedProductId === product.id}
                onInspect={onInspect}
                featured={showFeaturedLayout && idx === 0}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
