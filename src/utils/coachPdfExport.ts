import { Lang, VISIBLE_PRODUCTS, formatPriceMru } from '../data/storeData';
import {
  CoachResult,
  getEconomicBasket,
  getProductRecommendation,
} from '../data/coachEngine';

export interface ExportedPdfHandle {
  filename: string;
  blobUrl: string;
}

/**
 * Builds a valid single-page A4 PDF-1.4 binary wrapping a high-resolution JPEG.
 * Because typography is rendered by the browser's native BiDi shaping engine,
 * Arabic RTL ligatures and French Latin glyphs stay 100% intact with zero external bloat.
 */
function buildSinglePagePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidthPx: number,
  imgHeightPx: number
): Blob {
  const pageWidthPt = 595.28; // A4 width (pt)
  const pageHeightPt = 841.89; // A4 height (pt)

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let cursor = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };

  const pushStr = (str: string) => {
    pushBytes(encoder.encode(str));
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // 1: Catalog
  offsets.push(cursor);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  offsets.push(cursor);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3: Page
  offsets.push(cursor);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // 4: JPEG XObject
  offsets.push(cursor);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // 5: Content stream fitting the image to the full A4 canvas
  const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  offsets.push(cursor);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushStr('endstream\nendobj\n');

  // Cross-reference table
  const xrefStart = cursor;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number
): number {
  let cursorY = y;
  for (const line of lines) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

function trimTextToWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 4 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

export async function exportCoachPlanPdf(
  result: CoachResult,
  lang: Lang
): Promise<ExportedPdfHandle> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to system sans-serif if font readiness rejects
    }
  }

  const isAr = lang === 'ar';
  const W = 1240;
  const H = 1754;
  const PAD = 52;
  const CONTENT_W = W - PAD * 2;
  const INNER_PAD = 26;
  const INNER_W = CONTENT_W - INNER_PAD * 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.direction = isAr ? 'rtl' : 'ltr';
  const alignStart: CanvasTextAlign = isAr ? 'right' : 'left';
  const alignEnd: CanvasTextAlign = isAr ? 'left' : 'right';
  const startX = isAr ? W - PAD : PAD;
  const endX = isAr ? PAD : W - PAD;
  const innerStartX = isAr ? W - PAD - INNER_PAD : PAD + INNER_PAD;

  const displayFont = isAr
    ? '"Alexandria", "IBM Plex Sans Arabic", system-ui, sans-serif'
    : '"Plus Jakarta Sans", "Space Grotesk", system-ui, sans-serif';
  const bodyFont = isAr
    ? '"IBM Plex Sans Arabic", "Alexandria", system-ui, sans-serif'
    : '"Plus Jakarta Sans", system-ui, sans-serif';

  // Crisp light paper background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, W, H);

  // =========================================================================
  // 1. HEADER BANNER (CORE wordmark appears once)
  // =========================================================================
  const headerH = 204;
  const headerGrad = ctx.createLinearGradient(0, 0, W, headerH);
  headerGrad.addColorStop(0, '#060D1F');
  headerGrad.addColorStop(0.58, '#0B1E3D');
  headerGrad.addColorStop(1, '#0E355E');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, headerH);

  // Subtle cyan hairline at bottom of header
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, headerH - 4, W, 4);

  // Brand wordmark
  ctx.textAlign = alignStart;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CORE', startX, 58);

  // Generation date on opposite side
  const dateStr = new Intl.DateTimeFormat(isAr ? 'ar-MA' : 'fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
  ctx.textAlign = alignEnd;
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `600 17px ${bodyFont}`;
  ctx.fillText(dateStr, endX, 54);

  // Plan Title
  ctx.textAlign = alignStart;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 34px ${displayFont}`;
  ctx.fillText(
    trimTextToWidth(ctx, result.planTitle[lang], CONTENT_W),
    startX,
    118
  );

  // User Metrics & BMI Summary Line
  const genderLabel =
    result.input.gender === 'male' ? (isAr ? 'ذكر' : 'Homme') : isAr ? 'أنثى' : 'Femme';
  const locLabel =
    result.input.location === 'gym'
      ? isAr
        ? 'في الجيم'
        : 'En salle'
      : isAr
      ? 'في المنزل'
      : 'À domicile';
  const modeLabel =
    result.input.planMode === 'economic'
      ? isAr
        ? 'الخطة الاقتصادية'
        : 'Plan Économique'
      : isAr
      ? 'الخطة المتكاملة'
      : 'Plan Complet';

  const summaryLine = isAr
    ? `${modeLabel}  •  ${genderLabel}  •  ${result.input.age} سنة  •  ${result.input.heightCm} سم  •  ${result.input.weightKg} كغ  •  BMI ${result.bmi} (${result.bmiLabel.ar})  •  ${result.input.daysPerWeek} أيام (${locLabel})`
    : `${modeLabel}  •  ${genderLabel}  •  ${result.input.age} ans  •  ${result.input.heightCm} cm  •  ${result.input.weightKg} kg  •  IMC ${result.bmi} (${result.bmiLabel.fr})  •  ${result.input.daysPerWeek} j (${locLabel})`;

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 17.5px ${bodyFont}`;
  ctx.fillText(trimTextToWidth(ctx, summaryLine, CONTENT_W), startX, 162);

  let y = headerH + 22;

  // =========================================================================
  // 2. ADVICE SUMMARY CARD (+ active safety note if any)
  // =========================================================================
  ctx.font = `500 18px ${bodyFont}`;
  const adviceLines = wrapTextLines(ctx, result.adviceSummary[lang], INNER_W).slice(0, 4);
  const topAlert = result.alerts[0] ?? null;
  let alertLines: string[] = [];
  if (topAlert) {
    ctx.font = `600 15.5px ${bodyFont}`;
    alertLines = wrapTextLines(
      ctx,
      `${topAlert.title[lang]}: ${topAlert.message[lang]}`,
      INNER_W - 20
    ).slice(0, 2);
  }

  const adviceBodyH = adviceLines.length * 26;
  const alertBlockH = alertLines.length > 0 ? alertLines.length * 22 + 24 : 0;
  const adviceH = 58 + adviceBodyH + (alertBlockH > 0 ? alertBlockH + 10 : 0);

  drawRoundedRect(ctx, PAD, y, CONTENT_W, adviceH, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Start accent bar
  ctx.fillStyle = '#0284C7';
  drawRoundedRect(ctx, isAr ? W - PAD - 7 : PAD, y + 14, 7, adviceH - 28, 3.5);
  ctx.fill();

  ctx.textAlign = alignStart;
  ctx.fillStyle = '#0284C7';
  ctx.font = `800 19px ${displayFont}`;
  ctx.fillText(isAr ? 'خلاصة النصيحة' : 'Conseil essentiel', innerStartX, y + 34);

  ctx.fillStyle = '#1E293B';
  ctx.font = `500 18px ${bodyFont}`;
  const afterAdviceY = drawLines(ctx, adviceLines, innerStartX, y + 64, 26);

  if (alertLines.length > 0) {
    const alertBoxY = afterAdviceY + 2;
    drawRoundedRect(ctx, PAD + INNER_PAD, alertBoxY, INNER_W, alertBlockH, 10);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.font = `600 15.5px ${bodyFont}`;
    const alertTextX = isAr ? W - PAD - INNER_PAD - 12 : PAD + INNER_PAD + 12;
    drawLines(ctx, alertLines, alertTextX, alertBoxY + 22, 22);
  }

  y += adviceH + 18;

  // =========================================================================
  // 3. OBSIDIAN-NAVY MACRO TELEMETRY STRIP (with Proportional 3-Color Energy Bar)
  // =========================================================================
  const macroH = 170;
  drawRoundedRect(ctx, PAD, y, CONTENT_W, macroH, 18);
  ctx.fillStyle = '#071124';
  ctx.fill();

  const colW = CONTENT_W / 4;
  const formattedKcal = new Intl.NumberFormat(isAr ? 'en-US' : 'fr-FR', {
    maximumFractionDigits: 0,
  }).format(result.macros.targetCalories);

  const deltaTxt =
    result.macros.calorieDelta > 0
      ? `+${result.macros.calorieDelta} kcal`
      : result.macros.calorieDelta < 0
      ? `${result.macros.calorieDelta} kcal`
      : isAr
      ? 'ثبات'
      : 'Maintien';

  const macroCols = [
    {
      title: isAr ? 'السعرات اليومية' : 'Calories / jour',
      value: formattedKcal,
      sub: `${deltaTxt} · ${isAr ? 'الماء' : 'Eau'}: ${result.macros.waterLiters}`,
      color: '#FFFFFF',
    },
    {
      title: isAr ? 'البروتين' : 'Protéines',
      value: `${result.macros.proteinGrams}g`,
      sub: `${result.macros.proteinPercent}% · ${result.macros.proteinPerKg} g/kg`,
      color: '#38BDF8',
    },
    {
      title: isAr ? 'الكربوهيدرات' : 'Glucides',
      value: `${result.macros.carbsGrams}g`,
      sub: `${result.macros.carbsPercent}% · ${isAr ? 'طاقة التمرين' : 'Énergie'}`,
      color: '#F8FAFC',
    },
    {
      title: isAr ? 'الدهون الصحية' : 'Bons lipides',
      value: `${result.macros.fatsGrams}g`,
      sub: `${result.macros.fatsPercent}% · ${isAr ? 'هرمونات ومفاصل' : 'Hormones'}`,
      color: '#F59E0B',
    },
  ];

  const orderedCols = isAr ? [...macroCols].reverse() : macroCols;
  orderedCols.forEach((col, i) => {
    const colCenterX = PAD + colW * i + colW / 2;
    if (i > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAD + colW * i, y + 24);
      ctx.lineTo(PAD + colW * i, y + macroH - 36);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 16px ${bodyFont}`;
    ctx.fillText(col.title, colCenterX, y + 42);

    ctx.fillStyle = col.color;
    ctx.font = '800 36px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.value, colCenterX, y + 92);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 14.5px ${bodyFont}`;
    ctx.fillText(col.sub, colCenterX, y + 122);
  });

  // Proportional 3-segment energy bar along bottom of telemetry card
  const barX = PAD + INNER_PAD;
  const barY = y + macroH - 22;
  const barW = INNER_W;
  const barH = 8;
  const gapPx = 6;
  const usableBarW = barW - gapPx * 2;
  const pW = (result.macros.proteinPercent / 100) * usableBarW;
  const cW = (result.macros.carbsPercent / 100) * usableBarW;
  const fW = usableBarW - pW - cW;

  ctx.fillStyle = '#38BDF8';
  drawRoundedRect(ctx, barX, barY, pW, barH, 4);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  drawRoundedRect(ctx, barX + pW + gapPx, barY, cW, barH, 4);
  ctx.fill();

  ctx.fillStyle = '#F59E0B';
  drawRoundedRect(ctx, barX + pW + gapPx + cW + gapPx, barY, fW, barH, 4);
  ctx.fill();

  y += macroH + 18;

  // =========================================================================
  // 4. DAILY NUTRITION MEALS CARD (Dynamic Height)
  // =========================================================================
  ctx.font = `600 17px ${bodyFont}`;
  const preparedMeals = result.meals.map((meal) => {
    const lineText = `${meal.slot[lang]}: ${meal.description[lang]}`;
    return wrapTextLines(ctx, lineText, INNER_W - 22).slice(0, 2);
  });
  const totalMealLines = preparedMeals.reduce((acc, lines) => acc + lines.length, 0);
  const mealsH = 66 + totalMealLines * 24 + preparedMeals.length * 10;

  drawRoundedRect(ctx, PAD, y, CONTENT_W, mealsH, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = alignStart;
  ctx.fillStyle = '#0B132B';
  ctx.font = `800 20px ${displayFont}`;
  ctx.fillText(
    result.input.planMode === 'economic'
      ? isAr
        ? 'النظام الغذائي اليومي الاقتصادي (بدون سلطة · بدون مكملات)'
        : 'Plan alimentaire économique (sans salade · 0 supplément)'
      : isAr
      ? 'النظام الغذائي اليومي المقترح'
      : 'Plan alimentaire quotidien suggéré',
    innerStartX,
    y + 38
  );

  let mealY = y + 74;
  const mealTextX = isAr ? W - PAD - INNER_PAD - 18 : PAD + INNER_PAD + 18;
  const dotX = isAr ? W - PAD - INNER_PAD - 6 : PAD + INNER_PAD + 6;
  ctx.font = `600 17px ${bodyFont}`;
  for (const lines of preparedMeals) {
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(dotX, mealY - 6, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    mealY = drawLines(ctx, lines, mealTextX, mealY, 24) + 10;
  }

  y += mealsH + 18;

  // =========================================================================
  // 5. TRAINING VOLUME + 7-DAY WEEKLY SCHEDULE CARD
  // =========================================================================
  ctx.font = `600 16.5px ${bodyFont}`;
  const resLines = wrapTextLines(
    ctx,
    `${isAr ? 'المقاومة والأوزان: ' : 'Résistance : '}${result.workout.resistanceSummary[lang]}`,
    INNER_W
  ).slice(0, 2);
  const cardioLines = wrapTextLines(
    ctx,
    `${isAr ? 'الكارديو: ' : 'Cardio : '}${result.workout.cardioSummary[lang]}`,
    INNER_W
  ).slice(0, 2);

  const cellGap = 12;
  const cellW = (INNER_W - cellGap) / 2;
  const cellH = 40;
  const scheduleRows = Math.ceil(result.workout.schedule.length / 2);
  const gridHeight = scheduleRows * cellH + (scheduleRows - 1) * 9;
  const workoutTextH = (resLines.length + cardioLines.length) * 23 + 10;
  const workoutH = 66 + workoutTextH + 14 + gridHeight + 18;

  drawRoundedRect(ctx, PAD, y, CONTENT_W, workoutH, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = alignStart;
  ctx.fillStyle = '#0B132B';
  ctx.font = `800 20px ${displayFont}`;
  ctx.fillText(
    result.input.gender === 'female'
      ? isAr
        ? 'البرنامج التدريبي الأنثوي وتوزيع الأسبوع'
        : 'Programme féminin & répartition hebdomadaire'
      : isAr
      ? 'مقادير التمرين والأوزان وتوزيع الأسبوع'
      : 'Volume d’entraînement & programme hebdomadaire',
    innerStartX,
    y + 38
  );

  ctx.fillStyle = '#1E293B';
  ctx.font = `600 16.5px ${bodyFont}`;
  let wy = drawLines(ctx, resLines, innerStartX, y + 72, 23);
  wy = drawLines(ctx, cardioLines, innerStartX, wy + 6, 23);

  const gridTop = wy + 12;
  result.workout.schedule.forEach((day, idx) => {
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    const visualCol = isAr ? 1 - col : col;
    const cx = PAD + INNER_PAD + visualCol * (cellW + cellGap);
    const cy = gridTop + row * (cellH + 9);

    drawRoundedRect(ctx, cx, cy, cellW, cellH, 10);
    ctx.fillStyle = day.isRest ? '#F8FAFC' : '#F0F9FF';
    ctx.fill();
    ctx.strokeStyle = day.isRest ? '#E2E8F0' : '#BAE6FD';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = alignStart;
    ctx.fillStyle = day.isRest ? '#64748B' : '#0284C7';
    ctx.font = `800 15px ${bodyFont}`;
    const labelX = isAr ? cx + cellW - 12 : cx + 12;
    ctx.fillText(day.dayLabel[lang], labelX, cy + 25);

    ctx.textAlign = alignEnd;
    ctx.fillStyle = day.isRest ? '#64748B' : '#0B132B';
    ctx.font = `600 14.5px ${bodyFont}`;
    const focusX = isAr ? cx + 12 : cx + cellW - 12;
    ctx.fillText(
      trimTextToWidth(ctx, day.focus[lang], cellW - 108),
      focusX,
      cy + 25
    );
  });

  y += workoutH + 18;

  // =========================================================================
  // 6. RECOMMENDATION CARD (Economic Basket OR Matched CORE Supplement)
  // =========================================================================
  const footerTop = H - 94;
  const maxRecH = Math.max(170, footerTop - y - 16);
  const recH = Math.min(216, maxRecH);

  drawRoundedRect(ctx, PAD, y, CONTENT_W, recH, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const economicBasket = getEconomicBasket(result.recommendation);
  const productRec = getProductRecommendation(result.recommendation);

  ctx.textAlign = alignStart;
  if (economicBasket) {
    ctx.fillStyle = '#0B132B';
    ctx.font = `800 19.5px ${displayFont}`;
    ctx.fillText(economicBasket.title[lang], innerStartX, y + 36);

    let gy = y + 68;
    for (const grp of economicBasket.groups) {
      if (gy + 36 > y + recH - 8) break;
      ctx.fillStyle = '#0284C7';
      ctx.font = `800 15.5px ${bodyFont}`;
      ctx.fillText(`${grp.label[lang]}:`, innerStartX, gy);

      ctx.fillStyle = '#334155';
      ctx.font = `500 15.5px ${bodyFont}`;
      ctx.fillText(trimTextToWidth(ctx, grp.items[lang], INNER_W), innerStartX, gy + 21);
      gy += 46;
    }
  } else if (productRec) {
    const primary = VISIBLE_PRODUCTS.find((p) => p.id === productRec.primaryProductId);
    ctx.fillStyle = '#0B132B';
    ctx.font = `800 19.5px ${displayFont}`;
    ctx.fillText(
      isAr ? 'مكملك المقترح من متجر CORE' : 'Votre complément recommandé CORE',
      innerStartX,
      y + 38
    );

    if (primary) {
      ctx.fillStyle = '#0284C7';
      ctx.font = `800 22px ${displayFont}`;
      ctx.fillText(
        trimTextToWidth(
          ctx,
          `${primary.name[lang]}  —  ${formatPriceMru(primary.priceMru, lang)}`,
          INNER_W
        ),
        innerStartX,
        y + 78
      );
    }

    ctx.fillStyle = '#334155';
    ctx.font = `500 17px ${bodyFont}`;
    const reasonLines = wrapTextLines(ctx, productRec.reason[lang], INNER_W).slice(0, 2);
    const afterReasonY = drawLines(ctx, reasonLines, innerStartX, y + 112, 24);

    if (productRec.secondaryNote && afterReasonY + 18 < y + recH) {
      ctx.fillStyle = '#0369A1';
      ctx.font = `700 16px ${bodyFont}`;
      ctx.fillText(
        trimTextToWidth(ctx, productRec.secondaryNote[lang], INNER_W),
        innerStartX,
        afterReasonY + 12
      );
    }
  }

  // =========================================================================
  // 7. PROFESSIONAL DISCLAIMER & FOOTER
  // =========================================================================
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD, footerTop);
  ctx.lineTo(W - PAD, footerTop);
  ctx.stroke();

  ctx.textAlign = alignStart;
  ctx.fillStyle = '#64748B';
  ctx.font = `500 14px ${bodyFont}`;
  const disclaimerLines = wrapTextLines(ctx, result.disclaimer[lang], CONTENT_W).slice(0, 2);
  drawLines(ctx, disclaimerLines, startX, footerTop + 24, 19);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B132B';
  ctx.font = '800 14.5px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CORE — PROTEIN & CREATINE  |  BUILD A STRONGER YOU', W / 2, H - 20);

  // Encode JPEG & wrap into valid A4 PDF
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1];
  const jpegBytes = base64ToUint8Array(base64);
  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, W, H);

  const filename =
    lang === 'ar' ? 'CORE-Coach-Plan-AR.pdf' : 'CORE-Coach-Plan-FR.pdf';
  const blobUrl = URL.createObjectURL(pdfBlob);

  // Direct download trigger (Desktop, Chrome Android, Safari)
  try {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  }

  return { filename, blobUrl };
}
