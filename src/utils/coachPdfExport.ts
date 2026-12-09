import { Lang, VISIBLE_PRODUCTS, formatPriceMru } from '../data/storeData';
import { CoachResult } from '../data/coachEngine';

/**
 * Pure TypeScript A4 PDF-1.4 builder wrapping a high-DPI JPEG image.
 * Uses the browser's native Canvas2D font shaping engine so Arabic RTL ligatures
 * and French Latin typography render with 100% accuracy and zero external bloat.
 */
function buildSinglePagePdfFromJpeg(
  jpegBytes: Uint8Array,
  imgWidthPx: number,
  imgHeightPx: number
): Blob {
  const pageWidthPt = 595.28; // A4 width in points
  const pageHeightPt = 841.89; // A4 height in points

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0]; // object 0 is free head
  let cursor = 0;

  const pushBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    cursor += bytes.length;
  };

  const pushStr = (str: string) => {
    pushBytes(encoder.encode(str));
  };

  // PDF Header with binary comment
  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // Object 1: Catalog
  offsets.push(cursor);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  offsets.push(cursor);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Object 3: Page
  offsets.push(cursor);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Object 4: JPEG Image XObject
  offsets.push(cursor);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidthPx} /Height ${imgHeightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // Object 5: Page Content Stream (fit image cleanly to full A4 page)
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
) {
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

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines?: number
): number {
  const rawLines = wrapTextLines(ctx, text, maxWidth);
  const lines = maxLines ? rawLines.slice(0, maxLines) : rawLines;
  let cursorY = y;
  for (const line of lines) {
    ctx.fillText(line, x, cursorY);
    cursorY += lineHeight;
  }
  return cursorY;
}

