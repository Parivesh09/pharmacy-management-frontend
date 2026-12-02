import { test, expect } from '@playwright/test';

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'Admin@123';

async function login(page) {
  await page.goto('/login');
  await page.fill('input[type="email"], input[type="text"]', ADMIN_USER);
  await page.fill('input[type="password"]', ADMIN_PASS);
  // Press Enter to submit form (more reliable than click)
  await page.press('input[type="password"]', 'Enter');
  await page.waitForURL('/dashboard', { timeout: 15000 });
}

test.describe('Authentication', () => {
  test('Login page loads correctly', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h1, h2')).toContainText('Login');
    await expect(page.locator('input[type="email"], input[type="text"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('Valid login redirects to dashboard', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('Invalid login shows error', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"], input[type="text"]', 'invalid');
    await page.fill('input[type="password"]', 'wrong');
    await page.press('input[type="password"]', 'Enter');
    
    await expect(page.locator('.toast, [role="alert"], .error')).toBeVisible({ timeout: 5000 });
  });

  test('Logout works', async ({ page }) => {
    await login(page);
    
    // Logout via user menu
    await page.click('button[title="User menu"], button[aria-label="User menu"]');
    await page.click('button:has-text("Logout")');
    
    await page.waitForURL('/login', { timeout: 5000 });
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Protected Routes', () => {
  test('Unauthenticated access redirects to login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('Authenticated access works', async ({ page }) => {
    await login(page);
    
    await page.goto('/master/account/ledger');
    await expect(page.locator('text=Ledger Management')).toBeVisible({ timeout: 10000 });
  });
});