export type Lang = 'ar' | 'fr';
export type Category = 'all' | 'protein' | 'creatine' | 'accessories';
export type Goal = 'all' | 'muscle' | 'strength' | 'recovery' | 'essential';
export type CardThemeVariant = 'editorial' | 'dark' | 'cobalt';

export type ProductVisibility = 'visible' | 'hidden_pending_asset_match';

export type ProductAssetEligibility =
  | 'hero-eligible'
  | 'card-and-modal'
  | 'card-only'
  | 'capped-native'
  | 'hidden-mismatch';

export interface ProductAssetConstraints {
  naturalWidth: number;
  naturalHeight: number;
  /** Hard display ceiling to prevent upscaling low-resolution packaging assets */
  maxDisplayWidth?: number;
  maxDisplayHeight?: number;
  eligibility: ProductAssetEligibility;
  targetCutoutPath: string;
  targetLifestylePath: string;
}

export interface ProductArtDirection {
  stageBackground: string;
  glowType: 'radial' | 'beam' | 'grid' | 'none';
  decorativeElement: 'ring' | 'beam' | 'grid' | 'measure' | 'none';
  visualScale: number;
  visualOffset: { x: number; y: number };
  shadowStyle: 'soft' | 'grounded' | 'none';
  surfaceTone: 'dark-flagship' | 'sky-crimson' | 'light-precision' | 'warm-biscuit' | 'dark-grid' | 'light-sky' | 'cobalt-measure';
  accentLineHex: string;
  stageTag: Record<Lang, string>;
}

export interface Product {
  id: string;
  visibility: ProductVisibility;
  visibilityReason?: string;
  category: Exclude<Category, 'all'>;
  goals: Exclude<Goal, 'all'>[];
  priceMru: number;
  accentHex: string;
  themeVariant: CardThemeVariant;
  stageMetric: string;
  image: string;
  lifestyleImage: string;
  assetConstraints: ProductAssetConstraints;
  artDirection: ProductArtDirection;
  badgeKey: 'bestValue' | 'popular' | 'favoriteTaste' | 'purePower' | 'gymEssential';
  name: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  flavor: Record<Lang, string>;
  weight: string;
  servings: Record<Lang, string>;
  proteinOrDose: Record<Lang, string>;
  /** Concise single-line card copy; full details remain in ProductStageModal */
  cardSummary: Record<Lang, string>;
  shortDesc: Record<Lang, string>;
  pills: Record<Lang, string[]>;
  ingredients: Record<Lang, string[]>;
  benefits: Record<Lang, string[]>;
  usage: Record<Lang, string>;
  macros: {
    label: Record<Lang, string>;
    value: string;
    percent: number;
  }[];
}

export const BRAND_LINKS = {
  whatsappNumber: '22249120959',
  whatsappDisplay: '49 12 09 59',
  whatsappBase: 'https://wa.me/22249120959',
  snapchatUrl: 'https://www.snapchat.com/add/core.co',
  snapchatHandle: 'core.co',
} as const;

export function formatPriceMru(price: number, lang: Lang): string {
  const formatted = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(price);
  return `${formatted} MRU`;
}

export function getContrastTextColor(hex: string): '#FFFFFF' | '#060D1F' {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.36 ? '#060D1F' : '#FFFFFF';
}

export function buildWhatsAppOrderMessage(product: Product, lang: Lang): string {
  return lang === 'ar'
    ? `السلام عليكم CORE\nأود الاستفسار عن التوفر وطلب المنتج التالي:\n• ${product.name.ar} (${product.flavor.ar} - ${product.weight})\n• السعر المعلن: ${formatPriceMru(product.priceMru, lang)}\n• المنطقة للتوصيل المجاني:`
    : `Bonjour CORE\nJe souhaite vérifier la disponibilité et commander :\n• ${product.name.fr} (${product.flavor.fr} - ${product.weight})\n• Prix affiché : ${formatPriceMru(product.priceMru, lang)}\n• Ma zone pour la livraison gratuite :`;
}

export function buildWhatsAppOrderUrl(product: Product, lang: Lang): string {
  return `${BRAND_LINKS.whatsappBase}?text=${encodeURIComponent(buildWhatsAppOrderMessage(product, lang))}`;
}

export interface BundleOffer {
  id: string;
  priceMru: number;
  image: string;
  naturalWidth: number;
  naturalHeight: number;
  badge: Record<Lang, string>;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  categories: readonly Exclude<Category, 'all'>[];
}

export const BUNDLE_OFFER: BundleOffer = {
  id: 'bundle-whey-76-shaker',
  priceMru: 2050,
  image: '/images/bundle-whey-shaker.webp',
  naturalWidth: 1400,
  naturalHeight: 1180,
  badge: {
    ar: 'عرض التوفير الخاص',
    fr: 'Offre Pack Économie',
  },
  title: {
    ar: 'بكج التوفير: بروتين + شيكر',
    fr: 'Pack Économie : Protéine + Shaker',
  },
  subtitle: {
    ar: 'بروتين High Nutrition (76 حصة) مع شيكر Protein OCN الرياضي',
    fr: 'Protéine High Nutrition (76 portions) avec Shaker sportif Protein OCN',
  },
  categories: ['protein', 'accessories'],
};

export function buildWhatsAppBundleOrderMessage(offer: BundleOffer, lang: Lang): string {
  return lang === 'ar'
    ? `السلام عليكم CORE\nأود الاستفسار عن التوفر وطلب عرض التوفير التالي:\n• ${offer.title.ar} (${offer.subtitle.ar})\n• السعر المعلن: ${formatPriceMru(offer.priceMru, lang)}\n• المنطقة للتوصيل المجاني:`
    : `Bonjour CORE\nJe souhaite vérifier la disponibilité et commander le pack suivant :\n• ${offer.title.fr} (${offer.subtitle.fr})\n• Prix affiché : ${formatPriceMru(offer.priceMru, lang)}\n• Ma zone pour la livraison gratuite :`;
}

export function buildWhatsAppBundleOrderUrl(offer: BundleOffer, lang: Lang): string {
  return `${BRAND_LINKS.whatsappBase}?text=${encodeURIComponent(buildWhatsAppBundleOrderMessage(offer, lang))}`;
}


