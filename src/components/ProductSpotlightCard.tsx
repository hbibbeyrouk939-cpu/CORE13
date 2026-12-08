import React, { memo } from 'react';
import { Eye, Flame, Shield, Sparkles, Star, Zap } from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiNum } from './BidiText';

interface ProductSpotlightCardProps {
  product: Product;
  lang: Lang;
  onInspect: (product: Product) => void;
  accentHex?: string;
  reducedMotion: boolean;
  isMobile: boolean;
  isInspected?: boolean;
  featured?: boolean;
}

interface UnifiedBadgeSpec {
  bg: string;
  text: string;
  border: string;
  iconColor: string;
  Icon: typeof Star;
}

/**
 * Strictly unified CORE brand palette (Deep Navy, Electric Cyan, Ice Blue, Pure White)
 * across every badge — zero off-brand reds, browns, or oranges.
 * Every text/background pair verified >= 5.9:1 (WCAG AA/AAA).
 */
const UNIFIED_BADGE_STYLES: Record<Product['badgeKey'], UnifiedBadgeSpec> = {
  bestValue: {
    bg: '#E0F2FE',
    text: '#0B132B',
    border: 'rgba(2, 132, 199, 0.24)',
    iconColor: '#0284C7',
    Icon: Star,
  },
  popular: {
    bg: '#0B132B',
    text: '#FFFFFF',
    border: '#0B132B',
    iconColor: '#38BDF8',
    Icon: Flame,
  },
  favoriteTaste: {
    bg: '#0369A1',
    text: '#FFFFFF',
    border: '#0369A1',
    iconColor: '#BAE6FD',
    Icon: Sparkles,
  },
  purePower: {
    bg: '#075985',
    text: '#FFFFFF',
    border: '#075985',
    iconColor: '#7DD3FC',
    Icon: Zap,
  },
  gymEssential: {
    bg: '#1E3A8A',
    text: '#FFFFFF',
    border: '#1E3A8A',
    iconColor: '#93C5FD',
    Icon: Shield,
  },
};

/**
 * Exact measured transparent bottom padding of each 1200x1400 cutout asset,
 * so the studio contact shadow sits directly underneath the physical product base
 * with zero floating gap across every screen size.
 */
function isWideCompositeAsset(product: Product): boolean {
  return product.assetConstraints.naturalWidth > product.assetConstraints.naturalHeight;
}

function getContactShadowBottomCss(product: Product): string {
  if (isWideCompositeAsset(product)) {
    return 'calc(4.5% - 3px)';
  }
  if (product.id === 'creatine-ocn-120') {
    return 'calc(5.1% - 3px)';
  }
  return 'calc(8.9% - 3px)';
}

function getContactShadowWidthClass(product: Product, featured: boolean): string {
  if (isWideCompositeAsset(product)) {
    return 'w-[78%]';
  }
  if (product.id === 'shaker-ocn-500') {
    return 'w-[54%]';
  }
  if (product.id === 'creatine-ocn-120') {
    return 'w-[74%]';
  }
  return featured ? 'w-[76%]' : 'w-[68%]';
}

