import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  Menu,
  SlidersHorizontal,
  Sparkles,
  User,
} from 'lucide-react';
import { COPY, Lang } from '../data/storeData';
import {
  CoachInput,
  DEFAULT_COACH_INPUT,
  calculateCoachPlan,
  sanitizeCoachInput,
} from '../data/coachEngine';
import { useReducedMotionSafe } from '../hooks/useReducedMotionSafe';
import { exportCoachPlanPdf } from '../utils/coachPdfExport';
import { CoreLogo } from './BrandAssets';
import { CoachInputForm } from './CoachInputForm';
import { CoachMacroStage } from './CoachMacroStage';
import { CoachResultCards } from './CoachResultCards';
import { BidiNum } from './BidiText';

interface CoachCoreViewProps {
  lang: Lang;
  disableEscape?: boolean;
  onToggleLang: () => void;
  onBackToStore: () => void;
  onNavigateHero: () => void;
  onOpenMenu: () => void;
  onNavigateSection?: (section: 'catalog' | 'why-protein' | 'why-creatine') => void;
  onNavigateTrust?: () => void;
}

const STORAGE_KEY = 'core_coach_state_v3';

interface SavedCoachState {
  input: CoachInput;
  hasGenerated: boolean;
}

function loadSavedCoachState(): SavedCoachState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCoachState>;
    if (!parsed || !parsed.input) return null;
    return {
      input: sanitizeCoachInput(parsed.input),
      hasGenerated: Boolean(parsed.hasGenerated),
    };
  } catch {
    return null;
  }
}

