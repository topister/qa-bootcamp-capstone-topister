import { expect, test } from '@playwright/test';
import { CategoryNode, ProductItem, ProductsApi } from '../api/ProductsApi';

test.describe('Release 2.4 — Product Search, Filter and Sort (API)', () => {
  test('TC-03: GET /products combined category, price range, and sort returns accurate ordered items', async ({
    page,
  }) => {
    await page.goto('/');
    const api = new ProductsApi(page.request);

    // 1. Dynamically discover a real category ID from GET /categories/tree (no hard-coded ULIDs)
    const treeResponse = await api.getCategoryTree();
    expect(treeResponse.status()).toBe(200);
    expect(treeResponse.headers()['content-type']).toContain('application/json');

    const treeBody: CategoryNode[] = await treeResponse.json();
    expect(Array.isArray(treeBody)).toBe(true);
    expect(treeBody.length).toBeGreaterThan(0);

    const firstParent = treeBody[0];
    const targetCategory =
      firstParent.sub_categories && firstParent.sub_categories.length > 0
        ? firstParent.sub_categories[0]
        : firstParent;

    // 2. Send GET /products combining category filter, inclusive price range (10–100), and ascending price sort
    const productsResponse = await api.getProducts({
      by_category: targetCategory.id,
      between: 'price,10,100',
      sort: 'price,asc',
    });

    expect(productsResponse.status()).toBe(200);
    expect(productsResponse.headers()['content-type']).toContain('application/json');

    const body = await productsResponse.json();
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    const items: ProductItem[] = body.data;

    for (const item of items) {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(typeof item.price).toBe('number');
      expect(item.category?.id).toBe(targetCategory.id);
      expect(item.price).toBeGreaterThanOrEqual(10);
      expect(item.price).toBeLessThanOrEqual(100);
    }

    for (let i = 0; i < items.length - 1; i++) {
      expect(items[i].price).toBeLessThanOrEqual(items[i + 1].price);
    }
  });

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
