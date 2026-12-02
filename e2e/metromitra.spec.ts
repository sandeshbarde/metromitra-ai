import { expect, test } from '@playwright/test';

test.describe('MetroMitra AI Complete E2E & Responsive Suite (Tests B–L)', () => {
  test('TEST B/C/D/E/F/G/I/J/L: multi-line journeys, map, AI Marathi, alerts, accessibility, and auth guards', async ({
    page,
    request
  }) => {
    test.setTimeout(60_000);
    // TEST D & E: Pink Line & District Court Interchange
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'A Better Way to Move Through Pune.' })
    ).toBeVisible();

    await page.getByRole('link', { name: 'Journey Planner' }).click();
    await expect(page.getByRole('heading', { name: 'Pink Line Journey Planner' })).toBeVisible();

    // TEST B: Purple Line (PCMC -> Swargate)
    await page.getByLabel('Origin Station').fill('PCMC');
    await page.getByLabel('Destination Station').fill('Swargate');
    await page.getByRole('button', { name: 'Find Routes' }).click();
    await expect(page.getByText(/PCMC → Swargate/)).toBeVisible();

    // TEST C: Aqua Line (Vanaz -> Ramwadi)
    await page.getByLabel('Origin Station').fill('Vanaz');
    await page.getByLabel('Destination Station').fill('Ramwadi');
    await page.getByRole('button', { name: 'Find Routes' }).click();
    await expect(page.getByText(/Vanaz → Ramwadi/)).toBeVisible();

    // TEST E: Multi-line interchange (PCMC -> Ramwadi via District Court)
    await page.getByLabel('Origin Station').fill('PCMC');
    await page.getByLabel('Destination Station').fill('Ramwadi');
    await page.getByRole('button', { name: 'Find Routes' }).click();
    await expect(page.getByText(/District Court Interchange/)).toBeVisible();

    // TEST G: Open Map, filter lines, select station
    await page.getByRole('link', { name: 'View on Map' }).first().click();
    await expect(page.getByRole('heading', { name: 'Interactive Pink Line Map' })).toBeVisible();
    await page.getByRole('button', { name: /Wakad Chowk/ }).click();
    await expect(page.getByText('PMR-09')).toBeVisible();

    // TEST F: Ask Gemini in Marathi
    await page.getByRole('link', { name: 'AI Copilot' }).click();
    await page.getByLabel('Response Language:').selectOption('mr');
    await page.getByLabel('Ask MetroMitra AI').fill('Maan ते District Court प्रवास समजावून सांगा');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.locator('text=जिल्हा न्यायालय').first()).toBeVisible({ timeout: 15000 });

    // TEST I: Accessibility page
    await page.goto('/accessibility');
    await expect(page.getByRole('heading', { name: 'Accessibility Center' })).toBeVisible();
    await expect(page.getByText('PMR-01')).toBeVisible();

    // TEST J: Service Alerts page
    await page.goto('/alerts');
    await expect(page.getByRole('heading', { name: 'Service Alerts & Notices' })).toBeVisible();
    await expect(page.getByText(/PMRDA Pune Metro Line 3/).first()).toBeVisible();

    // TEST L: Unauthorized API access returns 401/403
    const unauthPrefs = await request.get('/api/v1/user/preferences');
    expect(unauthPrefs.status()).toBe(401);
    const unauthAdmin = await request.get('/api/v1/admin/overview');
    expect(unauthAdmin.status()).toBe(403);
  });

  test('TEST K: mobile viewport (390x844) journey-planning flow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/planner');
    await page.getByLabel('Origin Station').fill('Maan');
    await page.getByLabel('Destination Station').fill('District Court, Pune');
    await page.getByRole('button', { name: 'Find Routes' }).click();
    await expect(page.getByText(/Maan → District Court, Pune/)).toBeVisible();
  });

  for (const viewport of [
    { name: 'Desktop 1920x1080', width: 1920, height: 1080 },
    { name: 'Laptop 1366x768', width: 1366, height: 768 },
    { name: 'Small Desktop 1024x768', width: 1024, height: 768 },
    { name: 'Tablet 768x1024', width: 768, height: 1024 },
    { name: 'Large Mobile 430x932', width: 430, height: 932 },
    { name: 'Mobile 390x844', width: 390, height: 844 },
    { name: 'Small Mobile 360x800', width: 360, height: 800 }
  ]) {
    test(`responsive check: ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);

      if (viewport.width < 1024) {
        const menuBtn = page.getByRole('button', { name: /Open navigation menu/i });
        await expect(menuBtn).toBeVisible();
        await menuBtn.click();
        await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible();
      }
    });
  }
});
