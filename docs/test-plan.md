#### Test Plan - Toolshop Release 2.4 - Product Search, Filter and Sort

## 1. Scope
I will test the core product discovery features in **Toolshop Release 2.4** across both the **UI** and **API**, focusing on all High and Medium risks:

* **Combined search, filter, and sort flows (UI and API):** Searching by name while applying category filters, price ranges, and sort orders simultaneously, plus verifying UI-vs-API data parity.
* **Price range filtering (UI and API):** Inclusive numeric price bounds (`between=price,min,max`), mid-range filtering, and boundary values (`0-0`, `1-100`, `200-200`).
* **Sorting and pagination (UI and API):** Sorting by `Name (A - Z)`, `Name (Z - A)`, `Price (Low - High)`, and `Price (High - Low)` across all paginated results (Page 1 and Page 2+).
* **Category filtering (UI and API):** Single category selection, parent category auto-selecting child subcategories, and multiple sibling categories (`OR` logic).
* **Product search (UI and API):** Partial word matching anywhere in the name, case-insensitivity, leading/trailing whitespace trimming, empty search showing the full catalogue, special characters handled as plain text without breaking the page, zero-result messages, and resetting via the `X` button.
* **Performance and clarity (UI and API):** Response times within **~2 seconds (`<= 2,000 ms`)** under normal conditions and clear on-screen feedback for result counts and empty states.

## 2. Exclusions

| Excluded Item | Risk Link | Reason for Exclusion |
| :--- | :--- | :--- |
| **Mobile viewports, accessibility checks, and maximum search length** *(Added Day 2)* | - | Marked **"Not decided for this release"** in the Product Owner's answers; excluded to keep testing focused on agreed Release 2.4 scope. |
| **`CO2 Rating (A - E)` and `(E - A)` sort options** | Risk 8 (Low/Low) | Not mentioned in the Release 2.4 brief or documented in Swagger `GET /products`; low business impact compared to Name and Price sorting within our 3-day timeline. |
| **Blank default Sort dropdown label and missing "Clear Filters" button** | Risk 7 and Risk 8 (Low impact) | Still unanswered by the Product Owner; excluded from pass/fail assertions because no specification defines a default label or filter reset control. |
| **Brand (`by_brand`) and Rental (`is_rental`) filters** | - | Outside the Release 2.4 brief, which specifies searching by name and narrowing by **category** and **price range** only. |
| **Cart, Checkout, Authentication, and Product Detail mutations** | - | Unrelated to product discovery; excluded to protect focus on search, filter, and sort regressions over 3 days. |
| **Load / Stress Testing (concurrent traffic)** | Risk 6 | Testing against the shared live sandbox without an isolated staging environment risks disrupting availability or hitting rate limits. |


