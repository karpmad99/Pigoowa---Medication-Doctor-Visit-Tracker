import { expect, test, type Page } from '@playwright/test';

// Generates the README images from the invented demo data. Nothing here is real: the data comes
// from src/services/demo/demoData.ts and the clock is fixed.

test.use({ timezoneId: 'Europe/Warsaw', locale: 'pl-PL' });

const OUTPUT = 'docs/screenshots';

async function loadDemoData(page: Page) {
  await page.clock.setFixedTime(new Date('2026-10-15T10:00:00Z'));
  await page.goto('/dev/data');
  await page.getByRole('button', { name: 'Wczytaj dane demonstracyjne' }).click();
  await expect(page.getByText('Wczytano dane demonstracyjne.')).toBeVisible();
}

const desktop = { width: 1280, height: 900 };
const phone = { width: 390, height: 844 };

const shots = [
  { file: 'dashboard-desktop', path: '/', heading: 'Pulpit', size: desktop },
  { file: 'dashboard-phone', path: '/', heading: 'Pulpit', size: phone },
  { file: 'doses-phone', path: '/doses', heading: 'Dawki', size: phone },
  { file: 'medications', path: '/medications', heading: 'Leki', size: desktop },
  { file: 'medications-phone', path: '/medications', heading: 'Leki', size: phone },
  { file: 'appointments', path: '/appointments', heading: 'Wizyty', size: desktop },
];

for (const { file, path, heading, size } of shots) {
  test.describe(file, () => {
    // Phone images are taken at twice the pixels, so they stay sharp on a high-density screen.
    test.use({ deviceScaleFactor: size === phone ? 2 : 1 });
    test(`screenshot: ${file}`, async ({ page }) => {
      await page.setViewportSize(size);
      await loadDemoData(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.getByText('Ładowanie')).toHaveCount(0);
      await page.screenshot({ path: `${OUTPUT}/${file}.png` });
    });
  });
}

// The same screens in English (the phone's language decides, see docs/I18N.md).
test.describe('English', () => {
  test.use({ locale: 'en-GB', deviceScaleFactor: 2 });
  for (const { file, path, heading } of [
    { file: 'dashboard-phone-en', path: '/', heading: 'Home' },
    { file: 'doses-phone-en', path: '/doses', heading: 'Doses' },
    { file: 'medications-phone-en', path: '/medications', heading: 'Medicines' },
  ]) {
    test(`screenshot: ${file}`, async ({ page }) => {
      await page.setViewportSize(phone);
      await loadDemoData(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.getByText('Loading')).toHaveCount(0);
      await page.screenshot({ path: `${OUTPUT}/${file}.png` });
    });
  }
});
