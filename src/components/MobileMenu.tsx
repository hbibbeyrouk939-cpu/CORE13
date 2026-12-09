import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Home,
  Sparkles,
  Store,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { CoreLogo, SnapchatIcon, WhatsAppIcon } from './BrandAssets';

export type NavTarget = 'hero' | 'catalog' | 'coach' | 'why-protein' | 'why-creatine' | 'trust-delivery';

interface MobileMenuProps {
  open: boolean;
  lang: Lang;
  reducedMotion: boolean;
  onClose: () => void;
  onNavigate?: (target: NavTarget) => void;
  onToggleLang?: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function unlockMenuScroll() {
  document.body.style.removeProperty('overflow');
  document.documentElement.style.removeProperty('overflow');
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  open,
  lang,
  reducedMotion,
  onClose,
  onNavigate,
}) => {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const DirectionalChevron = isRtl ? ChevronLeft : ChevronRight;

  const [isRendered, setIsRendered] = useState(open);
  const [isActive, setIsActive] = useState(false);

  const panelRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipRestoreFocusRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (open) {
      setIsRendered(true);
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
    unlockMenuScroll();

    if (!isRendered) return;

    if (reducedMotion) {
      setIsRendered(false);
      return;
    }

    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setIsRendered(false);
    }, 240);

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [open, reducedMotion, isRendered]);

  useEffect(() => {
    if (!open || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleBreakpoint = (matches: boolean) => {
      if (matches) {
        skipRestoreFocusRef.current = true;
        unlockMenuScroll();
        onCloseRef.current();
      }
    };
    handleBreakpoint(mq.matches);

    const onChange = (e: MediaQueryListEvent) => handleBreakpoint(e.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, [open]);

  useEffect(() => {
    if (!open) {
      unlockMenuScroll();
      return;
    }

    skipRestoreFocusRef.current = false;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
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

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      unlockMenuScroll();
      window.removeEventListener('keydown', onKeyDown);

      const opener = previousFocusRef.current;
      const shouldRestore = !skipRestoreFocusRef.current;
      window.requestAnimationFrame(() => {
        if (
          shouldRestore &&
          opener &&
          document.body.contains(opener) &&
          opener.getClientRects().length > 0
        ) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [open]);

  useEffect(() => {
    return () => {
      unlockMenuScroll();
    };
  }, []);

  if (!isRendered) return null;

  const navItems: ReadonlyArray<{
    target: NavTarget;
    href: string;
    label: string;
    Icon: typeof Store;
  }> = [
    { target: 'hero', href: '#top', label: t.nav.home, Icon: Home },
    { target: 'catalog', href: '#catalog', label: t.nav.catalog, Icon: Store },
    { target: 'coach', href: '#coach', label: t.nav.coach, Icon: Dumbbell },
    { target: 'why-protein', href: '#why-protein', label: t.nav.whyProtein, Icon: Sparkles },
    { target: 'why-creatine', href: '#why-creatine', label: t.nav.whyCreatine, Icon: Zap },
    { target: 'trust-delivery', href: '#trust-delivery', label: t.nav.delivery, Icon: Truck },
  ];

  const handleSelectItem = (e: React.MouseEvent<HTMLAnchorElement>, target: NavTarget) => {
    skipRestoreFocusRef.current = true;
    unlockMenuScroll();
    if (onNavigate) {
      e.preventDefault();
      onNavigate(target);
    }
    onCloseRef.current();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.ariaLabel}
      onClick={() => onCloseRef.current()}
      className={`core-menu-backdrop fixed inset-0 z-50 md:hidden flex items-stretch justify-end p-3 sm:p-4 ${
        isActive ? 'core-menu-backdrop--open' : ''
      } ${reducedMotion ? 'core-menu--reduced' : ''}`}
    >
      <aside
        ref={panelRef}
        id="mobile-navigation-drawer"
        onClick={(e) => e.stopPropagation()}
        className={`core-menu-panel relative h-full w-[86vw] max-w-[344px] rounded-[28px] px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col justify-between overflow-y-auto overscroll-contain ${
          isActive ? 'core-menu-panel--open' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent"
        />

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-white/15">
            <a
              href="#top"
              onClick={(e) => handleSelectItem(e, 'hero')}
              aria-label={t.nav.homeLabel}
              className="inline-flex items-center min-h-[44px] touch-manipulation rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <CoreLogo className="h-6" color="white" decorative />
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={t.nav.closeMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/[0.08] text-white hover:bg-white/[0.16] hover:border-sky-300/60 active:scale-95 transition-[background-color,border-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label={t.nav.ariaLabel} className="space-y-2 pt-0.5">
            {navItems.map(({ target, href, label, Icon }, idx) => (
              <a
                key={target}
                href={href}
                onClick={(e) => handleSelectItem(e, target)}
                style={{ '--item-index': idx } as React.CSSProperties}
                className="core-menu-item group flex items-center justify-between gap-3 min-h-[50px] rounded-2xl px-3.5 py-2.5 text-[15px] font-bold text-white touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <span className="inline-flex items-center gap-3 min-w-0">
                  <span className="core-menu-icon-badge inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#38BDF8] group-hover:text-sky-200 transition-colors">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="truncate">{label}</span>
                </span>

                <DirectionalChevron
                  className="h-4 w-4 shrink-0 text-sky-300/75 group-hover:text-white transition-colors"
                  aria-hidden="true"
                />
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-white/15 flex flex-col items-center gap-3.5">
          <div className="flex items-center justify-center gap-5">
            <a
              href={BRAND_LINKS.snapchatUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.snapchatLabel}
              title={t.footer.snapchatLabel}
              className="core-menu-social-orb inline-flex h-[52px] w-[52px] items-center justify-center rounded-full text-[#FFFC00] hover:border-[#FFFC00]/60 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <SnapchatIcon className="h-6 w-6" />
            </a>

            <a
              href={BRAND_LINKS.whatsappBase}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.footer.whatsappLabel}
              title={t.footer.whatsappLabel}
              className="core-menu-social-orb inline-flex h-[52px] w-[52px] items-center justify-center rounded-full text-[#25D366] hover:border-[#25D366]/60 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <WhatsAppIcon className="h-6 w-6" />
            </a>
          </div>

          <div className="w-full flex items-center justify-center gap-3 text-[11px] font-semibold text-white/75">
            <span aria-hidden="true" className="h-px flex-1 max-w-[64px] bg-white/20" />
            <span>{t.footer.followUs}</span>
            <span aria-hidden="true" className="h-px flex-1 max-w-[64px] bg-white/20" />
          </div>

          <div
            dir="ltr"
            className="w-full flex items-center justify-center gap-2.5 text-[9.5px] font-bold tracking-[0.2em] text-white/85 uppercase pt-0.5"
          >
            <span aria-hidden="true" className="h-px w-7 bg-[#38BDF8]/65" />
            <span>PREMIUM SPORTS NUTRITION</span>
            <span aria-hidden="true" className="h-px w-7 bg-[#38BDF8]/65" />
          </div>
        </div>
      </aside>
    </div>
  );
};
