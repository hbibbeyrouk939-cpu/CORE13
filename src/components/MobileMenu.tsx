import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, Store, Truck, X, Zap } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { EASE_EDITORIAL, MOTION_TRANSITIONS } from '../motion/MotionPresets';
import { CoreLogo, SnapchatIcon, WhatsAppIcon } from './BrandAssets';

interface MobileMenuProps {
  open: boolean;
  lang: Lang;
  reducedMotion: boolean;
  onClose: () => void;
  onToggleLang?: () => void;
}

function unlockMenuScroll() {
  document.body.style.removeProperty('overflow');
  document.documentElement.style.removeProperty('overflow');
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  lang,
  reducedMotion,
  onClose,
}) => {
  const t = COPY[lang];
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      unlockMenuScroll();
      return;
    }

    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      unlockMenuScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const navItems = [
    { href: '#catalog', label: t.nav.catalog, Icon: Store },
    { href: '#why-protein', label: t.nav.whyProtein, Icon: Sparkles },
    { href: '#why-creatine', label: t.nav.whyCreatine, Icon: Zap },
    { href: '#trust-delivery', label: t.nav.delivery, Icon: Truck },
  ] as const;

  const isRtl = lang === 'ar';
  const slideX = isRtl ? '-100%' : '100%';
  const DirectionalChevron = isRtl ? ChevronLeft : ChevronRight;

  return (
    <AnimatePresence onExitComplete={unlockMenuScroll}>
      {open && (
        <motion.div
          key="mobile-glass-menu"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.ariaLabel}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : { duration: 0.2 }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-50 md:hidden bg-[#040915]/55 backdrop-blur-md flex justify-end"
        >
          <motion.aside
            id="mobile-navigation-drawer"
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? false : { x: slideX, opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { x: slideX, opacity: 0.6 }}
            transition={
              reducedMotion
                ? MOTION_TRANSITIONS.instant
                : { type: 'spring', stiffness: 320, damping: 32, mass: 0.85 }
            }
            className="core-glass-shell relative h-full w-[82vw] max-w-[330px] border-s border-white/15 px-5 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] flex flex-col justify-between overflow-y-auto"
          >
            {/* Soft top ambient glass reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-50"
              style={{
                background:
                  'radial-gradient(ellipse 85% 65% at 50% 0%, rgba(56, 189, 248, 0.16) 0%, transparent 100%)',
              }}
            />

            <div className="relative z-10 space-y-6">
              {/* Top Brand + Frosted Close Button */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <a
                  href="#top"
                  onClick={() => onCloseRef.current()}
                  aria-label={t.nav.homeLabel}
                  className="inline-flex items-center min-h-[44px] touch-manipulation"
                >
                  <CoreLogo className="h-6" color="white" decorative />
                </a>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label={t.nav.closeMenu}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sky-200/20 bg-white/[0.08] text-sky-200 hover:bg-white/[0.16] active:scale-95 transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Dynamic Translucent Frosted Navigation Tiles */}
              <nav aria-label={t.nav.ariaLabel} className="space-y-2.5">
                {navItems.map(({ href, label, Icon }, idx) => (
                  <motion.a
                    key={href}
                    href={href}
                    onClick={() => onCloseRef.current()}
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reducedMotion
                        ? MOTION_TRANSITIONS.instant
                        : { duration: 0.34, delay: 0.05 + idx * 0.055, ease: EASE_EDITORIAL }
                    }
                    className="core-glass-tile group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm font-bold text-sky-100 hover:bg-white/[0.12] hover:border-sky-300/35 active:scale-[0.98] transition-all duration-150 touch-manipulation"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-300/25 text-sky-300 group-hover:bg-sky-400/25 transition-colors">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="truncate">{label}</span>
                    </span>
                    <DirectionalChevron
                      className="h-4 w-4 shrink-0 text-sky-300/55 group-hover:text-sky-200 transition-colors"
                      aria-hidden="true"
                    />
                  </motion.a>
                ))}
              </nav>
            </div>

            {/* Bottom Social Dock: Professional Centered WhatsApp & Snapchat Icons Only */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reducedMotion
                  ? MOTION_TRANSITIONS.instant
                  : { duration: 0.36, delay: 0.24, ease: EASE_EDITORIAL }
              }
              className="relative z-10 pt-5 mt-6 border-t border-white/10 flex items-center justify-center gap-5"
            >
              <a
                href={BRAND_LINKS.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.whatsappLabel}
                title={t.footer.whatsappLabel}
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 backdrop-blur-md text-emerald-400 shadow-[0_8px_22px_rgba(16,185,129,0.16)] hover:bg-emerald-500 hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <WhatsAppIcon className="h-7 w-7" />
              </a>

              <a
                href={BRAND_LINKS.snapchatUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.snapchatLabel}
                title={t.footer.snapchatLabel}
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#FFFC00]/35 bg-[#FFFC00]/15 backdrop-blur-md text-[#FFFC00] shadow-[0_8px_22px_rgba(255,252,0,0.12)] hover:bg-[#FFFC00] hover:text-[#050D20] hover:scale-105 active:scale-95 transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <SnapchatIcon className="h-7 w-7" />
              </a>
            </motion.div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
