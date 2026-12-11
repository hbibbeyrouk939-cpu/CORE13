export type AssetRole = 'cutout' | 'lifestyle' | 'education' | 'marketing-seo' | 'marketing-archive';

export type AssetEligibility =
  | 'hero-candidate-after-cleanup'
  | 'card-and-modal-after-cleanup'
  | 'card-only'
  | 'card-and-capped-modal'
  | 'blocked-data-mismatch'
  | 'education-needs-grading'
  | 'seo-review-pending'
  | 'archive-unreferenced';

export type AssetVerificationStatus =
  | 'cleaned-studio-1200x1400'
  | 'pending-alpha-cleanup'
  | 'pending-higher-res-source'
  | 'blocked-weight-mismatch'
  | 'pending-color-grading'
  | 'verified-dimensions-local-visual-pending';

export interface AssetManifestEntry {
  filename: string;
  currentPath: string;
  targetPath: string;
  rawBackupPath: string;
  format: 'webp';
  colorMode: 'RGBA' | 'RGB';
  width: number;
  height: number;
  hasAlpha: boolean;
  role: AssetRole;
  productId: string | null;
  visualScale: number;
  maxDisplayWidth?: number;
  maxDisplayHeight?: number;
  eligibility: AssetEligibility;
  needsAlphaCleanup: boolean;
  hasBakedShadowOrReflection: boolean | null;
  needsHigherResSource: boolean;
  verificationStatus: AssetVerificationStatus;
  notes: string;
}

