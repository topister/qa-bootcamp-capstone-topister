import { expect, test } from '@playwright/test';
import { ProductItem, ProductsApi } from '../api/ProductsApi';

test.describe('TC-04 — Price Range Inclusive Boundaries (API)', () => {
  test('TC-04: GET /products price range filter includes exact minimum and maximum boundary prices', async ({
    page,
  }) => {
    await page.goto('/');
    const api = new ProductsApi(page.request);

    // 1. Read real sorted prices from the live catalogue (never hard-code prices)
    const initialRes = await api.getProducts({ sort: 'price,asc' });
    expect(initialRes.status()).toBe(200);
    const initialBody = await initialRes.json();
    const catalogue: ProductItem[] = initialBody.data;
    expect(catalogue.length).toBeGreaterThanOrEqual(3);

    const minBound = catalogue[0].price;
    const maxBound = catalogue[2].price;

    // 2. Query GET /products?between=price,<minBound>,<maxBound>
    const filteredRes = await api.getProducts({
      between: `price,${minBound},${maxBound}`,
      sort: 'price,asc',
    });

    expect(filteredRes.status()).toBe(200);
    expect(filteredRes.headers()['content-type']).toContain('application/json');

    const filteredBody = await filteredRes.json();
    const filteredItems: ProductItem[] = filteredBody.data;
    expect(filteredItems.length).toBeGreaterThan(0);

    // 3. Verify all items are within [minBound, maxBound] and both exact ends are included
    for (const item of filteredItems) {
      expect(item.price).toBeGreaterThanOrEqual(minBound);
      expect(item.price).toBeLessThanOrEqual(maxBound);
    }
    const returnedPrices = filteredItems.map((item) => item.price);
    expect(returnedPrices).toContain(minBound);
    expect(returnedPrices).toContain(maxBound);
  });
});
