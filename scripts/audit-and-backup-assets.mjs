import fs from 'node:fs/promises';
import path from 'node:path';

const IMAGES_DIR = path.resolve('public/images');
const BACKUP_DIR = path.resolve('raw-assets-backup/images');

async function run() {
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const files = (await fs.readdir(IMAGES_DIR)).filter((f) => f.endsWith('.webp')).sort();

  let sharp = null;
  try {
    const mod = await import('sharp');
    sharp = mod.default;
  } catch {
    console.log('[INFO] sharp is not installed; running non-destructive raw backup only.');
  }

  for (const file of files) {
    const src = path.join(IMAGES_DIR, file);
    const dst = path.join(BACKUP_DIR, file);

    try {
      await fs.access(dst);
    } catch {
      await fs.copyFile(src, dst);
      console.log(`[BACKUP CREATED] ${file}`);
    }

    if (sharp) {
      const meta = await sharp(src).metadata();
      console.log(
        `${file} | ${meta.width}x${meta.height} | ${meta.format} | channels:${meta.channels} | hasAlpha:${Boolean(meta.hasAlpha)}`
      );
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