export const CoachCoreView: React.FC<CoachCoreViewProps> = ({
  lang,
  disableEscape = false,
  onToggleLang,
  onBackToStore,
  onNavigateHero,
  onOpenMenu,
  onNavigateSection,
  onNavigateTrust,
}) => {
  const t = COPY[lang];
  const isAr = lang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const reducedMotion = useReducedMotionSafe();

  const initialSaved = useMemo(() => loadSavedCoachState(), []);
  const [input, setInput] = useState<CoachInput>(
    () => initialSaved?.input ?? DEFAULT_COACH_INPUT
  );
  const [step, setStep] = useState<'input' | 'result'>(() => {
    const hash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (hash === 'coach-result' || initialSaved?.hasGenerated) {
      const check = calculateCoachPlan(initialSaved?.input ?? DEFAULT_COACH_INPUT);
      return check.isBlockedBySafety ? 'input' : 'result';
    }
    return 'input';
  });

  const [pdfStatus, setPdfStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');
  const [pdfFallbackUrl, setPdfFallbackUrl] = useState<string | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string>('CORE-Coach-Plan-AR.pdf');
  const blobUrlRef = useRef<string | null>(null);

  const liveResult = useMemo(() => calculateCoachPlan(input), [input]);

  // Sync phone/browser Back button cleanly between #coach-result and #coach
  useEffect(() => {
    const onPopOrHash = () => {
      const hash = window.location.hash.replace(/^#/, '').toLowerCase();
      if (hash === 'coach') {
        setStep('input');
      } else if (hash === 'coach-result') {
        setStep('result');
      }
    };
    window.addEventListener('popstate', onPopOrHash);
    window.addEventListener('hashchange', onPopOrHash);
    return () => {
      window.removeEventListener('popstate', onPopOrHash);
      window.removeEventListener('hashchange', onPopOrHash);
    };
  }, []);

  const snapScrollToTop = useCallback(() => {
    const rootEl = document.documentElement;
    const prevBehavior = rootEl.style.scrollBehavior;
    rootEl.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    rootEl.style.scrollBehavior = prevBehavior;
  }, []);

  // Snap to top synchronously before browser paint whenever step changes (never opens from bottom!)
  useLayoutEffect(() => {
    snapScrollToTop();
  }, [step, snapScrollToTop]);

  const goToInputStep = useCallback(() => {
    if (window.location.hash !== '#coach') {
      window.history.replaceState({ view: 'coach', step: 'input' }, '', '#coach');
    }
    snapScrollToTop();
    setStep('input');
  }, [snapScrollToTop]);

  const goToResultStep = useCallback(() => {
    if (liveResult.isBlockedBySafety) return;
    setPdfStatus('idle');
    if (window.location.hash !== '#coach-result') {
      window.history.pushState({ view: 'coach', step: 'result' }, '', '#coach-result');
    }
    snapScrollToTop();
    setStep('result');
  }, [liveResult.isBlockedBySafety, snapScrollToTop]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    try {
      const payload: SavedCoachState = {
        input,
        hasGenerated: step === 'result',
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage restrictions
    }
  }, [input, step]);

  useEffect(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
      setPdfFallbackUrl(null);
      setPdfStatus('idle');
    }
  }, [input, lang]);

  useEffect(() => {
    if (disableEscape) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (step === 'result') {
          goToInputStep();
        } else {
          onBackToStore();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableEscape, goToInputStep, onBackToStore, step]);

  const handleDownloadPdf = async () => {
    if (pdfStatus === 'generating') return;
    setPdfStatus('generating');
    try {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
      const handle = await exportCoachPlanPdf(liveResult, lang);
      blobUrlRef.current = handle.blobUrl;
      setPdfFilename(handle.filename);
      setPdfFallbackUrl(handle.blobUrl);
      setPdfStatus('done');
    } catch {
      setPdfStatus('error');
      window.setTimeout(() => setPdfStatus('idle'), 4000);
    }
  };

  const summaryItems = [
    input.planMode === 'economic'
      ? isAr
        ? 'الخطة الاقتصادية'
        : 'Plan Économique'
      : isAr
      ? 'الخطة المتكاملة'
      : 'Plan Complet',
    input.gender === 'male' ? (isAr ? 'ذكر' : 'Homme') : isAr ? 'أنثى' : 'Femme',
    isAr ? `${input.heightCm} سم` : `${input.heightCm} cm`,
    isAr ? `${input.weightKg} كغ` : `${input.weightKg} kg`,
    isAr ? `${input.daysPerWeek} أيام` : `${input.daysPerWeek} j/sem`,
  ];

  return (
    <div className="core-desktop-view-enter relative min-h-[100dvh] bg-[#060B16] text-white overflow-x-clip flex flex-col">
      {/* Statue-with-Sweatpants Atmospheric Hero Backdrop (Both Input & Result Pages)
          Head & upper chest remain clearly visible; below upper chest dissolves gradually into deep navy #060B16 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 h-[790px] sm:h-[860px] lg:h-[900px] z-0 overflow-hidden select-none"
      >
        <div className="relative mx-auto h-full w-full max-w-[680px] lg:max-w-[780px]">
          <img
            src="/images/coach-statue-bg.webp"
            alt=""
            width={1080}
            height={1920}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-top opacity-90"
          />

          {/* Horizontal deep-navy vignette so desktop widescreen edges dissolve seamlessly into #060B16 */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #060B16 0%, rgba(6, 11, 22, 0.35) 14%, rgba(6, 11, 22, 0) 28%, rgba(6, 11, 22, 0) 72%, rgba(6, 11, 22, 0.35) 86%, #060B16 100%)',
            }}
          />
        </div>

        {/* Vertical Deep Navy-Blue Gradient:
            0%..35% (head & upper chest): crisp visibility with subtle top text-protection
            38%..100% (below upper chest, abs & sweatpants): progressive deep navy blue merge into #060B16 */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 11, 22, 0.42) 0%, rgba(6, 11, 22, 0.10) 14%, rgba(6, 11, 22, 0.16) 32%, rgba(7, 17, 39, 0.56) 47%, rgba(6, 15, 34, 0.80) 63%, rgba(6, 12, 26, 0.94) 80%, #060B16 96%, #060B16 100%)',
          }}
        />
      </div>

      {/* Single Sticky Top Header — Mobile Menu on < md, Full Flagship Navbar on md+ */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/15 bg-[#060E1F]/80 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 min-[360px]:px-4 sm:px-6 lg:px-8">
          {/* Mobile Menu Button (< md only) */}
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Brand Logo */}
          <button
            type="button"
            onClick={onNavigateHero}
            aria-label={t.nav.homeLabel}
            className="inline-flex items-center min-h-[44px] shrink-0 rounded-lg px-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
          </button>

          {/* Desktop Flagship Navigation Bar (md+) */}
          <nav
            aria-label={t.nav.ariaLabel}
            className="hidden md:flex items-center gap-6 lg:gap-7 text-xs font-bold text-white/80"
          >
            <button
              type="button"
              onClick={onBackToStore}
              className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
            >
              {t.nav.catalog}
            </button>
            <span className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 border border-sky-300/35 px-3.5 text-sky-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.coach}</span>
            </span>
            {onNavigateSection ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateSection('why-protein')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.whyProtein}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('why-creatine')}
                  className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
                >
                  {t.nav.whyCreatine}
                </button>
              </>
            ) : null}
            {onNavigateTrust ? (
              <button
                type="button"
                onClick={onNavigateTrust}
                className="min-h-[44px] inline-flex items-center hover:text-white transition-colors"
              >
                {t.nav.delivery}
              </button>
            ) : null}
          </nav>

          {/* Right Controls: Language Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.switchLang}
            className="min-h-[40px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#07142C]/50 px-3 text-xs font-bold text-white hover:bg-white hover:text-[#07142C] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isAr ? 'FR' : 'عربي'}</span>
          </button>
        </div>
      </header>

      {/* Main Content — Compact Mobile Column, Wide Flagship Stage on Desktop (lg:max-w-6xl) */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-2xl lg:max-w-6xl flex-1 px-0 sm:px-6 lg:px-8 pt-4 pb-16 focus:outline-none"
      >
        {/* Top Action Strip (Preserves Original First Visual Layout) */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-0">
          <button
            type="button"
            onClick={step === 'result' ? goToInputStep : onBackToStore}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#07142C]/55 backdrop-blur-md px-3.5 text-xs font-bold text-white hover:bg-[#07142C]/80 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <BackArrow className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
            <span>
              {step === 'result'
                ? isAr
                  ? 'تعديل البيانات أو الهدف'
                  : 'Modifier mes mesures'
                : t.nav.backToStore}
            </span>
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#07142C]/55 backdrop-blur-md px-3 py-1.5 text-[11px] font-bold text-[#E0F2FE]">
            <User className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>
              {isAr ? 'مستشارك الرياضي والغذائي' : 'Conseiller sport & nutrition'}
            </span>
          </span>
        </div>

        {/* Clean Title + Interactive 2-Step Circular Indicator (Original Look + Fixed Active Step 2 Button!) */}
        <div className="mt-4 lg:mt-6 text-center space-y-2.5 px-4 sm:px-0">
          <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_18px_rgba(6,11,22,0.95)]">
            {step === 'input' ? t.nav.coach : liveResult.planTitle[lang]}
          </h1>

          {step === 'input' ? (
            <p className="text-xs sm:text-sm lg:text-base font-medium text-white/95 max-w-md lg:max-w-lg mx-auto leading-relaxed drop-shadow-[0_1px_12px_rgba(6,11,22,0.95)]">
              {isAr
                ? 'لنبدأ بالتعرف على جسمك وأهدافك لحساب خطتك بدقة.'
                : 'Commençons par vos mesures et objectifs pour établir votre plan.'}
            </p>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-[#07142C]/70 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[11.5px] font-bold text-white shadow-sm">
              {summaryItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 ? <span className="text-[#38BDF8]">·</span> : null}
                  <BidiNum>{item}</BidiNum>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Interactive 2-Step Luminous Circular Stepper — BOTH Buttons Fully Working with 44px Touch Targets */}
          <div
            role="tablist"
            aria-label={isAr ? 'خطوات كوتش CORE' : 'Étapes Coach CORE'}
            className="pt-0.5 flex items-center justify-center gap-2 text-[11.5px] sm:text-xs font-extrabold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={step === 'input'}
              onClick={goToInputStep}
              className="min-h-[44px] px-2.5 rounded-full inline-flex items-center gap-1.5 cursor-pointer hover:bg-white/10 active:scale-95 transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold transition-all ${
                  step === 'input'
                    ? 'bg-[#38BDF8] text-[#06142B] shadow-[0_0_14px_rgba(56,189,248,0.7)]'
                    : 'bg-[#071A36]/80 text-[#7DD3FC] border border-[#38BDF8]/50'
                }`}
              >
                1
              </span>
              <span
                className={`drop-shadow-[0_1px_6px_rgba(6,11,22,0.95)] ${
                  step === 'input' ? 'text-white' : 'text-white/80 hover:text-white'
                }`}
              >
                {isAr ? 'الملف الشخصي' : 'Votre profil'}
              </span>
            </button>

            <span
              aria-hidden="true"
              className={`h-0.5 w-8 sm:w-10 rounded-full transition-colors ${
                step === 'result' ? 'bg-[#38BDF8]' : 'bg-white/35'
              }`}
            />

            <button
              type="button"
              role="tab"
              aria-selected={step === 'result'}
              disabled={liveResult.isBlockedBySafety}
              onClick={goToResultStep}
              className={`min-h-[44px] px-2.5 rounded-full inline-flex items-center gap-1.5 transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                liveResult.isBlockedBySafety
                  ? 'opacity-45 cursor-not-allowed'
                  : 'cursor-pointer hover:bg-white/10 active:scale-95'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold transition-all ${
                  step === 'result'
                    ? 'bg-[#38BDF8] text-[#06142B] shadow-[0_0_14px_rgba(56,189,248,0.7)]'
                    : 'bg-[#07142C]/75 text-white/85 border border-white/30'
                }`}
              >
                2
              </span>
              <span
                className={`drop-shadow-[0_1px_6px_rgba(6,11,22,0.95)] ${
                  step === 'result' ? 'text-white' : 'text-white/80 hover:text-white'
                }`}
              >
                {isAr ? 'النتائج والخطة' : 'Plan & résultats'}
              </span>
            </button>
          </div>
        </div>

        {/* View Content */}
        <div className="mt-4 lg:mt-8">
          {step === 'input' ? (
            <CoachInputForm
              lang={lang}
              input={input}
              liveResult={liveResult}
              onChange={setInput}
              onSubmit={goToResultStep}
            />
          ) : (
            <div className="space-y-0 sm:space-y-6 lg:space-y-7">
              {/* TOP ROW: Advice Summary + Macro Telemetry Cockpit (Stacked seamlessly on mobile, 5+7 Split on Desktop) */}
              <div className="space-y-0 sm:space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-stretch">
                {/* Left/Start Column (lg:col-span-5): Advice Summary (Transparent over statue!) + Desktop Quick Action Panel */}
                <div className="lg:col-span-5 flex flex-col lg:gap-5">
                  <section className="coach-stage-card coach-over-statue coach-theme-core coach-reveal core-desktop-card w-full rounded-none sm:rounded-[26px] lg:coach-glass-surface text-white px-4 pt-4 pb-3 sm:p-6 space-y-3 lg:flex-1">
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="font-display text-[10.5px] font-bold tracking-[0.18em] uppercase"
                            style={{ color: 'var(--stage-accent)' }}
                          >
                            {isAr ? 'توجيه الكوتش' : 'CONSEIL COACH'}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-[1.5px] w-12 rounded-full"
                            style={{
                              background: isAr
                                ? 'linear-gradient(270deg, var(--stage-accent) 0%, transparent 100%)'
                                : 'linear-gradient(90deg, var(--stage-accent) 0%, transparent 100%)',
                            }}
                          />
                        </div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug drop-shadow-[0_1px_10px_rgba(6,11,22,0.85)]">
                          {isAr ? 'خلاصة النصيحة' : 'Conseil essentiel'}
                        </h2>
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-300/25 text-sky-300 backdrop-blur-sm">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="relative z-10 coach-glass-surface rounded-2xl border border-white/10 border-s-[2.5px] border-s-[#7DD3FC] p-3.5 sm:p-4">
                      <p className="text-xs sm:text-sm text-slate-100/95 font-medium leading-relaxed">
                        {liveResult.adviceSummary[lang]}
                      </p>
                    </div>
                  </section>

                  {/* Desktop-Only Quick PDF & Profile Controls Card (balances height next to Macro Cockpit!) */}
                  <div className="hidden lg:flex flex-col justify-between coach-stage-card coach-theme-core core-desktop-card rounded-[26px] p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-sky-300">
                        {isAr ? 'إجراءات سريعة لخطتك' : 'Actions rapides'}
                      </span>
                      <span className="rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-300">
                        PDF
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={pdfStatus === 'generating'}
                      className="min-h-[48px] w-full rounded-full bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0284C7] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_26px_rgba(2,132,199,0.32)] border border-sky-300/45 inline-flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.985] disabled:opacity-75 transition-all"
                    >
                      {pdfStatus === 'generating' ? (
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                      ) : pdfStatus === 'done' ? (
                        <CheckCircle2 className="h-4 w-4 text-sky-200 shrink-0" aria-hidden="true" />
                      ) : (
                        <Download className="h-4 w-4 text-sky-200 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {pdfStatus === 'generating'
                          ? isAr
                            ? 'جاري تجهيز ملف PDF...'
                            : 'Génération du PDF...'
                          : pdfStatus === 'done'
                          ? isAr
                            ? 'تم تنزيل الخطة بنجاح'
                            : 'Plan téléchargé (PDF)'
                          : isAr
                          ? 'تنزيل الخطة الكاملة (PDF)'
                          : 'Télécharger le plan (PDF)'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={goToInputStep}
                      className="min-h-[42px] w-full rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-extrabold text-slate-200 inline-flex items-center justify-center gap-2 hover:bg-white/[0.09] hover:text-white transition-colors"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                      <span>
                        {isAr ? 'تعديل البيانات أو الهدف' : 'Modifier mes données'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Right/End Column (lg:col-span-7): Centerpiece Cinematic Macro Telemetry Stage */}
                <div className="lg:col-span-7 flex">
                  <CoachMacroStage
                    lang={lang}
                    result={liveResult}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>

              {/* Photo Nutrition, Workout (Side-by-Side on Desktop) & Supplement Showcase Cards */}
              <CoachResultCards lang={lang} result={liveResult} />

              {/* Grounded Obsidian Action Dock (PDF Download + Edit + Disclaimer) */}
              <div className="coach-stage-card coach-theme-core w-full rounded-none sm:rounded-[26px] px-4 pt-2 pb-8 sm:p-6 space-y-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-0"
                />

                <div className="relative z-10 space-y-3">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={pdfStatus === 'generating'}
                      className="min-h-[54px] w-full rounded-full bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0284C7] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_12px_30px_rgba(2,132,199,0.34)] border border-sky-300/45 inline-flex items-center justify-center gap-2.5 hover:brightness-110 active:scale-[0.985] disabled:opacity-75 transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                    >
                      {pdfStatus === 'generating' ? (
                        <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                      ) : pdfStatus === 'done' ? (
                        <CheckCircle2 className="h-5 w-5 text-sky-200 shrink-0" aria-hidden="true" />
                      ) : (
                        <Download className="h-5 w-5 text-sky-200 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {pdfStatus === 'generating'
                          ? isAr
                            ? 'جاري تجهيز ملف PDF...'
                            : 'Génération du PDF...'
                          : pdfStatus === 'done'
                          ? isAr
                            ? 'تم تنزيل الخطة بنجاح (PDF)'
                            : 'Plan téléchargé avec succès (PDF)'
                          : pdfStatus === 'error'
                          ? isAr
                            ? 'تعذّر التنزيل — أعد المحاولة'
                            : 'Échec — réessayer le téléchargement'
                          : isAr
                          ? 'تنزيل الخطة الغذائية والتدريبية (PDF)'
                          : 'Télécharger mon plan complet (PDF)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={goToInputStep}
                      className="min-h-[48px] lg:min-h-[54px] w-full rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-100 inline-flex items-center justify-center gap-2 hover:bg-white/[0.09] hover:border-white/25 transition-colors touch-manipulation"
                    >
                      <SlidersHorizontal className="h-4 w-4 text-sky-300" aria-hidden="true" />
                      <span>
                        {isAr ? 'تعديل البيانات أو الهدف' : 'Modifier mes données ou mon objectif'}
                      </span>
                    </button>
                  </div>

                  {pdfFallbackUrl ? (
                    <div className="flex justify-center">
                      <a
                        href={pdfFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={pdfFilename}
                        className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 text-xs font-bold text-sky-200 hover:bg-white/[0.12] hover:text-white transition-colors touch-manipulation"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {isAr
                            ? 'لم يبدأ التنزيل؟ افتح ملف PDF مباشرة'
                            : 'Téléchargement bloqué ? Ouvrir le PDF directement'}
                        </span>
                      </a>
                    </div>
                  ) : null}

                  <p className="text-center text-[11px] font-medium text-slate-400 leading-relaxed pt-2 px-1 max-w-2xl mx-auto">
                    {liveResult.disclaimer[lang]}
                  </p>

                  <div className="pt-2 flex items-center justify-center gap-3 text-[11px] font-bold tracking-wider text-slate-400">
                    <span className="h-px w-8 bg-white/15" aria-hidden="true" />
                    <span>CORE | BUILD A STRONGER YOU</span>
                    <span className="h-px w-8 bg-white/15" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
