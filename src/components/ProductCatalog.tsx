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
    <section id="catalog" className="scroll-mt-20 flow-root relative lg:z-10 pt-2 lg:pt-0 pb-14 sm:pb-20 bg-[#F5F7FA] text-[#081120]">
      <div className="relative z-[2] lg:-mt-4 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header & Category Filters (>= 44px hit targets) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-black/10">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.14em] text-[#0284C7] uppercase">
              {t.catalog.eyebrow}
            </p>
            <h2 className="text-[1.75rem] min-[380px]:text-3xl sm:text-4xl font-extrabold leading-tight [text-wrap:balance]">
              <span className="text-[#0B132B]">{t.catalog.titlePart1} </span>
              <span className="bg-gradient-to-l from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] bg-clip-text text-transparent">
                {t.catalog.titlePart2}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#57554F] max-w-xl">
              {t.catalog.subtitle}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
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
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold touch-manipulation transition-colors ${
                    active
                      ? 'bg-[#0B132B] text-white'
                      : 'bg-white text-[#57554F] border border-black/10 hover:text-[#0B132B] hover:border-[#0B132B]/40'
                  }`}
                >
                  {t.catalog.categories[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Result Counter */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-xs font-bold text-[#57554F]">
            {t.catalog.resultsCount(products.length)}
          </p>
          {!isUnfiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-2 text-xs font-bold text-[#0B132B] hover:underline touch-manipulation"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.resetFilters}</span>
            </button>
          )}
        </div>

        {/* Balanced Editorial Grid */}
        {products.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-black/10 bg-white p-10 text-center space-y-4">
            <h3 className="text-xl font-bold text-[#0B132B]">{t.catalog.emptyTitle}</h3>
            <p className="text-sm text-[#57554F] max-w-md mx-auto">{t.catalog.emptyDesc}</p>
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
          <div className="mt-6 grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
            {products.map((product, idx) => (
              <ProductSpotlightCard
                key={product.id}
                product={product}
                lang={lang}
                accentHex={product.accentHex}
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
