import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

  const goToInputStep = useCallback(() => {
    if (window.location.hash !== '#coach') {
      window.history.replaceState({ view: 'coach', step: 'input' }, '', '#coach');
    }
    setStep('input');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);

  const goToResultStep = useCallback(() => {
    if (liveResult.isBlockedBySafety) return;
    setPdfStatus('idle');
    if (window.location.hash !== '#coach-result') {
      window.history.pushState({ view: 'coach', step: 'result' }, '', '#coach-result');
    }
    setStep('result');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [liveResult.isBlockedBySafety, reducedMotion]);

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
    <div className="relative min-h-[100dvh] bg-[#0B1B34] text-white overflow-x-clip flex flex-col">
      {/* Natural-Color Gym Backdrop — preserves original gym ambiance cleanly behind frosted cards */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 select-none">
        <img
          src="/images/coach-gym-bg.webp"
          alt=""
          width={562}
          height={1000}
          loading="eager"
          decoding="async"
          className={`h-full w-full object-cover object-center transition-opacity duration-300 ${
            step === 'result' ? 'opacity-25' : 'opacity-95'
          }`}
        />
        {/* Adaptive atmospheric veil: natural gym ambiance on Input step, deep clean obsidian on Results step (zero wall-logo bleed) */}
        <div
          className="absolute inset-0 transition-all duration-300"
          style={{
            background:
              step === 'result'
                ? 'linear-gradient(180deg, rgba(4, 8, 18, 0.94) 0%, rgba(4, 9, 20, 0.88) 45%, rgba(4, 8, 18, 0.96) 100%)'
                : 'linear-gradient(180deg, rgba(6, 11, 22, 0.84) 0%, rgba(6, 14, 28, 0.42) 24%, rgba(6, 14, 28, 0.24) 54%, rgba(6, 14, 28, 0.36) 80%, rgba(6, 11, 22, 0.68) 100%)',
          }}
        />
      </div>

      {/* Single Top Header — Desktop uses Back-to-Store pill (fixes MobileMenu md:hidden scroll lock!) */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/15 bg-[#07142C]/75 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-3 min-[360px]:px-4 sm:px-6">
          {/* Mobile Menu Button (< md only) */}
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
            className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Desktop Back-to-Store Pill (>= md only) */}
          <button
            type="button"
            onClick={onBackToStore}
            className="hidden md:inline-flex min-h-[42px] items-center gap-2 rounded-full border border-sky-300/30 bg-white/10 px-4 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <BackArrow className="h-4 w-4 text-[#7DD3FC] shrink-0" aria-hidden="true" />
            <span>{t.nav.backToStore}</span>
          </button>

          <button
            type="button"
            onClick={onNavigateHero}
            aria-label={t.nav.homeLabel}
            className="inline-flex items-center min-h-[44px] shrink-0 rounded-lg px-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
          </button>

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

      {/* Main Content */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-2xl flex-1 px-0 sm:px-6 pt-4 pb-16 focus:outline-none"
      >
        {/* Top Action Strip */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-0">
          <button
            type="button"
            onClick={step === 'result' ? goToInputStep : onBackToStore}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#07142C]/55 backdrop-blur-md px-3.5 text-xs font-bold text-white hover:bg-[#07142C]/80 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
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

        {/* Clean Title + Numbered Progress Stepper */}
        <div className="mt-4 text-center space-y-2.5 px-4 sm:px-0">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_16px_rgba(6,13,31,0.9)]">
            {step === 'input' ? t.nav.coach : liveResult.planTitle[lang]}
          </h1>

          {step === 'input' ? (
            <p className="text-xs sm:text-sm font-medium text-white/95 max-w-md mx-auto leading-relaxed drop-shadow-[0_1px_10px_rgba(6,13,31,0.9)]">
              {isAr
                ? 'لنبدأ بالتعرف على جسمك وأهدافك لحساب خطتك بدقة.'
                : 'Commençons par vos mesures et objectifs pour établir votre plan.'}
            </p>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-[#07142C]/70 backdrop-blur-md border border-white/25 px-3.5 py-1.5 text-[11.5px] font-bold text-white shadow-sm">
              {summaryItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 ? <span className="text-[#38BDF8]">·</span> : null}
                  <BidiNum>{item}</BidiNum>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Sleek 2-Step Luminous Indicator */}
          <div className="pt-1 flex items-center justify-center gap-3 text-[11px] font-extrabold">
            <button
              type="button"
              onClick={goToInputStep}
              className="inline-flex items-center gap-1.5 focus-visible:outline-none"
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
              <span className="text-white drop-shadow-[0_1px_4px_rgba(6,13,31,0.9)]">
                {isAr ? 'الملف الشخصي' : 'Votre profil'}
              </span>
            </button>

            <span
              aria-hidden="true"
              className={`h-0.5 w-10 rounded-full transition-colors ${
                step === 'result' ? 'bg-[#38BDF8]' : 'bg-white/35'
              }`}
            />

            <span className="inline-flex items-center gap-1.5">
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold transition-all ${
                  step === 'result'
                    ? 'bg-[#38BDF8] text-[#06142B] shadow-[0_0_14px_rgba(56,189,248,0.7)]'
                    : 'bg-[#07142C]/65 text-white/75 border border-white/25'
                }`}
              >
                2
              </span>
              <span
                className={`drop-shadow-[0_1px_4px_rgba(6,13,31,0.9)] ${
                  step === 'result' ? 'text-white' : 'text-white/75'
                }`}
              >
                {isAr ? 'النتائج والخطة' : 'Plan & résultats'}
              </span>
            </span>
          </div>
        </div>

        {/* View Content */}
        <div className="mt-5">
          {step === 'input' ? (
            <CoachInputForm
              lang={lang}
              input={input}
              liveResult={liveResult}
              onChange={setInput}
              onSubmit={goToResultStep}
            />
          ) : (
            <div className="space-y-5">
              {/* Dark Editorial Advice Summary Card — unified with 01 & 02 */}
              <section className="coach-stage-card coach-theme-core coach-reveal w-full rounded-none sm:rounded-[26px] text-white shadow-[0_20px_50px_rgba(4,9,20,0.48)] p-4 sm:p-5 space-y-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-0"
                />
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
                    <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                      {isAr ? 'خلاصة النصيحة' : 'Conseil essentiel'}
                    </h2>
                  </div>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-300/25 text-sky-300">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="relative z-10 coach-stage-cell rounded-2xl p-3.5">
                  <p className="text-xs sm:text-sm text-slate-100/95 font-medium leading-relaxed">
                    {liveResult.adviceSummary[lang]}
                  </p>
                </div>
              </section>

              {/* Centerpiece Cinematic Macro Telemetry Stage */}
              <CoachMacroStage
                lang={lang}
                result={liveResult}
                reducedMotion={reducedMotion}
              />

              {/* Frosted Photo Nutrition, Workout & Recommendation Cards */}
              <CoachResultCards lang={lang} result={liveResult} />

              {/* Grounded Obsidian Action Dock (PDF Download + Edit + Disclaimer) */}
              <div className="coach-stage-card coach-theme-core w-full rounded-none sm:rounded-[26px] px-4 py-5 sm:p-6 space-y-3 shadow-[0_20px_50px_rgba(4,9,20,0.48)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-0"
                />

                <div className="relative z-10 space-y-3">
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

                  <button
                    type="button"
                    onClick={goToInputStep}
                    className="min-h-[48px] w-full rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-100 inline-flex items-center justify-center gap-2 hover:bg-white/[0.09] hover:border-white/25 transition-colors touch-manipulation"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-sky-300" aria-hidden="true" />
                    <span>
                      {isAr ? 'تعديل البيانات أو الهدف' : 'Modifier mes données ou mon objectif'}
                    </span>
                  </button>

                  <p className="text-center text-[11px] font-medium text-slate-400 leading-relaxed pt-2 px-1">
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
