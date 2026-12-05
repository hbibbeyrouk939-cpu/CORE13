import React, { memo } from 'react';
import { Flame } from 'lucide-react';
import {
  BundleOffer,
  COPY,
  Lang,
  buildWhatsAppBundleOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiNum } from './BidiText';

interface BundleOfferCardProps {
  offer: BundleOffer;
  lang: Lang;
  reducedMotion: boolean;
}

const BundleOfferCardComponent: React.FC<BundleOfferCardProps> = ({
  offer,
  lang,
  reducedMotion,
}) => {
  const t = COPY[lang];

  return (
    <article
      aria-label={offer.title[lang]}
      className="core-catalog-card group relative rounded-[22px] sm:rounded-[26px] border border-white/95 ring-1 ring-[#0B132B]/[0.07] bg-white/[0.95] shadow-[0_10px_28px_rgba(11,19,43,0.075)] overflow-hidden"
    >
      <div className="grid grid-cols-12 items-center gap-2 sm:gap-5 px-3 py-3 min-[380px]:px-3.5 min-[380px]:py-3.5 sm:px-6 sm:py-5 lg:px-7 lg:py-6">
        {/* Start Copy & CTA Column (Right in AR RTL, Left in FR LTR) */}
        <div className="col-span-7 flex flex-col justify-between gap-2 sm:gap-3 min-w-0">
          <div className="space-y-1.5 sm:space-y-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#0284C7]/25 bg-[#E0F2FE] px-2.5 sm:px-3 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#0B132B]">
                <Flame
                  className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#EA580C] fill-[#F97316]/30"
                  aria-hidden="true"
                />
                <span>{offer.badge[lang]}</span>
              </span>
            </div>

            <h3 className="text-[15px] min-[380px]:text-[16.5px] sm:text-[22px] lg:text-[25px] font-extrabold text-[#0B132B] leading-[1.24]">
              <BidiAutoText text={offer.title[lang]} />
            </h3>

            <p className="text-[11px] min-[380px]:text-[12px] sm:text-[14.5px] font-medium text-[#334155] leading-[1.46] max-w-md">
              <BidiAutoText text={offer.subtitle[lang]} />
            </p>
          </div>

          <div className="space-y-2 sm:space-y-2.5 pt-0.5">
            <div>
              <BidiNum className="font-display text-[17.5px] min-[380px]:text-[19.5px] sm:text-[25px] font-extrabold text-[#0B132B]">
                {formatPriceMru(offer.priceMru, lang)}
              </BidiNum>
            </div>

            <a
              href={buildWhatsAppBundleOrderUrl(offer, lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] min-[380px]:min-h-[40px] sm:min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-3 sm:px-5 py-1.5 text-[11px] min-[380px]:text-xs sm:text-sm font-bold text-white shadow-[0_6px_16px_rgba(8,21,44,0.24)] hover:brightness-110 active:scale-[0.985] transition-[filter,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#7DD3FC]" />
              <span className="truncate">{t.catalog.orderBtn}</span>
            </a>
          </div>
        </div>

        {/* End Composite Product Stage (Left in AR RTL, Right in FR LTR) */}
        <div className="col-span-5 relative h-[142px] min-[380px]:h-[160px] sm:h-[210px] lg:h-[240px] w-full flex items-center justify-center rounded-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background:
                'radial-gradient(ellipse 78% 70% at 50% 56%, rgba(224, 242, 254, 0.56) 0%, rgba(248, 250, 252, 0.32) 58%, rgba(255, 255, 255, 0) 84%)',
            }}
          />

          {/* Grounded Composite Image Seated Directly ON Contact Shadow (exact 4.5% bottom margin) */}
          <div
            className={`relative w-full max-w-[168px] min-[380px]:max-w-[192px] sm:max-w-[260px] lg:max-w-[295px] aspect-[1400/1180] max-h-full flex items-center justify-center ${
              reducedMotion ? '' : 'core-catalog-tub-grounded'
            }`}
          >
            <div
              aria-hidden="true"
              style={{ bottom: 'calc(4.5% - 3px)' }}
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-0 h-[12px] sm:h-[15px] w-[78%] rounded-full product-grounded-shadow"
            />
            <SafeImage
              src={offer.image}
              alt={offer.title[lang]}
              width={offer.naturalWidth}
              height={offer.naturalHeight}
              loading="eager"
              decoding="async"
              fallbackLabel={offer.title[lang]}
              containerClassName="relative z-10 h-full w-full flex items-center justify-center"
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </article>
  );
};

export const BundleOfferCard = memo(BundleOfferCardComponent);
