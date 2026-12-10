import { expect, test } from '@playwright/test';
import { CategoryNode, ProductItem, ProductsApi } from '../api/ProductsApi';

test.describe('TC-03 — Combined Category, Price Range & Sort (API)', () => {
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
});
