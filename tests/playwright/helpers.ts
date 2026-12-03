import { Page } from '@playwright/test';

export const ADMIN_USER = 'admin';
export const ADMIN_PASS = 'Admin@123';

export async function login(page: Page) {
  await page.goto('/login');
  await page.fill('input[type="email"], input[type="text"]', ADMIN_USER);
  await page.fill('input[type="password"]', ADMIN_PASS);
  // Press Enter to submit form (more reliable than click)
  await page.press('input[type="password"]', 'Enter');
  await page.waitForURL('/dashboard', { timeout: 15000 });
}