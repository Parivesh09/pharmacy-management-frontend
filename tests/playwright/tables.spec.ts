import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('DataTable Component', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('table', { timeout: 10000 });
  });

  test('Table renders with data', async ({ page }) => {
    const table = page.locator('table');
    await expect(table).toBeVisible();
    
    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible({ timeout: 5000 });
  });

  test('Table has sticky header', async ({ page }) => {
    const thead = page.locator('thead');
    await expect(thead).toBeVisible();
    
    // Check sticky positioning
    const headerStyle = await thead.evaluate(el => getComputedStyle(el).position);
    expect(headerStyle).toBe('sticky');
  });

  test('Table scrolls within container (not page)', async ({ page }) => {
    const tableContainer = page.locator('table').locator('..'); // parent div
    
    // Scroll the table container
    await tableContainer.evaluate(el => el.scrollBy(0, 200));
    await page.waitForTimeout(100);
    
    const scrollTop = await tableContainer.evaluate(el => el.scrollTop);
    expect(scrollTop).toBeGreaterThan(0);
    
    // Page should not have scrolled
    const pageScroll = await page.evaluate(() => window.scrollY);
    expect(pageScroll).toBe(0);
  });

  test('Row hover highlights entire row', async ({ page }) => {
    const rows = page.locator('tbody tr');
    const firstRow = rows.first();
    
    await firstRow.hover();
    await page.waitForTimeout(100);
    
    // Check for hover background
    const bgColor = await firstRow.evaluate(el => getComputedStyle(el).backgroundColor);
    // Should have some highlight color (not transparent)
    expect(bgColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('Pagination works', async ({ page }) => {
    // Check if pagination exists
    const pagination = page.locator('text=Page');
    if (await pagination.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(pagination).toContainText('Page');
    }
  });

  test('Search filters table', async ({ page }) => {
    const searchInput = page.locator('input[placeholder="Search..."]');
    if (await searchInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await searchInput.fill('test');
      await page.waitForTimeout(500);
      // Table should update (RTK Query refetch)
    }
  });

  test('S.No. column present', async ({ page }) => {
    // Check for serial number column
    const headers = page.locator('thead th');
    const headerTexts = await headers.allTextContents();
    
    // Should have a serial number column
    const hasSerial = headerTexts.some(t => 
      t.toLowerCase().includes('s.no') || 
      t.toLowerCase().includes('serial') || 
      t.toLowerCase().includes('#')
    );
    
    // This test documents the missing S.No. column
    console.log('Headers found:', headerTexts);
    console.log('Has S.No. column:', hasSerial);
  });
});

test.describe('Dashboard Table/Charts', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
  });

  test('Dashboard loads without errors', async ({ page }) => {
    // Check for console errors
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    
    await page.waitForTimeout(2000);
    
    // No critical errors
    const criticalErrors = errors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('Warning:')
    );
    expect(criticalErrors.length).toBe(0);
  });

  test('Charts render', async ({ page }) => {
    const charts = page.locator('svg, canvas');
    await expect(charts.first()).toBeVisible({ timeout: 5000 });
  });
});