# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> Authentication >> Login page loads correctly
- Location: tests/playwright/auth.spec.ts:16:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('h1, h2')
Expected substring: "Login"
Received string:    "ASR Pharmacy"
Timeout: 5000ms

Call log:
  - Expect "toContainText" locator('h1, h2') with timeout 5000ms
  - waiting for locator('h1, h2')
    14 × locator resolved to <h2 class="text-3xl font-bold text-(--text-main) tracking-tight">ASR Pharmacy</h2>
       - unexpected value "ASR Pharmacy"

```

```yaml
- heading "ASR Pharmacy" [level=2]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const ADMIN_USER = 'admin';
  4  | const ADMIN_PASS = 'Admin@123';
  5  | 
  6  | async function login(page) {
  7  |   await page.goto('/login');
  8  |   await page.fill('input[type="email"], input[type="text"]', ADMIN_USER);
  9  |   await page.fill('input[type="password"]', ADMIN_PASS);
  10 |   // Press Enter to submit form (more reliable than click)
  11 |   await page.press('input[type="password"]', 'Enter');
  12 |   await page.waitForURL('/dashboard', { timeout: 15000 });
  13 | }
  14 | 
  15 | test.describe('Authentication', () => {
  16 |   test('Login page loads correctly', async ({ page }) => {
  17 |     await page.goto('/login');
  18 |     await page.waitForLoadState('networkidle');
  19 |     
> 20 |     await expect(page.locator('h1, h2')).toContainText('Login');
     |                                          ^ Error: expect(locator).toContainText(expected) failed
  21 |     await expect(page.locator('input[type="email"], input[type="text"]')).toBeVisible();
  22 |     await expect(page.locator('input[type="password"]')).toBeVisible();
  23 |     await expect(page.locator('button[type="submit"]')).toBeVisible();
  24 |   });
  25 | 
  26 |   test('Valid login redirects to dashboard', async ({ page }) => {
  27 |     await login(page);
  28 |     await expect(page).toHaveURL(/\/dashboard/);
  29 |   });
  30 | 
  31 |   test('Invalid login shows error', async ({ page }) => {
  32 |     await page.goto('/login');
  33 |     await page.fill('input[type="email"], input[type="text"]', 'invalid');
  34 |     await page.fill('input[type="password"]', 'wrong');
  35 |     await page.press('input[type="password"]', 'Enter');
  36 |     
  37 |     await expect(page.locator('.toast, [role="alert"], .error')).toBeVisible({ timeout: 5000 });
  38 |   });
  39 | 
  40 |   test('Logout works', async ({ page }) => {
  41 |     await login(page);
  42 |     
  43 |     // Logout via user menu
  44 |     await page.click('button[title="User menu"], button[aria-label="User menu"]');
  45 |     await page.click('button:has-text("Logout")');
  46 |     
  47 |     await page.waitForURL('/login', { timeout: 5000 });
  48 |     await expect(page).toHaveURL(/\/login/);
  49 |   });
  50 | });
  51 | 
  52 | test.describe('Protected Routes', () => {
  53 |   test('Unauthenticated access redirects to login', async ({ page }) => {
  54 |     await page.goto('/dashboard');
  55 |     await expect(page).toHaveURL(/\/login/);
  56 |   });
  57 | 
  58 |   test('Authenticated access works', async ({ page }) => {
  59 |     await login(page);
  60 |     
  61 |     await page.goto('/master/account/ledger');
  62 |     await expect(page.locator('text=Ledger Management')).toBeVisible({ timeout: 10000 });
  63 |   });
  64 | });
```