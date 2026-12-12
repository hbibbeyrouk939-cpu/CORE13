# CORE — PROTEIN & CREATINE | Athletic Storefront & Coach CORE

واجهة متجر تفاعلية ومستشار رياضي وغذائي (**كوتش CORE**) لمتجر **CORE — Protein & Creatine** في موريتانيا باللغتين العربية (`RTL`) والفرنسية (`LTR`)، مع التسعير بالأوقية الجديدة (`MRU`)، والطلب المباشر عبر WhatsApp (`49 12 09 59`) والتواصل عبر Snapchat (`core.co`).

---

## الأوامر الأساسية

```bash
# تثبيت الحزم
npm install

# تشغيل بيئة التطوير المحلية
npm run dev

# فحص الأنواع (TypeScript Strict)
npm run typecheck

# تشغيل الاختبارات الآلية (Vitest — 80 سيناريو لكوتش CORE + المتجر + التوجيه + PDF)
npm test

# فحص سلامة الصور والأصول وترويسات الأمان
npm run verify:assets

# بوابة التحقق الشاملة قبل النشر (TypeScript + Vitest + Assets + Production Build)
npm run verify
```

---

## البنية الهندسية للمشروع

* **`src/components/HeroGateway.tsx`**: بوابة الدخول السينمائية (إصدار الهاتف `9:16` مستقل + شاشة الحاسوب العريضة `Split-Screen`).
* **`src/components/SiteHeader.tsx`**: شريط تنقل علوي موحّد عبر جميع الصفحات مع تمييز الصفحة النشطة (`aria-current="page"`).
* **`src/components/ProductCatalog.tsx` & `src/components/EducationalFeatureSection.tsx`**: عرض المنتجات والفلاتر والأقسام التثقيفية (لماذا البروتين؟ ولماذا الكرياتين؟).
* **`src/components/CoachCoreView.tsx` + `CoachInputForm.tsx` + `CoachMacroStage.tsx` + `CoachResultCards.tsx`**: مستشار **كوتش CORE** بصفحتيه، التبديل المباشر بين الخطوتين، لوحة المعاينة الحيّة على الحاسوب، وتصدير خطة `PDF` بصفحتين `A4`.
* **`src/components/TrustDeliveryView.tsx`**: صفحة الثقة والتوصيل المجاني المرتبطة بشريط التنقل العلوي الموحّد مع روابط العودة للمتجر وكوتش CORE.
* **`src/data/coachEngine.ts`**: محرّك حساب `BMI` و`Mifflin-St Jeor` والماكروز وبوابات الأمان الصحي وحماية اليافعين والخطة الاقتصادية.
* **`src/utils/routing.ts` & `src/utils/coachPdfExport.ts`**: توجيه المسارات عبر الـ Hash ومولّد ملفات `PDF-1.4` النقي.
* **`src/__tests__/` & `scripts/verify-assets.mjs`**: منظومة الاختبارات الآلية وفحص الأصول والأداء.

---

## النشر على GitHub وVercel

1. شغّل `npm run verify` محلياً للتأكد من نجاح الفحوصات الأربعة دون أي أخطاء.
2. ادفع التغييرات إلى مستودع GitHub عبر **GitHub Desktop**.
3. في Vercel:
   * **Framework Preset:** `Vite`
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist`
   * ترويسات الأمان والتخزين المؤقت (`Cache-Control`) مُعدّة مسبقاً في `vercel.json`.
