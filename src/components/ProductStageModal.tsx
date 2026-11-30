import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Clock, Copy, ShieldCheck, Sparkles, Truck } from 'lucide-react';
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
  MOTION_TRANSITIONS,
} from '../motion/MotionPresets';
import { CoreLogo, WhatsAppIcon } from './BrandAssets';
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

const RING_RADIUS = 30;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function unlockDocumentScroll() {
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('touch-action');
  document.documentElement.style.removeProperty('overflow');
}

export const ProductStageModal: React.FC<ProductStageModalProps> = ({
  product,
  lang,
  reducedMotion,
  isMobile,
  onClose,
}) => {
  const t = COPY[lang];
  const activeProduct = product && isProductVisible(product) ? product : null;
  const activeProductId = activeProduct?.id ?? null;

  const [orderTriggered, setOrderTriggered] = useState(false);
  const [copied, setCopied] = useState(false);

  // Interactive top-handle drag-to-dismiss + tap-to-dismiss state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const dragMovedRef = useRef<boolean>(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const handleBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    setOrderTriggered(false);
    setCopied(false);
    setDragY(0);
    setIsDragging(false);
    dragStartYRef.current = null;
  }, [activeProductId]);

  useEffect(() => {
    if (!activeProductId) {
      unlockDocumentScroll();
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      handleBtnRef.current?.focus({ preventScroll: true });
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
      unlockDocumentScroll();
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current && document.body.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [activeProductId]);

  // Pointer handlers for top handle bar: smooth downward drag follows finger, tap closes instantly
  const handleBarPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartYRef.current = e.clientY;
    dragStartTimeRef.current = performance.now();
    dragMovedRef.current = false;
    setIsDragging(true);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartYRef.current === null) return;
    const delta = e.clientY - dragStartYRef.current;
    if (Math.abs(delta) > 6) {
      dragMovedRef.current = true;
    }
    setDragY(Math.max(0, delta));
  };

  const finishHandleDrag = (e: React.PointerEvent<HTMLButtonElement>, cancelled = false) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    dragStartYRef.current = null;
    setIsDragging(false);

    if (cancelled) {
      setDragY(0);
      return;
    }

    // Close on clean tap (<8px movement) OR downward drag (>70px or brisk flick)
    if (!dragMovedRef.current || delta >= 70 || (delta >= 28 && velocity > 0.42)) {
      setDragY(0);
      onCloseRef.current();
    } else {
      setDragY(0);
    }
  };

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

  // Horizontal row of 3 crisp circular SVG gauges (replaces linear bars)
  const renderCircularStats = () => {
    if (!activeProduct) return null;
    const gradId = `core-stat-ring-${activeProduct.id}`;

    return (
      <div
        key={activeProduct.id}
        className="core-glass-tile rounded-3xl px-3 py-4 sm:p-5 grid grid-cols-3 gap-2 sm:gap-4 items-start"
      >
        {activeProduct.macros.map((m, idx) => {
          const pct = Math.min(100, Math.max(8, m.percent));
          const targetOffset = RING_CIRCUMFERENCE * (1 - pct / 100);
          return (
            <div key={idx} className="flex flex-col items-center text-center gap-2">
              <div className="relative h-[74px] w-[74px] sm:h-[82px] sm:w-[82px] flex items-center justify-center">
                <svg
                  viewBox="0 0 76 76"
                  className="h-full w-full -rotate-90"
                  aria-hidden="true"
                >
                  {idx === 0 && (
                    <defs>
                      <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#BAE6FD" />
                      </linearGradient>
                    </defs>
                  )}
                  <circle
                    cx="38"
                    cy="38"
                    r={RING_RADIUS}
                    fill="none"
                    stroke="rgba(186, 230, 253, 0.14)"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="38"
                    cy="38"
                    r={RING_RADIUS}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    initial={
                      reducedMotion
                        ? { strokeDashoffset: targetOffset }
                        : { strokeDashoffset: RING_CIRCUMFERENCE }
                    }
                    animate={{ strokeDashoffset: targetOffset }}
                    transition={
                      reducedMotion
                        ? MOTION_TRANSITIONS.instant
                        : {
                            duration: 0.65,
                            delay: 0.08 + idx * 0.08,
                            ease: EASE_EDITORIAL,
                          }
                    }
                  />
                </svg>

                <span
                  dir="ltr"
                  className="absolute inset-0 flex items-center justify-center font-display text-sm sm:text-base font-extrabold text-sky-100 tabular-nums px-1"
                >
                  <CountUpMetric value={m.value} reducedMotion={reducedMotion} durationMs={680} />
                </span>
              </div>

              <span className="text-[11px] sm:text-xs font-semibold text-sky-200/85 leading-tight max-w-[92px]">
                {m.label[lang]}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <AnimatePresence onExitComplete={unlockDocumentScroll}>
      {activeProduct && (
        <motion.div
          key={`product-modal-${activeProduct.id}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="stage-modal-title"
          aria-describedby="stage-modal-desc"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: Math.max(0.25, 1 - dragY / 380) }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : { duration: 0.18 }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#040915]/70 sm:p-5 backdrop-blur-md"
        >
          {/* Smoked Crystal Frosted Glass Modal Panel */}
          <motion.div
            ref={dialogRef}
            onClick={(e) => e.stopPropagation()}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: isMobile ? 28 : 16, scale: isMobile ? 1 : 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: isMobile ? 24 : 12, scale: isMobile ? 1 : 0.99 }
            }
            transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.modal}
            style={{
              transform: dragY > 0 ? `translate3d(0, ${dragY}px, 0)` : undefined,
              transition: isDragging
                ? 'none'
                : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="core-glass-shell relative w-full max-w-4xl rounded-t-[2rem] sm:rounded-[2rem] border border-white/15 text-sky-100 overflow-hidden max-h-[92dvh] flex flex-col"
          >
            {/* Interactive Top Handle Bar (Tap OR Drag Downward to Close — Zero X Button) + Centered CORE Logo */}
            <div className="shrink-0 border-b border-white/10 bg-white/[0.03] px-4 sm:px-6 pb-3.5 flex flex-col items-center">
              <button
                ref={handleBtnRef}
                type="button"
                aria-label={t.modal.close}
                onPointerDown={handleBarPointerDown}
                onPointerMove={handleBarPointerMove}
                onPointerUp={(e) => finishHandleDrag(e, false)}
                onPointerCancel={(e) => finishHandleDrag(e, true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onCloseRef.current();
                  }
                }}
                className="group w-full max-w-[200px] min-h-[34px] pt-2.5 pb-1.5 flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70 rounded-full"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    isDragging
                      ? 'w-16 bg-sky-300'
                      : 'w-14 bg-sky-200/45 group-hover:w-16 group-hover:bg-sky-200/80'
                  }`}
                />
              </button>

              <div className="pt-0.5 flex items-center justify-center">
                <CoreLogo className="h-5 sm:h-6 opacity-95" color="white" decorative />
              </div>
            </div>

            {/* Live Region for Copy Status Announcement */}
            <div aria-live="polite" aria-atomic="true" className="sr-only">
              {copied ? t.modal.copiedMessage : ''}
            </div>

            {/* Scrollable Frosted Glass Body */}
            <div className="relative flex-1 overflow-y-auto overscroll-contain stage-scroll-dark grid grid-cols-1 md:grid-cols-12">
              {/* Calm Airy Product Stage (No Studio/Real buttons — pure space & light) */}
              <div className="md:col-span-5 relative px-4 py-6 sm:p-7 flex flex-col items-center justify-center gap-6 border-b md:border-b-0 md:border-e border-white/10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.17) 0%, rgba(14, 38, 78, 0.08) 52%, transparent 78%)',
                  }}
                />

                <div className="relative z-10 flex h-44 sm:h-56 md:h-64 w-full items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 h-5 w-36 sm:w-44 rounded-full product-contact-shadow-dark opacity-80"
                  />
                  <div
                    className={`h-full w-full flex items-center justify-center ${
                      reducedMotion ? '' : 'product-float-css'
                    }`}
                  >
                    <SafeImage
                      src={activeProduct.image}
                      alt={activeProduct.name[lang]}
                      width={activeProduct.assetConstraints.naturalWidth}
                      height={activeProduct.assetConstraints.naturalHeight}
                      maxDisplayWidth={activeProduct.assetConstraints.maxDisplayWidth}
                      maxDisplayHeight={activeProduct.assetConstraints.maxDisplayHeight}
                      loading="eager"
                      decoding="async"
                      darkSkeleton
                      fallbackLabel={activeProduct.name[lang]}
                      containerClassName="h-full w-full max-h-40 sm:max-h-52 md:max-h-60 flex items-center justify-center"
                      className="h-full max-h-full max-w-full w-auto object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]"
                    />
                  </div>
                </div>

                {/* Desktop Horizontal Circular Stats */}
                <div className="hidden md:block relative z-10 w-full">
                  {renderCircularStats()}
                </div>
              </div>

              {/* Frosted Glass Detail Tiles Column (Luminous Light Sky-Blue Typography) */}
              <div className="md:col-span-7 px-4 pt-5 pb-6 sm:p-7 space-y-4 min-w-0">
                <div>
                  <p className="text-xs font-bold text-sky-300/80">
                    {activeProduct.flavor[lang]} • <span dir="ltr">{activeProduct.weight}</span>
                  </p>
                  <h2
                    id="stage-modal-title"
                    className="mt-1 text-xl sm:text-2xl font-extrabold text-sky-200 leading-tight [text-wrap:balance]"
                  >
                    {activeProduct.name[lang]}
                  </h2>
                  <p id="stage-modal-desc" className="mt-1 text-xs sm:text-sm text-sky-100/75">
                    {activeProduct.subtitle[lang]}
                  </p>
                </div>

                {/* Frosted Price & Cohesive Blue WhatsApp CTA */}
                <div className="core-glass-tile rounded-3xl p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div
                      dir="ltr"
                      className="font-display text-2xl sm:text-3xl font-extrabold text-sky-200 tabular-nums"
                    >
                      {formatPriceMru(activeProduct.priceMru, lang)}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200/80">
                      <Truck className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                      <span>{t.modal.availabilityNote}</span>
                    </span>
                  </div>

                  <div className="hidden sm:flex flex-wrap gap-2.5">
                    <a
                      href={buildWhatsAppOrderUrl(activeProduct, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOrderTriggered(true)}
                      className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0C2A5A] via-[#154587] to-[#0284C7] border border-sky-300/35 px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(2,132,199,0.28)] hover:brightness-110 active:scale-[0.985] transition duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
                    >
                      <WhatsAppIcon className="h-5 w-5 text-sky-200 shrink-0" />
                      <span>{orderTriggered ? t.modal.ctaOpened : t.modal.ctaOrder}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyFallback}
                      className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border border-sky-200/20 bg-white/[0.07] px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-white/[0.14] active:scale-[0.985] transition duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-sky-300" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4 text-sky-200" aria-hidden="true" />
                      )}
                      <span>{copied ? t.modal.copiedMessage : t.modal.copyMessage}</span>
                    </button>
                  </div>
                </div>

                {/* Mobile Horizontal Circular Stats */}
                <div className="md:hidden">{renderCircularStats()}</div>

                {/* Frosted Quick Pills */}
                <div className="flex flex-wrap gap-2">
                  {activeProduct.pills[lang].map((pill, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-white/[0.07] border border-sky-200/15 px-3.5 py-1.5 text-xs font-bold text-sky-200"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Frosted Ingredients Tile */}
                <div className="core-glass-tile rounded-3xl p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-sky-200 mb-2.5">
                    <Sparkles className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                    <span>{t.modal.ingredientsTitle}</span>
                  </h3>
                  <ul className="space-y-2 text-sm text-sky-100/85">
                    {activeProduct.ingredients[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Frosted Benefits Tile */}
                <div className="core-glass-tile rounded-3xl p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-sky-200 mb-2.5">
                    <ShieldCheck className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                    <span>{t.modal.benefitsTitle}</span>
                  </h3>
                  <ul className="space-y-2 text-sm text-sky-100/85">
                    {activeProduct.benefits[lang].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-300 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Frosted Usage Tile */}
                <div className="core-glass-tile flex items-start gap-2.5 rounded-3xl p-4 text-xs sm:text-sm text-sky-100/90">
                  <Clock className="h-4 w-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="font-bold text-sky-200">{t.modal.usageTitle}: </span>
                    <span>{activeProduct.usage[lang]}</span>
                  </div>
                </div>

                {/* Subtle Frosted Health Disclaimer */}
                <div className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-[11px] leading-relaxed text-sky-100/65">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-sky-300/75" aria-hidden="true" />
                  <p>{t.modal.disclaimer}</p>
                </div>
              </div>
            </div>

            {/* Mobile Sticky Bottom Frosted Bar — Cohesive Blue WhatsApp CTA */}
            <div className="sm:hidden shrink-0 border-t border-white/10 bg-[#081122]/85 backdrop-blur-xl px-4 pt-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] flex items-center gap-2.5">
              <a
                href={buildWhatsAppOrderUrl(activeProduct, lang)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOrderTriggered(true)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0C2A5A] via-[#154587] to-[#0284C7] border border-sky-300/35 px-4 py-2.5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(2,132,199,0.3)] active:scale-[0.985] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
              >
                <WhatsAppIcon className="h-4 w-4 text-sky-200 shrink-0" />
                <span className="truncate">
                  {orderTriggered ? t.modal.ctaOpened : t.modal.ctaOrder}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyFallback}
                aria-label={copied ? t.modal.copiedMessage : t.modal.copyMessage}
                className="min-h-[48px] min-w-[48px] shrink-0 inline-flex items-center justify-center rounded-full border border-sky-200/20 bg-white/[0.08] text-sky-200 active:scale-[0.97] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-sky-300" aria-hidden="true" />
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
