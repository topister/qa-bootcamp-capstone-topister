import { expect, test } from '@playwright/test';
import { ProductItem, ProductsApi } from '../api/ProductsApi';

test.describe('TC-11 — Case-Insensitive & Whitespace Search (API)', () => {
  test('TC-11: GET /products/search handles lowercase, uppercase, and whitespace-padded queries identically', async ({
    page,
  }) => {
    await page.goto('/');
    const api = new ProductsApi(page.request);

    const queries = ['pliers', 'PLIERS', ' Pliers '];
    const resultSets: string[][] = [];

    for (const q of queries) {
      const res = await api.searchProducts({ q });
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('application/json');

      const body = await res.json();
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeGreaterThan(0);

      const items: ProductItem[] = body.data;
      for (const item of items) {
        expect(item).toHaveProperty('id');
        expect(item.name.toLowerCase()).toContain('pliers');
      }

      resultSets.push(items.map((item) => item.name).sort());
    }

    // All three casing/whitespace variants must return the exact same set of product names
    expect(resultSets[1]).toEqual(resultSets[0]);
    expect(resultSets[2]).toEqual(resultSets[0]);
  });
});
