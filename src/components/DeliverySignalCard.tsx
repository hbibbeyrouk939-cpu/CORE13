import React from 'react';
import { Truck } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { WhatsAppIcon } from './BrandAssets';

interface DeliverySignalCardProps {
  lang: Lang;
}

export const DeliverySignalCard: React.FC<DeliverySignalCardProps> = ({ lang }) => {
  const card = COPY[lang].trust.deliveryCard;

  return (
    <div className="rounded-3xl bg-[#0B132B] text-white border border-white/10 p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>{card.status}</span>
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold leading-snug">{card.title}</h3>
        <p className="text-sm text-white/80 leading-relaxed">{card.desc}</p>
      </div>

      {/* Abstract Route Signal (Replaces inaccurate geographic map) */}
      <div
        aria-hidden="true"
        className="rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-4 flex items-center gap-3"
      >
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 text-sky-300">
          <Truck className="h-5 w-5" />
        </div>
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-bold tracking-wider uppercase text-white/85 shrink-0">
            {card.origin}
          </span>
          <div className="flex-1 border-t border-dashed border-sky-400/55" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-400/20 shrink-0" />
          <span className="text-[11px] font-bold text-sky-200 shrink-0">{card.destination}</span>
        </div>
      </div>

      <a
        href={BRAND_LINKS.whatsappBase}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#060D1F] hover:bg-emerald-400 transition-colors"
      >
        <WhatsAppIcon className="h-4 w-4" />
        <span>{card.cta}</span>
      </a>
    </div>
  );
};