## 3. Assumptions
*(Updated Day 2 after checking against the Product Owner's answers)*

### Settled by Product Owner's Answers *(Source updated to `The product owner's answers` in Scenarios)*
* **A1 (Search matching, empty input, whitespace, and special characters - Settled):** Search is case-insensitive, matches anywhere in the product name, trims leading/trailing spaces, shows the full catalogue on empty search, and treats special characters as plain text without breaking the page.
* **A4 - Part 2 (Combining search, category, and price filters - Settled):** Search, category, and price filters all apply together (`AND` logic).
* **A5 - Part 1 (Inclusive price range ends - Settled):** Both minimum and maximum price bounds (`between=price,min,max`) are inclusive (`>= min` and `<= max`).
* **A6 (Zero results state - Settled):** When no products match, the UI displays a clear message (`There are no products found.`), never a blank page, and the API returns HTTP `200 OK` with an empty `data` array (`[]`).
* **A7 - Part 2 (Sorting across all results - Settled):** Sorting applies across all matching results (Page 1 and Page 2+), not only the visible page.
* **A8 (Response speed - "Quick" - Settled):** Responses completing within about **2 seconds (`<= 2,000 ms`)** under normal conditions satisfy "quick."

### Remaining Working Assumptions *(Unanswered or "Not Decided")*
* **A2 (Search input clearing - Unanswered):** Clearing the text inside the `<input>` field after clicking **Search** while displaying `Searched for: <term>` is intentional; clicking the yellow `X` button is the expected reset mechanism.
* **A3 (Out-of-stock products - Unanswered):** Out-of-stock products remain visible in search, filter, and sort results alongside an `Out of stock` badge.
* **A4 - Part 1 (Multiple category combination logic - Unanswered):** Selecting multiple categories combines them with **`OR` logic** (matching *any* selected category).
* **A5 - Part 2 (Price slider `0-200` range - Unanswered):** `0-200` is the supported catalogue price range on the UI slider.
* **A7 - Part 1 (Default order and equal-price tie-breaking - Explicitly "Not decided"):** The Product Owner marked equal-price tie-breaking as *"Not decided. Use your judgement and state an assumption."* I assume items with identical prices or names may appear in any consistent order provided primary sort keys (`name` or numeric `price`) remain strictly ordered, and initial load displays default API order without error.


## 4. Risks
*(Ordered riskiest first)*

| Risk | Likelihood | Impact | Why | A test idea |
| :--- | :--- | :--- | :--- | :--- |
| **Combined search, filter, and sort return wrong or empty results** (`GET /products/search` does not document filter/sort params like `GET /products`) | High | High | Shoppers routinely search by name and then narrow by category or sort by price; the Product Owner confirmed all filters apply together, so if endpoints conflict or drop parameters, buyers miss available products and abandon the purchase. | Search `"Pliers"`, then apply a price range (`1-100`) and sort `Price (Low - High)` via UI and API, verifying all returned items match every active condition. |
| **Price range filter excludes valid items or breaks on boundary values** (slider loads at `1-200` while allowing `0`, and caps max at `200`) | High | High | The Product Owner confirmed both price ends are inclusive; shoppers filtering by budget can silently miss items at `$0`-`$0.99` or above `$200`, or hit broken states if `min` equals `max` (`0-0` or `200-200`), costing the business sales. | Query `GET /products?between=price,10,30` to verify inclusive bounds (`10.00` and `30.00`), check catalogue max price vs. `200`, and test `0-0` and `200-200` on the slider. |
| **Sorting breaks across pagination or sorts prices as strings instead of numbers** (`$100.00` appearing before `$20.00`) | Medium | High | The Product Owner confirmed sorting applies to **all results**, not only the visible page; if sorting only reorders Page 1 or uses alphabetical string sorting on prices, shoppers looking for the cheapest or most expensive tools see misleading results and lose trust. | Select `Price (Low - High)` and `Price (High - Low)`, navigate to Page 2, and assert every price on Page 1 and Page 2 is in strict numeric order. |
| **Category filter returns wrong products when selecting parent vs. multiple sibling categories** | Medium | High | Parent checkboxes auto-select children in the UI; if the API `by_category` parameter uses `AND` instead of `OR` or drops child ULIDs, shoppers see zero products when browsing a category. | Fetch live category ULIDs from `GET /categories/tree`, check a parent category (`Power Tools`) and two sibling categories, and verify all matching child products appear. |
| **Search fails on case differences, partial words, leading/trailing spaces, or special characters** | Medium | High | The Product Owner confirmed case-insensitive substring matching, ignored outer spaces, and plain-text special characters that must never break the page; failures or `500` errors make shoppers assume the store does not stock the item. | Search `"pliers"`, `"PLIERS"`, `" Pliers "`, and special characters (`"%&`) via both the UI search box and `GET /products/search?q=...`, verifying consistent results and `200 OK` status. |
| **Search/filter API or UI exceeds the ~2-second speed target under combined queries** | Medium | Medium | The Product Owner defined "quick" as **within about 2 seconds** under normal conditions; slow response times or unresponsive UI controls while filtering cause shoppers to leave before finding a product. | Measure response time for `GET /products` with combined `by_category`, `between`, and `sort` parameters (`<= 2,000 ms`) and verify the UI updates promptly. |
| **Shoppers cannot tell why zero results appeared or how to reset active filters** (search box clears text on submit; no "Clear Filters" button; `"0 products found for 'Pliers'"` hides active category filter) | High | Low | While no data is corrupted, clearing the search input and hiding active filter context confuses shoppers into thinking the store has zero `"Pliers"` in stock. | Search `"Pliers"` with the `"Hammer"` category checked, inspect the on-screen message, and verify how a shopper resets search vs. category/price filters. |
| **Blank default Sort dropdown and undocumented `CO2 Rating` options confuse shoppers** | Low | Low | A blank dropdown on initial load gives no hint of the current order, and unexpected sort options could behave inconsistently if unmaintained. | Load the home page fresh, inspect the Sort dropdown label and initial product order, and verify `CO2 Rating (A - E)` and `(E - A)` do not throw errors. |

**Why these risks sit at the top:** Combined search/filter/sort failures and price boundary bugs directly hide available products or display inaccurate prices, immediately breaking product accuracy and causing shoppers to abandon purchases.

**Day 2 Update Note:** The Product Owner's answers confirmed that combined filters apply together (Risk 1), price range ends are inclusive (Risk 2), sorting applies across all paginated results (Risk 3), special characters must never break the page (Risk 5), and responses must complete within ~2 seconds (Risk 6)-reinforcing our top-six risk order without needing to reorder the table.


## 5. Scenarios
*(Updated Day 3 to reflect final execution status: Automated, Tested by hand, or Skipped)*

| ID | Scenario | Steps | Expected Result | Source | UI or API | Status (Day 3) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Combined search, price range, and sort (Positive - Risk 1) | 1. Open home page.<br>2. Search `"Pliers"`.<br>3. Set price slider to `1-100`.<br>4. Select `Price (Low - High)`. | Only products containing `"pliers"` (case-insensitive) with prices `>= 1.00` and `<= 100.00` are displayed, ordered with `price[i] <= price[i + 1]`. | The brief (Reqs 1-4) + The product owner's answers | UI | **Automated** (`tests/tc-01-ui-combined-search-filter-sort.spec.ts`) - **PASS** |
| **TC-02** | Combined search + incompatible category yields clean empty state (Negative - Risk 1 & Risk 7) | 1. Search `"Pliers"`.<br>2. Check the `"Hammer"` category checkbox. | `0 products found for 'Pliers'` and `There are no products found.` appear on screen with zero product cards displayed (never a blank page). | The brief (Reqs 1, 2, 4) + The product owner's answers | UI | **Tested by hand** (Day 1 UI exploration) - **PASS** |
| **TC-03** | API `GET /products` combined category, price range, and sort (Positive - Risk 1) | 1. Fetch a valid category ID from `GET /categories/tree`.<br>2. Send `GET /products?by_category=<id>&between=price,10,100&sort=price,asc`. | HTTP `200 OK`, `content-type: application/json`, `data` is an array where every item has `price >= 10` and `<= 100`, and `data[i].price <= data[i+1].price`. | API documentation + The product owner's answers | API | **Automated** (`tests/tc-03-api-combined-filter-sort.spec.ts`) - **PASS** |
| **TC-15** | UI-vs-API parity for identical filter and sort parameters (Integration - Risk 1) | 1. Select a category and `Price (Low - High)` in UI and capture displayed product names and prices.<br>2. Query `GET /products?by_category=<id>&sort=price,asc`. | The product names, prices, and display order rendered on Page 1 of the UI match the JSON `data` returned by `GET /products`. | The brief (Req 4) + API documentation | UI + API | **Skipped** (Not built before Day 2 code freeze; lower priority once `TC-01` and `TC-03` passed independently) |
| **TC-04** | Price range filtering with inclusive boundaries (Positive & Boundary - Risk 2) | 1. Query `GET /products?sort=price,asc` to read two real product prices (`minP`, `maxP`).<br>2. Query `GET /products?between=price,<minP>,<maxP>`. | HTTP `200 OK`; all returned items satisfy `minP <= price <= maxP`, and products priced exactly at `minP` and `maxP` are included. | The brief (Req 2) + API documentation + The product owner's answers | API | **Automated** (`tests/tc-04-api-price-range-boundaries.spec.ts`) - **PASS** |
| **TC-05** | Price slider zero-range boundary `0-0` and max boundary `200-200` (Boundary - Risk 2) | 1. Drag both price slider handles to `0` (`0 - 0`).<br>2. Drag both handles to `200` (`200 - 200`). | UI handles both boundaries without crashing or throwing console errors; displays either matching items at exact price or `There are no products found.` (never a blank page). | The product owner's answers + Assumption A5 (`0-200` slider) | UI | **Tested by hand** (`0-0` verified in Day 1 UI exploration; `200-200` **Skipped**) |
| **TC-06** | Invalid price range parameter in API (`min > max` or non-numeric) (Negative - Risk 2) | 1. Send `GET /products?between=price,100,10`.<br>2. Send `GET /products?between=price,abc,xyz`. | API responds cleanly without HTTP `500` server error (returns `422`/`400` validation error or `200 OK` with empty `data: []`). | API documentation + The brief (Req 4) | API | **Skipped** (Negative API input check not executed before code freeze) |
| **TC-07** | Sort by price Low-High and High-Low across pagination (Positive & Boundary - Risk 3) | 1. Select `Price (Low - High)` on Page 1 and record all prices.<br>2. Click Page 2 and record prices.<br>3. Repeat for `Price (High - Low)`. | Numeric prices strictly ascend (`price[i] <= price[i+1]`) across all results from Page 1 into Page 2 for Low-High, and strictly descend (`>=`) for High-Low (equal prices accepted in any order). | The product owner's answers + Assumption A7 (tie-breaking) | UI | **Tested by hand** (Day 1 UI exploration confirmed sort persists on Page 2+; **Not automated**) |
| **TC-08** | Sort by name A-Z and Z-A via API (Positive - Risk 3) | 1. Send `GET /products?sort=name,asc`.<br>2. Send `GET /products?sort=name,desc`. | HTTP `200 OK`; product `name` values in `data` are ordered alphabetically A-Z for `name,asc` and Z-A for `name,desc` across all pages. | API documentation + The product owner's answers | API | **Tested by hand in UI** (`Name (A - Z)` & `Name (Z - A)` verified in Day 1 UI exploration; API check **Skipped**) |
| **TC-09** | Parent category auto-selects children and uses `OR` logic (Positive - Risk 4) | 1. In UI, check parent category `Power Tools`.<br>2. Verify child checkboxes (`Grinder`, `Sander`, `Saw`, `Drill`) and displayed cards. | All child checkboxes become checked; total displayed items equal the sum of products across those subcategories (`total > 0`). | The brief (Req 2) + Assumption A4 (`OR` logic) | UI | **Tested by hand** (Day 1 UI exploration) - **PASS** |
| **TC-10** | Filter by multiple sibling categories via API (`OR` logic) (Positive - Risk 4) | 1. Fetch two sibling category IDs (`id1`, `id2`) from `GET /categories/tree`.<br>2. Send `GET /products?by_category=<id1>,<id2>`. | HTTP `200 OK`; returned products belong to either `id1` or `id2` (not empty `AND` intersection). | API documentation + Assumption A4 (`OR` logic) | API | **Skipped** (Sibling category API check not executed before code freeze) |
| **TC-11** | Case-insensitive, partial, and whitespace-padded search (Positive & Boundary - Risk 5) | 1. Query `GET /products/search?q=pliers`, `?q=PLIERS`, and `?q=%20Pliers%20`.<br>2. Verify in UI and reset via `X`. | All runs return HTTP `200 OK` and identical matching product names containing `"pliers"` anywhere in the name (case-insensitive); clicking `X` in UI restores full catalogue. | The product owner's answers + Assumption A2 (`X` reset) | UI & API | **Automated** (`tests/tc-11-api-search-casing-whitespace.spec.ts` + Day 1 UI check) - **PASS** |
| **TC-12** | Zero-result search and special characters as plain text (Negative - Risk 5) | 1. Search `"xyz123"` in UI and `GET /products/search?q=xyz123`.<br>2. Search `"\"%&"` in UI and `GET /products/search?q=%22%25%26`. | UI shows `There are no products found.` (never a blank page). Special characters are treated as plain text without breaking the page; API returns HTTP `200 OK` with `data: []` and no `500` error. | The product owner's answers + API documentation | UI & API | **Partially tested by hand** (`xyz123` UI zero-result verified Day 1; special characters `"%&` **Skipped**) |
| **TC-13** | Search API missing required `q` parameter (Negative - Risk 5) | 1. Send `GET /products/search` with no `q` query parameter. | API returns a client validation error (`422` or `400`) with JSON body, never HTTP `500`. | API documentation (`q` marked `required`) | API | **Skipped** (Negative API parameter check not executed before code freeze) |
| **TC-14** | Response time threshold (`<= 2,000 ms`) for search and combined filter queries (Performance - Risk 6) | 1. Measure duration of `GET /products/search?q=pliers`.<br>2. Measure duration of `GET /products?by_category=<id>&between=price,1,100&sort=price,asc`. | Both requests return HTTP `200 OK` within about 2 seconds (`<= 2,000 ms`) under normal conditions. | The product owner's answers | API | **Skipped** (No explicit timing assertion added; full 5-test suite runs in ~10.6s locally) |



## 6. Test Data and Environment
* **Application Under Test (AUT):**
  * **UI Base URL:** `https://practicesoftwaretesting.com`
  * **API Base URL:** `https://api.practicesoftwaretesting.com` (read from `process.env.TOOLSHOP_API_URL ?? 'https://api.practicesoftwaretesting.com'`)
  * **Environment Caveat:** Because no dedicated Release 2.4 staging environment exists, tests run against the live Toolshop site standing in for Release 2.4.
* **Test Data Strategy (Dynamic - No Hard-Coded IDs or Counts):**
  * **Catalogue Volatility:** The Toolshop sandbox resets periodically and product counts/ULIDs change during the week. Automated tests must never assert exact total product counts or hard-code category/product ULIDs.
  * **Dynamic Discovery:** API and parity tests will fetch live category IDs from `GET /categories/tree` and real product names/prices from `GET /products` at runtime before building filter/sort assertions.
  * **Static Test Inputs:**
    * Valid search terms: `"Pliers"`, `"pliers"`, `"PLIERS"`, `" Pliers "`
    * Zero-result search term: `"xyz123"`
    * Special character input: `"\"%&"`
    * Price boundaries: `0-0`, `1-100`, `200-200`, and invalid `100-10` / `abc-xyz`


## 7. Release Criteria
Because we are testing the live site as a stand-in for Release 2.4, **any recommendation will explicitly state that it assumes the live site matches the Release 2.4 build.**

### SHIP - Recommend Release
* **100% of High-risk scenarios pass** across both UI and API (**TC-01**, **TC-03**, **TC-04**, **TC-07**, **TC-11**, **TC-15**, plus manual boundary checks **TC-02**, **TC-05**, **TC-06**, **TC-08**).
* **Zero Critical or High severity defects remain open** (e.g., broken search, wrong filter results, broken pagination sorting, UI/API data mismatch, or HTTP `500` errors).
* **All behavior aligns with the Product Owner's Day 2 answers** (case-insensitive substring search, plain-text special characters, inclusive price ends, combined filters, cross-page sorting, and ~2-second speed).
* **API search/filter/sort responses consistently complete within `<= 2,000 ms`** under normal conditions.

### SHIP WITH KNOWN RISKS - Conditional Recommendation
* **All core search, category/price filtering, and name/price sorting flows work accurately** (**TC-01**, **TC-03**, **TC-04**, **TC-07**, **TC-11**, **TC-15** pass).
* **Only Low or Medium cosmetic/UX issues remain open** (such as the search box clearing text on submit, missing "Clear Filters" button, blank default sort dropdown, or ambiguous combined zero-result copy), and each is documented with a clear workaround for shoppers.

### HOLD - Block Release
Any **Critical** or **High** severity defect is present, including:
* Search returns unrelated products, breaks on special characters, or fails to find existing products.
* Category or price range filters exclude valid items inside the chosen bounds (including exact boundary ends) or fail to combine with search.
* Sorting by name or price fails to order items accurately across paginated results (e.g., string-based price sorting or resetting order on Page 2).
* Combining search + filter + sort crashes the UI, mismatches API results, or returns HTTP `500` errors.
* The live environment diverges materially from the Release 2.4 specifications confirmed by the Product Owner.


