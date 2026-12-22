import { expect, test } from '@playwright/test';

test.describe('Vantage News Public Portal', () => {
  test('renders Bengali newspaper homepage with hero, ticker, sections, and footer', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.getByText('সর্বশেষ সংবাদ')).toBeVisible();
    await expect(page.getByText('ভিডিও সংবাদ').first()).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
  });

  test('navigates from homepage to article detail page with NewsArticle JSON-LD', async ({ page }) => {
    await page.goto('/');
    const firstArticleLink = page.locator('article h1 a, article h3 a').first();
    await firstArticleLink.click();
    await expect(page).toHaveURL(/\/news\//);
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLd).toContain('NewsArticle');
  });

  test('redirects unauthenticated visitors away from /admin to /admin/login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByText('লগইন করুন')).toBeVisible();
  });
});
