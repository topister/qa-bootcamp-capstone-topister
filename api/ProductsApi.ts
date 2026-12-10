import { APIRequestContext, APIResponse } from '@playwright/test';

export interface ProductItem {
  id: string;
  name: string;
  price: number;
  category?: {
    id: string;
    name: string;
  };
}

export interface CategoryNode {
  id: string;
  name: string;
  sub_categories?: CategoryNode[];
}

export class ProductsApi {
  readonly request: APIRequestContext;
  readonly baseUrl: string;

  constructor(request: APIRequestContext) {
    this.request = request;
    // Read API base URL from .env with fallback to the live Toolshop API
    this.baseUrl = process.env.TOOLSHOP_API_URL ?? 'https://api.practicesoftwaretesting.com';
  }

  // Fetch the live category tree so tests never hard-code category ULIDs
  async getCategoryTree(): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/categories/tree`);
  }

  // Query GET /products with optional category, price range, and sort parameters
  async getProducts(params?: {
    by_category?: string;
    between?: string;
    sort?: string;
    page?: number;
  }): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/products`, { params });
  }

  // Query GET /products/search with a search term
  async searchProducts(params?: { q?: string; page?: number }): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}/products/search`, { params });
  }
}
