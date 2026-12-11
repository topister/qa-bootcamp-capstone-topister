# Release recommendation: Toolshop release 2.4 - Product Search, Filter and Sort

**Recommendation: Ship with jnown risks(conditional - assumes the live Toolshop site matches the Release 2.4 candidate build).**

## 1. Release criteria check against `docs/test-plan.md`

| Release Criterion | Status | Evidence |
| :--- | :--- | :--- |
| **Core search, filter, and sort flows pass across UI and API** | **Met** | All 4 automated Release 2.4 tests (`TC-01`, `TC-03`, `TC-04`, `TC-11`) plus `smoke.spec.ts` passed locally (`5 passed `), in a fresh clone (`5 passed `), and in GitHub Actions CI (`5 passed`). |
| **Zero Critical or High severity defects open** | **Met** | No functional product defects were observed in executed UI or API tests (`docs/defects.md`). |
| **Behavior matches Product Owner's Day 2 answers** | **Partially Met** | Confirmed case-insensitive substring search, whitespace trimming, inclusive price range ends, combined search/filter/sort (`AND` logic), and cross-page sort persistence; **special-character search handling (`"%&`) and explicit `<= 2,000 ms` latency assertions were not executed**. |
| **100% of planned High-risk scenarios (`TC-01`–`TC-08`, `TC-11`, `TC-15`) executed** | **Not Fully Met** | `TC-15` (UI-vs-API parity), `TC-06` (invalid API price ranges), and `TC-08` (API name sort) were skipped, preventing an unconditional **SHIP**. |

## 2. Evidence supporting this recommendation
* **Automated UI and API Verification (`5 passed` in CI and Fresh Clone):**
  * **`TC-01` (UI) -** Verified that searching `"Pliers"`, narrowing price to `1–100`, and sorting `Price (Low - High)` returns only matching items within `$1.00–$100.00` in strict ascending numeric price order.
  * **`TC-03` (API) -** Verified `GET /products` with live category ID (`GET /categories/tree`), `between=price,10,100`, and `sort=price,asc` returns HTTP `200 OK` (`application/json`) with matching category IDs, inclusive price bounds, and ascending numeric prices.
  * **`TC-04` (API) -** Verified inclusive minimum and maximum price bounds (`between=price,<minBound>,<maxBound>`) using live sorted prices from `GET /products`.
  * **`TC-11` (API) -** Verified `GET /products/search` returns identical product sets for `"pliers"`, `"PLIERS"`, and `" Pliers "`.
* **Manual exploration evidence (day 1) -** Confirmed zero-result search (`xyz123`) renders a clear empty state (`There are no products found.`), parent category selection (`Power Tools`) auto-selects child subcategories, and Page 2+ navigation preserves active sort order.
* **Environment caveat -** Because no dedicated Release 2.4 staging build was available, testing was executed against the live Toolshop site (`https://practicesoftwaretesting.com`). This recommendation assumes the live site accurately reflects Release 2.4.

## 3. Biggest risks and minor UX observations remaining
* **Biggest remaining risk (untested special characters and negative inputs) -** The Product Owner stated that special characters (`"%&`) must be treated as plain text and never break the page, and I did not execute `TC-12` (special-character search) or `TC-06` (invalid `between` parameters) before code freeze.
* **Minor UX observations (low severity - acceptable for release) -**
  * The search `<input>` clears its visible text immediately after clicking **Search** (shoppers must click the yellow `X` button to reset rather than editing their query in place).
  * When search + an incompatible category filter return `0 products found for 'Pliers'`, the message does not mention the active category filter, and there is no one-click "Clear Filters" button.
  * The Sort dropdown loads blank on initial page load and offers undocumented `CO2 Rating` options.

## 4. What would change my mind
* **Upgrade to unconditional ship -** Confirming that the live site matches the Release 2.4 candidate build, plus running a quick check confirming special characters (`"%&`) do not break the search page (`TC-12`) and API responses stay `<= 2,000 ms` (`TC-14`).
* **Downgrade to hold -** Discovering that special-character search inputs throw HTTP `500` errors or render a blank page, finding a mismatch between the live site and Release 2.4 code, or observing UI-vs-API result drift (`TC-15`).
