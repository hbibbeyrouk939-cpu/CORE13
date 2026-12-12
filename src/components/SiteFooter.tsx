import React from 'react';
import { Globe, Sparkles, Truck } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { CoreLogo, SnapchatIcon, WhatsAppIcon } from './BrandAssets';
import { BidiAutoText } from './BidiText';
import { NavTarget } from './MobileMenu';

interface SiteFooterProps {
  lang: Lang;
  onNavigateTarget: (target: NavTarget) => void;
  onToggleLang: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  lang,
  onNavigateTarget,
  onToggleLang,
}) => {
  const t = COPY[lang];
  const isAr = lang === 'ar';

  const quickLinks: { target: NavTarget; label: string; isCoach?: boolean }[] = [
    { target: 'catalog', label: t.nav.catalog },
    { target: 'coach', label: t.nav.coach, isCoach: true },
    { target: 'why-protein', label: t.nav.whyProtein },
    { target: 'why-creatine', label: t.nav.whyCreatine },
    { target: 'trust-delivery', label: t.nav.delivery },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#060B16] text-white border-t border-white/10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/45 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand & Delivery Promise */}
          <div className="md:col-span-5 space-y-3.5">
            <button
              type="button"
              onClick={() => onNavigateTarget('hero')}
              aria-label={t.nav.homeLabel}
              className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <CoreLogo className="h-7 sm:h-8" color="white" showSubtitle decorative />
            </button>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
              <BidiAutoText text={t.footer.sub} />
            </p>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] border border-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-sky-200">
              <Truck className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>
                {isAr
                  ? 'توصيل مجاني في نواكشوط ومختلف الولايات'
                  : 'Livraison gratuite à Nouakchott & régions'}
              </span>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-sky-300">
              {isAr ? 'تصفّح الموقع' : 'NAVIGATION'}
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-sm font-bold">
              {quickLinks.map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => onNavigateTarget(item.target)}
                    className={`min-h-[36px] inline-flex items-center gap-1.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-md ${
                      item.isCoach
                        ? 'text-sky-300 hover:text-sky-200'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.isCoach ? (
                      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & Language */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] font-extrabold tracking-[0.14em] uppercase text-sky-300">
              {t.footer.followUs}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={BRAND_LINKS.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.whatsappLabel}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-4 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500 hover:text-[#060B16] transition-colors touch-manipulation"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp</span>
              </a>

              <a
                href={BRAND_LINKS.snapchatUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.snapchatLabel}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-full bg-[#FFFC00]/10 border border-[#FFFC00]/30 px-4 text-xs font-extrabold text-[#FFFC00] hover:bg-[#FFFC00] hover:text-[#060B16] transition-colors touch-manipulation"
              >
                <SnapchatIcon className="h-4 w-4 shrink-0" />
                <span>Snapchat</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 text-xs font-bold text-slate-200 hover:bg-white/[0.1] hover:text-white transition-colors touch-manipulation"
            >
              <Globe className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
              <span>{t.footer.switchLang}</span>
            </button>
          </div>
        </div>

        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>
            <BidiAutoText text={t.footer.rights} />
          </p>
          <span className="font-bold tracking-wider text-slate-500">
            CORE | BUILD A STRONGER YOU
          </span>
        </div>
      </div>
    </footer>
  );
};
