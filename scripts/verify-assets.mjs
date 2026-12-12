import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const MAX_IMAGE_BYTES = 500 * 1024; // 500 KB performance budget per image

const errors = [];

function walkFiles(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

// 1. Collect all referenced /images/... paths from src/ (excluding tests) and index.html
const referencedImages = new Set();
const imgRegex = /\/images\/[a-zA-Z0-9._-]+\.(?:webp|png|jpg|jpeg)/g;

const scanFiles = [
  path.join(ROOT, 'index.html'),
  ...walkFiles(SRC_DIR, ['.ts', '.tsx', '.css']).filter((p) => !p.includes(`${path.sep}__tests__${path.sep}`)),
];

for (const file of scanFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  if (content.includes('framer-motion')) {
    errors.push(`Forbidden dependency 'framer-motion' referenced in ${path.relative(ROOT, file)}`);
  }
  const matches = content.match(imgRegex);
  if (matches) {
    for (const m of matches) referencedImages.add(m);
  }
}

// 2. Compare against public/images/ on disk & enforce 500 KB performance budget
const diskImages = new Set();
for (const fname of fs.readdirSync(IMAGES_DIR)) {
  const full = path.join(IMAGES_DIR, fname);
  if (!fs.statSync(full).isFile()) continue;
  const webPath = `/images/${fname}`;
  diskImages.add(webPath);

  const size = fs.statSync(full).size;
  if (size > MAX_IMAGE_BYTES) {
    errors.push(`Image exceeds 500 KB budget: ${webPath} (${(size / 1024).toFixed(1)} KB)`);
  }
}

for (const ref of referencedImages) {
  if (!diskImages.has(ref)) {
    errors.push(`Broken image reference (missing on disk): ${ref}`);
  }
}

for (const disk of diskImages) {
  if (!referencedImages.has(disk)) {
    errors.push(`Unused orphan image on disk: ${disk}`);
  }
}

// 3. Verify package.json stays free of framer-motion
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
if (pkg.dependencies?.['framer-motion'] || pkg.devDependencies?.['framer-motion']) {
  errors.push("Dead dependency 'framer-motion' detected in package.json");
}

// 4. Verify production SEO & security files
for (const reqFile of ['public/robots.txt', 'public/sitemap.xml', 'public/images/og-core-share.jpg', 'vercel.json']) {
  if (!fs.existsSync(path.join(ROOT, reqFile))) {
    errors.push(`Missing required production file: ${reqFile}`);
  }
}

const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf-8'));
const allHeaderKeys = new Set(
  (vercel.headers || []).flatMap((rule) => (rule.headers || []).map((h) => h.key))
);
for (const requiredKey of ['X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Cache-Control']) {
  if (!allHeaderKeys.has(requiredKey)) {
    errors.push(`Missing required security/cache header in vercel.json: ${requiredKey}`);
  }
}

if (errors.length > 0) {
  console.error('\n[CORE VERIFY FAILED]');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  `[CORE VERIFY PASS] ${diskImages.size} active images verified (0 unused, 0 missing, all <= 500 KB), SEO & vercel.json security headers valid.`
);
