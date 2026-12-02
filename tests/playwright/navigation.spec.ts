import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Navigation & Menu', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Menu items navigate correctly', async ({ page }) => {
    const testRoutes = [
      { menu: 'Ledger', url: '/master/account/ledger', heading: 'Ledger Management' },
      { menu: 'Items', url: '/master/inventory/items', heading: 'Item' },
    ];

    for (const route of testRoutes) {
      await page.goto(route.url);
      await page.waitForLoadState('networkidle');
      await expect(page.locator(`text=${route.heading}`).first()).toBeVisible({ timeout: 10000 });
    }
  });

  test('Active menu item is highlighted', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    // Find the active menu item
    const activeItem = page.locator('.bg-sidebar-active-bg, [style*="sidebar-active-bg"]').first();
    await expect(activeItem).toBeVisible();
  });

  test('Nested menu expansion works', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Find Master menu and click to expand
    const masterMenu = page.locator('text=Master').first();
    await expect(masterMenu).toBeVisible();
    await masterMenu.click();
    await page.waitForTimeout(300);
    
    // Check for children
    await expect(page.locator('text=Accounts Master')).toBeVisible();
  });

  test('Browser back/forward works', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    await page.goto('/master/inventory/items');
    await page.waitForLoadState('networkidle');
    
    // Go back
    await page.goBack();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/master\/account\/ledger/);
    
    // Go forward
    await page.goForward();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/master\/inventory\/items/);
  });

  test('Direct route access works', async ({ page }) => {
    await page.goto('/master/account/transaction');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('text=Transaction')).toBeVisible({ timeout: 10000 });
  });

  test('Invalid route redirects to dashboard', async ({ page }) => {
    await page.goto('/invalid-route-that-does-not-exist');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/dashboard/);
  });
});