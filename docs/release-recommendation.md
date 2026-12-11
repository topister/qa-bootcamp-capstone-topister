# Release recommendation: Toolshop Release 2.4 - Product Search, Filter and Sort

**Recommendation: SHIP WITH KNOWN RISKS (conditional - rests on the assumption that the live Toolshop site (`https://practicesoftwaretesting.com`) matches the Release 2.4 candidate build).**

---

## 1. Release criteria comparison against [`docs/test-plan.md`](test-plan.md)

| Release criterion from section 7 of `docs/test-plan.md`) | Status | Direct Evidence |
| :--- | :--- | :--- |
| **Core search, category/price filtering, and name/price sorting flows work accurately** | **Met** | All 4 automated Release 2.4 scenarios (`TC-01`, `TC-03`, `TC-04`, `TC-11`) plus `smoke.spec.ts` passed locally (`5 passed in 10.6s`), in a fresh clone (`5 passed in 15.9s`), and in a green GitHub Actions CI run ([`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml)). |
| **Zero Critical or High severity defects remain open** | **Met** | Zero functional product defects were observed across all executed UI and API scenarios, as documented in [`docs/defects.md`](defects.md). |
| **Behavior aligns with the Product Owner's Day 2 answers** | **Partially Met** | Case-insensitive substring search, whitespace trimming, inclusive price ends, combined search/filter/sort (`AND` logic), and cross-page sort persistence are confirmed. However, **special-character search inputs (`TC-12`) and explicit `<= 2,000 ms` latency assertions (`TC-14`) were not executed** before code freeze. |
| **100% of planned High-risk scenarios (`TC-01`–`TC-08`, `TC-11`, `TC-15`) executed** | **Not Fully Met** | `TC-15` (UI-vs-API parity), `TC-06` (invalid API price ranges), and `TC-08` (API name sort) were skipped within the 3-day window, preventing an unconditional **SHIP**. |

---

## 2. Evidence supporting this recommendation

### Automated UI and API Tests (`5 / 5 PASS` in local, fresh clone and gitHub actions CI)
* **[`tests/tc-01-ui-combined-search-filter-sort.spec.ts`](../tests/tc-01-ui-combined-search-filter-sort.spec.ts) (`TC-01` - UI) -** Proves that searching `"Pliers"`, narrowing price to `1–100`, and selecting `Price (Low - High)` renders only matching items within `$1.00–$100.00` in strict ascending numeric price order.
* **[`tests/tc-03-api-combined-filter-sort.spec.ts`](../tests/tc-03-api-combined-filter-sort.spec.ts) (`TC-03` - API) -** Proves `GET /products` with a dynamically fetched subcategory ID (`GET /categories/tree`), `between=price,10,100`, and `sort=price,asc` returns HTTP `200 OK` (`application/json`) with matching category IDs, inclusive price bounds, and ascending numeric prices.
* **[`tests/tc-04-api-price-range-boundaries.spec.ts`](../tests/tc-04-api-price-range-boundaries.spec.ts) (`TC-04` - API) -** Proves `GET /products?between=price,<minBound>,<maxBound>` includes both exact minimum and maximum boundary prices discovered dynamically from the live catalogue.
* **[`tests/tc-11-api-search-casing-whitespace.spec.ts`](../tests/tc-11-api-search-casing-whitespace.spec.ts) (`TC-11` - API) -** Proves `GET /products/search` returns identical matching product sets for `"pliers"`, `"PLIERS"`, and `" Pliers "`.
* **[`tests/smoke.spec.ts`](../tests/smoke.spec.ts) (`Smoke` - UI) -** Proves the home page loads with visible product cards.

### Manual Exploration and environment verification evidence
* **Day 1 UI exploration ([`docs/test-plan.md`](test-plan.md) Section 5) -** Verified zero-result search (`xyz123`) renders `There are no products found.` (never a blank screen), parent category selection (`Power Tools`) auto-selects child subcategories (`TC-09`), and navigating to Page 2+ preserves active sort order (`TC-07`).
* **Non-product failures diagnosed and resolved -**
  * *Test synchronization (`TC-01`) -* Diagnosed via Playwright Trace and `test.fail()` (`Expected to fail, but passed`), confirming the backend sorted properly and fixing the debounced slider wait with `expect.poll` in [`pages/HomePage.ts`](../pages/HomePage.ts).
  * *CI environment ([`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml)) -* Resolved Ubuntu `26.04` missing font packages by pinning `ubuntu-24.04` and resolved Cloudflare `HTTP 403` blocks on Node `request` by routing API calls through browser `page.request`.
* **Environment caveat -** Because no dedicated Release 2.4 staging environment was available, all tests ran against the live Toolshop site standing in for Release 2.4. This recommendation rests on the live site matching the Release 2.4 candidate build.

---

## 3. Biggest risks and minor UX observations remaining

* **Biggest remaining risk (untested special characters and negative inputs) -** The Product Owner confirmed that special characters (`"%and`) must be treated as plain text and never break the page, and we did not execute `TC-12` (special-character search), `TC-06` (invalid API price ranges), `TC-13` (missing required `q` parameter), or `TC-15` (UI-vs-API parity) before code freeze.
* **Minor UX observations (low severity - acceptable for release, documented in [`docs/defects.md`](defects.md)) -**
  * The search `<input>` clears its visible text immediately after clicking **Search** (shoppers must click the yellow `X` button to reset rather than editing their query in place).
  * When search + an incompatible category filter return `0 products found for 'Pliers'`, the message does not mention the active category filter, and there is no one-click "Clear Filters" button.
  * The Sort dropdown loads blank on initial page load and displays undocumented `CO2 Rating` options.

---

## 4. What would change my mind

* **Upgrade to unconditional SHIP -** Confirming that the live environment matches the Release 2.4 candidate build, executing `TC-12` (special characters `"%and`) with zero `500` errors or blank screens, and adding an explicit `<= 2,000 ms` API latency check (`TC-14`).
* **Downgrade to HOLD -** Finding that special-character search queries throw HTTP `500` errors or break the UI, discovering a discrepancy between the live site and the Release 2.4 build, or observing UI-vs-API result mismatches (`TC-15`).
