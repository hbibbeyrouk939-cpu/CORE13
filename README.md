# CORE — PROTEIN & CREATINE | Premium Athletic Editorial Storefront

واجهة عرض تفاعلية لمتجر **CORE — Protein & Creatine** باللغتين العربية (`RTL`) والفرنسية (`LTR`)، مع الأسعار بالأوقية الجديدة (`MRU`)، والطلب المباشر عبر WhatsApp (`49 12 09 59`) والتواصل عبر Snapchat (`core.co`).

## التشغيل المحلي

```bash
pnpm install
pnpm dev
```

*(أو باستخدام `npm install` ثم `npm run dev`).*

## البناء والتحقق قبل النشر على Vercel

```bash
npx tsc --noEmit
pnpm build
pnpm preview
```

## النشر على GitHub وVercel

1. ارفع محتوى مجلد `core-storefront` إلى مستودع GitHub.
2. اربط المستودع بمشروع جديد في Vercel (Framework Preset: `Vite`، Build Command: `npm run build` أو `pnpm build`، Output Directory: `dist`).
3. عند اعتماد نطاق الإنتاج النهائي (`https://...`)، أضف متغير البيئة `VITE_SITE_URL` في إعدادات Vercel لتفعيل الروابط المطلقة تلقائيًا في `JSON-LD`، وحدّث `og:image` و`twitter:image` في `index.html`.

## ملخص التحسينات المطبّقة (المراحل 1–7)

- **البيانات والأصول الحرجة (`P0`):**
  - إخفاء منتج الكرياتين (`creatine-ocn-120`) مؤقتًا دون حذف بياناته من `src/data/storeData.ts` بسبب تعارض الصورة (`NET WT. 300g`) مع البيانات (`120g`)، وإخفاء فلاتر الكرياتين/القوة تلقائيًا حتى توفير صورة `120g` مطابقة أو بيانات `300g` موثقة.
  - توثيق جميع الصور الـ 16 بأبعادها الحقيقية وقنوات الألوان في `src/data/assetManifest.ts`.
  - تقييد `whey-medium-biscuit-32.webp` (`290×433`) كـ `Card-only` وتقييد `shaker-ocn.webp` (`264×428`) بسقف أقل من دقتهما الطبيعية داخل `SafeImage.tsx`.
- **الاتجاه الفني والبطاقات (`P1`):**
  - إضافة `ProductArtDirection` متمايزة لكل فئة، إزالة الحلقات الدائرية والـ Glow المكرر، ربط الـ Stage بالمعلومات عبر جسر لوني، حذف زر «استكشف المنتج» المكرر، وتوازن الشبكة.
- **Hero والأقسام التعليمية (`P1`):**
  - إعادة بناء `HeroProductStage` كمشهد Product Launch صافٍ بلا طفو مستمر وبلا تكرار لرسالة التوصيل (مع إبقاء `DeliverySignalCard` في `#trust-delivery`).
  - توحيد المعالجة اللونية والأقنعة الاتجاهية (`RTL`/`LTR`) لـ `why-protein.webp` و`why-creatine.webp` وتخصيص إيقاع هاتف قصير ومريح.
- **الهاتف والوصول والموشن (`P0`/`P1`/`P2`):**
  - `focus trap` كامل و`Escape` وإعادة التركيز في `ProductStageModal` و`MobileMenu`، `drag handle` و`safe-area` ومنع تداخل `sticky CTA`، ومناطق لمس `>= 44×44px`، وفتح WhatsApp مباشر دون `setTimeout`.
  - حذف `productFloat` اللانهائي نهائيًا، توحيد هرمية ومدد `MotionPresets.ts`، حماية `prefers-reduced-motion`، وتأمين `layoutId`، مع تطبيق صقل `P2` في البطاقات والأقسام التعليمية والـ Footer.
  - الحفاظ الكامل على شعار `CoreLogo` الرسمي و`SnapchatIcon` و`WhatsAppIcon` داخل `src/components/BrandAssets.tsx` دون تعديل.
- **الأداء وSEO:**
  - تفعيل `noUnusedLocals` و`noUnusedParameters` في `tsconfig.json`، إزالة `availability: InStock` الثابت والمسارات النسبية من `JSON-LD`، وأبعاد صريحة للصور.

## خطوة خارج الكود مطلوبة محليًا للصور

تم تنظيف حواف وعزل صور العبوات الخمس (`whey-large-76`, `whey-medium-choco-32`, `whey-medium-biscuit-32`, `shaker-ocn`, `creatine-ocn`) وإزالة الهالات والانعكاسات السفلية المدمجة وفتحة مقبض الشيكر وتوحيدها على Canvas قياسي `1200×1400 RGBA` مع رفع الحدة والوضوح دون أي إعادة رسم بالذكاء الاصطناعي؛ والنسخ الخام الأصلية محفوظة داخل `raw-assets-backup/images/` (ومستثناة من النشر عبر `.gitignore`). قبل الإطلاق النهائي:
1. شغّل `node scripts/audit-and-backup-assets.mjs` لأخذ نسخة خام احتياطية في `raw-assets-backup/images/`.
2. نظّف الهالات الفاتحة والانعكاس الأرضي المدمج لصور العبوات في أداة تحرير صور محافظة واختبرها فوق خلفيات `#060D1F` و`#F7F6F2` و`#FFFFFF` دون إعادة رسم أي نص أو شعار.
