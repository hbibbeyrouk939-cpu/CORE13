import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { EASE_EDITORIAL } from '../motion/MotionPresets';
import { CoreLogo, WhatsAppIcon } from './BrandAssets';

interface MobileMenuProps {
  open: boolean;
  lang: Lang;
  reducedMotion: boolean;
  onClose: () => void;
  onToggleLang: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  lang,
  reducedMotion,
  onClose,
  onToggleLang,
}) => {
  const t = COPY[lang];
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null && !el.hasAttribute('aria-hidden'));
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !drawerRef.current.contains(active)) {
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
  }, [open]);

  const links = [
    { href: '#catalog', label: t.nav.catalog },
    { href: '#why-protein', label: t.nav.whyProtein },
    { href: '#why-creatine', label: t.nav.whyCreatine },
    { href: '#trust-delivery', label: t.nav.delivery },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.ariaLabel}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
          onClick={() => onCloseRef.current()}
          className="fixed inset-0 z-50 bg-[#060D1F]/80 backdrop-blur-md md:hidden flex justify-end"
        >
          <motion.div
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            initial={
              reducedMotion
                ? { opacity: 1, x: 0 }
                : { x: lang === 'ar' ? '-100%' : '100%', opacity: 1 }
            }
            animate={{ x: 0, opacity: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { x: lang === 'ar' ? '-100%' : '100%', opacity: 1 }
            }
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { duration: 0.28, ease: EASE_EDITORIAL }
            }
            className="w-[min(88vw,320px)] h-full bg-[#0B132B] border-s border-white/10 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col justify-between text-white shadow-2xl overflow-y-auto overscroll-contain"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <CoreLogo className="h-6" color="white" decorative />
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label={t.nav.closeMenu}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white hover:text-[#0B132B] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B132B]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label={t.nav.ariaLabel} className="flex flex-col gap-1.5">
                {links.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => onCloseRef.current()}
                    className="min-h-[48px] flex items-center rounded-2xl px-4 text-base font-bold text-white/90 hover:bg-white/10 hover:text-white transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B132B]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-5 mt-6">
              <a
                href={BRAND_LINKS.whatsappBase}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onCloseRef.current()}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-bold text-[#060D1F] hover:bg-emerald-400 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B132B]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                <span>{t.nav.whatsapp}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  onCloseRef.current();
                }}
                className="min-h-[44px] w-full rounded-full border border-white/20 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/15 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B132B]"
              >
                {t.footer.switchLang}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