export const PRODUCTS: Product[] = [
  {
    id: 'whey-large-76',
    visibility: 'visible',
    category: 'protein',
    goals: ['muscle', 'recovery'],
    priceMru: 2000,
    accentHex: '#DC2626',
    themeVariant: 'editorial',
    stageMetric: '76',
    image: '/images/whey-large-76.webp',
    lifestyleImage: '/images/lifestyle-whey-large.webp',
    assetConstraints: {
      naturalWidth: 1200,
      naturalHeight: 1400,
      maxDisplayWidth: 1200,
      maxDisplayHeight: 1400,
      eligibility: 'hero-eligible',
      targetCutoutPath: '/images/products/cutout/whey-large-76.webp',
      targetLifestylePath: '/images/products/lifestyle/lifestyle-whey-large.webp',
    },
    artDirection: {
      stageBackground: 'linear-gradient(148deg, #BAE6FD 0%, #E0F2FE 52%, #FEE2E2 100%)',
      glowType: 'beam',
      decorativeElement: 'beam',
      visualScale: 1,
      visualOffset: { x: 0, y: 0 },
      shadowStyle: 'grounded',
      surfaceTone: 'sky-crimson',
      accentLineHex: '#D97706',
      stageTag: { ar: '76 حصة • حجم اقتصادي', fr: '76 doses • Grand format' },
    },
    badgeKey: 'bestValue',
    name: {
      ar: 'High Nutrition Whey — الحجم الكبير',
      fr: 'High Nutrition Whey — Format Large',
    },
    subtitle: {
      ar: 'مزيج من بروتين مصل اللبن (Concentrate + Isolate + Hydrolysate)',
      fr: 'Mélange de protéines de lactosérum (Concentrate + Isolate + Hydrolysate)',
    },
    flavor: { ar: 'نكهة الشوكولاتة', fr: 'Saveur Chocolat' },
    weight: '2280g (5 lbs)',
    servings: { ar: '76 حصة', fr: '76 portions' },
    proteinOrDose: { ar: '24g بروتين / حصة', fr: '24g Protéine / dose' },
    cardSummary: {
      ar: 'تركيبة واي ثلاثية بـ 24g بروتين للحصة واستمرارية طويلة.',
      fr: 'Matrice triple-whey à 24g de protéines par dose pour durer.',
    },
    shortDesc: {
      ar: 'عبوة اقتصادية تساعد على تغطية احتياجك اليومي من البروتين ضمن روتين التمرين والتغذية المتوازن.',
      fr: 'Un format économique conçu pour vous aider à couvrir vos besoins quotidiens en protéines dans le cadre d’une routine équilibrée.',
    },
    pills: {
      ar: ['24g بروتين', '76 حصة', '2280g'],
      fr: ['24g Protéine', '76 Portions', '2280g'],
    },
    ingredients: {
      ar: [
        'مركز بروتين مصل اللبن (Whey Concentrate)',
        'معزول بروتين مصل اللبن (Whey Isolate)',
        'بروتين مصل اللبن المتحلل (Whey Hydrolysate)',
        'دون سكر مضاف أو أسبارتام وفق بيانات المنتج',
      ],
      fr: [
        'Concentré de protéine de lactosérum (Whey Concentrate)',
        'Isolat de protéine de lactosérum (Whey Isolate)',
        'Hydrolysat de protéine de lactosérum (Whey Hydrolysate)',
        'Sans sucre ajouté ni aspartame selon les informations du produit',
      ],
    },
    benefits: {
      ar: [
        'يساهم في توفير البروتين اللازم لدعم الحفاظ على الكتلة العضلية وبنائها مع التمرين والتغذية المناسبة.',
        'خيار عملي لإضافة البروتين بعد التمرين أو بين الوجبات اليومية.',
        'قوام سهل الخلط مع نكهة شوكولاتة متوازنة عند التحضير حسب التعليمات.',
      ],
      fr: [
        'Source pratique de protéines pour accompagner le maintien et le développement de la masse musculaire avec un entraînement adapté.',
        'Option pratique à consommer après l’entraînement ou entre les repas.',
        'Texture facile à mélanger avec une saveur chocolat équilibrée.',
      ],
    },
    usage: {
      ar: 'التزم بالكمية الموصى بها على ملصق المنتج: حصة واحدة (30g) مع 200 إلى 250 مل من الماء البارد أو الحليب حسب الرغبة.',
      fr: 'Respectez la portion indiquée sur l’étiquette : 1 dose (30g) mélangée à 200–250 ml d’eau fraîche ou de lait.',
    },
    macros: [
      { label: { ar: 'البروتين لكل حصة', fr: 'Protéine par dose' }, value: '24g', percent: 88 },
      { label: { ar: 'عدد الحصص', fr: 'Portions totales' }, value: '76', percent: 95 },
      { label: { ar: 'سكر مضاف', fr: 'Sucre ajouté' }, value: '0g', percent: 8 },
    ],
  },
  {
    id: 'whey-medium-choco-32',
    visibility: 'visible',
    category: 'protein',
    goals: ['muscle', 'recovery'],
    priceMru: 1340,
    accentHex: '#991B1B',
    themeVariant: 'editorial',
    stageMetric: '32',
    image: '/images/whey-medium-choco-32.webp',
    lifestyleImage: '/images/lifestyle-whey-medium.webp',
    assetConstraints: {
      naturalWidth: 1200,
      naturalHeight: 1400,
      maxDisplayWidth: 1200,
      maxDisplayHeight: 1400,
      eligibility: 'card-and-modal',
      targetCutoutPath: '/images/products/cutout/whey-medium-choco-32.webp',
      targetLifestylePath: '/images/products/lifestyle/lifestyle-whey-medium.webp',
    },
    artDirection: {
      stageBackground: 'linear-gradient(168deg, #ECEAE4 0%, #F7F6F2 100%)',
      glowType: 'radial',
      decorativeElement: 'none',
      visualScale: 1,
      visualOffset: { x: 0, y: 0 },
      shadowStyle: 'grounded',
      surfaceTone: 'light-precision',
      accentLineHex: '#991B1B',
      stageTag: { ar: '32 حصة • روتين شهري', fr: '32 doses • Format mensuel' },
    },
    badgeKey: 'popular',
    name: {
      ar: 'High Nutrition Whey — الحجم المتوسط (أسود)',
      fr: 'High Nutrition Whey — Format Medium (Noir)',
    },
    subtitle: {
      ar: 'مزيج واي ثلاثي عملي للاستخدام اليومي',
      fr: 'Mélange Triple-Whey pratique pour votre routine quotidienne',
    },
    flavor: { ar: 'نكهة الشوكولاتة', fr: 'Saveur Chocolat' },
    weight: '960g',
    servings: { ar: '32 حصة', fr: '32 portions' },
    proteinOrDose: { ar: '24g بروتين / حصة', fr: '24g Protéine / dose' },
    cardSummary: {
      ar: 'حجم شهري عملي يوفر 24g بروتين لكل حصة دون سكر مضاف.',
      fr: 'Format mensuel pratique à 24g de protéines sans sucre ajouté.',
    },
    shortDesc: {
      ar: 'حجم متوسط عملي لروتين شهري منتظم، يوفر 24g بروتين لكل حصة وفق بيانات المنتج.',
      fr: 'Format mensuel pratique fournissant 24g de protéines par portion selon les données du produit.',
    },
    pills: {
      ar: ['24g بروتين', '32 حصة', '960g'],
      fr: ['24g Protéine', '32 Portions', '960g'],
    },
    ingredients: {
      ar: [
        'مزيج Concentrate + Isolate + Hydrolysate من مصل اللبن',
        'مصدر للأحماض الأمينية الأساسية (BCAA و EAA)',
        'دون سكر مضاف أو أسبارتام وفق الملصق',
      ],
      fr: [
        'Mélange Whey Concentrate + Isolate + Hydrolysate',
        'Source d’acides aminés essentiels (BCAA & EAA)',
        'Sans sucre ajouté ni aspartame selon l’étiquette',
      ],
    },
    benefits: {
      ar: [
        'حجم عملي يناسب شهراً من الاستخدام المنتظم ضمن نظام غذائي متوازن.',
        'يساعد على دعم مدخولك اليومي من البروتين بعد التمرين أو بين الوجبات.',
        'قوام ناعم يسهل خلطه في الشيكر خلال ثوانٍ.',
      ],
      fr: [
        'Format adapté à un mois d’utilisation régulière dans une alimentation équilibrée.',
        'Aide à compléter votre apport quotidien en protéines après la séance ou en collation.',
        'Texture fluide facile à mélanger au shaker.',
      ],
    },
    usage: {
      ar: 'استخدم الحصة الموضحة على العبوة (30g) مع الماء أو الحليب وفق احتياجك اليومي من البروتين.',
      fr: 'Utilisez la portion indiquée sur l’emballage (30g) avec de l’eau ou du lait selon vos besoins.',
    },
    macros: [
      { label: { ar: 'البروتين لكل حصة', fr: 'Protéine par dose' }, value: '24g', percent: 88 },
      { label: { ar: 'عدد الحصص', fr: 'Portions' }, value: '32', percent: 62 },
      { label: { ar: 'سكر مضاف', fr: 'Sucre ajouté' }, value: '0g', percent: 8 },
    ],
  },
  {
    id: 'whey-medium-biscuit-32',
    visibility: 'visible',
    category: 'protein',
    goals: ['muscle', 'recovery'],
    priceMru: 1340,
    accentHex: '#9A3412',
    themeVariant: 'editorial',
    stageMetric: '32',
    image: '/images/whey-medium-biscuit-32.webp',
    lifestyleImage: '/images/lifestyle-bundle.webp',
    assetConstraints: {
      // Studio-cleaned & upscaled to unified 1200x1400 RGBA canvas (source was 290x433; capped moderately for crispness)
      naturalWidth: 1200,
      naturalHeight: 1400,
      maxDisplayWidth: 560,
      maxDisplayHeight: 650,
      eligibility: 'card-and-modal',
      targetCutoutPath: '/images/products/cutout/whey-medium-biscuit-32.webp',
      targetLifestylePath: '/images/products/lifestyle/lifestyle-bundle.webp',
    },
    artDirection: {
      stageBackground: 'linear-gradient(165deg, #F5EDE2 0%, #FCF9F4 100%)',
      glowType: 'radial',
      decorativeElement: 'none',
      visualScale: 1,
      visualOffset: { x: 0, y: 0 },
      shadowStyle: 'soft',
      surfaceTone: 'warm-biscuit',
      accentLineHex: '#B45309',
      stageTag: { ar: '32 حصة • بسكويت كريمي', fr: '32 doses • Biscuit crémeux' },
    },
    badgeKey: 'favoriteTaste',
    name: {
      ar: 'High Nutrition Whey — الحجم المتوسط (أبيض)',
      fr: 'High Nutrition Whey — Format Medium (Blanc)',
    },
    subtitle: {
      ar: 'نكهة بسكويت الشوكولاتة دون سكر مضاف',
      fr: 'Saveur Biscuit Chocolat sans sucre ajouté',
    },
    flavor: { ar: 'بسكويت الشوكولاتة', fr: 'Biscuit Chocolat' },
    weight: '960g',
    servings: { ar: '32 حصة', fr: '32 portions' },
    proteinOrDose: { ar: '24g بروتين / حصة', fr: '24g Protéine / dose' },
    cardSummary: {
      ar: 'نفس التركيبة الثلاثية بنكهة بسكويت الشوكولاتة الكريمية.',
      fr: 'Même formule triple-whey à la saveur biscuit chocolat.',
    },
    shortDesc: {
      ar: 'نفس مواصفات التركيبة الثلاثية (24g بروتين لكل حصة) بنكهة بسكويت الشوكولاتة الكريمية.',
      fr: 'La même matrice triple-whey à 24g de protéines par portion avec une note biscuit chocolat.',
    },
    pills: {
      ar: ['24g بروتين', '32 حصة', 'بسكويت شوكولاتة'],
      fr: ['24g Protéine', '32 Portions', 'Biscuit Choco'],
    },
    ingredients: {
      ar: [
        'مزيج بروتين مصل اللبن (Concentrate / Isolate / Hydrolysate)',
        'نكهة بسكويت الشوكولاتة',
        'دون سكر مضاف أو أسبارتام وفق بيانات المنتج',
      ],
      fr: [
        'Matrice Whey (Concentrate / Isolate / Hydrolysate)',
        'Arôme Biscuit Chocolat',
        'Sans sucre ajouté ni aspartame selon l’étiquette',
      ],
    },
    benefits: {
      ar: [
        'خيار مستساغ يسهل الالتزام بتغطية احتياجك اليومي من البروتين مع الماء أو الشوفان.',
        'يساهم في دعم الحفاظ على الكتلة العضلية ضمن برنامج تدريبي وغذائي مناسب.',
        'قوام كريمي سهل التحضير دون تكتل.',
      ],
      fr: [
        'Option agréable à intégrer avec de l’eau ou des flocons d’avoine au quotidien.',
        'Contribue au maintien de la masse musculaire dans le cadre d’un entraînement adapté.',
        'Texture onctueuse facile à préparer.',
      ],
    },
    usage: {
      ar: 'امزج حصة واحدة (30g) مع 220 مل من الماء البارد أو الحليب حسب التعليمات على الملصق.',
      fr: 'Mélangez 1 dose (30g) avec 220 ml d’eau fraîche ou de lait selon les instructions.',
    },
    macros: [
      { label: { ar: 'البروتين لكل حصة', fr: 'Protéine par dose' }, value: '24g', percent: 88 },
      { label: { ar: 'عدد الحصص', fr: 'Portions' }, value: '32', percent: 62 },
      { label: { ar: 'سكر مضاف', fr: 'Sucre ajouté' }, value: '0g', percent: 8 },
    ],
  },
  {
    // Verified 120g Unflavored cutout (public/images/creatine-ocn.webp, 1200x1400 RGBA) matches 120g / 40 servings catalog data.
    id: 'creatine-ocn-120',
    visibility: 'visible',
    category: 'creatine',
    goals: ['strength', 'muscle'],
    priceMru: 550,
    accentHex: '#0284C7',
    themeVariant: 'editorial',
    stageMetric: '40',
    image: '/images/creatine-ocn.webp',
    lifestyleImage: '/images/lifestyle-creatine.webp',
    assetConstraints: {
      naturalWidth: 1200,
      naturalHeight: 1400,
      maxDisplayWidth: 1200,
      maxDisplayHeight: 1400,
      eligibility: 'card-and-modal',
      targetCutoutPath: '/images/products/cutout/creatine-ocn.webp',
      targetLifestylePath: '/images/products/lifestyle/lifestyle-creatine.webp',
    },
    artDirection: {
      stageBackground: 'linear-gradient(165deg, #E0F2FE 0%, #F0F9FF 55%, #FFFFFF 100%)',
      glowType: 'grid',
      decorativeElement: 'grid',
      visualScale: 1,
      visualOffset: { x: 0, y: 0 },
      shadowStyle: 'soft',
      surfaceTone: 'light-sky',
      accentLineHex: '#0284C7',
      stageTag: { ar: '40 حصة • بدون نكهة', fr: '40 doses • Sans arôme' },
    },
    badgeKey: 'purePower',
    name: {
      ar: 'Protein OCN Creatine Monohydrate',
      fr: 'Protein OCN Créatine Monohydrate',
    },
    subtitle: {
      ar: 'كرياتين مونوهيدرات بدون نكهة لروتين القوة',
      fr: 'Créatine Monohydrate sans arôme pour votre routine force',
    },
    flavor: { ar: 'بدون نكهة (Unflavored)', fr: 'Sans arôme (Unflavored)' },
    weight: '120g',
    servings: { ar: '40 حصة', fr: '40 portions' },
    proteinOrDose: { ar: '3g – 5g يومياً', fr: '3g – 5g / jour' },
    cardSummary: {
      ar: 'كرياتين مونوهيدرات نقي بدون نكهة لروتين القوة اليومي.',
      fr: 'Créatine monohydrate pure sans arôme pour la routine force.',
    },
    shortDesc: {
      ar: 'من أكثر أشكال الكرياتين استخداماً ودراسةً لدعم الأداء في التمارين القصيرة وعالية الشدة.',
      fr: 'L’une des formes de créatine les plus étudiées pour soutenir les efforts courts et intenses.',
    },
    pills: {
      ar: ['40 حصة', '120g', 'بدون نكهة'],
      fr: ['40 Portions', '120g', 'Sans arôme'],
    },
    ingredients: {
      ar: [
        'كرياتين مونوهيدرات نقي دون إضافات منكهة',
        'خالٍ من السكر والألوان الصناعية وفق بيانات المنتج',
        'قابل للخلط مع الماء أو مع مخفوق البروتين اليومي',
      ],
      fr: [
        'Créatine Monohydrate pure sans arômes ajoutés',
        'Sans sucre ni colorants artificiels selon l’étiquette',
        'Se mélange simplement à l’eau ou à votre shaker de whey',
      ],
    },
    benefits: {
      ar: [
        'قد يساعد الاستخدام المنتظم على دعم الأداء في الجهود القصيرة عالية الشدة مثل تمارين القوة، مع اختلاف الاستجابة بين الأفراد.',
        'قد يرتبط بزيادة احتفاظ العضلات بالماء داخل الخلايا، ما يعكس إحساساً بالامتلاء لدى بعض المستخدمين.',
        'صمم للاستخدام اليومي المنتظم وفق الجرعة الموضحة على الملصق.',
      ],
      fr: [
        'Une prise régulière peut contribuer à soutenir la performance lors d’efforts courts et intenses, avec une réponse variable selon les personnes.',
        'Peut s’associer à une meilleure hydratation intracellulaire donnant une sensation de volume chez certains utilisateurs.',
        'Conçu pour un usage quotidien simple en respectant la portion recommandée.',
      ],
    },
    usage: {
      ar: 'التزم بالكمية الموصى بها على الملصق (3g إلى 5g يومياً) مع شرب كمية مناسبة من الماء. لا تتجاوز الجرعة الموصى بها.',
      fr: 'Respectez la portion sur l’étiquette (3g à 5g par jour) avec une hydratation adéquate. Ne dépassez pas la dose recommandée.',
    },
    macros: [
      { label: { ar: 'كرياتين مونوهيدرات', fr: 'Créatine Monohydrate' }, value: '100%', percent: 100 },
      { label: { ar: 'عدد الحصص', fr: 'Portions' }, value: '40', percent: 75 },
      { label: { ar: 'الحصة اليومية', fr: 'Portion quotidienne' }, value: '3–5g', percent: 60 },
    ],
  },
  {
    id: 'shaker-ocn-500',
    visibility: 'visible',
    category: 'accessories',
    goals: ['essential'],
    priceMru: 200,
    accentHex: '#1D4ED8',
    themeVariant: 'cobalt',
    stageMetric: '500',
    image: '/images/shaker-ocn.webp',
    lifestyleImage: '/images/lifestyle-whey-large.webp',
    assetConstraints: {
      // Studio-cleaned & upscaled to unified 1200x1400 RGBA canvas (handle gap cut & floor blob removed)
      naturalWidth: 1200,
      naturalHeight: 1400,
      maxDisplayWidth: 560,
      maxDisplayHeight: 650,
      eligibility: 'card-and-modal',
      targetCutoutPath: '/images/products/cutout/shaker-ocn.webp',
      targetLifestylePath: '/images/products/lifestyle/lifestyle-whey-large.webp',
    },
    artDirection: {
      stageBackground: 'linear-gradient(175deg, #E8F1FF 0%, #F8FBFF 100%)',
      glowType: 'none',
      decorativeElement: 'measure',
      visualScale: 1,
      visualOffset: { x: 0, y: 0 },
      shadowStyle: 'soft',
      surfaceTone: 'cobalt-measure',
      accentLineHex: '#1D4ED8',
      stageTag: { ar: '500 ml • خالٍ من BPA', fr: '500 ml • Sans BPA' },
    },
    badgeKey: 'gymEssential',
    name: {
      ar: 'Protein OCN Shaker — 500ml',
      fr: 'Shaker Protein OCN — 500ml',
    },
    subtitle: {
      ar: 'شيكر رياضي عملي مانع للتسرب باللون الأزرق',
      fr: 'Shaker de sport pratique anti-fuite Bleu Cobalt',
    },
    flavor: { ar: 'أزرق كوبالت', fr: 'Bleu Cobalt' },
    weight: '500ml',
    servings: { ar: 'سعة 500 مل', fr: 'Capacité 500 ml' },
    proteinOrDose: { ar: 'خالٍ من BPA', fr: 'Sans BPA' },
    cardSummary: {
      ar: 'شيكر مانع للتسرب بسعة 500ml وتدريج جانبي واضح.',
      fr: 'Shaker anti-fuite 500ml avec graduation latérale claire.',
    },
    shortDesc: {
      ar: 'أداة يومية عملية لتحضير مخفوق البروتين أو الكرياتين بسلاسة داخل حقيبة التمرين.',
      fr: 'Accessoire quotidien pratique pour préparer vos mélanges de whey ou créatine sans grumeaux.',
    },
    pills: {
      ar: ['500ml', 'مانع للتسرب', 'BPA-Free'],
      fr: ['500ml', 'Anti-fuite', 'Sans BPA'],
    },
    ingredients: {
      ar: [
        'بلاستيك غذائي عملي خالٍ من مادة BPA',
        'غطاء محكم الإغلاق مع فوهة شرب مريحة',
        'هيكل متين مناسب للاستخدام اليومي في الجيم',
      ],
      fr: [
        'Plastique alimentaire sans BPA',
        'Couvercle hermétique à clapet ergonomique',
        'Format robuste conçu pour un usage quotidien',
      ],
    },
    benefits: {
      ar: [
        'يساعد على تحضير خليط متجانس للبروتين والكرياتين بسرعة.',
        'تدريج جانبي واضح لقياس كمية السوائل بدقة.',
        'خفيف الوزن وسهل التنظيف بعد كل حصة.',
      ],
      fr: [
        'Facilite un mélange homogène de vos protéines et créatine.',
        'Graduation latérale claire pour doser votre eau.',
        'Léger et simple à nettoyer après chaque séance.',
      ],
    },
    usage: {
      ar: 'أضف السائل أولاً ثم المسحوق، أغلق الغطاء بإحكام ورجّه جيداً حتى يمتزج.',
      fr: 'Versez d’abord l’eau, ajoutez la poudre, fermez bien et secouez quelques secondes.',
    },
    macros: [
      { label: { ar: 'السعة العملية', fr: 'Capacité' }, value: '500ml', percent: 85 },
      { label: { ar: 'إحكام الغلق', fr: 'Étanchéité' }, value: '100%', percent: 100 },
      { label: { ar: 'خالٍ من BPA', fr: 'Sans BPA' }, value: '100%', percent: 100 },
    ],
  },
];

