import React, { useEffect, useMemo, useRef, useState } from 'react';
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

const STORAGE_KEY = 'core_coach_state_v2';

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
    if (!initialSaved?.hasGenerated) return 'input';
    const check = calculateCoachPlan(initialSaved.input);
    return check.isBlockedBySafety ? 'input' : 'result';
  });
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');
  const [pdfFallbackUrl, setPdfFallbackUrl] = useState<string | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string>('CORE-Coach-Plan-AR.pdf');
  const blobUrlRef = useRef<string | null>(null);

  const liveResult = useMemo(() => calculateCoachPlan(input), [input]);

  // Revoke any generated PDF Blob URL on unmount
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, []);

  // Auto-save user measurements and current step to localStorage
  useEffect(() => {
    try {
      const payload: SavedCoachState = {
        input,
        hasGenerated: step === 'result',
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage restrictions in private browsing mode
    }
  }, [input, step]);

  // Clear stale fallback PDF link if user changes inputs or language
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
          setStep('input');
        } else {
          onBackToStore();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableEscape, onBackToStore, step]);

  const handleCalculate = () => {
    if (liveResult.isBlockedBySafety) return;
    setPdfStatus('idle');
    setStep('result');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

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
    <div className="relative min-h-[100dvh] bg-[#060D1F] text-white overflow-x-clip flex flex-col">
      {/* Atmospheric Gym Backdrop — clear cinematic depth while keeping cards razor-sharp */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 select-none">
        <img
          src="/images/coach-gym-bg.webp"
          alt=""
          width={562}
          height={1000}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-bottom opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(6, 13, 31, 0.92) 0%, rgba(6, 13, 31, 0.68) 24%, rgba(6, 13, 31, 0.34) 50%, rgba(6, 13, 31, 0.42) 78%, rgba(6, 13, 31, 0.82) 100%)',
          }}
        />
      </div>

      {/* Single Top Header — CORE wordmark appears exactly once here */}
      <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#081120]/80 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-2 px-3 min-[360px]:px-4 sm:px-6">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onNavigateHero}
            aria-label={t.nav.homeLabel}
            className="inline-flex items-center min-h-[44px] shrink-0 rounded-lg px-2 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
          >
            <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.switchLang}
            className="min-h-[40px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#081120]/40 px-3 text-xs font-bold text-white hover:bg-white hover:text-[#081120] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081120]"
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
        className="relative z-10 mx-auto w-full max-w-2xl flex-1 px-0 sm:px-6 pt-5 pb-16 focus:outline-none"
      >
        <div className="flex items-center justify-between gap-2 px-4 sm:px-0">
          <button
            type="button"
            onClick={step === 'result' ? () => setStep('input') : onBackToStore}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-white/[0.06] px-3.5 text-xs sm:text-sm font-bold text-white hover:bg-white/[0.14] hover:border-sky-300/45 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <BackArrow className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
            <span>
              {step === 'result'
                ? isAr
                  ? 'تعديل البيانات أو الهدف'
                  : 'Modifier mes mesures'
                : t.nav.backToStore}
            </span>
          </button>

          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-bold text-[#E2E8F0]">
            {step === 'input'
              ? isAr
                ? 'الخطوة 1 من 2 · بياناتك'
                : 'Étape 1/2 · Vos mesures'
              : isAr
              ? 'الخطوة 2 من 2 · خطتك'
              : 'Étape 2/2 · Votre plan'}
          </span>
        </div>

        {/* Clean Title — Zero CORE wordmark repetition */}
        <div className="mt-5 px-4 sm:px-0 text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(6,13,31,0.9)]">
            {step === 'input' ? t.nav.coach : liveResult.planTitle[lang]}
          </h1>

          {step === 'input' ? (
            <p className="text-xs sm:text-sm text-[#E2E8F0] max-w-md mx-auto leading-relaxed drop-shadow-[0_1px_8px_rgba(6,13,31,0.9)]">
              {isAr
                ? 'حدّد نوع الخطة ومقاييسك ليحسب المحرّك احتياجاتك بدقة وينبّهك فورًا لأي تعارض صحي.'
                : 'Choisissez votre plan et vos mesures pour un calcul précis avec contrôle IMC en direct.'}
            </p>
          ) : (
            <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-[#060D1F]/70 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[11.5px] font-bold text-white">
              {summaryItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 ? <span className="text-[#38BDF8]">·</span> : null}
                  <BidiNum>{item}</BidiNum>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          {step === 'input' ? (
            <CoachInputForm
              lang={lang}
              input={input}
              liveResult={liveResult}
              onChange={setInput}
              onSubmit={handleCalculate}
            />
          ) : (
            <div className="space-y-4 sm:space-y-5">
              {/* Crisp Pure White Advice Summary Card */}
              <section className="w-full rounded-none border-y border-x-0 sm:rounded-[24px] sm:border border-white bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_18px_46px_rgba(0,0,0,0.36)] space-y-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B]">
                    {isAr ? 'خلاصة النصيحة' : 'Conseil essentiel'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {liveResult.adviceSummary[lang]}
                </p>
              </section>

              {/* Centerpiece Cinematic Macro Telemetry Stage (Phase 3) */}
              <CoachMacroStage
                lang={lang}
                result={liveResult}
                reducedMotion={reducedMotion}
              />

              {/* Blended Photo Nutrition, Workout & Recommendation Cards (Phase 4) */}
              <CoachResultCards lang={lang} result={liveResult} />

              {/* Primary Bilingual PDF Download Action + In-App Browser Fallback (Phase 5) */}
              <div className="pt-2 px-4 sm:px-0 space-y-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={pdfStatus === 'generating'}
                  className="min-h-[54px] w-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0B1E3D] px-6 py-3 text-sm sm:text-base font-extrabold text-white shadow-[0_14px_34px_rgba(2,132,199,0.42)] border border-[#38BDF8]/40 inline-flex items-center justify-center gap-2.5 hover:brightness-110 active:scale-[0.985] disabled:opacity-75 transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                >
                  {pdfStatus === 'generating' ? (
                    <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                  ) : pdfStatus === 'done' ? (
                    <CheckCircle2 className="h-5 w-5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
                  ) : (
                    <Download className="h-5 w-5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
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

                {/* In-app browser (Snapchat / WhatsApp) direct open fallback */}
                {pdfFallbackUrl ? (
                  <div className="flex justify-center">
                    <a
                      href={pdfFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={pdfFilename}
                      className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-white/[0.08] px-4 py-1.5 text-xs font-bold text-[#BAE6FD] hover:bg-white/[0.15] hover:text-white transition-colors touch-manipulation"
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
                  onClick={() => setStep('input')}
                  className="min-h-[48px] w-full rounded-full border border-white/25 bg-[#060D1F]/70 backdrop-blur-md px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white inline-flex items-center justify-center gap-2 hover:bg-[#060D1F]/85 transition-colors touch-manipulation"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#7DD3FC]" aria-hidden="true" />
                  <span>
                    {isAr ? 'تعديل البيانات أو الهدف' : 'Modifier mes données ou mon objectif'}
                  </span>
                </button>

                <p className="text-center text-[11px] text-[#E2E8F0] leading-relaxed pt-1 drop-shadow-[0_1px_6px_rgba(6,13,31,0.95)]">
                  {liveResult.disclaimer[lang]}
                </p>

                <div className="pt-3 flex items-center justify-center gap-3 text-[11px] font-bold tracking-wider text-[#94A3B8]">
                  <span className="h-px w-8 bg-white/15" aria-hidden="true" />
                  <span>CORE | BUILD A STRONGER YOU</span>
                  <span className="h-px w-8 bg-white/15" aria-hidden="true" />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
