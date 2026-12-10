import { expect, Locator, Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly clearSearchButton: Locator;
  readonly sortSelect: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder('Search');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.clearSearchButton = page.getByRole('button', { name: 'X' });
    this.sortSelect = page.getByRole('combobox', { name: /sort/i });
    this.productCards = page.locator('a.card');
    this.productNames = page.locator('[data-test="product-name"]');
    this.productPrices = page.locator('[data-test="product-price"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.productCards.first()).toBeVisible();
  }

  async searchFor(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await expect
      .poll(async () => {
        const names = await this.getVisibleProductNames();
        return names.length > 0 && names.every((n) => n.toLowerCase().includes(term.trim().toLowerCase()));
      })
      .toBe(true);
  }

  async selectCategory(categoryName: string): Promise<void> {
    await this.page.getByRole('checkbox', { name: categoryName, exact: true }).check();
    await expect(this.productCards.first()).toBeVisible();
  }

  async setMaxPrice(targetMax: number): Promise<void> {
    const maxHandle = this.page.getByRole('slider', { name: 'ngx-slider-max' });
    await maxHandle.focus();

    let currentMax = Number(await maxHandle.getAttribute('aria-valuenow'));
    while (currentMax > targetMax) {
      const step = currentMax - targetMax >= 10 ? 'PageDown' : 'ArrowLeft';
      await maxHandle.press(step);
      currentMax = Number(await maxHandle.getAttribute('aria-valuenow'));
    }

    await expect
      .poll(async () => {
        const prices = await this.getVisibleProductPrices();
        return prices.length > 0 && prices.every((p) => p <= targetMax);
      })
      .toBe(true);
  }

  async sortBy(
    optionLabel: 'Name (A - Z)' | 'Name (Z - A)' | 'Price (High - Low)' | 'Price (Low - High)'
  ): Promise<void> {
    await this.sortSelect.selectOption({ label: optionLabel });

    if (optionLabel === 'Price (Low - High)') {
      await expect
        .poll(async () => {
          const prices = await this.getVisibleProductPrices();
          if (prices.length < 2) return false;
          for (let i = 0; i < prices.length - 1; i++) {
            if (prices[i] > prices[i + 1]) return false;
          }
          return true;
        })
        .toBe(true);
    }

    if (optionLabel === 'Price (High - Low)') {
      await expect
        .poll(async () => {
          const prices = await this.getVisibleProductPrices();
          if (prices.length < 2) return false;
          for (let i = 0; i < prices.length - 1; i++) {
            if (prices[i] < prices[i + 1]) return false;
          }
          return true;
        })
        .toBe(true);
    }
  }

  async getVisibleProductNames(): Promise<string[]> {
    const texts = await this.productNames.allTextContents();
    return texts.map((text) => text.trim()).filter(Boolean);
  }

  async getVisibleProductPrices(): Promise<number[]> {
    const texts = await this.productPrices.allTextContents();
    return texts
      .map((text) => parseFloat(text.replace(/[^0-9.]/g, '')))
      .filter((num) => !Number.isNaN(num));
  }
}
