# Toolshop Release 2.4 - Product Search, Filter & Sort QA Suite

Automated Playwright (TypeScript) UI and API test suite and QA handover documentation for **Toolshop Release 2.4** (product search by name, category/price filtering, and name/price sorting), tested against the live Toolshop site standing in for Release 2.4.

## How to Run the Tests (3 Commands)

1. **Clone the repository and enter the folder**
   ```bash
   git clone https -//github.com/topister/qa-bootcamp-capstone-topister.git
   cd qa-bootcamp-capstone-topister
   ```
2. **Install dependencies, install Chromium, and create `.env`**
   ```bash
   npm ci && npx playwright install chromium && cp .env.example .env
   ```
   *(On Windows PowerShell, use `copy .env.example .env` instead of `cp .env.example .env`.)*
3. **Run the Playwright test suite**
   ```bash
   npm test
   ```

*(Optional - Run `npm run check` before `npm test` to verify connectivity to the live Toolshop API.)*

## What the Suite Covers (and What It Doesn't)

### Covered (Automated - 5 Passing Tests)
* **`smoke.spec.ts` -** Verifies the Toolshop home page loads cleanly with visible products.
* **`TC-01` (`tests/tc-01-ui-combined-search-filter-sort.spec.ts`) -** UI combined search (`"Pliers"`), price range (`1–100`), and ascending numeric price sort (`Price (Low - High)`).
* **`TC-03` (`tests/tc-03-api-combined-filter-sort.spec.ts`) -** API `GET /products` combined live category filter (`GET /categories/tree`), inclusive price range (`10–100`), and ascending price sort.
* **`TC-04` (`tests/tc-04-api-price-range-boundaries.spec.ts`) -** API `GET /products` inclusive minimum and maximum price range boundaries using live catalogue prices.
* **`TC-11` (`tests/tc-11-api-search-casing-whitespace.spec.ts`) -** API `GET /products/search` case-insensitive (`"pliers"`, `"PLIERS"`) and whitespace-padded (`" Pliers "`) matching.

### Not Covered / Skipped
* **Planned scenarios not automated (`TC-07`, `TC-15`) -** Multi-page UI pagination sorting (`TC-07`, verified by hand during exploration) and automated UI-vs-API parity (`TC-15`) were not automated before the Day 2 code freeze.
* **Remaining manual/negative checks (`TC-05` `200–200`, `TC-06`, `TC-10`, `TC-12` special characters, `TC-13`, `TC-14`) -** Invalid price parameters, special-character search inputs (`"%&`), missing required `q` parameter, and explicit `<= 2,000 ms` latency assertions were skipped within our 3-day window.
* **Out of scope / Not decided for Release 2.4 -** `CO2 Rating` sort options, brand/rental filters, mobile viewports, screen-reader accessibility, and maximum search length.

## Known Defects (Expected Failures)
* **None (`0` `test.fail()` annotations) -** No functional product defects were found in the executed Release 2.4 scenarios. See [`docs/defects.md`](docs/defects.md) for the coverage and confidence summary, [`docs/test-plan.md`](docs/test-plan.md) for the full test plan, and [`docs/release-recommendation.md`](docs/release-recommendation.md) for the release decision.
