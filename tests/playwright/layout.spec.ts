import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Layout & Viewport', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('App shell fits viewport without page scroll', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    
    const bodyScrollHeight = await page.evaluate(() => document.body.scrollHeight);
    const viewportHeight = await page.evaluate(() => window.innerHeight);
    
    // Body should not be significantly taller than viewport (allowing small margin)
    expect(bodyScrollHeight).toBeLessThanOrEqual(viewportHeight + 50);
  });

  test('Header stays fixed at viewport top', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    const header = page.locator('header');
    const initialBox = await header.boundingBox();
    
    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForTimeout(100);
    
    const scrolledBox = await header.boundingBox();
    
    // Header should remain at top (y=0 or close)
    expect(scrolledBox?.y).toBeLessThanOrEqual(5);
  });

  test('Sidebar is present and functional', async ({ page }) => {
    await page.goto('/dashboard');
    const sidebar = page.locator('nav, aside').first();
    await expect(sidebar).toBeVisible();
    
    // Check for Dashboard link
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });

  test('Sidebar collapse/expand works', async ({ page }) => {
    await page.goto('/dashboard');
    
    const toggleBtn = page.locator('button[aria-label="Toggle sidebar"], button:has(svg.lucide-menu)');
    await expect(toggleBtn).toBeVisible();
    
    // Click to collapse
    await toggleBtn.click();
    await page.waitForTimeout(300);
    
    const sidebar = page.locator('nav, aside').first();
    const width = await sidebar.evaluate(el => el.getBoundingClientRect().width);
    
    // Should be collapsed (~64px = w-16)
    expect(width).toBeLessThan(80);
  });
});

test.describe('Responsive Layout', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  const viewports = [
    { name: 'Mobile', width: 375, height: 667 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Desktop', width: 1280, height: 720 },
    { name: 'Large Desktop', width: 1920, height: 1080 },
  ];

  for (const vp of viewports) {
    test(`Layout works at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/dashboard');
      await page.waitForLoadState('networkidle');
      
      // No horizontal overflow
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(bodyWidth).toBeLessThanOrEqual(vp.width + 20);
      
      // Key elements visible
      await expect(page.locator('header')).toBeVisible();
    });
  }
});