export async function exportCoachPlanPdf(
  result: CoachResult,
  lang: Lang
): Promise<{ filename: string }> {
  // Ensure web fonts (Alexandria, IBM Plex Sans Arabic, Plus Jakarta Sans) are ready
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system fonts if font readiness fails
    }
  }

  const isAr = lang === 'ar';
  const W = 1240;
  const H = 1754;
  const PAD = 54;
  const CONTENT_W = W - PAD * 2;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Configure native browser BiDi direction
  ctx.direction = isAr ? 'rtl' : 'ltr';
  const textAlignStart: CanvasTextAlign = isAr ? 'right' : 'left';
  const startX = isAr ? W - PAD : PAD;

  const displayFont = isAr
    ? '"Alexandria", "IBM Plex Sans Arabic", system-ui, sans-serif'
    : '"Plus Jakarta Sans", "Space Grotesk", system-ui, sans-serif';
  const bodyFont = isAr
    ? '"IBM Plex Sans Arabic", "Alexandria", system-ui, sans-serif'
    : '"Plus Jakarta Sans", system-ui, sans-serif';

  // Page Background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, W, H);

  // =========================================================================
  // 1. TOP DARK NAVY HEADER BANNER (CORE appears once)
  // =========================================================================
  const headerH = 212;
  const headerGrad = ctx.createLinearGradient(0, 0, W, headerH);
  headerGrad.addColorStop(0, '#060D1F');
  headerGrad.addColorStop(0.55, '#0B1E3D');
  headerGrad.addColorStop(1, '#0E355E');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, headerH);

  // Subtle cyan accent line at bottom of header
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, headerH - 5, W, 5);

  // Brand wordmark
  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 34px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('CORE', startX, 62);

  // Date & plan mode pill on opposite side
  const dateStr = new Intl.DateTimeFormat(isAr ? 'ar-MA' : 'fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
  ctx.textAlign = isAr ? 'left' : 'right';
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `600 18px ${bodyFont}`;
  ctx.fillText(dateStr, isAr ? PAD : W - PAD, 56);

  // Plan Title
  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 36px ${displayFont}`;
  ctx.fillText(result.planTitle[lang], startX, 122);

  // User Summary Line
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
  ctx.font = `500 18px ${bodyFont}`;
  ctx.fillText(summaryLine, startX, 168);

  let y = headerH + 26;

  // =========================================================================
  // 2. ADVICE SUMMARY CARD
  // =========================================================================
  ctx.font = `500 19px ${bodyFont}`;
  const adviceLines = wrapTextLines(ctx, result.adviceSummary[lang], CONTENT_W - 56);
  const adviceH = 62 + adviceLines.length * 29;

  drawRoundedRect(ctx, PAD, y, CONTENT_W, adviceH, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Accent bar on start side
  ctx.fillStyle = '#0284C7';
  drawRoundedRect(ctx, isAr ? W - PAD - 8 : PAD, y + 14, 8, adviceH - 28, 4);
  ctx.fill();

  const innerStartX = isAr ? W - PAD - 28 : PAD + 28;
  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#0284C7';
  ctx.font = `800 20px ${displayFont}`;
  ctx.fillText(isAr ? 'خلاصة النصيحة' : 'Conseil essentiel', innerStartX, y + 36);

  ctx.fillStyle = '#1E293B';
  ctx.font = `500 19px ${bodyFont}`;
  drawWrappedText(ctx, result.adviceSummary[lang], innerStartX, y + 68, CONTENT_W - 56, 29, 4);

  y += adviceH + 20;

  // =========================================================================
  // 3. TELEMETRY MACRO BAR (Obsidian Navy Card: Calories + P / C / F + Water)
  // =========================================================================
  const macroH = 164;
  drawRoundedRect(ctx, PAD, y, CONTENT_W, macroH, 20);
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
      value: `${formattedKcal}`,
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

  // Reverse visual order for RTL so Calories sits on the right
  const orderedCols = isAr ? [...macroCols].reverse() : macroCols;
  orderedCols.forEach((col, i) => {
    const colCenterX = PAD + colW * i + colW / 2;
    if (i > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAD + colW * i, y + 26);
      ctx.lineTo(PAD + colW * i, y + macroH - 26);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 17px ${bodyFont}`;
    ctx.fillText(col.title, colCenterX, y + 48);

    ctx.fillStyle = col.color;
    ctx.font = `800 38px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(col.value, colCenterX, y + 102);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 15px ${bodyFont}`;
    ctx.fillText(col.sub, colCenterX, y + 136);
  });

  y += macroH + 22;

  // =========================================================================
  // 4. DAILY NUTRITION MEALS CARD
  // =========================================================================
  const mealsH = 296;
  drawRoundedRect(ctx, PAD, y, CONTENT_W, mealsH, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#0B132B';
  ctx.font = `800 22px ${displayFont}`;
  ctx.fillText(
    result.input.planMode === 'economic'
      ? isAr
        ? 'النظام الغذائي اليومي الاقتصادي (بدون سلطة • بدون مكملات)'
        : 'Plan alimentaire économique (sans salade • 0 supplément)'
      : isAr
      ? 'النظام الغذائي اليومي المقترح'
      : 'Plan alimentaire quotidien suggéré',
    innerStartX,
    y + 40
  );

  let mealY = y + 80;
  for (const meal of result.meals) {
    // Dot marker
    ctx.fillStyle = '#0284C7';
    ctx.beginPath();
    ctx.arc(isAr ? W - PAD - 24 : PAD + 24, mealY - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    const mealTextX = isAr ? W - PAD - 40 : PAD + 40;
    const fullLine = `${meal.slot[lang]}: ${meal.description[lang]}`;
    ctx.fillStyle = '#1E293B';
    ctx.font = `600 18px ${bodyFont}`;
    mealY = drawWrappedText(ctx, fullLine, mealTextX, mealY, CONTENT_W - 68, 26, 2) + 10;
  }

  y += mealsH + 22;

  // =========================================================================
  // 5. TRAINING VOLUME + 7-DAY WEEKLY SCHEDULE CARD
  // =========================================================================
  const workoutH = 388;
  drawRoundedRect(ctx, PAD, y, CONTENT_W, workoutH, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#0B132B';
  ctx.font = `800 22px ${displayFont}`;
  ctx.fillText(
    result.input.gender === 'female'
      ? isAr
        ? 'البرنامج التدريبي الأنثوي وتوزيع الأسبوع'
        : 'Programme féminin & répartition hebdomadaire'
      : isAr
      ? 'مقادير التمرين والأوزان وتوزيع الأسبوع'
      : 'Volume d’entraînement & programme hebdomadaire',
    innerStartX,
    y + 40
  );

  ctx.fillStyle = '#1E293B';
  ctx.font = `600 17.5px ${bodyFont}`;
  let wy = drawWrappedText(
    ctx,
    `${isAr ? 'المقاومة والأوزان: ' : 'Résistance : '}${result.workout.resistanceSummary[lang]}`,
    innerStartX,
    y + 76,
    CONTENT_W - 56,
    25,
    2
  );
  wy = drawWrappedText(
    ctx,
    `${isAr ? 'الكارديو: ' : 'Cardio : '}${result.workout.cardioSummary[lang]}`,
    innerStartX,
    wy + 6,
    CONTENT_W - 56,
    25,
    2
  );

  // 7-day compact 2-column grid
  const gridTop = Math.max(wy + 14, y + 162);
  const cellGap = 14;
  const cellW = (CONTENT_W - 56 - cellGap) / 2;
  const cellH = 44;

  result.workout.schedule.forEach((day, idx) => {
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    const visualCol = isAr ? 1 - col : col;
    const cx = PAD + 28 + visualCol * (cellW + cellGap);
    const cy = gridTop + row * (cellH + 10);

    drawRoundedRect(ctx, cx, cy, cellW, cellH, 10);
    ctx.fillStyle = day.isRest ? '#F8FAFC' : '#F0F9FF';
    ctx.fill();
    ctx.strokeStyle = day.isRest ? '#E2E8F0' : '#BAE6FD';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = textAlignStart;
    ctx.fillStyle = day.isRest ? '#64748B' : '#0284C7';
    ctx.font = `800 15.5px ${bodyFont}`;
    const labelX = isAr ? cx + cellW - 14 : cx + 14;
    ctx.fillText(day.dayLabel[lang], labelX, cy + 27);

    ctx.textAlign = isAr ? 'left' : 'right';
    ctx.fillStyle = day.isRest ? '#64748B' : '#0B132B';
    ctx.font = `600 15px ${bodyFont}`;
    const focusX = isAr ? cx + 14 : cx + cellW - 14;
    const focusText = day.focus[lang];
    const trimmedFocus =
      focusText.length > 36 ? `${focusText.slice(0, 35)}…` : focusText;
    ctx.fillText(trimmedFocus, focusX, cy + 27);
  });

  y += workoutH + 22;

  // =========================================================================
  // 6. RECOMMENDATION CARD (CORE Supplement OR Economic Weekly Basket)
  // =========================================================================
  const recH = 220;
  drawRoundedRect(ctx, PAD, y, CONTENT_W, recH, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = textAlignStart;
  if (result.recommendation.kind === 'economic_basket') {
    ctx.fillStyle = '#0B132B';
    ctx.font = `800 21px ${displayFont}`;
    ctx.fillText(result.recommendation.title[lang], innerStartX, y + 38);

    let gy = y + 74;
    for (const grp of result.recommendation.groups) {
      ctx.fillStyle = '#0284C7';
      ctx.font = `800 16.5px ${bodyFont}`;
      ctx.fillText(`${grp.label[lang]}:`, innerStartX, gy);

      ctx.fillStyle = '#334155';
      ctx.font = `500 16.5px ${bodyFont}`;
      gy = drawWrappedText(ctx, grp.items[lang], innerStartX, gy + 24, CONTENT_W - 56, 22, 1) + 12;
    }
  } else {
    const primary = VISIBLE_PRODUCTS.find(
      (p) => p.id === result.recommendation.primaryProductId
    );
    ctx.fillStyle = '#0B132B';
    ctx.font = `800 21px ${displayFont}`;
    ctx.fillText(
      isAr ? 'مكملك المقترح من متجر CORE' : 'Votre complément recommandé CORE',
      innerStartX,
      y + 40
    );

    if (primary) {
      ctx.fillStyle = '#0284C7';
      ctx.font = `800 24px ${displayFont}`;
      ctx.fillText(
        `${primary.name[lang]}  —  ${formatPriceMru(primary.priceMru, lang)}`,
        innerStartX,
        y + 84
      );
    }

    ctx.fillStyle = '#334155';
    ctx.font = `500 18px ${bodyFont}`;
    const nextY = drawWrappedText(
      ctx,
      result.recommendation.reason[lang],
      innerStartX,
      y + 122,
      CONTENT_W - 56,
      26,
      2
    );

    if (result.recommendation.secondaryNote) {
      ctx.fillStyle = '#0369A1';
      ctx.font = `700 17px ${bodyFont}`;
      ctx.fillText(result.recommendation.secondaryNote[lang], innerStartX, nextY + 14);
    }
  }

  // =========================================================================
  // 7. PROFESSIONAL DISCLAIMER & FOOTER
  // =========================================================================
  const footerTop = H - 102;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD, footerTop);
  ctx.lineTo(W - PAD, footerTop);
  ctx.stroke();

  ctx.textAlign = textAlignStart;
  ctx.fillStyle = '#64748B';
  ctx.font = `500 14.5px ${bodyFont}`;
  drawWrappedText(ctx, result.disclaimer[lang], startX, footerTop + 26, CONTENT_W, 20, 2);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B132B';
  ctx.font = `800 15px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('CORE — PROTEIN & CREATINE  |  BUILD A STRONGER YOU', W / 2, H - 24);

  // Encode high-quality JPEG & wrap into valid A4 PDF
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1];
  const jpegBytes = base64ToUint8Array(base64);
  const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, W, H);

  const filename =
    lang === 'ar' ? 'CORE-Coach-Plan-AR.pdf' : 'CORE-Coach-Plan-FR.pdf';
  const blobUrl = URL.createObjectURL(pdfBlob);

  // Trigger direct download (works across desktop, Chrome Android & Safari)
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up object URL after download handoff
  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 15000);

  return { filename };
}
