// Records a short phone-sized walkthrough of the demonstration (FICTIONAL data, fixed clock) as a video,
// for the README and for linking the project from a portfolio. Not part of the test run.
//
//   npm run dev -- --port 5173 --strictPort      (in another terminal)
//   node scripts/record-demo.mjs   (needs ffmpeg on the PATH; writes pigoowa-demo.mp4, .webm and the poster image to docs/portfolio/assets)
//
// The frames come from the browser's own screencast, so no browser download of a video encoder is needed.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:5173';
const OUT = 'docs/portfolio/assets';
const TMP = 'test-results/demo-video';
const FRAMES = `${TMP}/frames`;
const phone = { width: 390, height: 844 };
const common = { locale: 'pl-PL', timezoneId: 'Europe/Warsaw', viewport: phone };

mkdirSync(OUT, { recursive: true });
rmSync(TMP, { recursive: true, force: true });
mkdirSync(FRAMES, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});

// 1. Fill the browser with the fictional demo data (not recorded) and keep what it stored.
const prepare = await browser.newContext(common);
const setup = await prepare.newPage();
await setup.clock.setFixedTime(new Date('2026-10-15T10:00:00Z'));
await setup.goto(`${BASE}/dev/data`);
await setup.getByRole('button', { name: 'Wczytaj dane demonstracyjne' }).click();
await setup.getByText('Wczytano dane demonstracyjne.').waitFor();
const storageState = await prepare.storageState();
await prepare.close();

// 2. Record the walkthrough on a fresh page that starts with that data.
const context = await browser.newContext({
  ...common,
  storageState,
  deviceScaleFactor: 2,
});
const page = await context.newPage();
await page.clock.setFixedTime(new Date('2026-10-15T10:00:00Z'));
await page.goto(BASE);
await page.getByRole('heading', { level: 1, name: 'Pulpit' }).waitFor();
const cdp = await context.newCDPSession(page);
const frames = [];
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  const file = `${FRAMES}/${String(frames.length).padStart(5, '0')}.jpg`;
  writeFileSync(file, Buffer.from(data, 'base64'));
  frames.push({ file, at: metadata.timestamp });
  void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 90,
  maxWidth: 780,
  maxHeight: 1688,
  everyNthFrame: 1,
});
const pause = (ms) => page.waitForTimeout(ms);
const tab = (name) =>
  page.getByRole('navigation', { name: 'Główna nawigacja' }).getByRole('link', { name });

await pause(1800);
await page.getByRole('button', { name: 'Oznacz jako przyjętą' }).first().click();
await pause(1600);
await page.mouse.wheel(0, 700);
await pause(1600);
await tab('Dawki').click();
await page.getByRole('heading', { level: 1, name: 'Dawki' }).waitFor();
await pause(1800);
await tab('Leki').click();
await page.getByRole('heading', { level: 1, name: 'Leki' }).waitFor();
await pause(1800);
await tab('Wizyty').click();
await page.getByRole('heading', { level: 1, name: 'Wizyty' }).waitFor();
await pause(1800);
await page.mouse.wheel(0, 2000);
await pause(900);
await page.getByRole('button', { name: 'English' }).click();
await page.getByRole('heading', { level: 1, name: 'Visits' }).waitFor();
await pause(1600);
await page
  .getByRole('navigation', { name: 'Main navigation' })
  .getByRole('link', { name: 'Home' })
  .click();
await page.getByRole('heading', { level: 1, name: 'Home' }).waitFor();
await pause(2200);

await cdp.send('Page.stopScreencast');
await context.close();
await browser.close();

// Frames arrive only when the screen changes, so each one is shown until the next arrives.
const list = frames
  .map((frame, index) => {
    const next = frames[index + 1];
    const seconds = next === undefined ? 1.5 : Math.max(next.at - frame.at, 0.04);
    return `file '${frame.file.replace(`${TMP}/`, '')}'\nduration ${seconds.toFixed(3)}`;
  })
  .join('\n');
const last = frames.at(-1);
writeFileSync(`${TMP}/frames.txt`, `${list}\nfile '${last.file.replace(`${TMP}/`, '')}'\n`);

const scale = 'scale=540:1168:flags=lanczos,fps=30,format=yuv420p';
const input = [
  '-y',
  '-loglevel',
  'error',
  '-f',
  'concat',
  '-safe',
  '0',
  '-i',
  `${TMP}/frames.txt`,
  '-vf',
  scale,
];
execFileSync('ffmpeg', [
  ...input,
  '-c:v',
  'libx264',
  '-crf',
  '24',
  '-movflags',
  '+faststart',
  `${OUT}/pigoowa-demo.mp4`,
]);
execFileSync('ffmpeg', [
  ...input,
  '-c:v',
  'libvpx-vp9',
  '-crf',
  '36',
  '-b:v',
  '0',
  `${OUT}/pigoowa-demo.webm`,
]);
if (!process.env.KEEP_FRAMES) rmSync(TMP, { recursive: true, force: true });
console.log(`Saved ${OUT}/pigoowa-demo.mp4 and .webm (${String(frames.length)} frames)`);