export function isProductVisible(product: Product): boolean {
  return (
    product.visibility === 'visible' &&
    product.assetConstraints.eligibility !== 'hidden-mismatch' &&
    !product.visibilityReason
  );
}

export const VISIBLE_PRODUCTS: Product[] = PRODUCTS.filter(isProductVisible);

export const HERO_PRODUCT: Product =
  VISIBLE_PRODUCTS.find((p) => p.assetConstraints.eligibility === 'hero-eligible') ??
  VISIBLE_PRODUCTS[0];

export const AVAILABLE_CATEGORIES: Category[] = [
  'all',
  ...(['protein', 'creatine', 'accessories'] as Exclude<Category, 'all'>[]).filter((cat) =>
    VISIBLE_PRODUCTS.some((p) => p.category === cat)
  ),
];

export const AVAILABLE_GOALS: Goal[] = [
  'all',
  ...(['muscle', 'strength', 'recovery', 'essential'] as Exclude<Goal, 'all'>[]).filter((goal) =>
    VISIBLE_PRODUCTS.some((p) => p.goals.includes(goal))
  ),
];

export const COPY = {
  ar: {
    metaTitle: 'CORE — Protein & Creatine | مكملات رياضية مختارة في موريتانيا',
    metaDesc:
      'مكملات رياضية مختارة بعناية من البروتين والكرياتين وإكسسوارات الجيم، بمعلومات واضحة وأسعار مناسبة وتوصيل مجاني في نواكشوط وإلى مختلف الولايات حسب التوفر ومواعيد الإرسال المؤكدة.',
    skipToContent: 'الانتقال مباشرة إلى المحتوى',
    nav: {
      ariaLabel: 'التنقل الرئيسي',
      homeLabel: 'العودة إلى بوابة CORE الرئيسية',
      home: 'الرئيسية',
      backToStore: 'العودة إلى المتجر',
      enterStore: 'اكتشف المنتجات',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      switchLang: 'التبديل إلى الفرنسية',
      catalog: 'المكملات',
      whyProtein: 'لماذا البروتين؟',
      whyCreatine: 'لماذا الكرياتين؟',
      delivery: 'التوصيل',
      whatsapp: 'اطلب عبر واتساب',
    },
    gateway: {
      ariaLabel: 'بوابة CORE الرئيسية',
      brandTag: 'CORE / SPORTS NUTRITION',
      indexTag: '01 — PERFORMANCE',
      titleLine1: 'اختيارك الذكي،',
      titleLine2: 'يبدأ من هنا.',
      description:
        'مكملات رياضية مختارة بعناية، بمواصفات واضحة لتعرف ماذا تختار قبل كل تمرين.',
      cta: 'اكتشف المنتجات',
      categoriesLine: 'PROTEIN · CREATINE · ACCESSORIES',
      features: [
        { key: 'quality', line1: 'PREMIUM', line2: 'QUALITY' },
        { key: 'performance', line1: 'HIGH', line2: 'PERFORMANCE' },
        { key: 'results', line1: 'REAL', line2: 'RESULTS' },
      ],
    },
    hero: {
      eyebrow: 'مكملات رياضية مختارة • موريتانيا',
      titleLine1: 'ادعم تمـــرينك',
      titleLine2: 'وواصــل تقـــدُّمك',
      subtitle:
        'مكملات مختارة بمواصفات واضحة وأسعار مناسبة، لتنظيم احتياجك اليومي من البروتين ضمن روتين متوازن.',
      benefits: [
        { key: 'muscle', title: 'بناء عضل صافٍ', desc: 'بروتين عالي الجودة' },
        { key: 'recovery', title: 'يدعم الاستشفاء', desc: 'بعد التمرين المكثّف' },
        { key: 'taste', title: 'طعم وذوبان ممتاز', desc: 'قوام سلس وسهل الخلط' },
      ],
      featuredTag: 'المنتج الرئيسي',
      inspectFeatured: 'استكشف المواصفات',
      orderWhatsapp: 'اطلب عبر واتساب',
      exploreCatalog: 'تصفّح التشكيلة',
      metrics: [
        { value: '24g', label: 'بروتين / حصة' },
        { value: '76', label: 'حصة كاملة' },
        { value: '0g', label: 'سكر مضاف' },
      ],
      deliveryHint: 'توصيل مجاني في نواكشوط ومختلف الولايات حسب التوفر ومواعيد الإرسال المؤكدة',
    },
    trust: {
      eyebrow: 'وضوح وجودة قبل الطلب',
      title: 'اختيـــار واضـــح لروتيـــنك الرياضي',
      titleLine1: 'اختيـــار واضـــح',
      titleLine2: 'لروتيـــنك الرياضي',
      subtitle:
        'نعرض المنتجات بمواصفاتها وأحجامها وأسعارها بوضوح، ونساعدك على اختيار ما يناسب هدفك التدريبي قبل تأكيد الطلب.',
      pillars: [
        {
          index: '01',
          title: 'مصادر مختارة بعناية',
          desc: 'منتجات رياضية مختارة مع عرض شفاف للمكونات والأوزان والأسعار.',
        },
        {
          index: '02',
          title: 'فحص عند الاستلام',
          desc: 'تحقق من سلامة العبوة وبيانات الملصق عند الاستلام واحتفظ برسالة الطلب.',
        },
        {
          index: '03',
          title: 'تواصل مباشر وسريع',
          desc: 'فريقنا يجيب على استفساراتك حول التوفر والاختيار عبر WhatsApp.',
        },
      ],
      deliveryCard: {
        status: 'متوفر حالياً حسب آخر تحديث',
        title: 'توصيـــل مجـــاني — أكّد موقعـــك عبر WhatsApp',
        titleLine1: 'توصيـــل مجـــاني',
        titleLine2: 'أكّد موقعـــك عبر WhatsApp',
        desc: 'التوصيل مجاني في نواكشوط وإلى مختلف الولايات حسب التوفر ومواعيد الإرسال المؤكدة عند الطلب.',
        origin: 'CORE',
        destination: 'موقعك',
        cta: 'أكّد التوصيل عبر واتساب',
      },
    },
    education: {
      disclaimer:
        'تنبيه: المعلومات الواردة للتعريف العام وليست نصيحة طبية أو تشخيصاً أو علاجاً. المكملات لا تغني عن التغذية المتوازنة؛ اقرأ ملصق المنتج واستشر مختصاً عند الحاجة.',
      protein: {
        index: '01 / PROTEIN',
        title: 'لماذا البروتين؟',
        lead: 'يحتاج الجسم إلى البروتين ضمن نظام غذائي متوازن للمساهمة في الحفاظ على الكتلة العضلية ودعم التكيف مع التمرين، إلى جانب النوم والتغذية والبرنامج التدريبي.',
        points: [
          {
            title: 'تغطية الاحتياج اليومي بسهولة',
            desc: 'توفر الحصة 24 غراماً من البروتين وفق بيانات المنتج للمساعدة في استكمال مدخولك اليومي دون تعقيد.',
          },
          {
            title: 'تركيبة عملية بعد التمرين',
            desc: 'مزيج من مصادر بروتين مصل اللبن بقوام سهل الخلط للاستخدام بعد التمرين أو بين الوجبات، ولا يُقدّم كعلاج للألم أو الإصابات.',
          },
          {
            title: 'خيارات تناسب التزامك',
            desc: 'متوفر بحجم كبير (76 حصة) وحجم متوسط (32 حصة) بنكهات متوازنة دون سكر مضاف.',
          },
        ],
      },
      creatine: {
        index: '02 / CREATINE',
        title: 'لماذا الكرياتين؟',
        lead: 'الكرياتين مونوهيدرات من أكثر أشكال الكرياتين استخداماً ودراسةً في مجال الأداء الرياضي، ويُدمج بسهولة ضمن روتين التمرين اليومي.',
        points: [
          {
            title: 'دعم الأداء في الجهود عالية الشدة',
            desc: 'قد يساعد الاستخدام المنتظم على دعم الأداء في التمارين القصيرة وعالية الشدة مثل تمارين القوة، مع اختلاف الاستجابة من شخص لآخر.',
          },
          {
            title: 'إحساس بالامتلاء العضلي',
            desc: 'قد يرتبط الكرياتين بزيادة احتفاظ العضلات بالماء داخل الخلايا لدى بعض المستخدمين مع شرب كمية كافية من الماء.',
          },
          {
            title: 'جرعة يومية واضحة وبسيطة',
            desc: 'يُستخدم بكمية 3 إلى 5 غرامات يومياً وفق ملصق المنتج، دون نكهة ليسهل خلطه مع الماء أو البروتين.',
          },
        ],
      },
    },
    catalog: {
      eyebrow: 'CORE / CATALOG',
      indexTag: '02 — SELECTION',
      title: 'مكمّلات مختارة',
      titlePart1: 'مكمّلات',
      titlePart2: 'مختارة',
      subtitle: 'اضغط على أي عبوة أو اسم منتج لاستعراض المكونات والماكروز وطريقة الاستخدام.',
      categoryGroupLabel: 'تصفية حسب الفئة',
      goalGroupLabel: 'تصفية حسب الهدف',
      resultsCount: (n: number) => (n === 1 ? 'منتج واحد مطابق' : `${n} منتجات مطابقة`),
      emptyTitle: 'لا توجد منتجات مطابقة لهذا الاختيار',
      emptyDesc: 'جرّب تغيير الفئة أو الهدف التدريبي، أو أعد ضبط الفلاتر لعرض جميع المكملات.',
      resetFilters: 'إعادة ضبط الفلاتر',
      categories: {
        all: 'الكل',
        protein: 'البروتين',
        creatine: 'الكرياتين',
        accessories: 'الإكسسوارات',
      },
      goals: {
        all: 'كل الأهداف',
        muscle: 'دعم الكتلة العضلية',
        strength: 'القوة',
        recovery: 'الروتين اليومي',
        essential: 'أساسيات الجيم',
      },
      inStock: 'متوفر حسب آخر تحديث',
      inspectBtn: 'عرض تفاصيل المنتج',
      orderBtn: 'اطلب عبر واتساب',
      badges: {
        bestValue: 'أفضل قيمة',
        popular: 'الأكثر اختياراً',
        favoriteTaste: 'نكهة مميزة',
        purePower: 'روتين القوة',
        gymEssential: 'أساسي للجيم',
      },
    },
    modal: {
      close: 'إغلاق نافذة المنتج',
      studioView: 'الاستوديو',
      realView: 'صورة واقعية',
      viewToggleLabel: 'التبديل بين صورة الاستوديو والصورة الواقعية',
      ingredientsTitle: 'المكونات والخصائص',
      benefitsTitle: 'كيف يدعم روتينك التدريبي؟',
      usageTitle: 'طريقة الاستخدام الموصى بها',
      ctaOrder: 'افتح رسالة الطلب على واتساب',
      ctaOpened: 'تم فتح واتساب — يمكنك النسخ أدناه إن لم يفتح',
      copyMessage: 'نسخ رسالة الطلب',
      copiedMessage: 'تم نسخ الرسالة بنجاح',
      availabilityNote: 'توصيل مجاني في نواكشوط ومختلف الولايات حسب التوفر ومواعيد الإرسال المؤكدة عبر WhatsApp',
      disclaimer:
        'المعلومات الواردة لأغراض تعريفية وتسويقية عامة وليست نصيحة طبية أو تشخيصاً أو علاجاً. المكملات لا تغني عن التغذية المتوازنة ونمط الحياة الصحي. اقرأ ملصق المنتج والتزم بالجرعة الموصى بها، واستشر طبيباً أو اختصاصي تغذية عند وجود حالة صحية أو تناول أدوية أو أثناء الحمل أو الرضاعة.',
    },
    footer: {
      headline: 'هل لديك ســـؤال قبل اختيـــار مكمّـــلك الغذائي؟',
      headlineLine1: 'هل لديك ســـؤال',
      headlineLine2: 'قبل اختيـــار مكمّـــلك الغذائي؟',
      sub: 'تواصل معنا مباشرة عبر WhatsApp للتحقق من التوفر وطلب التوصيل المجاني، أو تابع جديدنا على Snapchat.',
      deliveryNote: 'توصيل مجاني في نواكشوط ومختلف الولايات حسب التوفر ومواعيد الإرسال المؤكدة • أكّد منطقتك عند الطلب',
      followUs: 'تابعنا على',
      whatsappLabel: 'الطلب والاستفسار عبر WhatsApp',
      snapchatLabel: 'تابعنا على Snapchat',
      rights: '© 2026 CORE — PROTEIN & CREATINE. جميع الحقوق محفوظة.',
      switchLang: 'Passer en Français',
    },
  },
  fr: {
    metaTitle: 'CORE — Protein & Creatine | Compléments sportifs en Mauritanie',
    metaDesc:
      'Compléments sportifs soigneusement sélectionnés (Whey, Créatine, Shaker), informations claires, prix accessibles et livraison gratuite à Nouakchott et vers les autres wilayas selon les disponibilités et délais d’envoi confirmés.',
    skipToContent: 'Aller au contenu principal',
    nav: {
      ariaLabel: 'Navigation principale',
      homeLabel: 'Retour au portail CORE',
      home: 'Accueil',
      backToStore: 'Retour à la boutique',
      enterStore: 'Découvrir les produits',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
      switchLang: 'Passer en arabe',
      catalog: 'Catalogue',
      whyProtein: 'Pourquoi la Protéine ?',
      whyCreatine: 'Pourquoi la Créatine ?',
      delivery: 'Livraison',
      whatsapp: 'Commander WhatsApp',
    },
    gateway: {
      ariaLabel: 'Portail CORE Sports Nutrition',
      brandTag: 'CORE / SPORTS NUTRITION',
      indexTag: '01 — PERFORMANCE',
      titleLine1: 'Votre choix intelligent,',
      titleLine2: 'commence ici.',
      description:
        'Des compléments sportifs soigneusement sélectionnés, avec des fiches claires pour savoir quoi choisir avant chaque séance.',
      cta: 'Découvrir les produits',
      categoriesLine: 'PROTEIN · CREATINE · ACCESSORIES',
      features: [
        { key: 'quality', line1: 'PREMIUM', line2: 'QUALITY' },
        { key: 'performance', line1: 'HIGH', line2: 'PERFORMANCE' },
        { key: 'results', line1: 'REAL', line2: 'RESULTS' },
      ],
    },
    hero: {
      eyebrow: 'COMPLÉMENTS SÉLECTIONNÉS • MAURITANIE',
      titleLine1: 'Soutenez l’effort',
      titleLine2: 'Tenez le rythme',
      subtitle:
        'Des compléments sélectionnés avec des fiches claires et des prix accessibles pour organiser votre apport quotidien en protéines.',
      benefits: [
        { key: 'muscle', title: 'Muscle sec', desc: 'Protéine de haute qualité' },
        { key: 'recovery', title: 'Récupération', desc: 'Après l’effort intense' },
        { key: 'taste', title: 'Goût & mixabilité', desc: 'Texture fluide et douce' },
      ],
      featuredTag: 'Produit phare',
      inspectFeatured: 'Voir les détails',
      orderWhatsapp: 'Commander sur WhatsApp',
      exploreCatalog: 'Voir le catalogue',
      metrics: [
        { value: '24g', label: 'Protéines' },
        { value: '76', label: 'Portions' },
        { value: '0g', label: 'Sucre ajouté' },
      ],
      deliveryHint: 'Livraison gratuite à Nouakchott et vers les autres wilayas selon les disponibilités et délais d’envoi confirmés',
    },
    trust: {
      eyebrow: 'TRANSPARENCE & QUALITÉ',
      title: 'Un choix clair pour votre routine sportive',
      titleLine1: 'Un choix clair',
      titleLine2: 'pour votre routine sportive',
      subtitle:
        'Nous présentons chaque produit avec ses formats, ses informations et ses prix de manière transparente avant toute commande.',
      pillars: [
        {
          index: '01',
          title: 'Sélection soignée',
          desc: 'Des compléments essentiels issus de sources fiables avec fiches claires.',
        },
        {
          index: '02',
          title: 'Vérification à la réception',
          desc: 'Contrôlez l’intégrité de l’emballage et l’étiquette à la livraison.',
        },
        {
          index: '03',
          title: 'Échange direct',
          desc: 'Posez vos questions sur les stocks ou les formats directement sur WhatsApp.',
        },
      ],
      deliveryCard: {
        status: 'Disponible selon la dernière mise à jour',
        title: 'Livraison gratuite — confirmez votre position sur WhatsApp',
        titleLine1: 'Livraison gratuite',
        titleLine2: 'confirmez votre position sur WhatsApp',
        desc: 'Livraison gratuite à Nouakchott et vers les autres wilayas selon les disponibilités et délais d’envoi confirmés lors de la commande.',
        origin: 'CORE',
        destination: 'Votre position',
        cta: 'Confirmer sur WhatsApp',
      },
    },
    education: {
      disclaimer:
        'Information générale : ce contenu ne constitue pas un avis médical, un diagnostic ou un traitement. Les compléments ne remplacent pas une alimentation équilibrée ; lisez toujours l’étiquette.',
      protein: {
        index: '01 / PROTEIN',
        title: 'Pourquoi la Protéine ?',
        lead: 'Le corps a besoin de protéines dans le cadre d’une alimentation équilibrée pour contribuer au maintien et au développement de la masse musculaire, aux côtés du sommeil et de l’entraînement.',
        points: [
          {
            title: 'Compléter votre apport quotidien',
            desc: 'Chaque portion apporte 24g de protéines selon les données du produit pour vous aider à atteindre vos besoins journaliers.',
          },
          {
            title: 'Pratique après la séance',
            desc: 'Un mélange de sources de lactosérum facile à préparer après le sport ou en collation ; ce produit n’est pas un traitement contre la douleur.',
          },
          {
            title: 'Formats adaptés à votre rythme',
            desc: 'Disponible en grand format (76 portions) et format moyen (32 portions) sans sucre ajouté.',
          },
        ],
      },
      creatine: {
        index: '02 / CREATINE',
        title: 'Pourquoi la Créatine ?',
        lead: 'La créatine monohydrate est l’une des formes de créatine les plus utilisées et étudiées dans le domaine de la performance sportive.',
        points: [
          {
            title: 'Soutien aux efforts courts et intenses',
            desc: 'Une prise régulière peut contribuer à soutenir la performance lors d’efforts intenses comme la musculation, avec une réponse variable selon les personnes.',
          },
          {
            title: 'Hydratation intracellulaire',
            desc: 'La créatine peut s’associer à une augmentation de la rétention d’eau dans les cellules musculaires, accompagnée d’une bonne hydratation.',
          },
          {
            title: 'Routine simple au quotidien',
            desc: 'Dose usuelle de 3 à 5g par jour selon l’étiquette, sans arôme pour un mélange facile avec de l’eau ou votre whey.',
          },
        ],
      },
    },
    catalog: {
      eyebrow: 'CORE / CATALOG',
      indexTag: '02 — SELECTION',
      title: 'Compléments sélectionnés',
      titlePart1: 'Compléments',
      titlePart2: 'sélectionnés',
      subtitle: 'Touchez un produit ou son nom pour consulter sa fiche complète et ses macros.',
      categoryGroupLabel: 'Filtrer par catégorie',
      goalGroupLabel: 'Filtrer par objectif',
      resultsCount: (n: number) => (n <= 1 ? `${n} produit trouvé` : `${n} produits trouvés`),
      emptyTitle: 'Aucun produit ne correspond à ces filtres',
      emptyDesc: 'Essayez une autre combinaison ou réinitialisez les filtres pour afficher toute la sélection.',
      resetFilters: 'Réinitialiser les filtres',
      categories: {
        all: 'Tout',
        protein: 'Protéines',
        creatine: 'Créatine',
        accessories: 'Accessoires',
      },
      goals: {
        all: 'Tous objectifs',
        muscle: 'Masse musculaire',
        strength: 'Force',
        recovery: 'Routine quotidienne',
        essential: 'Essentiels',
      },
      inStock: 'Disponible selon mise à jour',
      inspectBtn: 'Voir la fiche produit',
      orderBtn: 'Commander WhatsApp',
      badges: {
        bestValue: 'Meilleur rapport',
        popular: 'Populaire',
        favoriteTaste: 'Saveur phare',
        purePower: 'Routine Force',
        gymEssential: 'Essentiel',
      },
    },
    modal: {
      close: 'Fermer la fiche produit',
      studioView: 'Studio',
      realView: 'Photo réelle',
      viewToggleLabel: 'Basculer entre la vue studio et la photo réelle',
      ingredientsTitle: 'Composition & caractéristiques',
      benefitsTitle: 'Comment l’intégrer à votre routine ?',
      usageTitle: 'Conseils d’utilisation',
      ctaOrder: 'Ouvrir le message sur WhatsApp',
      ctaOpened: 'WhatsApp ouvert — copie disponible ci-dessous',
      copyMessage: 'Copier le message',
      copiedMessage: 'Message copié',
      availabilityNote: 'Livraison gratuite à Nouakchott et autres wilayas selon disponibilités et délais d’envoi confirmés sur WhatsApp',
      disclaimer:
        'Les informations présentées sont générales et ne constituent pas un avis médical, un diagnostic ou un traitement. Les compléments ne remplacent pas une alimentation équilibrée ni un mode de vie sain. Lisez l’étiquette, respectez la portion recommandée et consultez un professionnel de santé en cas de besoin.',
    },
    footer: {
      headline: 'Une question avant de choisir votre complément ?',
      headlineLine1: 'Une question',
      headlineLine2: 'avant de choisir votre complément ?',
      sub: 'Contactez-nous directement sur WhatsApp pour vérifier le stock et organiser la livraison gratuite, ou retrouvez nos actualités sur Snapchat.',
      deliveryNote: 'Livraison gratuite à Nouakchott et vers les autres wilayas selon les disponibilités et délais d’envoi confirmés • Confirmez votre zone à la commande',
      followUs: 'Suivez-nous',
      whatsappLabel: 'Commander & vérifier sur WhatsApp',
      snapchatLabel: 'Suivre sur Snapchat',
      rights: '© 2026 CORE — PROTEIN & CREATINE. Tous droits réservés.',
      switchLang: 'التبديل إلى العربية',
    },
  },
} as const;
