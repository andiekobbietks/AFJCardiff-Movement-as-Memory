import { test, expect } from '@playwright/test';

const routes = [
  { name: 'home', path: '/' },
  { name: 'schedule', path: '/#/schedule' },
  { name: 'collective', path: '/#/speakers' },
  { name: 'programme', path: '/#/talks' },
  { name: 'venue', path: '/#/venue' },
  { name: 'tickets', path: '/#/tickets' },
  { name: 'badge-maker', path: '/#/badge' },
];

const devices = [
  { name: 'iphone-se', width: 375, height: 667, mobile: true },
  { name: 'iphone-standard', width: 390, height: 844, mobile: true },
  { name: 'iphone-large', width: 430, height: 932, mobile: true },
  { name: 'android-compact', width: 360, height: 800, mobile: true },
  { name: 'android-large', width: 412, height: 915, mobile: true },
  { name: 'tablet-portrait', width: 768, height: 1024, mobile: true },
  { name: 'tablet-landscape', width: 1024, height: 768, mobile: false },
  { name: 'laptop', width: 1440, height: 900, mobile: false },
  { name: 'desktop-wide', width: 1920, height: 1080, mobile: false },
];

for (const route of routes) {
  for (const device of devices) {
    test(`${route.name} · ${device.name}`, async ({ browser }, testInfo) => {
      const context = await browser.newContext({
        viewport: { width: device.width, height: device.height },
        deviceScaleFactor: device.mobile ? 2 : 1,
        isMobile: device.mobile,
        hasTouch: device.mobile,
        reducedMotion: 'reduce',
        colorScheme: 'dark',
      });
      const page = await context.newPage();

      try {
        await page.goto(route.path, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('body')).toBeVisible();

        const dimensions = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
          height: window.innerHeight,
          title: document.title,
        }));

        expect(
          dimensions.document,
          `Horizontal overflow at ${device.name}: viewport=${dimensions.viewport}, document=${dimensions.document}`,
        ).toBeLessThanOrEqual(dimensions.viewport + 1);

        const filename = `${route.name}--${device.name}--${testInfo.project.name}.webp`;
        await page.screenshot({
          path: testInfo.outputPath(filename),
          type: 'webp',
          quality: 100,
          fullPage: false,
          animations: 'disabled',
        });

        if (route.name === 'home' && ['iphone-standard', 'laptop'].includes(device.name)) {
          await page.screenshot({
            path: testInfo.outputPath(`home--${device.name}--full-page--${testInfo.project.name}.webp`),
            type: 'webp',
            quality: 100,
            fullPage: true,
            animations: 'disabled',
          });
        }
      } finally {
        await context.close();
      }
    });
  }
}
