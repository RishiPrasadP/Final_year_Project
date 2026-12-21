import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: '320x640', width: 320, height: 640 },
  { name: '375x812', width: 375, height: 812 },
  { name: '390x844', width: 390, height: 844 },
  { name: '430x932', width: 430, height: 932 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1920x1080', width: 1920, height: 1080 },
];

const ROUTES = [
  '/',
  '/about',
  '/legal-resources',
  '/downloads',
  '/contact',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/dashboard',
  '/dashboard/cases',
  '/dashboard/documents',
  '/dashboard/consultations',
  '/dashboard/ai-assistant',
  '/dashboard/notifications',
  '/dashboard/profile',
  '/dashboard/settings',
];

for (const vp of VIEWPORTS) {
  test(`No horizontal overflow or runtime errors at ${vp.name}`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: vp.width, height: vp.height });

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(120);

      const overflow = await page.evaluate(() => {
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        };
      });

      expect(
        overflow.scrollWidth,
        `Overflow on ${route} at ${vp.name}: scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}`,
      ).toBeLessThanOrEqual(overflow.innerWidth + 1);
    }

    expect(pageErrors, `Page errors at ${vp.name}: ${pageErrors.join('; ')}`).toEqual([]);
  });
}

test('Interactive navigation, theme, multilingual UI, auth form, and modal fit', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/', { waitUntil: 'networkidle' });

  // Open & close mobile drawer
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page.getByRole('dialog', { name: /mobile navigation/i })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: /mobile navigation/i })).toHaveCount(0);

  // Dark mode toggle
  const html = page.locator('html');
  await expect(html).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: /switch to dark mode/i }).click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole('button', { name: /switch to light mode/i }).click();
  await expect(html).not.toHaveClass(/dark/);

  // Multilingual switching (Tamil & Hindi) without horizontal overflow
  await page.getByRole('button', { name: /select portal language/i }).click();
  await page.getByRole('option', { name: /tamil/i }).click();
  await expect(page.locator('h1')).toContainText('இந்தியாவின்');

  const tamilOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(tamilOverflow).toBe(true);

  await page.getByRole('button', { name: /select portal language/i }).click();
  await page.getByRole('option', { name: /hindi/i }).click();
  await expect(page.locator('h1')).toContainText('भारत');

  const hindiOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(hindiOverflow).toBe(true);

  await page.getByRole('button', { name: /select portal language/i }).click();
  await page.getByRole('option', { name: /english/i }).click();

  // FAQ accordion toggle
  const faqBtn = page.getByRole('button', { name: /Is NyayaSetu an official government portal/i });
  await expect(faqBtn).toHaveAttribute('aria-expanded', 'true');
  await faqBtn.click();
  await expect(faqBtn).toHaveAttribute('aria-expanded', 'false');

  // Legal resources modal fits within 320px viewport
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/legal-resources', { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /BNS \/ BNSS \/ BSA/i }).click();
  await page.getByRole('button', { name: /Read Statutory Text/i }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  if (box) {
    expect(box.width).toBeLessThanOrEqual(320);
    expect(box.height).toBeLessThanOrEqual(640);
  }
  await page.keyboard.press('Escape');

  // Login password visibility toggle & inline validation
  await page.goto('/login', { waitUntil: 'networkidle' });
  const pwInput = page.locator('#login-password');
  await expect(pwInput).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: /show password/i }).click();
  await expect(pwInput).toHaveAttribute('type', 'text');

  // Dashboard mobile drawer
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /open workspace navigation/i }).click();
  await expect(page.getByRole('dialog', { name: /dashboard navigation/i })).toBeVisible();
  await page.keyboard.press('Escape');
});
