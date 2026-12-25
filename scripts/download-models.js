#!/usr/bin/env node
'use strict';

// Downloads and verifies all 8 individual CC BY 4.0 human anatomy GLB models into ./models/
// Note: These 8 GLB files are already bundled inside the SCIENCEVERSE 10 ZIP!
// Run `npm run download-models` only if you want to refresh or re-verify them.

const fs = require('fs');
const path = require('path');

const MODELS_DIR = path.join(__dirname, '..', 'models');

const DOWNLOAD_LIST = [
  { file: 'circulatory-heart.glb',    url: 'https://vinish-models.pages.dev/human-anatomy/anatomical-heart.glb', credit: '"Anatomical Heart" by vinish.dev, CC BY 4.0' },
  { file: 'respiratory-lungs.glb',    url: 'https://vinish-models.pages.dev/human-anatomy/human-lungs.glb',      credit: '"Human Lungs" by vinish.dev, CC BY 4.0' },
  { file: 'excretory-kidneys.glb',    url: 'https://vinish-models.pages.dev/human-anatomy/human-kidneys.glb',    credit: '"Human Kidneys" by vinish.dev, CC BY 4.0' },
  { file: 'nervous-brain.glb',        url: 'https://vinish-models.pages.dev/human-anatomy/human-brain.glb',      credit: '"Human Brain" by vinish.dev, CC BY 4.0' },
  { file: 'human-eye.glb',            url: 'https://vinish-models.pages.dev/human-anatomy/human-eyeball.glb',    credit: '"Human Eyeball" by vinish.dev, CC BY 4.0' },
  { file: 'digestive-stomach.glb',    url: 'https://vinish-models.pages.dev/human-anatomy/human-stomach.glb',    credit: '"Human Stomach" by vinish.dev, CC BY 4.0' },
  { file: 'digestive-liver.glb',      url: 'https://vinish-models.pages.dev/human-anatomy/human-liver.glb',      credit: '"Human Liver" by vinish.dev, CC BY 4.0' },
  { file: 'digestive-intestines.glb', url: 'https://vinish-models.pages.dev/human-anatomy/human-intestines.glb', credit: '"Human Intestines" by vinish.dev, CC BY 4.0' }
];

function validateGlbBuffer(buf, name) {
  if (buf.length < 20) throw new Error(`${name}: file too small`);
  const magic = buf.subarray(0, 4).toString('ascii');
  const version = buf.readUInt32LE(4);
  const totalLen = buf.readUInt32LE(8);
  if (magic !== 'glTF' || version !== 2 || totalLen !== buf.length) {
    throw new Error(`${name}: invalid glTF 2.0 binary header`);
  }
}

async function main() {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
  for (const item of DOWNLOAD_LIST) {
    const dest = path.join(MODELS_DIR, item.file);
    console.log(`Downloading ${item.file} (${item.credit})...`);
    const res = await fetch(item.url);
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${item.file}`);
    const buf = Buffer.from(await res.arrayBuffer());
    validateGlbBuffer(buf, item.file);
    fs.writeFileSync(dest, buf);
    console.log(`  Verified & saved ${item.file} (${Math.round(buf.length / 1024)} KB)`);
  }
  console.log('\nAll 8 individual CC BY 4.0 GLB models verified in ./models/ ✓');
}

main().catch(err => {
  console.error('Download failed:', err.message);
  process.exit(1);
});