const ProductSpotlightCardComponent: React.FC<ProductSpotlightCardProps> = ({
  product,
  lang,
  onInspect,
  reducedMotion,
  featured = false,
}) => {
  const t = COPY[lang];
  const badge = UNIFIED_BADGE_STYLES[product.badgeKey];
  const BadgeIcon = badge.Icon;
  const inspectLabel = `${t.catalog.inspectBtn}: ${product.name[lang]}`;
  const wideComposite = isWideCompositeAsset(product);
  const shadowBottom = getContactShadowBottomCss(product);
  const shadowWidthClass = getContactShadowWidthClass(product, featured);

  if (featured) {
    return (
      <article className="core-catalog-card col-span-2 lg:col-span-3 group relative rounded-[22px] sm:rounded-[26px] border border-white/95 ring-1 ring-[#0B132B]/[0.07] bg-white/[0.95] shadow-[0_10px_28px_rgba(11,19,43,0.075)] overflow-hidden">
        <div className="grid grid-cols-12 items-center gap-2 sm:gap-5 px-3 py-3 min-[380px]:px-3.5 min-[380px]:py-3.5 sm:px-6 sm:py-5 lg:px-7 lg:py-6">
          {/* Start Info Column (Right in AR RTL, Left in FR LTR) — Compact proportions matching 1001716619.png */}
          <div className="col-span-7 sm:col-span-7 flex flex-col justify-between gap-2 sm:gap-3 min-w-0">
            <div className="space-y-1.5 sm:space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{
                    backgroundColor: badge.bg,
                    color: badge.text,
                    borderColor: badge.border,
                  }}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold"
                >
                  <BadgeIcon
                    style={{ color: badge.iconColor }}
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t.catalog.badges[product.badgeKey]}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => onInspect(product)}
                aria-label={inspectLabel}
                className="group/title text-start w-full rounded-lg touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <h3 className="text-[15px] min-[380px]:text-[16.5px] sm:text-[22px] lg:text-[25px] font-extrabold text-[#0B132B] leading-[1.24] group-hover/title:text-[#0284C7] transition-colors">
                  <BidiAutoText text={product.name[lang]} />
                </h3>
              </button>

              {/* Compact Unified Ice-Blue Spec Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2.5 py-0.5 text-[10px] min-[380px]:text-[10.5px] sm:text-xs font-bold text-[#0B132B]">
                  <BidiAutoText text={product.proteinOrDose[lang]} />
                </span>
                <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2.5 py-0.5 text-[10px] min-[380px]:text-[10.5px] sm:text-xs font-bold text-[#0B132B]">
                  <BidiAutoText text={product.servings[lang]} />
                </span>
              </div>
            </div>

            {/* Price + Circular Eye Button + Unified Deep Navy WhatsApp CTA */}
            <div className="space-y-2 sm:space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between gap-2">
                <BidiNum className="font-display text-[17px] min-[380px]:text-[19px] sm:text-[24px] font-extrabold text-[#0B132B]">
                  {formatPriceMru(product.priceMru, lang)}
                </BidiNum>

                <button
                  type="button"
                  onClick={() => onInspect(product)}
                  aria-label={inspectLabel}
                  title={t.catalog.inspectBtn}
                  className="inline-flex h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#F0F9FF] active:scale-95 transition-[border-color,color,background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <a
                href={buildWhatsAppOrderUrl(product, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] min-[380px]:min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-3 sm:px-5 py-1.5 text-[11px] min-[380px]:text-xs sm:text-sm font-bold text-white shadow-[0_6px_16px_rgba(8,21,44,0.24)] hover:brightness-110 active:scale-[0.985] transition-[filter,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#7DD3FC]" />
                <span className="truncate">{t.catalog.orderBtn}</span>
              </a>
            </div>
          </div>

          {/* End Grounded Product Stage (Left in AR RTL, Right in FR LTR) */}
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={inspectLabel}
            className="col-span-5 sm:col-span-5 relative h-[146px] min-[380px]:h-[164px] sm:h-[215px] lg:h-[245px] w-full flex items-center justify-center rounded-2xl cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            {/* Unified cool ice-blue studio backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl"
              style={{
                background:
                  'radial-gradient(ellipse 76% 70% at 50% 54%, rgba(224, 242, 254, 0.58) 0%, rgba(248, 250, 252, 0.35) 58%, rgba(255, 255, 255, 0) 82%)',
              }}
            />

            {/* Grounded Cutout + Exact-Aligned Contact Shadow (Zero Floating Gap) */}
            <div
              className={`relative ${
                wideComposite
                  ? 'w-full max-w-[168px] min-[380px]:max-w-[192px] sm:max-w-[260px] lg:max-w-[295px] aspect-[1400/1180] max-h-full'
                  : 'h-[138px] min-[380px]:h-[156px] sm:h-[205px] lg:h-[234px] aspect-[1200/1400] max-w-full'
              } flex items-center justify-center ${
                reducedMotion ? '' : 'core-catalog-tub-grounded'
              }`}
            >
              <div
                aria-hidden="true"
                style={{ bottom: shadowBottom }}
                className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-0 h-[12px] sm:h-[15px] rounded-full product-grounded-shadow ${shadowWidthClass}`}
              />
              <SafeImage
                src={product.image}
                alt={product.name[lang]}
                width={product.assetConstraints.naturalWidth}
                height={product.assetConstraints.naturalHeight}
                maxDisplayWidth={product.assetConstraints.maxDisplayWidth}
                maxDisplayHeight={product.assetConstraints.maxDisplayHeight}
                loading="eager"
                decoding="async"
                fallbackLabel={product.name[lang]}
                containerClassName="relative z-10 h-full w-full flex items-center justify-center"
                className="h-full w-full object-contain"
              />
            </div>
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="core-catalog-card group relative rounded-[20px] sm:rounded-[24px] border border-white/95 ring-1 ring-[#0B132B]/[0.07] bg-white/[0.95] shadow-[0_8px_24px_rgba(11,19,43,0.07)] overflow-hidden flex flex-col">
      {/* Compact Grounded Product Stage Matching 1001716619.png Proportions */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={inspectLabel}
        className="relative w-full h-[132px] min-[380px]:h-[144px] sm:h-[196px] pt-7 pb-1 px-2 sm:pt-9 sm:pb-1.5 sm:px-4 flex items-end justify-center cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-inset"
      >
        {/* Subtle unified cool studio glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 74% 66% at 50% 56%, rgba(224, 242, 254, 0.45) 0%, rgba(248, 250, 252, 0.25) 56%, rgba(255, 255, 255, 0) 82%)',
          }}
        />

        {/* Top Start Unified CORE Badge */}
        <span
          style={{
            backgroundColor: badge.bg,
            color: badge.text,
            borderColor: badge.border,
          }}
          className="pointer-events-none absolute top-2 sm:top-3 start-2 sm:start-3 z-20 inline-flex items-center gap-1 rounded-full border px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10.5px] font-bold"
        >
          <BadgeIcon
            style={{ color: badge.iconColor }}
            className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0"
            aria-hidden="true"
          />
          <span>{t.catalog.badges[product.badgeKey]}</span>
        </span>

        {/* Grounded Cutout Seated Directly ON Contact Shadow (Zero Floating) */}
        <div
          className={`relative ${
            wideComposite
              ? 'w-full max-w-[144px] min-[380px]:max-w-[164px] sm:max-w-[214px] aspect-[1400/1180] max-h-[112px] min-[380px]:max-h-[122px] sm:max-h-[166px]'
              : 'h-[108px] min-[380px]:h-[118px] sm:h-[164px] aspect-[1200/1400] max-w-full'
          } flex items-center justify-center ${
            reducedMotion ? '' : 'core-catalog-tub-grounded'
          }`}
        >
          <div
            aria-hidden="true"
            style={{ bottom: shadowBottom }}
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-0 h-[10px] sm:h-[13px] rounded-full product-grounded-shadow ${shadowWidthClass}`}
          />
          <SafeImage
            src={product.image}
            alt={product.name[lang]}
            width={product.assetConstraints.naturalWidth}
            height={product.assetConstraints.naturalHeight}
            maxDisplayWidth={product.assetConstraints.maxDisplayWidth}
            maxDisplayHeight={product.assetConstraints.maxDisplayHeight}
            loading="lazy"
            decoding="async"
            fallbackLabel={product.name[lang]}
            containerClassName="relative z-10 h-full w-full flex items-center justify-center"
            className="h-full w-full object-contain"
          />
        </div>
      </button>

      {/* Compact Centered Info & Action Block Matching 1001716619.png */}
      <div className="flex flex-1 flex-col justify-between gap-2 sm:gap-3 px-2.5 pb-2.5 pt-1 sm:px-4 sm:pb-4 sm:pt-1.5 min-w-0">
        <div className="space-y-1.5 text-center min-w-0">
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={inspectLabel}
            className="group/title w-full rounded-md touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <h3 className="text-[12px] min-[380px]:text-[13px] sm:text-[15.5px] font-extrabold text-[#0B132B] leading-[1.3] group-hover/title:text-[#0284C7] transition-colors">
              <BidiAutoText text={product.name[lang]} />
            </h3>
          </button>

          {/* Compact Single-Row Ice-Blue Spec Pills (Dose + Weight) */}
          <div className="flex flex-wrap items-center justify-center gap-1">
            <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2 py-0.5 text-[9px] min-[380px]:text-[9.5px] sm:text-[11px] font-bold text-[#0B132B]">
              <BidiAutoText text={product.proteinOrDose[lang]} />
            </span>
            <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2 py-0.5 text-[9px] min-[380px]:text-[9.5px] sm:text-[11px] font-bold text-[#0B132B]">
              <BidiNum>{product.weight}</BidiNum>
            </span>
          </div>
        </div>

        {/* Bottom Price + Circular Eye Icon + Unified Deep Navy WhatsApp CTA */}
        <div className="space-y-1.5 sm:space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-1.5 px-0.5">
            <BidiNum className="font-display text-[14.5px] min-[380px]:text-[16px] sm:text-[19px] font-extrabold text-[#0B132B]">
              {formatPriceMru(product.priceMru, lang)}
            </BidiNum>

            <button
              type="button"
              onClick={() => onInspect(product)}
              aria-label={inspectLabel}
              title={t.catalog.inspectBtn}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#F0F9FF] active:scale-95 transition-[border-color,color,background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </button>
          </div>

          <a
            href={buildWhatsAppOrderUrl(product, lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] sm:min-h-[42px] w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-2.5 sm:px-4 py-1.5 text-[10.5px] min-[380px]:text-[11.5px] sm:text-[13px] font-bold text-white shadow-[0_5px_14px_rgba(8,21,44,0.22)] hover:brightness-110 active:scale-[0.985] transition-[filter,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC]" />
            <span className="truncate">{t.catalog.orderBtn}</span>
          </a>
        </div>
      </div>
    </article>
  );
};

export const ProductSpotlightCard = memo(ProductSpotlightCardComponent);
