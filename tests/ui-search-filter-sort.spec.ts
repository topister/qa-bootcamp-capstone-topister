import { expect, test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Release 2.4 — Product Search, Filter & Sort (UI)', () => {
  test('TC-01: combined search, price range, and sort returns matching items in numeric order', async ({
    page,
  }) => {
    const home = new HomePage(page);
    await home.goto();

    await home.searchFor('Pliers');
    await home.setMaxPrice(100);
    await home.sortBy('Price (Low - High)');

    await expect
      .poll(async () => (await home.getVisibleProductNames()).length, {
        message: 'Expected at least one matching product card after search, filter, and sort',
      })
      .toBeGreaterThan(0);

    const names = await home.getVisibleProductNames();
    const prices = await home.getVisibleProductPrices();

    expect(names.length).toBe(prices.length);

    for (const name of names) {
      expect(name.toLowerCase()).toContain('pliers');
    }

    for (const price of prices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(100);
    }

    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  });
});

