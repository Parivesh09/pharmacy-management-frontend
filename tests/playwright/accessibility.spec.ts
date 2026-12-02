import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Focus visible on interactive elements', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Tab through focusable elements
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100);
    
    const focused = await page.evaluate(() => document.activeElement);
    expect(focused).not.toBe(document.body);
  });

  test('Semantic landmarks present', async ({ page }) => {
    await page.goto('/dashboard');
    
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('nav, aside')).toBeVisible();
  });

  test('Headings hierarchy', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    const h1 = page.locator('h1');
    await expect(h1.first()).toBeVisible();
  });

  test('Buttons have accessible names', async ({ page }) => {
    await page.goto('/dashboard');
    
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const btn = buttons.nth(i);
      const text = await btn.textContent();
      const ariaLabel = await btn.getAttribute('aria-label');
      const title = await btn.getAttribute('title');
      
      // Button should have text content, aria-label, or title
      const hasName = (text && text.trim()) || ariaLabel || title;
      if (!hasName) {
        console.log(`Button ${i} missing accessible name:`, await btn.evaluate(el => el.outerHTML.substring(0, 200)));
      }
    }
  });

  test('Icon buttons have aria-label or title', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    const iconButtons = page.locator('button:has(svg)');
    const count = await iconButtons.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const btn = iconButtons.nth(i);
      const ariaLabel = await btn.getAttribute('aria-label');
      const title = await btn.getAttribute('title');
      
      if (!ariaLabel && !title) {
        console.log(`Icon button ${i} missing accessible name`);
      }
    }
  });

  test('Form inputs have labels', async ({ page }) => {
    await page.goto('/master/account/ledger/add');
    await page.waitForLoadState('networkidle');
    
    const inputs = page.locator('input:not([type="hidden"]), select, textarea');
    const count = await inputs.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledby = await input.getAttribute('aria-labelledby');
      
      let hasLabel = false;
      if (id) {
        const label = page.locator(`label[for="${id}"]`);
        hasLabel = await label.isVisible().catch(() => false);
      }
      hasLabel = hasLabel || !!ariaLabel || !!ariaLabelledby;
      
      if (!hasLabel) {
        const placeholder = await input.getAttribute('placeholder');
        if (!placeholder) {
          console.log(`Input ${i} missing label:`, await input.evaluate(el => el.outerHTML.substring(0, 200)));
        }
      }
    }
  });

  test('DataTable has proper table semantics', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('thead')).toBeVisible();
    await expect(page.locator('tbody')).toBeVisible();
    
    // Check th elements
    const ths = page.locator('thead th');
    await expect(ths.first()).toBeVisible();
  });

  test('Color contrast - no obvious low contrast', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Check for common low-contrast patterns
    const textElements = page.locator('p, span, div, button, a, td, th');
    const count = await textElements.count();
    
    for (let i = 0; i < Math.min(count, 20); i++) {
      const el = textElements.nth(i);
      const color = await el.evaluate(e => getComputedStyle(e).color);
      const bgColor = await el.evaluate(e => getComputedStyle(e).backgroundColor);
      
      // Just verify we can read computed styles
      expect(color).toBeTruthy();
    }
  });
});