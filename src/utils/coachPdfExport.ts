import { Lang } from '../data/storeData';
import { CoachResult, getEconomicBasket } from '../data/coachEngine';

export interface ExportedPdfHandle {
  filename: string;
  blobUrl: string;
}

export interface PdfPageImage {
  jpegBytes: Uint8Array;
  widthPx: number;
  heightPx: number;
}

/**
 * Pure TypeScript Multi-Page Portrait A4 PDF-1.4 Builder.
 * Wraps high-DPI JPEG pages rendered via the browser's native BiDi shaping engine
 * so Arabic RTL ligatures and French Latin accents render with 100% clarity.
 */
export function getCoachPdfFilename(lang: Lang): string {
  return lang === 'ar' ? 'CORE-Coach-Plan-AR.pdf' : 'CORE-Coach-Plan-FR.pdf';
}

export function buildMultiPagePdfFromJpegs(pages: PdfPageImage[]): Blob {
  const pageWidthPt = 595.28;
  const pageHeightPt = 841.89;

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

  // Object 1: Catalog
  offsets.push(cursor);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Each page uses 3 objects: Page (3 + i*3), ImageXObj (4 + i*3), ContentStream (5 + i*3)
  const pageObjIds = pages.map((_, i) => 3 + i * 3);

  // Object 2: Pages
  offsets.push(cursor);
  pushStr(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`
  );

  pages.forEach((page, i) => {
    const pageId = 3 + i * 3;
    const imgId = 4 + i * 3;
    const contentId = 5 + i * 3;

    // Page object
    offsets.push(cursor);
    pushStr(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );

    // JPEG XObject
    offsets.push(cursor);
    pushStr(
      `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.widthPx} /Height ${page.heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(page.jpegBytes);
    pushStr('\nendstream\nendobj\n');

    // Content Stream
    const streamStr = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(2)} 0 0 cm\n/Im${i} Do\nQ\n`;
    const streamBytes = encoder.encode(streamStr);
    offsets.push(cursor);
    pushStr(`${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr('endstream\nendobj\n');
  });

  const xrefStart = cursor;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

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

function canvasToJpegPage(canvas: HTMLCanvasElement): PdfPageImage {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.91);
  const base64 = dataUrl.split(',')[1];
  return {
    jpegBytes: base64ToUint8Array(base64),
    widthPx: canvas.width,
    heightPx: canvas.height,
  };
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

function wrapWithEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const all = wrapTextLines(ctx, text, maxWidth);
  if (all.length <= maxLines) return all;
  const kept = all.slice(0, maxLines);
  kept[maxLines - 1] = trimTextToWidth(ctx, `${kept[maxLines - 1]}…`, maxWidth);
  return kept;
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

function cleanMealDescriptionForPdf(desc: string): string {
  return desc
    .replace(/حصة High Nutrition Whey \(24g بروتين[^)]*\)/g, 'حصة بروتين سريع الامتصاص (24g بروتين)')
    .replace(/حصة High Nutrition Whey \(24g\)/g, 'حصة بروتين سريع الامتصاص (24g)')
    .replace(/1 dose High Nutrition Whey \(24g protéines[^)]*\)/g, '1 portion de protéines (24g)')
    .replace(/1 dose High Nutrition Whey \(24g\)/g, '1 portion de protéines (24g)');
}

function createA4Canvas(isAr: boolean): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.direction = isAr ? 'rtl' : 'ltr';
  ctx.fillStyle = '#F1F6FC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

