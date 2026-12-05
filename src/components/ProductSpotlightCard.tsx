import React, { memo } from 'react';
import { Eye } from 'lucide-react';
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

interface BadgeStyleSpec {
  bg: string;
  text: string;
  border: string;
}

const BADGE_STYLES: Record<Product['badgeKey'], BadgeStyleSpec> = {
  bestValue: {
    bg: '#E0F2FE',
    text: '#0B132B',
    border: 'rgba(2, 132, 199, 0.22)',
  },
  popular: {
    bg: '#0B132B',
    text: '#FFFFFF',
    border: '#0B132B',
  },
  favoriteTaste: {
    bg: '#8A3B12',
    text: '#FFFFFF',
    border: '#8A3B12',
  },
  purePower: {
    bg: '#0369A1',
    text: '#FFFFFF',
    border: '#0369A1',
  },
  gymEssential: {
    bg: '#1D4ED8',
    text: '#FFFFFF',
    border: '#1D4ED8',
  },
};

function getSubtlePackagingMist(product: Product): string {
  const tone = product.artDirection.surfaceTone;
  if (product.category === 'creatine' || tone === 'light-sky') {
    return 'radial-gradient(ellipse 72% 66% at 50% 52%, rgba(56, 189, 248, 0.11) 0%, rgba(240, 249, 255, 0.45) 55%, rgba(255, 255, 255, 0) 80%)';
  }
  if (tone === 'warm-biscuit') {
    return 'radial-gradient(ellipse 72% 66% at 50% 52%, rgba(180, 83, 9, 0.08) 0%, rgba(254, 243, 199, 0.35) 55%, rgba(255, 255, 255, 0) 80%)';
  }
  if (product.category === 'accessories' || tone === 'cobalt-measure') {
    return 'radial-gradient(ellipse 72% 66% at 50% 52%, rgba(29, 78, 216, 0.09) 0%, rgba(239, 246, 255, 0.5) 55%, rgba(255, 255, 255, 0) 80%)';
  }
  return 'radial-gradient(ellipse 72% 66% at 50% 52%, rgba(220, 38, 38, 0.06) 0%, rgba(241, 245, 249, 0.55) 55%, rgba(255, 255, 255, 0) 80%)';
}

