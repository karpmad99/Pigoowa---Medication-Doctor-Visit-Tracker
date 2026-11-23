// Renders the app icon (public/favicon.svg design) to the PNG sizes Android and Google Play need.
// Run: node scripts/pwa/generate-icons.mjs   (uses the Chromium that Playwright already installed)
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const BG = '#0f766e';
// `padding` is the safe-zone margin: "maskable" icons get cropped by the launcher (circle, squircle...),
// so the pill must sit well inside the canvas. Normal icons use the same artwork with rounded corners.
function svg({ size, maskable }) {
  const radius = maskable ? 0 : size * 0.22;
  const scale = maskable ? 0.56 : 0.72;
  const pillW = size * scale * 0.5625;
  const pillH = size * scale * 0.1875;
  const cx = size / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${radius}" fill="${BG}"/>
  <rect x="${cx - pillW / 2}" y="${cx - pillH / 2}" width="${pillW}" height="${pillH}" rx="${pillH / 2}"
        transform="rotate(-45 ${cx} ${cx})" fill="#ffffff"/>
</svg>`;
}

const targets = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
];

mkdirSync('public/icons', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, maskable } of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:transparent">${svg({ size, maskable })}</body>`);
  const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  writeFileSync(`public/icons/${file}`, png);
  console.log('wrote public/icons/' + file);
}
await browser.close();