export const ASSET_MANIFEST: readonly AssetManifestEntry[] = [
  {
    filename: 'whey-large-76.webp',
    currentPath: '/images/whey-large-76.webp',
    targetPath: '/images/products/cutout/whey-large-76.webp',
    rawBackupPath: 'raw-assets-backup/images/whey-large-76.webp',
    format: 'webp',
    colorMode: 'RGBA',
    width: 1200,
    height: 1400,
    hasAlpha: true,
    role: 'cutout',
    productId: 'whey-large-76',
    visualScale: 1,
    maxDisplayWidth: 1200,
    maxDisplayHeight: 1400,
    eligibility: 'hero-candidate-after-cleanup',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: false,
    verificationStatus: 'cleaned-studio-1200x1400',
    notes: 'Primary Hero candidate; requires conservative Alpha halo & base shadow cleanup and 1200x1400 canvas normalization outside CSS.',
  },
  {
    filename: 'whey-medium-choco-32.webp',
    currentPath: '/images/whey-medium-choco-32.webp',
    targetPath: '/images/products/cutout/whey-medium-choco-32.webp',
    rawBackupPath: 'raw-assets-backup/images/whey-medium-choco-32.webp',
    format: 'webp',
    colorMode: 'RGBA',
    width: 1200,
    height: 1400,
    hasAlpha: true,
    role: 'cutout',
    productId: 'whey-medium-choco-32',
    visualScale: 1,
    maxDisplayWidth: 1200,
    maxDisplayHeight: 1400,
    eligibility: 'card-and-modal-after-cleanup',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: false,
    verificationStatus: 'cleaned-studio-1200x1400',
    notes: 'Visible baked reflection beneath tub base and matte edge halo require conservative cleanup outside CSS.',
  },
  {
    filename: 'whey-medium-biscuit-32.webp',
    currentPath: '/images/whey-medium-biscuit-32.webp',
    targetPath: '/images/products/cutout/whey-medium-biscuit-32.webp',
    rawBackupPath: 'raw-assets-backup/images/whey-medium-biscuit-32.webp',
    format: 'webp',
    colorMode: 'RGBA',
    width: 1200,
    height: 1400,
    hasAlpha: true,
    role: 'cutout',
    productId: 'whey-medium-biscuit-32',
    visualScale: 1,
    maxDisplayWidth: 560,
    maxDisplayHeight: 650,
    eligibility: 'card-only',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: true,
    verificationStatus: 'cleaned-studio-1200x1400',
    notes: 'ASSET-06 / ASSET-09: Low resolution (290x433 RGBA). Strictly capped below native dimensions; prohibited in Hero or oversized stages.',
  },
  {
    filename: 'creatine-ocn.webp',
    currentPath: '/images/creatine-ocn.webp',
    targetPath: '/images/products/cutout/creatine-ocn.webp',
    rawBackupPath: 'raw-assets-backup/images/creatine-ocn.webp',
    format: 'webp',
    colorMode: 'RGBA',
    width: 1200,
    height: 1400,
    hasAlpha: true,
    role: 'cutout',
    productId: 'creatine-ocn-120',
    visualScale: 1,
    maxDisplayWidth: 1200,
    maxDisplayHeight: 1400,
    eligibility: 'card-and-modal-after-cleanup',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: false,
    verificationStatus: 'cleaned-studio-1200x1400',
    notes: 'Verified NET WT. 120 g Unflavored cutout normalized to 1200x1400 RGBA studio canvas matching storeData.',
  },
  {
    filename: 'shaker-ocn.webp',
    currentPath: '/images/shaker-ocn.webp',
    targetPath: '/images/products/cutout/shaker-ocn.webp',
    rawBackupPath: 'raw-assets-backup/images/shaker-ocn.webp',
    format: 'webp',
    colorMode: 'RGBA',
    width: 1200,
    height: 1400,
    hasAlpha: true,
    role: 'cutout',
    productId: 'shaker-ocn-500',
    visualScale: 1,
    maxDisplayWidth: 560,
    maxDisplayHeight: 650,
    eligibility: 'card-and-capped-modal',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: true,
    verificationStatus: 'cleaned-studio-1200x1400',
    notes: 'ASSET-11: Small native resolution (264x428 RGBA). Strictly capped below native size to prevent blur/upscaling distortion.',
  },
  {
    filename: 'why-protein.webp',
    currentPath: '/images/why-protein.webp',
    targetPath: '/images/education/why-protein.webp',
    rawBackupPath: 'raw-assets-backup/images/why-protein.webp',
    format: 'webp',
    colorMode: 'RGB',
    width: 667,
    height: 1000,
    hasAlpha: false,
    role: 'education',
    productId: null,
    visualScale: 1,
    eligibility: 'education-needs-grading',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: false,
    verificationStatus: 'pending-color-grading',
    notes: 'ART-12: Campaign CSS grading applied (Navy/Red); optional native file grading can be done locally.',
  },
  {
    filename: 'why-creatine.webp',
    currentPath: '/images/why-creatine.webp',
    targetPath: '/images/education/why-creatine.webp',
    rawBackupPath: 'raw-assets-backup/images/why-creatine.webp',
    format: 'webp',
    colorMode: 'RGB',
    width: 667,
    height: 1000,
    hasAlpha: false,
    role: 'education',
    productId: null,
    visualScale: 1,
    eligibility: 'education-needs-grading',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: false,
    needsHigherResSource: false,
    verificationStatus: 'pending-color-grading',
    notes: 'ART-12: Campaign CSS grading applied (Navy/Sky with lifted muscle detail); optional native file grading can be done locally.',
  },
  {
    filename: 'brand-card-white.webp',
    currentPath: '/images/brand-card-white.webp',
    targetPath: '/images/brand-card-white.webp',
    rawBackupPath: 'raw-assets-backup/images/brand-card-white.webp',
    format: 'webp',
    colorMode: 'RGB',
    width: 515,
    height: 1000,
    hasAlpha: false,
    role: 'marketing-archive',
    productId: null,
    visualScale: 1,
    eligibility: 'archive-unreferenced',
    needsAlphaCleanup: false,
    hasBakedShadowOrReflection: null,
    needsHigherResSource: false,
    verificationStatus: 'verified-dimensions-local-visual-pending',
    notes: 'Unreferenced in src/. Optional marketing asset.',
  },
] as const;

export function getAssetByFilename(filename: string): AssetManifestEntry | undefined {
  return ASSET_MANIFEST.find((entry) => entry.filename === filename);
}
