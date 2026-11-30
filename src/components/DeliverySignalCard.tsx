import React from 'react';
import { MapPin, Truck } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { WhatsAppIcon } from './BrandAssets';

interface DeliverySignalCardProps {
  lang: Lang;
}

export const DeliverySignalCard: React.FC<DeliverySignalCardProps> = ({ lang }) => {
  const t = COPY[lang].trust.deliveryCard;

  return (
    <div className="h-full rounded-3xl border border-sky-300/20 bg-[#050D20]/65 backdrop-blur-md p-6 sm:p-7 text-white flex flex-col justify-between gap-6 text-center">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-bold text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>{t.status}</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold leading-snug [text-wrap:balance]">
          <span className="block text-white">{t.titleLine1}</span>
          <span className="block text-sky-300 mt-0.5">{t.titleLine2}</span>
        </h3>

        <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-sm mx-auto">
          {t.desc}
        </p>
      </div>

      {/* Frameless Clean Delivery Route: Truck oriented toward sky-blue MapPin + 'موقعك' */}
      <div className="flex items-center justify-between gap-3 px-2 py-2 text-xs font-bold">
        <span className="inline-flex items-center gap-2 text-white shrink-0">
          <Truck
            className={`h-5 w-5 text-sky-400 shrink-0 ${lang === 'ar' ? '-scale-x-100' : ''}`}
            aria-hidden="true"
          />
          <span className="font-display tracking-wider">{t.origin}</span>
        </span>

        <span
          className="flex-1 border-t border-dashed border-sky-400/45"
          aria-hidden="true"
        />

        <span className="inline-flex items-center gap-1.5 text-sky-300 shrink-0">
          <MapPin className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span>{t.destination}</span>
        </span>
      </div>

      <a
        href={BRAND_LINKS.whatsappBase}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#050D20] hover:bg-emerald-400 active:scale-[0.985] transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D20]"
      >
        <WhatsAppIcon className="h-4 w-4 shrink-0" />
        <span>{t.cta}</span>
      </a>
    </div>
  );
};