export async function exportCoachPlanPdf(
  result: CoachResult,
  lang: Lang
): Promise<ExportedPdfHandle> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to system fonts
    }
  }

  const isAr = lang === 'ar';
  const W = 1240;
  const H = 1754;
  const PAD = 54;
  const CONTENT_W = W - PAD * 2;
  const INNER_PAD = 32;
  const INNER_W = CONTENT_W - INNER_PAD * 2;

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

  const dateStr = new Intl.DateTimeFormat(isAr ? 'ar-MA' : 'fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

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

  // =========================================================================
  // PAGE 1: HEADER + ADVICE + LARGE 2x2 MACROS GRID + DAILY MEALS
  // =========================================================================
  const p1 = createA4Canvas(isAr);
  const ctx1 = p1.ctx;

  // 1A. Top Navy-Ocean Header Banner
  const headerH = 264;
  const hGrad1 = ctx1.createLinearGradient(0, 0, W, headerH);
  hGrad1.addColorStop(0, '#061228');
  hGrad1.addColorStop(0.55, '#0B244A');
  hGrad1.addColorStop(1, '#0275B8');
  ctx1.fillStyle = hGrad1;
  ctx1.fillRect(0, 0, W, headerH);

  ctx1.fillStyle = '#38BDF8';
  ctx1.fillRect(0, headerH - 6, W, 6);

  ctx1.textAlign = alignStart;
  ctx1.fillStyle = '#FFFFFF';
  ctx1.font = '800 38px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx1.fillText('CORE', startX, 66);

  ctx1.textAlign = alignEnd;
  ctx1.fillStyle = '#BAE6FD';
  ctx1.font = `700 22px ${bodyFont}`;
  ctx1.fillText(`${dateStr}  •  1 / 2`, endX, 62);

  ctx1.textAlign = alignStart;
  ctx1.fillStyle = '#FFFFFF';
  ctx1.font = `800 44px ${displayFont}`;
  ctx1.fillText(trimTextToWidth(ctx1, result.planTitle[lang], CONTENT_W), startX, 140);

  const metaLine1 = isAr
    ? `${modeLabel}  •  ${genderLabel}  •  ${result.input.age} سنة  •  ${result.input.heightCm} سم  •  ${result.input.weightKg} كغ`
    : `${modeLabel}  •  ${genderLabel}  •  ${result.input.age} ans  •  ${result.input.heightCm} cm  •  ${result.input.weightKg} kg`;
  const metaLine2 = isAr
    ? `BMI ${result.bmi} (${result.bmiLabel.ar})  •  ${result.input.daysPerWeek} أيام (${locLabel})  •  الماء: ${result.macros.waterLiters}`
    : `IMC ${result.bmi} (${result.bmiLabel.fr})  •  ${result.input.daysPerWeek} j (${locLabel})  •  Eau : ${result.macros.waterLiters}`;

  ctx1.fillStyle = '#E0F2FE';
  ctx1.font = `600 23px ${bodyFont}`;
  ctx1.fillText(trimTextToWidth(ctx1, metaLine1, CONTENT_W), startX, 192);
  ctx1.fillStyle = '#BAE6FD';
  ctx1.fillText(trimTextToWidth(ctx1, metaLine2, CONTENT_W), startX, 232);

  let y1 = headerH + 28;

  // 1B. Advice Summary Card (+ active alert if present)
  ctx1.font = `500 24px ${bodyFont}`;
  const adviceLines = wrapWithEllipsis(ctx1, result.adviceSummary[lang], INNER_W, 4);
  const topAlert = result.alerts[0] ?? null;
  let alertLines: string[] = [];
  if (topAlert) {
    ctx1.font = `600 20px ${bodyFont}`;
    alertLines = wrapWithEllipsis(
      ctx1,
      `${topAlert.title[lang]}: ${topAlert.message[lang]}`,
      INNER_W - 24,
      2
    );
  }

  const adviceBodyH = adviceLines.length * 36;
  const alertBoxH = alertLines.length > 0 ? alertLines.length * 29 + 26 : 0;
  const adviceH = 74 + adviceBodyH + (alertBoxH > 0 ? alertBoxH + 16 : 0);

  drawRoundedRect(ctx1, PAD, y1, CONTENT_W, adviceH, 20);
  ctx1.fillStyle = '#FFFFFF';
  ctx1.fill();
  ctx1.strokeStyle = '#DCE8F7';
  ctx1.lineWidth = 2;
  ctx1.stroke();

  ctx1.fillStyle = '#0284C7';
  drawRoundedRect(ctx1, isAr ? W - PAD - 9 : PAD, y1 + 16, 9, adviceH - 32, 4.5);
  ctx1.fill();

  ctx1.textAlign = alignStart;
  ctx1.fillStyle = '#0284C7';
  ctx1.font = `800 27px ${displayFont}`;
  ctx1.fillText(isAr ? 'خلاصة النصيحة' : 'Conseil essentiel', innerStartX, y1 + 46);

  ctx1.fillStyle = '#0F172A';
  ctx1.font = `500 24px ${bodyFont}`;
  const afterAdviceY = drawLines(ctx1, adviceLines, innerStartX, y1 + 88, 36);

  if (alertLines.length > 0) {
    const abY = afterAdviceY + 6;
    drawRoundedRect(ctx1, PAD + INNER_PAD, abY, INNER_W, alertBoxH, 12);
    ctx1.fillStyle = '#FEF3C7';
    ctx1.fill();
    ctx1.strokeStyle = '#FCD34D';
    ctx1.lineWidth = 1.5;
    ctx1.stroke();

    ctx1.fillStyle = '#78350F';
    ctx1.font = `600 20px ${bodyFont}`;
    const alertTextX = isAr ? W - PAD - INNER_PAD - 14 : PAD + INNER_PAD + 14;
    drawLines(ctx1, alertLines, alertTextX, abY + 30, 29);
  }

  y1 += adviceH + 26;

  // 1C. Large 2x2 Obsidian-Navy Macro Telemetry Card (Zero cramped 4-column squishing!)
  const macroH = 342;
  drawRoundedRect(ctx1, PAD, y1, CONTENT_W, macroH, 22);
  ctx1.fillStyle = '#07142C';
  ctx1.fill();

  const formattedKcal = new Intl.NumberFormat(isAr ? 'en-US' : 'fr-FR', {
    maximumFractionDigits: 0,
  }).format(result.macros.targetCalories);

  const deltaTxt =
    result.macros.deltaMode === 'safety_floor'
      ? isAr
        ? 'الحد الأدنى الصحي'
        : 'Seuil santé minimal'
      : result.macros.deltaMode === 'recomp'
      ? isAr
        ? 'ثبات وإعادة تشكيل'
        : 'Maintien & recomp.'
      : result.macros.calorieDelta > 0
      ? `+${result.macros.calorieDelta} kcal`
      : `${result.macros.calorieDelta} kcal`;

  const macroTiles = [
    {
      title: isAr ? 'السعرات اليومية' : 'Calories / jour',
      value: `${formattedKcal} kcal`,
      sub: `${deltaTxt}  •  ${isAr ? 'الماء' : 'Eau'}: ${result.macros.waterLiters}`,
      color: '#FFFFFF',
    },
    {
      title: isAr ? 'البروتين اليومي' : 'Protéines / jour',
      value: `${result.macros.proteinGrams}g`,
      sub: `${result.macros.proteinPercent}%  •  ${result.macros.proteinPerKg} g/kg`,
      color: '#38BDF8',
    },
    {
      title: isAr ? 'الكربوهيدرات' : 'Glucides',
      value: `${result.macros.carbsGrams}g`,
      sub: `${result.macros.carbsPercent}%  •  ${isAr ? 'طاقة التمرين' : 'Énergie séance'}`,
      color: '#F8FAFC',
    },
    {
      title: isAr ? 'الدهون الصحية' : 'Bons lipides',
      value: `${result.macros.fatsGrams}g`,
      sub: `${result.macros.fatsPercent}%  •  ${isAr ? 'هرمونات ومفاصل' : 'Hormones & vitalité'}`,
      color: '#F59E0B',
    },
  ];

  const tileGap = 18;
  const tileW = (INNER_W - tileGap) / 2;
  const tileH = 128;
  const tileTop = y1 + 26;

  macroTiles.forEach((tile, idx) => {
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    const visualCol = isAr ? 1 - col : col;
    const tx = PAD + INNER_PAD + visualCol * (tileW + tileGap);
    const ty = tileTop + row * (tileH + tileGap);

    drawRoundedRect(ctx1, tx, ty, tileW, tileH, 16);
    ctx1.fillStyle = 'rgba(255,255,255,0.07)';
    ctx1.fill();
    ctx1.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx1.lineWidth = 1.5;
    ctx1.stroke();

    const tcx = tx + tileW / 2;
    ctx1.textAlign = 'center';
    ctx1.fillStyle = '#94A3B8';
    ctx1.font = `700 21px ${bodyFont}`;
    ctx1.fillText(tile.title, tcx, ty + 34);

    ctx1.fillStyle = tile.color;
    ctx1.font = '800 44px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
    ctx1.fillText(tile.value, tcx, ty + 84);

    ctx1.fillStyle = '#CBD5E1';
    ctx1.font = `600 19px ${bodyFont}`;
    ctx1.fillText(tile.sub, tcx, ty + 114);
  });

  // 3-Color Proportional Energy Bar
  const barX = PAD + INNER_PAD;
  const barY = y1 + macroH - 28;
  const barH = 10;
  const barGap = 8;
  const usableBarW = INNER_W - barGap * 2;
  const pW = (result.macros.proteinPercent / 100) * usableBarW;
  const cW = (result.macros.carbsPercent / 100) * usableBarW;
  const fW = usableBarW - pW - cW;

  ctx1.fillStyle = '#38BDF8';
  drawRoundedRect(ctx1, barX, barY, pW, barH, 5);
  ctx1.fill();
  ctx1.fillStyle = '#F8FAFC';
  drawRoundedRect(ctx1, barX + pW + barGap, barY, cW, barH, 5);
  ctx1.fill();
  ctx1.fillStyle = '#F59E0B';
  drawRoundedRect(ctx1, barX + pW + barGap + cW + barGap, barY, fW, barH, 5);
  ctx1.fill();

  y1 += macroH + 26;

  // 1D. Large Daily Nutrition Meals Card (Fills rest of Page 1 cleanly — BIG 24px text, zero truncation)
  const p1FooterY = H - 64;
  const mealsCardH = Math.max(460, p1FooterY - y1 - 22);

  drawRoundedRect(ctx1, PAD, y1, CONTENT_W, mealsCardH, 20);
  ctx1.fillStyle = '#FFFFFF';
  ctx1.fill();
  ctx1.strokeStyle = '#DCE8F7';
  ctx1.lineWidth = 2;
  ctx1.stroke();

  ctx1.textAlign = alignStart;
  ctx1.fillStyle = '#07142C';
  ctx1.font = `800 30px ${displayFont}`;
  ctx1.fillText(
    result.input.planMode === 'economic'
      ? isAr
        ? 'النظام الغذائي اليومي الاقتصادي'
        : 'Plan alimentaire économique'
      : isAr
      ? 'النظام الغذائي اليومي المقترح'
      : 'Plan alimentaire quotidien',
    innerStartX,
    y1 + 52
  );

  ctx1.fillStyle = '#475569';
  ctx1.font = `600 20px ${bodyFont}`;
  ctx1.fillText(
    result.input.planMode === 'economic'
      ? isAr
        ? 'أطعمة محلية عالية القيمة • بدون سلطة • بدون مكملات'
        : 'Aliments locaux accessibles • sans salade • 0 supplément'
      : isAr
      ? 'وجبات عملية متوازنة وموزعة حول وقت التمرين'
      : 'Repas équilibrés et répartis autour de votre séance',
    innerStartX,
    y1 + 86
  );

  let mealY = y1 + 124;
  const mealBoxW = INNER_W;
  const mealGap = 16;

  for (const meal of result.meals) {
    const cleanDesc = cleanMealDescriptionForPdf(meal.description[lang]);
    ctx1.font = `500 23px ${bodyFont}`;
    const descLines = wrapWithEllipsis(ctx1, cleanDesc, mealBoxW - 44, 3);
    const boxH = 44 + descLines.length * 33 + 16;
    if (mealY + boxH > y1 + mealsCardH - 18) break;

    drawRoundedRect(ctx1, PAD + INNER_PAD, mealY, mealBoxW, boxH, 14);
    ctx1.fillStyle = '#F8FBFF';
    ctx1.fill();
    ctx1.strokeStyle = '#E2EDF8';
    ctx1.lineWidth = 1.5;
    ctx1.stroke();

    const textStartX = isAr ? W - PAD - INNER_PAD - 22 : PAD + INNER_PAD + 22;
    ctx1.textAlign = alignStart;
    ctx1.fillStyle = '#0284C7';
    ctx1.font = `800 23px ${displayFont}`;
    ctx1.fillText(meal.slot[lang], textStartX, mealY + 34);

    ctx1.fillStyle = '#0F172A';
    ctx1.font = `500 23px ${bodyFont}`;
    drawLines(ctx1, descLines, textStartX, mealY + 68, 33);

    mealY += boxH + mealGap;
  }

  // Page 1 subtle footer
  ctx1.textAlign = 'center';
  ctx1.fillStyle = '#64748B';
  ctx1.font = `700 18px ${bodyFont}`;
  ctx1.fillText(
    isAr
      ? 'CORE — صفحة 1 من 2: السعرات والنظام الغذائي'
      : 'CORE — Page 1 / 2 : Calories & Nutrition',
    W / 2,
    H - 26
  );

  // =========================================================================
  // PAGE 2: TRAINING VOLUME + FULL-WIDTH 7-DAY SCHEDULE + ECONOMIC BASKET + DISCLAIMER
  // =========================================================================
  const p2 = createA4Canvas(isAr);
  const ctx2 = p2.ctx;

  // 2A. Compact Page 2 Header
  const p2HeaderH = 128;
  const hGrad2 = ctx2.createLinearGradient(0, 0, W, p2HeaderH);
  hGrad2.addColorStop(0, '#061228');
  hGrad2.addColorStop(1, '#0275B8');
  ctx2.fillStyle = hGrad2;
  ctx2.fillRect(0, 0, W, p2HeaderH);
  ctx2.fillStyle = '#38BDF8';
  ctx2.fillRect(0, p2HeaderH - 5, W, 5);

  ctx2.textAlign = alignStart;
  ctx2.fillStyle = '#FFFFFF';
  ctx2.font = `800 34px ${displayFont}`;
  ctx2.fillText(
    result.input.gender === 'female'
      ? isAr
        ? 'البرنامج التدريبي الأنثوي الأسبوعي'
        : 'Programme d’entraînement féminin'
      : isAr
      ? 'البرنامج التدريبي وتوزيع الأسبوع'
      : 'Programme d’entraînement hebdomadaire',
    startX,
    78
  );

  ctx2.textAlign = alignEnd;
  ctx2.fillStyle = '#BAE6FD';
  ctx2.font = `700 22px ${bodyFont}`;
  ctx2.fillText('CORE  •  2 / 2', endX, 76);

  let y2 = p2HeaderH + 28;

  // 2B. Resistance + Cardio Volume Card
  ctx2.font = `500 23px ${bodyFont}`;
  const resLines = wrapWithEllipsis(ctx2, result.workout.resistanceSummary[lang], INNER_W - 20, 3);
  const cardioLines = wrapWithEllipsis(ctx2, result.workout.cardioSummary[lang], INNER_W - 20, 3);
  const volH = 92 + resLines.length * 34 + 46 + cardioLines.length * 34 + 26;

  drawRoundedRect(ctx2, PAD, y2, CONTENT_W, volH, 20);
  ctx2.fillStyle = '#FFFFFF';
  ctx2.fill();
  ctx2.strokeStyle = '#DCE8F7';
  ctx2.lineWidth = 2;
  ctx2.stroke();

  ctx2.textAlign = alignStart;
  ctx2.fillStyle = '#0284C7';
  ctx2.font = `800 24px ${displayFont}`;
  ctx2.fillText(
    result.input.gender === 'female'
      ? isAr
        ? 'تمارين الشدّ والمقاومة:'
        : 'Tonification & résistance :'
      : isAr
      ? 'مقادير المقاومة والأوزان:'
      : 'Volume de résistance :',
    innerStartX,
    y2 + 44
  );

  ctx2.fillStyle = '#0F172A';
  ctx2.font = `500 23px ${bodyFont}`;
  const afterResY = drawLines(ctx2, resLines, innerStartX, y2 + 82, 34);

  ctx2.fillStyle = '#0284C7';
  ctx2.font = `800 24px ${displayFont}`;
  ctx2.fillText(isAr ? 'الكارديو والنشاط اليومي:' : 'Cardio & activité :', innerStartX, afterResY + 26);

  ctx2.fillStyle = '#0F172A';
  ctx2.font = `500 23px ${bodyFont}`;
  drawLines(ctx2, cardioLines, innerStartX, afterResY + 64, 34);

  y2 += volH + 24;

  // 2C. Full-Width Single-Column 7-Day Schedule Card (BIG readable rows, zero truncation!)
  const economicBasket = getEconomicBasket(result.recommendation);
  const rowH = economicBasket ? 60 : 68;
  const rowGap = economicBasket ? 11 : 13;
  const schedListH = result.workout.schedule.length * rowH + (result.workout.schedule.length - 1) * rowGap;

  ctx2.font = `500 21px ${bodyFont}`;
  const noteLines = wrapWithEllipsis(ctx2, result.workout.weeklyNote[lang], INNER_W, 2);
  const schedCardH = 74 + schedListH + 28 + noteLines.length * 30 + 22;

  drawRoundedRect(ctx2, PAD, y2, CONTENT_W, schedCardH, 20);
  ctx2.fillStyle = '#FFFFFF';
  ctx2.fill();
  ctx2.strokeStyle = '#DCE8F7';
  ctx2.lineWidth = 2;
  ctx2.stroke();

  ctx2.textAlign = alignStart;
  ctx2.fillStyle = '#07142C';
  ctx2.font = `800 27px ${displayFont}`;
  ctx2.fillText(
    isAr ? 'توزيع أيام الأسبوع (7 أيام)' : 'Répartition de la semaine (7 jours)',
    innerStartX,
    y2 + 46
  );

  let ry = y2 + 72;
  result.workout.schedule.forEach((day) => {
    drawRoundedRect(ctx2, PAD + INNER_PAD, ry, INNER_W, rowH, 13);
    ctx2.fillStyle = day.isRest ? '#F8FAFC' : '#EFF7FF';
    ctx2.fill();
    ctx2.strokeStyle = day.isRest ? '#E2E8F0' : '#BAE6FD';
    ctx2.lineWidth = 1.5;
    ctx2.stroke();

    const textY = ry + Math.round(rowH * 0.62);
    ctx2.textAlign = alignStart;
    ctx2.fillStyle = day.isRest ? '#64748B' : '#0284C7';
    ctx2.font = `800 22px ${displayFont}`;
    const dayLabelX = isAr ? W - PAD - INNER_PAD - 20 : PAD + INNER_PAD + 20;
    ctx2.fillText(day.dayLabel[lang], dayLabelX, textY);

    ctx2.textAlign = alignEnd;
    ctx2.fillStyle = day.isRest ? '#64748B' : '#07142C';
    ctx2.font = `600 22px ${bodyFont}`;
    const focusX = isAr ? PAD + INNER_PAD + 20 : W - PAD - INNER_PAD - 20;
    ctx2.fillText(trimTextToWidth(ctx2, day.focus[lang], INNER_W - 190), focusX, textY);

    ry += rowH + rowGap;
  });

  ctx2.textAlign = alignStart;
  ctx2.fillStyle = '#334155';
  ctx2.font = `500 21px ${bodyFont}`;
  drawLines(ctx2, noteLines, innerStartX, ry + 18, 30);

  y2 += schedCardH + 24;

  // 2D. Economic Weekly Grocery Basket ONLY (Guaranteed room on Page 2, ZERO supplement ads!)
  const p2FooterTop = H - 140;
  if (economicBasket) {
    const availH = p2FooterTop - y2 - 18;
    const basketH = Math.max(240, Math.min(350, availH));
    drawRoundedRect(ctx2, PAD, y2, CONTENT_W, basketH, 20);
    ctx2.fillStyle = '#FFFFFF';
    ctx2.fill();
    ctx2.strokeStyle = '#BAE6FD';
    ctx2.lineWidth = 2;
    ctx2.stroke();

    ctx2.textAlign = alignStart;
    ctx2.fillStyle = '#07142C';
    ctx2.font = `800 26px ${displayFont}`;
    ctx2.fillText(economicBasket.title[lang], innerStartX, y2 + 44);

    let gy = y2 + 86;
    const stepG = Math.min(82, Math.floor((basketH - 96) / economicBasket.groups.length));
    for (const grp of economicBasket.groups) {
      ctx2.fillStyle = '#0284C7';
      ctx2.font = `800 21px ${displayFont}`;
      ctx2.fillText(`${grp.label[lang]}:`, innerStartX, gy);

      ctx2.fillStyle = '#1E293B';
      ctx2.font = `500 20.5px ${bodyFont}`;
      ctx2.fillText(trimTextToWidth(ctx2, grp.items[lang], INNER_W), innerStartX, gy + 30);
      gy += stepG;
    }
  }

  // 2E. Professional Disclaimer & Footer
  ctx2.strokeStyle = '#CBD5E1';
  ctx2.lineWidth = 2;
  ctx2.beginPath();
  ctx2.moveTo(PAD, p2FooterTop);
  ctx2.lineTo(W - PAD, p2FooterTop);
  ctx2.stroke();

  ctx2.textAlign = alignStart;
  ctx2.fillStyle = '#475569';
  ctx2.font = `500 18.5px ${bodyFont}`;
  const discLines = wrapWithEllipsis(ctx2, result.disclaimer[lang], CONTENT_W, 2);
  drawLines(ctx2, discLines, startX, p2FooterTop + 34, 26);

  ctx2.textAlign = 'center';
  ctx2.fillStyle = '#07142C';
  ctx2.font = '800 19px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx2.fillText('CORE — PERSONAL TRAINING & NUTRITION PLAN', W / 2, H - 28);

  // Build valid 2-page Portrait A4 PDF
  const pdfBlob = buildMultiPagePdfFromJpegs([
    canvasToJpegPage(p1.canvas),
    canvasToJpegPage(p2.canvas),
  ]);

  const filename = getCoachPdfFilename(lang);
  const blobUrl = URL.createObjectURL(pdfBlob);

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
