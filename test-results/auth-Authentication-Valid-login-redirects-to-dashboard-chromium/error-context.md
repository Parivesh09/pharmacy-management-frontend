# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth.spec.ts >> Authentication >> Valid login redirects to dashboard
- Location: tests/playwright/auth.spec.ts:26:3

# Error details

```
TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
=========================== logs ===========================
waiting for navigation to "/dashboard" until "load"
============================================================
```

# Page snapshot

```yaml
- generic [ref=e5]:
  - generic [ref=e6]:
    - generic [ref=e7]: ASR
    - heading "ASR Pharmacy" [level=2] [ref=e10]
    - paragraph [ref=e11]: Sign in to your account
  - generic [ref=e12]:
    - generic [ref=e13]:
      - generic [ref=e14]: Login
      - textbox "Username, email, or phone number" [ref=e21]: admin
    - generic [ref=e22]:
      - generic [ref=e23]: Password
      - generic [ref=e24]:
        - textbox "Enter your password" [active] [ref=e26]: Admin@123
        - button [ref=e27]
    - button "Sign In" [ref=e31] [cursor=pointer]
  - paragraph [ref=e34]:
    - text: Don't have an account?
    - button "Start for free" [ref=e35] [cursor=pointer]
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
> 12 |   await page.waitForURL('/dashboard', { timeout: 15000 });
     |              ^ TimeoutError: page.waitForURL: Timeout 15000ms exceeded.
  13 | }
  14 | 
  15 | test.describe('Authentication', () => {
  16 |   test('Login page loads correctly', async ({ page }) => {
  17 |     await page.goto('/login');
  18 |     await page.waitForLoadState('networkidle');
  19 |     
  20 |     await expect(page.locator('h1, h2')).toContainText('Login');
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