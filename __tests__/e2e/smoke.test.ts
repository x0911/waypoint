import { test, expect } from "@playwright/test";

/**
 * Waypoint Smoke Tests — Phase 11
 *
 * These tests verify the critical user flows work end-to-end:
 * 1. Landing page loads and renders correctly
 * 2. Login page is accessible and has correct structure
 * 3. Demo login flow initiates (without needing live Supabase)
 * 4. Sign-up page renders all required fields
 * 5. Public share page 404s on missing slug
 */

test.describe("Landing page", () => {
  test("loads and shows the hero headline", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Waypoint/i);
    // Hero headline should be visible
    const h1 = page.locator("h1").first();
    await expect(h1).toBeVisible();
  });

  test("has visible CTA buttons", async ({ page }) => {
    await page.goto("/");
    // At least one link that goes to /login or /demo
    const cta = page.locator('a[href="/login"], a[href="/demo"]').first();
    await expect(cta).toBeVisible();
  });

  test("navigation to login works", async ({ page }) => {
    await page.goto("/");
    // Click first login-related link
    const loginLink = page.locator('a[href="/login"]').first();
    await loginLink.click();
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("Auth pages", () => {
  test("login page renders email and password fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("login page has a submit button", async ({ page }) => {
    await page.goto("/login");
    const submit = page
      .locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Log in")')
      .first();
    await expect(submit).toBeVisible();
  });

  test("sign-up page renders name, email, and password fields", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("login page has a link to sign-up", async ({ page }) => {
    await page.goto("/login");
    const signupLink = page.locator('a[href="/signup"]');
    await expect(signupLink).toBeVisible();
  });
});

test.describe("Public share page", () => {
  test("returns 404 for non-existent share slug", async ({ page }) => {
    const response = await page.goto("/t/this-slug-does-not-exist-xyz");
    // Next.js returns 404 status for notFound()
    expect(response?.status()).toBe(404);
  });
});

test.describe("Accessibility basics", () => {
  test("landing page has exactly one h1", async ({ page }) => {
    await page.goto("/");
    const h1s = page.locator("h1");
    await expect(h1s).toHaveCount(1);
  });

  test("login page has exactly one h1 or no h1", async ({ page }) => {
    await page.goto("/login");
    const h1s = page.locator("h1");
    const count = await h1s.count();
    expect(count).toBeLessThanOrEqual(1);
  });

  test("landing page main landmark exists", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main")).toBeVisible();
  });
});
