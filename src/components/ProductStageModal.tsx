import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatPriceMru,
  isProductVisible,
} from '../data/storeData';
import { CoreLogo, WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiNum } from './BidiText';

interface ProductStageModalProps {
  product: Product | null;
  lang: Lang;
  reducedMotion: boolean;
  isMobile: boolean;
  onClose: () => void;
}

interface ProductVisualTheme {
  stageGradient: string;
  stageGlow: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  cardBorder: string;
  accentDot: string;
  ringStroke: string;
  ringTrack: string;
  specSurface: string;
  specBorder: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const SPEC_RING_RADIUS = 25;
const SPEC_RING_CIRCUMFERENCE = 2 * Math.PI * SPEC_RING_RADIUS;

function unlockDocumentScroll() {
  document.body.style.removeProperty('overflow');
  document.body.style.removeProperty('touch-action');
  document.documentElement.style.removeProperty('overflow');
}

export function deriveProductVisualTheme(product: Product): ProductVisualTheme {
  const tone = product.artDirection.surfaceTone;

  if (product.category === 'creatine' || tone === 'light-sky' || tone === 'dark-grid') {
    return {
      stageGradient:
        'linear-gradient(180deg, #F0F9FF 0%, #E0F2FE 52%, #FFFFFF 100%)',
      stageGlow:
        'radial-gradient(circle at 50% 46%, rgba(56, 189, 248, 0.22) 0%, rgba(186, 230, 253, 0.12) 48%, transparent 76%)',
      badgeBg: '#E0F2FE',
      badgeText: '#0369A1',
      badgeBorder: 'rgba(2, 132, 199, 0.24)',
      cardBorder: 'rgba(2, 132, 199, 0.16)',
      accentDot: '#0284C7',
      ringStroke: '#0284C7',
      ringTrack: '#E0F2FE',
      specSurface: '#F4FAFF',
      specBorder: 'rgba(56, 189, 248, 0.34)',
    };
  }

  if (tone === 'warm-biscuit') {
    return {
      stageGradient:
        'linear-gradient(180deg, #FFFDF8 0%, #FEF3C7 48%, #FFFFFF 100%)',
      stageGlow:
        'radial-gradient(circle at 50% 46%, rgba(217, 119, 6, 0.15) 0%, rgba(56, 189, 248, 0.08) 52%, transparent 76%)',
      badgeBg: '#FEF3C7',
      badgeText: '#92400E',
      badgeBorder: 'rgba(180, 83, 9, 0.22)',
      cardBorder: 'rgba(180, 83, 9, 0.14)',
      accentDot: '#B45309',
      ringStroke: '#0284C7',
      ringTrack: '#E0F2FE',
      specSurface: '#F8FAFC',
      specBorder: 'rgba(56, 189, 248, 0.30)',
    };
  }

  if (product.category === 'accessories' || tone === 'cobalt-measure') {
    return {
      stageGradient:
        'linear-gradient(180deg, #EFF6FF 0%, #DBEAFE 50%, #FFFFFF 100%)',
      stageGlow:
        'radial-gradient(circle at 50% 46%, rgba(29, 78, 216, 0.16) 0%, rgba(56, 189, 248, 0.12) 52%, transparent 76%)',
      badgeBg: '#DBEAFE',
      badgeText: '#1E40AF',
      badgeBorder: 'rgba(29, 78, 216, 0.22)',
      cardBorder: 'rgba(29, 78, 216, 0.15)',
      accentDot: '#1D4ED8',
      ringStroke: '#0284C7',
      ringTrack: '#E0F2FE',
      specSurface: '#F4FAFF',
      specBorder: 'rgba(56, 189, 248, 0.32)',
    };
  }

  return {
    stageGradient:
      'linear-gradient(180deg, #FFF9F8 0%, #FEE2E2 44%, #F0F9FF 82%, #FFFFFF 100%)',
    stageGlow:
      'radial-gradient(circle at 50% 46%, rgba(185, 28, 28, 0.14) 0%, rgba(56, 189, 248, 0.10) 52%, transparent 76%)',
    badgeBg: '#FEE2E2',
    badgeText: '#991B1B',
    badgeBorder: 'rgba(185, 28, 28, 0.22)',
    cardBorder: 'rgba(185, 28, 28, 0.14)',
    accentDot: '#B91C1C',
    ringStroke: '#0284C7',
    ringTrack: '#E0F2FE',
    specSurface: '#F6FBFF',
    specBorder: 'rgba(56, 189, 248, 0.32)',
  };
}

export const ProductStageModal: React.FC<ProductStageModalProps> = ({
  product,
  lang,
  reducedMotion,
  onClose,
}) => {
  const t = COPY[lang];
  const validProduct = product && isProductVisible(product) ? product : null;
  const activeProductId = validProduct?.id ?? null;

  const [renderedProduct, setRenderedProduct] = useState<Product | null>(validProduct);
  const [isActive, setIsActive] = useState(false);
  const [orderTriggered, setOrderTriggered] = useState(false);
  const [copied, setCopied] = useState(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const dragCurrentYRef = useRef<number>(0);
  const dragRafRef = useRef<number | null>(null);
  const canBodyDragRef = useRef<boolean>(false);
  const exitTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const pushedHistoryRef = useRef<boolean>(false);
  const closingViaPopstateRef = useRef<boolean>(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (validProduct) {
      setRenderedProduct(validProduct);
      setOrderTriggered(false);
      setCopied(false);
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
    }
  }, [validProduct]);

  useLayoutEffect(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (activeProductId) {
      if (panelRef.current) {
        panelRef.current.style.removeProperty('transform');
        panelRef.current.style.removeProperty('transition');
      }
      if (backdropRef.current) {
        backdropRef.current.style.removeProperty('opacity');
        backdropRef.current.style.removeProperty('transition');
      }

      if (reducedMotion) {
        setIsActive(true);
        return;
      }

      let frame2 = 0;
      const frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          setIsActive(true);
        });
      });

      return () => {
        window.cancelAnimationFrame(frame1);
        if (frame2) window.cancelAnimationFrame(frame2);
      };
    }

    setIsActive(false);
    unlockDocumentScroll();

    if (!renderedProduct) return;

    if (reducedMotion) {
      setRenderedProduct(null);
      return;
    }

    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setRenderedProduct(null);
    }, 240);

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [activeProductId, reducedMotion, renderedProduct]);

  const requestClose = useCallback(() => {
    if (pushedHistoryRef.current && !closingViaPopstateRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (!activeProductId) {
      unlockDocumentScroll();
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closingViaPopstateRef.current = false;
    document.body.style.overflow = 'hidden';

    try {
      const currentState =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      if (currentState.coreProductModal !== activeProductId) {
        window.history.pushState(
          { ...currentState, coreProductModal: activeProductId },
          '',
          window.location.href
        );
      }
      pushedHistoryRef.current = true;
    } catch {
      pushedHistoryRef.current = false;
    }

    const focusFrame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onPopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        closingViaPopstateRef.current = true;
        onCloseRef.current();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.getClientRects().length > 0 && !el.hasAttribute('aria-hidden'));

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !panelRef.current.contains(active)) {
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

    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKeyDown);
      unlockDocumentScroll();

      const opener = previousFocusRef.current;
      window.requestAnimationFrame(() => {
        if (opener && document.body.contains(opener) && opener.getClientRects().length > 0) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [activeProductId, requestClose]);

  useEffect(() => {
    return () => {
      if (dragRafRef.current !== null) window.cancelAnimationFrame(dragRafRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      unlockDocumentScroll();
    };
  }, []);

  const applyDragTransform = (y: number) => {
    dragCurrentYRef.current = y;
    if (dragRafRef.current !== null) return;
    dragRafRef.current = window.requestAnimationFrame(() => {
      dragRafRef.current = null;
      const offset = dragCurrentYRef.current;
      if (panelRef.current) {
        panelRef.current.style.transition = 'none';
        panelRef.current.style.transform =
          offset > 0 ? `translate3d(0, ${offset}px, 0)` : 'translate3d(0, 0, 0)';
      }
      if (backdropRef.current) {
        backdropRef.current.style.transition = 'none';
        backdropRef.current.style.opacity = String(Math.max(0.28, 1 - offset / 380));
      }
    });
  };

  const beginSwipe = (clientY: number) => {
    dragStartYRef.current = clientY;
    dragStartTimeRef.current = performance.now();
    dragCurrentYRef.current = 0;
  };

  const updateSwipe = (clientY: number) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, clientY - dragStartYRef.current);
    applyDragTransform(delta);
  };

  const endSwipe = (cancelled = false) => {
    if (dragStartYRef.current === null) return;
    const delta = dragCurrentYRef.current;
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed;

    dragStartYRef.current = null;
    dragCurrentYRef.current = 0;
    canBodyDragRef.current = false;

    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }

    if (!cancelled && (delta >= 84 || (delta >= 34 && velocity > 0.45))) {
      if (panelRef.current) {
        panelRef.current.style.removeProperty('transition');
        panelRef.current.style.removeProperty('transform');
      }
      if (backdropRef.current) {
        backdropRef.current.style.removeProperty('transition');
        backdropRef.current.style.removeProperty('opacity');
      }
      requestClose();
      return;
    }

    if (panelRef.current) {
      panelRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      panelRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
    if (backdropRef.current) {
      backdropRef.current.style.transition = 'opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)';
      backdropRef.current.style.opacity = '1';
    }
  };

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    beginSwipe(e.clientY);
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    updateSwipe(e.clientY);
  };

  const handleHeaderPointerUp = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    endSwipe(cancelled);
  };

  const handleBodyTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const el = scrollBodyRef.current;
    if (!el || el.scrollTop > 0) {
      canBodyDragRef.current = false;
      return;
    }
    canBodyDragRef.current = true;
    beginSwipe(e.touches[0].clientY);
  };

  const handleBodyTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canBodyDragRef.current || dragStartYRef.current === null) return;
    const el = scrollBodyRef.current;
    if (el && el.scrollTop > 0) {
      canBodyDragRef.current = false;
      endSwipe(true);
      return;
    }
    const delta = e.touches[0].clientY - dragStartYRef.current;
    if (delta <= 0) {
      if (dragCurrentYRef.current > 0) applyDragTransform(0);
      return;
    }
    updateSwipe(e.touches[0].clientY);
  };

  const handleBodyTouchEnd = () => {
    if (!canBodyDragRef.current && dragStartYRef.current === null) return;
    endSwipe(false);
  };

  const handleCopyFallback = async () => {
    if (!renderedProduct) return;
    const text = buildWhatsAppOrderMessage(renderedProduct, lang);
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
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 2600);
  };

  if (!renderedProduct) return null;

  const theme = deriveProductVisualTheme(renderedProduct);
  const categoryLabel = t.catalog.categories[renderedProduct.category];

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-modal-title"
      aria-describedby="stage-modal-desc"
      onClick={requestClose}
      className={`core-pdp-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-5 ${
        isActive ? 'core-pdp-backdrop--open' : ''
      } ${reducedMotion ? 'core-pdp--reduced' : ''}`}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        onTransitionEnd={(e) => {
          if (e.target === panelRef.current && !isActive) {
            unlockDocumentScroll();
          }
        }}
        className={`core-pdp-sheet relative w-full max-w-4xl bg-white text-[#0B132B] rounded-t-[2rem] sm:rounded-[2rem] border border-slate-200/80 shadow-[0_24px_64px_rgba(6,13,30,0.32)] overflow-hidden max-h-[93dvh] flex flex-col ${
          isActive ? 'core-pdp-sheet--open' : ''
        }`}
      >
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={(e) => handleHeaderPointerUp(e, false)}
          onPointerCancel={(e) => handleHeaderPointerUp(e, true)}
          className="shrink-0 bg-white/95 border-b border-slate-100 px-4 sm:px-6 pt-2.5 pb-3 select-none touch-pan-y"
        >
          <div className="sm:hidden flex justify-center pb-2" aria-hidden="true">
            <span className="h-1.5 w-12 rounded-full bg-slate-300/80" />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={requestClose}
              aria-label={t.modal.close}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/95 border border-slate-200/90 text-[#0B132B] shadow-[0_4px_14px_rgba(11,19,43,0.08)] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-95 transition-[border-color,color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <CoreLogo className="h-5 sm:h-6" color="navy" decorative />

            <div className="w-11 shrink-0" aria-hidden="true" />
          </div>
        </div>

        <div aria-live="polite" aria-atomic="true" className="sr-only">
          {copied ? t.modal.copiedMessage : ''}
        </div>

        <div
          ref={scrollBodyRef}
          onTouchStart={handleBodyTouchStart}
          onTouchMove={handleBodyTouchMove}
          onTouchEnd={handleBodyTouchEnd}
          className="relative flex-1 overflow-y-auto overscroll-contain stage-scroll grid grid-cols-1 md:grid-cols-12"
        >
          <div
            style={{ background: theme.stageGradient }}
            className="md:col-span-5 relative px-5 pt-4 pb-6 sm:p-7 flex flex-col items-center justify-between gap-4 border-b md:border-b-0 md:border-e border-slate-100"
          >
            <div className="w-full flex items-center justify-between gap-2 text-xs font-bold">
              <span
                style={{
                  backgroundColor: theme.badgeBg,
                  color: theme.badgeText,
                  borderColor: theme.badgeBorder,
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: theme.accentDot }}
                  className="h-1.5 w-1.5 rounded-full"
                />
                <span>{t.catalog.badges[renderedProduct.badgeKey]}</span>
              </span>

              <span className="text-[#475569]">
                <BidiAutoText text={renderedProduct.artDirection.stageTag[lang]} />
              </span>
            </div>

            <div className="core-pdp-stage-visual relative my-1 flex h-48 sm:h-60 md:h-72 w-full items-center justify-center">
              <div
                aria-hidden="true"
                style={{ background: theme.stageGlow }}
                className="pointer-events-none absolute inset-0"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 h-4 w-36 sm:w-44 rounded-full product-contact-shadow-soft"
              />
              <SafeImage
                src={renderedProduct.image}
                alt={renderedProduct.name[lang]}
                width={renderedProduct.assetConstraints.naturalWidth}
                height={renderedProduct.assetConstraints.naturalHeight}
                maxDisplayWidth={renderedProduct.assetConstraints.maxDisplayWidth}
                maxDisplayHeight={renderedProduct.assetConstraints.maxDisplayHeight}
                loading="eager"
                decoding="async"
                fallbackLabel={renderedProduct.name[lang]}
                containerClassName="relative z-10 h-full w-full max-h-44 sm:max-h-56 md:max-h-64 flex items-center justify-center"
                className="h-full max-h-full max-w-full w-auto object-contain"
              />
            </div>

            <div className="hidden md:grid w-full grid-cols-3 gap-2.5 pt-1">
              {renderedProduct.macros.map((m, idx) => {
                const pct = Math.min(100, Math.max(8, m.percent));
                const dashOffset = SPEC_RING_CIRCUMFERENCE * (1 - pct / 100);
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: theme.specSurface,
                      borderColor: theme.specBorder,
                    }}
                    className="rounded-2xl border px-2 py-3 flex flex-col items-center text-center gap-1.5"
                  >
                    <div className="relative h-14 w-14 flex items-center justify-center">
                      <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
                        <circle
                          cx="30"
                          cy="30"
                          r={SPEC_RING_RADIUS}
                          fill="none"
                          stroke={theme.ringTrack}
                          strokeWidth="4"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r={SPEC_RING_RADIUS}
                          fill="none"
                          stroke={theme.ringStroke}
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={SPEC_RING_CIRCUMFERENCE}
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <BidiNum className="absolute inset-0 flex items-center justify-center font-display text-xs font-extrabold text-[#0B132B]">
                        {m.value}
                      </BidiNum>
                    </div>
                    <span className="text-[11px] font-bold text-[#334155] leading-tight">
                      {m.label[lang]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-7 px-4 pt-5 pb-8 sm:p-7 space-y-4 min-w-0 bg-white">
            <div className="core-pdp-info-block space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] font-bold text-[#0284C7]">
                <span>{categoryLabel}</span>
                <span aria-hidden="true" className="text-slate-300">
                  •
                </span>
                <span>
                  <BidiAutoText text={renderedProduct.flavor[lang]} />
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  •
                </span>
                <BidiNum className="text-[#0B132B]">{renderedProduct.weight}</BidiNum>
              </div>

              <h2
                id="stage-modal-title"
                className="text-xl sm:text-2xl font-extrabold text-[#0B132B] leading-snug [text-wrap:balance]"
              >
                <BidiAutoText text={renderedProduct.name[lang]} />
              </h2>

              <p id="stage-modal-desc" className="text-sm text-[#475569] leading-relaxed">
                <BidiAutoText text={renderedProduct.shortDesc[lang]} />
              </p>

              <div
                style={{ borderColor: theme.cardBorder }}
                className="rounded-2xl border bg-[#F4FAFF]/75 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <BidiNum className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B132B]">
                    {formatPriceMru(renderedProduct.priceMru, lang)}
                  </BidiNum>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#047857] shrink-0"
                    />
                    <span>{t.catalog.inStock}</span>
                  </span>
                </div>

                <div className="flex items-start gap-2 text-xs font-semibold text-[#334155] leading-relaxed">
                  <Truck className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <BidiAutoText text={t.modal.availabilityNote} />
                  </span>
                </div>

                <div className="hidden sm:flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={buildWhatsAppOrderUrl(renderedProduct, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOrderTriggered(true)}
                    className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0369A1] via-[#075985] to-[#1D4ED8] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_24px_rgba(2,132,199,0.26)] hover:brightness-105 active:scale-[0.985] transition-[filter,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <span>{orderTriggered ? t.modal.ctaOpened : t.modal.ctaOrder}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyFallback}
                    className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-[0.985] transition-[border-color,color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                    )}
                    <span>{copied ? t.modal.copiedMessage : t.modal.copyMessage}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="core-pdp-details-block md:hidden grid grid-cols-3 gap-2">
              {renderedProduct.macros.map((m, idx) => {
                const pct = Math.min(100, Math.max(8, m.percent));
                const dashOffset = SPEC_RING_CIRCUMFERENCE * (1 - pct / 100);
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: theme.specSurface,
                      borderColor: theme.specBorder,
                    }}
                    className="rounded-2xl border px-1.5 py-3 flex flex-col items-center text-center gap-1.5 min-w-0"
                  >
                    <div className="relative h-[58px] w-[58px] flex items-center justify-center">
                      <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
                        <circle
                          cx="30"
                          cy="30"
                          r={SPEC_RING_RADIUS}
                          fill="none"
                          stroke={theme.ringTrack}
                          strokeWidth="4"
                        />
                        <circle
                          cx="30"
                          cy="30"
                          r={SPEC_RING_RADIUS}
                          fill="none"
                          stroke={theme.ringStroke}
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={SPEC_RING_CIRCUMFERENCE}
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <BidiNum className="absolute inset-0 flex items-center justify-center font-display text-[13px] font-extrabold text-[#0B132B]">
                        {m.value}
                      </BidiNum>
                    </div>
                    <span className="text-[11px] font-bold text-[#334155] leading-tight">
                      {m.label[lang]}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="core-pdp-details-block space-y-3.5">
              <div
                style={{ borderColor: theme.cardBorder }}
                className="rounded-2xl border bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(11,19,43,0.03)]"
              >
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B132B] pb-2.5 mb-2.5 border-b border-slate-100">
                  <Sparkles className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span>{t.modal.ingredientsTitle}</span>
                </h3>
                <ul className="space-y-2 text-sm text-[#334155]">
                  {renderedProduct.ingredients[lang].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check
                        className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <BidiAutoText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{ borderColor: theme.cardBorder }}
                className="rounded-2xl border bg-white p-4 sm:p-5 shadow-[0_2px_10px_rgba(11,19,43,0.03)]"
              >
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B132B] pb-2.5 mb-2.5 border-b border-slate-100">
                  <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span>{t.modal.benefitsTitle}</span>
                </h3>
                <ul className="space-y-2 text-sm text-[#334155]">
                  {renderedProduct.benefits[lang].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0284C7] shrink-0"
                      />
                      <span>
                        <BidiAutoText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                style={{ borderColor: theme.cardBorder }}
                className="rounded-2xl border bg-[#F4FAFF]/60 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#334155]"
              >
                <Clock className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-extrabold text-[#0B132B]">{t.modal.usageTitle}: </span>
                  <span>
                    <BidiAutoText text={renderedProduct.usage[lang]} />
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3.5 text-[11px] leading-relaxed text-[#475569]">
                <AlertCircle
                  className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]"
                  aria-hidden="true"
                />
                <p>{t.modal.disclaimer}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="sm:hidden shrink-0 border-t border-slate-200/85 bg-white/95 px-4 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] flex items-center gap-2.5 shadow-[0_-8px_24px_rgba(11,19,43,0.06)]">
          <a
            href={buildWhatsAppOrderUrl(renderedProduct, lang)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOrderTriggered(true)}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0369A1] via-[#075985] to-[#1D4ED8] px-4 py-2.5 text-[13px] font-extrabold text-white shadow-[0_8px_20px_rgba(2,132,199,0.28)] active:scale-[0.985] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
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
            className="min-h-[48px] min-w-[48px] shrink-0 inline-flex items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-[0.97] transition-[border-color,color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[#047857]" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
