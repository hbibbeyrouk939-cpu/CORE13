import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Globe, MapPin, MessageCircle, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { CoreLogo, SnapchatIcon, WhatsAppIcon } from './BrandAssets';
import { DeliverySignalCard } from './DeliverySignalCard';
import { BidiAutoText, BidiLtr } from './BidiText';

interface TrustDeliveryViewProps {
  lang: Lang;
  disableEscape?: boolean;
  onBackToStore: () => void;
  onNavigateHero: () => void;
  onToggleLang: () => void;
}

const TRUST_PILLAR_ICONS = [ShieldCheck, PackageCheck, MessageCircle] as const;

export const TrustDeliveryView: React.FC<TrustDeliveryViewProps> = ({
  lang,
  disableEscape = false,
  onBackToStore,
  onNavigateHero,
  onToggleLang,
}) => {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  useEffect(() => {
    if (disableEscape) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBackToStore();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableEscape, onBackToStore]);

  return (
    <div className="min-h-screen bg-[#050D20] text-white flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081120]/75 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3 min-[360px]:px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <button type="button" onClick={onBackToStore} className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-white/[0.06] px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-white hover:bg-white/[0.14] hover:border-sky-300/45 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]">
            <BackArrow className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
            <span>{t.nav.backToStore}</span>
          </button>
          <button type="button" onClick={onNavigateHero} aria-label={t.nav.homeLabel} className="inline-flex items-center min-h-[44px] shrink-0 touch-manipulation rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]">
            <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
          </button>
          <button type="button" onClick={onToggleLang} aria-label={t.nav.switchLang} className="min-h-[40px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#081120]/35 px-2.5 min-[360px]:px-3.5 text-xs font-bold text-white hover:bg-white hover:text-[#081120] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]">
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
          </button>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section id="trust-delivery" className="relative overflow-hidden py-14 sm:py-20 bg-[#050D20] text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <img src="/images/supplements-shelf.webp" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-center opacity-[0.34] contrast-110 scale-105" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.58) 20%, rgba(11,27,58,0.54) 52%, rgba(5,13,32,0.62) 82%, #050D20 98%)' }} />
          </div>
          <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-9">
            <div className="max-w-2xl space-y-2.5 text-center lg:text-start mx-auto lg:mx-0">
              <p className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-bold tracking-[0.14em] text-sky-300 uppercase">
                <span aria-hidden="true" className="h-px w-5 bg-sky-400/70" />
                <span>{t.trust.eyebrow}</span>
                <span aria-hidden="true" className="lg:hidden h-px w-5 bg-sky-400/70" />
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight [text-wrap:balance]">
                <span className="block text-white">{t.trust.titleLine1}</span>
                <span className="block text-sky-300 mt-1">{t.trust.titleLine2}</span>
              </h1>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl mx-auto lg:mx-0">{t.trust.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {t.trust.pillars.map((pillar, idx) => {
                  const PillarIcon = TRUST_PILLAR_ICONS[idx] ?? ShieldCheck;
                  return (
                    <div key={pillar.index} className="group relative overflow-hidden rounded-3xl border border-sky-300/25 bg-[#050D20]/45 backdrop-blur-sm p-5 flex flex-col justify-between gap-5 transition-colors duration-200 hover:border-sky-300/45">
                      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/55 to-transparent" />
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/15 border border-sky-300/25 text-sky-300">
                          <PillarIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span dir="ltr" className="font-display text-2xl font-extrabold text-sky-300/25 tabular-nums select-none">{pillar.index}</span>
                      </div>
                      <div className="space-y-1.5">
                        <h2 className="text-base font-extrabold text-white leading-snug">{pillar.title}</h2>
                        <p className="text-xs sm:text-sm text-white/75 leading-relaxed"><BidiAutoText text={pillar.desc} /></p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hidden lg:block lg:col-span-5">
                <DeliverySignalCard lang={lang} />
              </div>
            </div>
          </div>
        </section>
        <section className="relative overflow-hidden bg-[#050D20] text-white pt-10 sm:pt-14 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
          <div aria-hidden="true" className="lg:hidden pointer-events-none absolute inset-0 overflow-hidden">
            <img src="/images/delivery-handover.webp" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-center opacity-[0.22] scale-105" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.68) 26%, rgba(11,27,58,0.62) 58%, #050D20 96%)' }} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20" />
          <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 space-y-10">
            <div className="lg:hidden space-y-4 pb-8 border-b border-white/15 text-center">
              <div className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400/15 border border-emerald-400/25 px-3.5 py-1 text-[11px] font-bold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <span>{t.trust.deliveryCard.status}</span>
              </div>
              <h2 className="text-2xl font-extrabold leading-snug [text-wrap:balance]">
                <span className="block text-white">{t.trust.deliveryCard.titleLine1}</span>
                <span className="block text-sky-300 mt-1"><BidiAutoText text={t.trust.deliveryCard.titleLine2} /></span>
              </h2>
              <p className="text-sm text-white/80 leading-relaxed max-w-md mx-auto">{t.trust.deliveryCard.desc}</p>
              <div className="max-w-xs mx-auto pt-2 flex items-center justify-between gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-2 text-white shrink-0">
                  <Truck className={`h-5 w-5 text-sky-400 shrink-0 ${isRtl ? '-scale-x-100' : ''}`} aria-hidden="true" />
                  <BidiLtr className="font-display tracking-wider">{t.trust.deliveryCard.origin}</BidiLtr>
                </span>
                <span className="flex-1 border-t border-dashed border-sky-400/45" aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 text-sky-300 shrink-0">
                  <MapPin className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                  <span>{t.trust.deliveryCard.destination}</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-5">
              <CoreLogo className="h-9 sm:h-10" color="white" showSubtitle ariaLabel="CORE" />
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-snug pt-1 [text-wrap:balance]">
                <span className="block text-white">{t.footer.headlineLine1}</span>
                <span className="block text-sky-300 mt-1">{t.footer.headlineLine2}</span>
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-lg leading-relaxed"><BidiAutoText text={t.footer.sub} /></p>
              <div className="flex items-center justify-center gap-5 pt-2">
                <a href={BRAND_LINKS.whatsappBase} target="_blank" rel="noopener noreferrer" aria-label={t.footer.whatsappLabel} title={t.footer.whatsappLabel} className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D20]">
                  <WhatsAppIcon className="h-7 w-7" />
                </a>
                <a href={BRAND_LINKS.snapchatUrl} target="_blank" rel="noopener noreferrer" aria-label={t.footer.snapchatLabel} title={t.footer.snapchatLabel} className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#FFFC00]/35 bg-[#FFFC00]/15 text-[#FFFC00] hover:bg-[#FFFC00] hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050D20]">
                  <SnapchatIcon className="h-7 w-7" />
                </a>
              </div>
            </div>
            <div className="pt-6 border-t border-white/10 flex flex-col items-center gap-4">
              <button type="button" onClick={onBackToStore} className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-5 text-xs font-bold text-white hover:bg-white/[0.14] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]">
                <BackArrow className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{t.nav.backToStore}</span>
              </button>
              <p className="text-center text-xs text-white/65"><BidiAutoText text={t.footer.rights} /></p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