const ProductSpotlightCardComponent: React.FC<ProductSpotlightCardProps> = ({
  product,
  lang,
  onInspect,
  reducedMotion,
  featured = false,
}) => {
  const t = COPY[lang];
  const badge = BADGE_STYLES[product.badgeKey];
  const stageMist = getSubtlePackagingMist(product);
  const inspectLabel = `${t.catalog.inspectBtn}: ${product.name[lang]}`;

  if (featured) {
    return (
      <article className="core-catalog-card col-span-2 lg:col-span-3 group relative rounded-[24px] sm:rounded-[28px] border border-[#E2E8F0] bg-white shadow-[0_2px_14px_rgba(11,19,43,0.045)] overflow-hidden">
        <div className="grid grid-cols-12 items-center gap-2 sm:gap-6 p-3.5 min-[380px]:p-4 sm:p-6 lg:p-8">
          {/* Info & Action Column (Start side: Right in AR RTL, Left in FR LTR) */}
          <div className="col-span-7 sm:col-span-7 lg:col-span-7 flex flex-col justify-between gap-2.5 sm:gap-4 min-w-0">
            <div className="space-y-1.5 sm:space-y-2.5">
              {/* Top Pill Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{
                    backgroundColor: badge.bg,
                    color: badge.text,
                    borderColor: badge.border,
                  }}
                  className="inline-flex items-center rounded-full border px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10.5px] sm:text-xs font-bold"
                >
                  {t.catalog.badges[product.badgeKey]}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[#047857]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#047857]" aria-hidden="true" />
                  <span>{t.catalog.inStock}</span>
                </span>
              </div>

              {/* Clean Clickable Product Title */}
              <button
                type="button"
                onClick={() => onInspect(product)}
                aria-label={inspectLabel}
                className="group/title text-start w-full rounded-lg touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <h3 className="text-[15.5px] min-[380px]:text-[17.5px] sm:text-2xl lg:text-[1.75rem] font-extrabold text-[#0B132B] leading-[1.28] group-hover/title:text-[#0284C7] transition-colors">
                  <BidiAutoText text={product.name[lang]} />
                </h3>
              </button>

              {/* Flavor & Weight Meta */}
              <p className="text-[11px] sm:text-xs font-semibold text-[#475569]">
                <BidiAutoText text={product.flavor[lang]} />
                <span aria-hidden="true" className="mx-1.5 text-[#CBD5E1]">
                  •
                </span>
                <BidiNum>{product.weight}</BidiNum>
              </p>

              {/* Desktop Summary Copy */}
              <p className="hidden sm:block text-sm text-[#475569] leading-relaxed max-w-lg">
                <BidiAutoText text={product.cardSummary[lang]} />
              </p>

              {/* Ice-Blue Spec Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2.5 py-1 text-[10px] min-[380px]:text-[11px] sm:text-xs font-bold text-[#0B132B]">
                  <BidiAutoText text={product.proteinOrDose[lang]} />
                </span>
                <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2.5 py-1 text-[10px] min-[380px]:text-[11px] sm:text-xs font-bold text-[#0B132B]">
                  <BidiAutoText text={product.servings[lang]} />
                </span>
              </div>
            </div>

            {/* Price + Circular Eye Inspect Button + Soft Navy WhatsApp CTA */}
            <div className="space-y-2.5 sm:space-y-3 pt-1">
              <div className="flex items-center justify-between gap-2">
                <BidiNum className="font-display text-[17px] min-[380px]:text-[20px] sm:text-[26px] font-extrabold text-[#0B132B]">
                  {formatPriceMru(product.priceMru, lang)}
                </BidiNum>

                <button
                  type="button"
                  onClick={() => onInspect(product)}
                  aria-label={inspectLabel}
                  title={t.catalog.inspectBtn}
                  className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#F0F9FF] active:scale-95 transition-[border-color,color,background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                >
                  <Eye className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
                </button>
              </div>

              <a
                href={buildWhatsAppOrderUrl(product, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] sm:min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B132B] px-3.5 sm:px-6 py-2 text-[11.5px] min-[380px]:text-xs sm:text-sm font-bold text-white hover:bg-[#12234A] active:scale-[0.985] transition-[background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
              >
                <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                <span className="truncate">{t.catalog.orderBtn}</span>
              </a>
            </div>
          </div>

          {/* Product Photography Stage (End side: Left in AR RTL, Right in FR LTR) */}
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={inspectLabel}
            className="col-span-5 sm:col-span-5 lg:col-span-5 relative h-[185px] min-[380px]:h-[210px] sm:h-[260px] lg:h-[300px] w-full flex items-center justify-center rounded-2xl cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <div
              aria-hidden="true"
              style={{ background: stageMist }}
              className="pointer-events-none absolute inset-0 rounded-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 h-3.5 sm:h-4 w-28 sm:w-44 rounded-full product-contact-shadow-soft"
            />
            <div
              className={`relative z-10 h-full w-full flex items-center justify-center ${
                reducedMotion ? '' : 'core-catalog-tub-lift'
              }`}
            >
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
                containerClassName="h-full w-full max-h-[168px] min-[380px]:max-h-[192px] sm:max-h-[235px] lg:max-h-[272px] flex items-center justify-center"
                className="h-full max-h-full max-w-full w-auto object-contain"
              />
            </div>
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="core-catalog-card group relative rounded-[22px] sm:rounded-[26px] border border-[#E2E8F0] bg-white shadow-[0_2px_12px_rgba(11,19,43,0.04)] overflow-hidden flex flex-col">
      {/* Clean Pure-White Studio Product Stage */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={inspectLabel}
        className="relative w-full h-[156px] min-[380px]:h-[172px] sm:h-[230px] pt-9 pb-3 px-2.5 sm:pt-11 sm:pb-4 sm:px-5 flex items-center justify-center cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-inset"
      >
        {/* Whisper-subtle packaging mist (zero watermarks, zero grid lines) */}
        <div
          aria-hidden="true"
          style={{ background: stageMist }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Top Corner Pill Badge */}
        <span
          style={{
            backgroundColor: badge.bg,
            color: badge.text,
            borderColor: badge.border,
          }}
          className="pointer-events-none absolute top-2.5 sm:top-3.5 start-2.5 sm:start-4 z-10 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold"
        >
          {t.catalog.badges[product.badgeKey]}
        </span>

        {/* Grounded Soft Contact Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 h-3 sm:h-3.5 w-24 sm:w-32 rounded-full product-contact-shadow-soft"
        />

        {/* Large Centered Cutout Image */}
        <div
          className={`relative z-10 h-full w-full flex items-center justify-center ${
            reducedMotion ? '' : 'core-catalog-tub-lift'
          }`}
        >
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
            containerClassName="h-full w-full max-h-[126px] min-[380px]:max-h-[142px] sm:max-h-[192px] flex items-center justify-center"
            className="h-full max-h-full max-w-full w-auto object-contain"
          />
        </div>
      </button>

      {/* Structured Clean Info & Conversion Block */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 sm:gap-3.5 px-3 pb-3 pt-1 sm:px-5 sm:pb-5 sm:pt-2 min-w-0">
        <div className="space-y-1.5 sm:space-y-2 min-w-0">
          {/* Full Readable Product Title (No truncation hiding flavor/color variants) */}
          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={inspectLabel}
            className="group/title text-start w-full rounded-md touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <h3 className="text-[13px] min-[380px]:text-[14px] sm:text-[17px] font-extrabold text-[#0B132B] leading-[1.35] group-hover/title:text-[#0284C7] transition-colors">
              <BidiAutoText text={product.name[lang]} />
            </h3>
          </button>

          {/* Compact Clear Flavor + Weight Line (Zero truncation on narrow phones) */}
          <p className="text-[10.5px] min-[380px]:text-[11px] sm:text-xs font-semibold text-[#475569] leading-snug">
            <BidiAutoText text={product.flavor[lang]} />
            <span aria-hidden="true" className="mx-1 text-[#CBD5E1]">
              •
            </span>
            <BidiNum className="text-[#0B132B]">{product.weight}</BidiNum>
          </p>

          {/* Two Clean Ice-Blue Spec Pills */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-0.5">
            <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2 py-0.5 text-[9.5px] min-[380px]:text-[10px] sm:text-[11px] font-bold text-[#0B132B]">
              <BidiAutoText text={product.proteinOrDose[lang]} />
            </span>
            <span className="inline-flex items-center rounded-full bg-[#E6F4FE] px-2 py-0.5 text-[9.5px] min-[380px]:text-[10px] sm:text-[11px] font-bold text-[#0B132B]">
              <BidiAutoText text={product.servings[lang]} />
            </span>
          </div>
        </div>

        {/* Bottom Price + Circular Eye View Button + Soft Navy WhatsApp CTA */}
        <div className="pt-2 border-t border-[#F1F5F9] space-y-2 sm:space-y-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <BidiNum className="font-display text-[15px] min-[380px]:text-[17px] sm:text-xl font-extrabold text-[#0B132B]">
              {formatPriceMru(product.priceMru, lang)}
            </BidiNum>

            <button
              type="button"
              onClick={() => onInspect(product)}
              aria-label={inspectLabel}
              title={t.catalog.inspectBtn}
              className="inline-flex h-8 w-8 min-[380px]:h-9 min-[380px]:w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] hover:bg-[#F0F9FF] active:scale-95 transition-[border-color,color,background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <Eye className="h-3.5 w-3.5 min-[380px]:h-4 min-[380px]:w-4" aria-hidden="true" />
            </button>
          </div>

          <a
            href={buildWhatsAppOrderUrl(product, lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#0B132B] px-2.5 sm:px-4 py-2 text-[11px] min-[380px]:text-xs sm:text-sm font-bold text-white hover:bg-[#12234A] active:scale-[0.985] transition-[background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="truncate">{t.catalog.orderBtn}</span>
          </a>
        </div>
      </div>
    </article>
  );
};

export const ProductSpotlightCard = memo(ProductSpotlightCardComponent);
