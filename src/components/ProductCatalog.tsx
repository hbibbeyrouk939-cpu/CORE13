import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  AVAILABLE_CATEGORIES,
  AVAILABLE_GOALS,
  COPY,
  Category,
  Goal,
  Lang,
  Product,
} from '../data/storeData';
import { ProductSpotlightCard } from './ProductSpotlightCard';

interface ProductCatalogProps {
  products: Product[];
  lang: Lang;
  category: Category;
  goal: Goal;
  reducedMotion: boolean;
  isMobile: boolean;
  inspectedProductId: string | null;
  onCategoryChange: (cat: Category) => void;
  onGoalChange: (goal: Goal) => void;
  onResetFilters: () => void;
  onInspect: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  lang,
  category,
  goal,
  reducedMotion,
  isMobile,
  inspectedProductId,
  onCategoryChange,
  onGoalChange,
  onResetFilters,
  onInspect,
}) => {
  const t = COPY[lang];
  const isUnfiltered = category === 'all' && goal === 'all';
  const showFeaturedLayout = isUnfiltered && products.length >= 4;

  return (
    <section id="catalog" className="scroll-mt-20 py-14 sm:py-20 bg-[#F7F6F2] text-[#0B132B]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header & Accessible Filters (>= 44px hit targets) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-black/10">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.14em] text-[#1D4ED8] uppercase">
              {t.catalog.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B132B] [text-wrap:balance]">
              {t.catalog.title}
            </h2>
            <p className="text-sm sm:text-base text-[#57554F] max-w-xl">
              {t.catalog.subtitle}
            </p>
          </div>

          <div className="flex flex-col lg:items-end gap-2.5">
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

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label={t.catalog.goalGroupLabel}
            >
              {AVAILABLE_GOALS.map((g) => {
                const active = goal === g;
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onGoalChange(g)}
                    className={`min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold touch-manipulation transition-colors ${
                      active
                        ? 'bg-[#0B132B]/10 text-[#0B132B] ring-1 ring-[#0B132B]/25'
                        : 'text-[#57554F] hover:text-[#0B132B]'
                    }`}
                  >
                    {t.catalog.goals[g]}
                  </button>
                );
              })}
            </div>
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
