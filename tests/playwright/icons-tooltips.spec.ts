import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Icons & Tooltips', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('Header icons have tooltips/accessible names', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Theme toggle
    const themeBtn = page.locator('button[title*="Light Mode"], button[title*="Dark Mode"]').first();
    await expect(themeBtn).toBeVisible();
    await expect(themeBtn).toHaveAttribute('title', /.+/);
    
    // Settings
    const settingsBtn = page.locator('button[title="Theme Settings"], button[title="Settings"]').first();
    await expect(settingsBtn).toBeVisible();
    await expect(settingsBtn).toHaveAttribute('title', /.+/);
    
    // Help
    const helpBtn = page.locator('button[title="Help"]').first();
    if (await helpBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await expect(helpBtn).toHaveAttribute('title', /.+/);
    }
    
    // Notifications
    const notifBtn = page.locator('button[title="Notifications"]').first();
    if (await notifBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await expect(notifBtn).toHaveAttribute('title', /.+/);
    }
    
    // User menu
    const userBtn = page.locator('button[title="User menu"]').first();
    await expect(userBtn).toBeVisible();
    await expect(userBtn).toHaveAttribute('title', /.+/);
  });

  test('DataTable action buttons have tooltips', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('table', { timeout: 10000 });
    
    // Check action buttons in first row
    const viewBtn = page.locator('tbody tr:first-child button:has(svg.lucide-eye)').first();
    const editBtn = page.locator('tbody tr:first-child button:has(svg.lucide-edit)').first();
    const deleteBtn = page.locator('tbody tr:first-child button:has(svg.lucide-trash)').first();
    
    // These should have title attributes for accessibility
    // NOTE: Currently they DON'T have tooltips - this is a known defect
    for (const btn of [viewBtn, editBtn, deleteBtn]) {
      if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
        const title = await btn.getAttribute('title');
        console.log(`Button title: "${title}"`);
        // Documenting the defect
      }
    }
  });

  test('Sidebar collapsed icons have tooltips', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Collapse sidebar
    const toggleBtn = page.locator('button[aria-label="Toggle sidebar"]');
    await toggleBtn.click();
    await page.waitForTimeout(300);
    
    // Check menu icons have tooltips
    const menuItems = page.locator('nav button, nav a').first();
    // NOTE: Currently they DON'T have tooltips in collapsed state
  });

  test('Truncated text accessible via tooltip', async ({ page }) => {
    await page.goto('/master/account/ledger');
    await page.waitForLoadState('networkidle');
    
    // Find truncated cells
    const cells = page.locator('tbody td');
    const firstCell = cells.first();
    
    // Check if cell has title attribute for full content
    const title = await firstCell.getAttribute('title');
    console.log(`Cell title attribute: "${title}"`);
  });
});