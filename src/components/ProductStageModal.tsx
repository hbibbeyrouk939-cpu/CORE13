import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Clock, Copy, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatPriceMru,
  isProductVisible,
} from '../data/storeData';
import {
  EASE_EDITORIAL,
  MOTION_TIMING,
  MOTION_TRANSITIONS,
  imageCrossfade,
  productFloat,
} from '../motion/MotionPresets';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { CountUpMetric } from './CountUpMetric';

interface ProductStageModalProps {
  product: Product | null;
  lang: Lang;
  reducedMotion: boolean;
  isMobile: boolean;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const ProductStageModal: React.FC<ProductStageModalProps> = ({
  product,
  lang,
  reducedMotion,
  isMobile,
  onClose,
}) => {
  const t = COPY[lang];
  const activeProduct = product && isProductVisible(product) ? product : null;

  const [imageMode, setImageMode] = useState<'studio' | 'real'>('studio');
  const [orderTriggered, setOrderTriggered] = useState(false);
  const [copied, setCopied] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    setImageMode('studio');
    setOrderTriggered(false);
    setCopied(false);
  }, [activeProduct?.id]);

  useEffect(() => {
    if (!activeProduct) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null && !el.hasAttribute('aria-hidden'));
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [activeProduct]);

  const handleCopyFallback = async () => {
    if (!activeProduct) return;
    const text = buildWhatsAppOrderMessage(activeProduct, lang);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2600);
  };

  // One-shot macro bars (keyed strictly by product id so Studio/Real toggle never re-animates them)
  const renderMacroBars = () => {
    if (!activeProduct) return null;
    return (
      <div key={activeProduct.id} className="w-full space-y-2.5">
        {activeProduct.macros.map((m, idx) => (
          <div key={idx}>
            <div className="flex justify-between text-xs font-bold mb-1">
              <span className="text-[#57554F]">{m.label[lang]}</span>
              <span dir="ltr" className="tabular-nums text-[#0B132B]">
                <CountUpMetric value={m.value} reducedMotion={reducedMotion} durationMs={700} />
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-black/[0.08] overflow-hidden">
              <motion.div
                initial={reducedMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: m.percent / 100 }}
                transition={
                  reducedMotion
                    ? MOTION_TRANSITIONS.instant
                    : {
                        duration: MOTION_TIMING.macroBars,
                        delay: 0.06 + idx * 0.05,
                        ease: EASE_EDITORIAL,
                      }
                }
                style={{
                  transformOrigin: lang === 'ar' ? 'right' : 'left',
                  backgroundColor: activeProduct.accentHex,
                }}
                className="h-full w-full rounded-full"
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  // MOTION-04: Shared element transition only on desktop where aspect proportions align, disabled in reducedMotion
  const sharedModalLayoutId =
    !reducedMotion && !isMobile && activeProduct ? `product-stage-${activeProduct.id}` : undefined;

  return (
    <AnimatePresence>
      {activeProduct && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stage-modal-title"
          aria-describedby="stage-modal-desc"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : { duration: 0.2 }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060D1F]/80 sm:p-5 backdrop-blur-md"
        >
          {/* Concise Modal Transition (260ms, strictly within 220–360ms) */}
          <motion.div
            ref={dialogRef}
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? false : { opacity: 0, y: isMobile ? 28 : 16, scale: isMobile ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: isMobile ? 20 : 12, scale: isMobile ? 1 : 0.99 }}
            transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.modal}
            className="relative w-full max-w-4xl rounded-t-3xl sm:rounded-3xl bg-[#F7F6F2] text-[#141413] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
          >
            {/* Mobile Drag Handle + Header Bar */}
            <div className="shrink-0 border-b border-black/10 bg-white/95 backdrop-blur px-4 sm:px-6 pt-2.5 pb-2.5 sm:py-3">
              <div
                aria-hidden="true"
                className="sm:hidden mx-auto mb-2 h-1.5 w-11 rounded-full bg-[#0B132B]/20"
              />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0B132B] min-w-0">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.catalog.inStock}</span>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label={t.modal.close}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/15 bg-white text-[#0B132B] hover:bg-[#0B132B] hover:text-white transition-colors duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Live Region for Copy Status Announcement */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {copied ? t.modal.copiedMessage : ''}
            </div>

            {/* Scrollable Body */}
            <div className="relative flex-1 overflow-y-auto overscroll-contain stage-scroll grid grid-cols-1 md:grid-cols-12">
              {/* Visual Stage */}
              <div className="md:col-span-5 relative bg-gradient-to-b from-[#FFFFFF] to-[#F3F1EA] px-4 py-3.5 sm:p-6 flex flex-col items-center justify-between border-b md:border-b-0 md:border-e border-black/10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    background: `radial-gradient(circle at 50% 42%, ${activeProduct.accentHex}22 0%, transparent 68%)`,
                  }}
                />

                {/* Segmented Studio / Lifestyle Control (L4 feedback: 160ms, >= 44px) */}
                <div
                  role="group"
                  aria-label={t.modal.viewToggleLabel}
                  className="relative z-10 inline-flex rounded-full bg-[#F7F6F2] p-1 border border-black/10"
                >
                  {(['studio', 'real'] as const).map((mode) => {
                    const active = imageMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setImageMode(mode)}
                        className={`relative min-h-[44px] px-4 py-2 rounded-full text-xs font-bold transition-colors duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 ${
                          active ? 'text-white' : 'text-[#57554F] hover:text-[#0B132B]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId={reducedMotion ? undefined : 'stage-segmented-pill'}
                            transition={
                              reducedMotion
                                ? MOTION_TRANSITIONS.instant
                                : MOTION_TRANSITIONS.ctaFeedback
                            }
                            className="absolute inset-0 rounded-full bg-[#0B132B]"
                          />
                        )}
                        <span className="relative z-10">
                          {mode === 'studio' ? t.modal.studioView : t.modal.realView}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Short Crossfade Image Stage (Verified dimensions: cutout natural / lifestyle 563x1000) */}
                <div className="relative z-10 my-3 sm:my-5 flex h-40 sm:h-52 md:h-64 w-full items-center justify-center overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    {imageMode === 'studio' ? (
                      <motion.div
                        key="studio"
                        layoutId={sharedModalLayoutId}
                        variants={imageCrossfade(reducedMotion)}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="relative h-full w-full flex items-center justify-center"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-4 sm:h-5 w-32 sm:w-40 rounded-full product-contact-shadow"
                        />
                        <motion.div
                          animate={productFloat(reducedMotion)}
                          className="h-full w-full flex items-center justify-center"
                        >
                        <SafeImage
                          src={activeProduct.image}
                          alt={activeProduct.name[lang]}
                          width={activeProduct.assetConstraints.naturalWidth}
                          height={activeProduct.assetConstraints.naturalHeight}
                          maxDisplayWidth={activeProduct.assetConstraints.maxDisplayWidth}
                          maxDisplayHeight={activeProduct.assetConstraints.maxDisplayHeight}
                          loading="lazy"
                          decoding="async"
                          fallbackLabel={activeProduct.name[lang]}
                          containerClassName="h-full w-full max-h-36 sm:max-h-48 md:max-h-60 flex items-center justify-center"
                          className="h-full max-h-full max-w-full w-auto object-contain"
                        />
                        </motion.div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="real"
                        variants={imageCrossfade(reducedMotion)}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="h-full w-full"
                      >
                        <SafeImage
                          src={activeProduct.lifestyleImage}
                          alt={`${activeProduct.name[lang]} — ${t.modal.realView}`}
                          width={563}
                          height={1000}
                          loading="lazy"
                          decoding="async"
                          fallbackLabel={activeProduct.name[lang]}
                          containerClassName="h-full w-full overflow-hidden rounded-2xl shadow-md"
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Desktop Macro Bars */}
                <div className="hidden md:block relative z-10 w-full pt-2">
                  {renderMacroBars()}
                </div>
              </div>

              {/* Structured Info Column (1 -> 7) */}
              <div className="md:col-span-7 px-4 pt-4 pb-6 sm:p-7 space-y-4 min-w-0">
                <div>
                  <p className="text-xs font-bold text-[#57554F]">
                    {activeProduct.flavor[lang]} • <span dir="ltr">{activeProduct.weight}</span>
                  </p>
                  <h2
                    id="stage-modal-title"
                    className="mt-1 text-xl sm:text-2xl font-extrabold text-[#0B132B] leading-tight [text-wrap:balance]"
                  >
                    {activeProduct.name[lang]}
                  </h2>
                  <p id="stage-modal-desc" className="mt-1 text-xs sm:text-sm text-[#57554F]">
                    {activeProduct.subtitle[lang]}
                  </p>
                </div>

                {/* Price & Direct WhatsApp CTA (Zero setTimeout, L4 feedback: 160ms) */}
                <div className="rounded-2xl bg-white p-4 border border-black/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div
                      dir="ltr"
                      className="font-display text-2xl sm:text-3xl font-bold text-[#0B132B] tabular-nums"
                    >
                      {formatPriceMru(activeProduct.priceMru, lang)}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#57554F]">
                      <Truck className="h-3.5 w-3.5 text-[#0B132B] shrink-0" aria-hidden="true" />
                      <span>{t.modal.availabilityNote}</span>
                    </span>
                  </div>

                  <div className="hidden sm:flex flex-wrap gap-2.5">
                    <a
                      href={buildWhatsAppOrderUrl(activeProduct, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOrderTriggered(true)}
                      className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-[#060D1F] hover:bg-emerald-400 active:scale-[0.985] transition duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                    >
                      <WhatsAppIcon className="h-5 w-5 shrink-0" />
                      <span>{orderTriggered ? t.modal.ctaOpened : t.modal.ctaOrder}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyFallback}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-black/15 bg-[#F7F6F2] px-4 py-2.5 text-xs font-bold text-[#0B132B] hover:bg-[#EAE7DF] active:scale-[0.985] transition duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{copied ? t.modal.copiedMessage : t.modal.copyMessage}</span>
                    </button>
                  </div>
                </div>

                {/* Mobile Macro Bars */}
                <div className="md:hidden rounded-2xl bg-white p-4 border border-black/5">
                  {renderMacroBars()}
                </div>

                {/* Short Metrics */}
                <div className="flex flex-wrap gap-2">
                  {activeProduct.pills[lang].map((pill, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-white border border-black/10 px-3 py-1 text-xs font-bold text-[#0B132B]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Ingredients */}
                <div className="rounded-2xl bg-white p-4 border border-black/5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B132B] mb-2">
                    <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.modal.ingredientsTitle}</span>
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#141413]/85">
                    {activeProduct.ingredients[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Safe Benefits */}
                <div className="rounded-2xl bg-white p-4 border border-black/5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#0B132B] mb-2">
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.modal.benefitsTitle}</span>
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#141413]/85">
                    {activeProduct.benefits[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0B132B] shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Usage */}
                <div className="flex items-start gap-2.5 rounded-2xl bg-[#0B132B]/[0.06] p-3.5 text-xs sm:text-sm text-[#0B132B]">
                  <Clock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold">{t.modal.usageTitle}: </span>
                    <span>{activeProduct.usage[lang]}</span>
                  </div>
                </div>

                {/* Health Disclaimer */}
                <div className="flex items-start gap-2 rounded-2xl border border-black/10 bg-white/70 p-3 text-[11px] leading-relaxed text-[#57554F]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#0B132B]/70" aria-hidden="true" />
                  <p>{t.modal.disclaimer}</p>
                </div>
              </div>
            </div>

            {/* Mobile Sticky Bottom CTA (L4 feedback: 160ms, safe-area aware, zero setTimeout) */}
            <div className="sm:hidden shrink-0 border-t border-black/10 bg-white px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] flex items-center gap-2 shadow-[0_-6px_18px_rgba(6,13,31,0.06)]">
              <a
                href={buildWhatsAppOrderUrl(activeProduct, lang)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOrderTriggered(true)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#060D1F] active:scale-[0.985] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {orderTriggered ? t.modal.ctaOpened : t.modal.ctaOrder}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyFallback}
                aria-label={copied ? t.modal.copiedMessage : t.modal.copyMessage}
                className="min-h-[48px] min-w-[48px] shrink-0 inline-flex items-center justify-center rounded-full border border-black/15 bg-[#F7F6F2] text-[#0B132B] active:scale-[0.97] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
