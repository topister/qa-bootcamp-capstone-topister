#### Test Plan - Toolshop Release 2.4 - Product Search, Filter and Sort

#### 1. Scope

I will test the core product discovery features in Toolshop Release 2.4 across both the UI and API, focusing on all High and Medium risks 

- combined search, filter and sort flows (UI and API) - Searching by name while applying category filters, price ranges, and sort orders simultaneously.
- price range filtering (UI and API) - Inclusive numeric price bounds (between=price,min,max), mid-range filtering, and boundary values (0–0, 1–100, 200–200).
- sorting and pagination (UI and API) - Sorting by Name (A - Z), Name (Z - A), Price (Low - High), and Price (High - Low) across Page 1 and Page 2+.
- Category filtering (UI and API) - Single category selection, parent category auto-selecting child subcategories, and multiple sibling categories (OR logic).
- Product search (UI and API) - Partial word matching, case-insensitivity, leading/trailing whitespace trimming, zero-result states, empty/special-character inputs, and resetting via the X button.
- Performance and clarity (UI and API) - Response times (< 2,000 ms API / < 3,000 ms UI) and clear on-screen feedback for result counts and empty states.

#### 2. Exclusions

| Excluded Item | Risk Link | Reason for Exclusion |
| --- | --- | --- |
| CO2 Rating (A - E) and (E - A) sort options | Risk 8 (Low/Low) | Not mentioned in the Release 2.4 brief or documented in Swagger GET /products; low business impact compared to Name and Price sorting within our 3-day timeline. |
| Blank default Sort dropdown label  and missing "Clear Filters" button | Risk 7  and Risk 8 (Low impact) | Logged as open questions for the Product Owner; excluded from pass/fail assertions because no specification defines a default label or filter reset control. |
| Brand (by_brand) and Rental (is_rental) filters | - | Outside the Release 2.4 brief, which specifies searching by name and narrowing by category and price range only. |
| Cart, Checkout, Authentication  and Product Detail mutations | - | Unrelated to product discovery; excluded to protect focus on search, filter, and sort regressions over 3 days. |
| Load / Stress Testing (concurrent traffic) | Risk 6 | Testing against the shared live sandbox without an isolated staging environment risks disrupting availability or hitting rate limits. |

#### 3. Assumptions

- A1 (search matching and empty input) - Search matches case-insensitively on substrings within the product name, trims leading/trailing whitespace, and returns the unfiltered catalogue (or leaves results unchanged) if submitted empty.
- A2 (search input clearing) - Clearing the text inside the input field after clicking Search while displaying Searched for - pliers is intentional; clicking the yellow X button is the expected reset mechanism.
- A3 (Out-of-Stock products) - Out-of-stock products remain visible in search, filter, and sort results alongside an Out of stock badge.
- A4 (Category and filter combination logic) - Multiple selected categories combine with OR logic (matching any selected category); combining a search term, category filter, and price range uses AND logic.
- A5 (Price range bounds) - Price range boundaries (between=price,min,max) are inclusive (>= min and <= max), and 0–200 is the supported catalogue price range.
- A6 (Zero results state) - When no products match, the API returns HTTP 200 OK with an empty data array ([]) and the UI displays 0 products found for 'pliers' plus There are no products found. with zero product cards.
- A7 (Default order and tie-breaking) - Initial load displays default API order without error; items with identical prices or names may appear in any order provided primary sort keys (name or numeric price) remain strictly ordered.
- A8 (Response speed - "Quick") - API responses completing under 2,000 ms and UI updates rendering within 3,000 ms satisfy the requirement for results to be "quick."

#### 4. Risks
| Risk | Likelihood | Impact | Why | A test idea |
| --- | --- | --- | --- | --- |
| Combined search, filter, and sort return wrong or empty results (GET /products/search does not document filter/sort params like GET /products) | High | High | Shoppers routinely search by name and then narrow by category or sort by price; if the two endpoints conflict or drop parameters, buyers miss available products and abandon the purchase. | Search "Pliers", then apply a price range (1-100) and sort Price (Low - High) via UI and API, verifying all returned items match every active condition. |
| Price range filter excludes valid items or breaks on boundary values (slider loads at 1-200 while allowing 0, and caps max at 200) | High | High | Shoppers filtering by budget can silently miss items priced at $0–$0.99 or above $200, or hit broken states if min equals max (0-0 or 200-200), costing the business sales. | Query GET /products?between=price,10,30 to verify inclusive bounds (10.00 and 30.00), check catalogue max price vs. 200, and test 0-0 and 200-200 on the slider. |
| Sorting breaks across pagination or sorts prices as strings instead of numbers ($100.00 appearing before $20.00) | Medium | High | If sorting only reorders Page 1 or uses alphabetical string sorting on prices, shoppers looking for the cheapest or most expensive tools see misleading results and lose trust. | Select Price (Low - High) and Price (High - Low), navigate to Page 2, and assert every price on Page 1 and Page 2 is in strict numeric order. |
| Category filter returns wrong products when selecting parent vs. multiple sibling categories | Medium | High | Parent checkboxes auto-select children in the UI; if the API by_category parameter uses AND instead of OR or drops child ULIDs, shoppers see zero products when browsing a category. | Fetch live category ULIDs from GET /categories/tree, check a parent category (Power Tools) and two sibling categories, and verify all matching child products appear. |
| Search fails on case differences, partial words, leading/trailing spaces, or special characters | Medium | High | Real shoppers type lowercase, paste text with spaces, or enter symbols (", %, &); if search fails or throws a 500 error, shoppers assume the store does not stock the item. | Search "pliers", "PLIERS", " Pliers ", and special characters via both the UI search box and GET /products/search?q=..., verifying consistent results and 200 OK status. |
| Search/filter API or UI becomes slow under combined queries | Medium | Medium | The brief requires results to be "quick"; slow response times or unresponsive UI controls while filtering cause shoppers to leave before finding a product. | Measure response time for GET /products with combined by_category, between, and sort parameters and verify the UI updates promptly without stale results. |
| Shoppers cannot tell why zero results appeared or how to reset active filters, search box clears text on submit; no "Clear Filters" button; "0 products found for 'Pliers'" hides active category filter | High | Low | While no data is corrupted, clearing the search input and hiding active filter context confuses shoppers into thinking the store has zero "Pliers" in stock. | Search "Pliers" with the "Hammer" category checked, inspect the on-screen message, and verify how a shopper resets search vs. category/price filters. |
| Blank default Sort dropdown and undocumented CO2 Rating options confuse shoppers | Low | Low | A blank dropdown on initial load gives no hint of the current order, and unexpected sort options could behave inconsistently if unmaintained. | Load the home page fresh, inspect the Sort dropdown label and initial product order, and verify CO2 Rating (A - E) and (E - A) do not throw errors. |

#### 5. Scenarios
| ID | Scenario | Steps | Expected Result | Source | UI or API | Automate? |
| --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Combined search, price range, and sort (Positive - Risk 1) | 1. Open home page. 2. Search "Pliers". 3. Set price slider to 1–100. 4. Select Price (Low - High). | Only products containing "pliers" (case-insensitive) with prices >= 1.00 and <= 100.00 are displayed, ordered with price[i] <= price[i + 1]. | The brief (Reqs 1–4) + Assumption A4 | UI | Yes |
| TC-02 | Combined search + incompatible category yields clean empty state (Negative - Risk 1  and Risk 7) | 1. Search "Pliers". 2. Check the "Hammer" category checkbox. | 0 products found for 'Pliers' and There are no products found. appear on screen with zero product cards displayed. | The brief (Reqs 1, 2, 4) + Assumptions A4, A6 | UI | No (manual check of copy/UX) |
| TC-03 | API GET /products combined category, price range, and sort (Positive - Risk 1) | 1. Fetch a valid category ID from GET /categories/tree. 2. Send GET /products?by_category=<id> andbetween=price,10,100 andsort=price,asc. | HTTP 200 OK, content-type - application/json, data is an array where every item has price >= 10 and <= 100, and data[i].price <= data[i+1].price. | API documentation (GET /products, GET /categories/tree) | API | Yes |
| TC-04 | Price range filtering with inclusive boundaries (Positive  and Boundary - Risk 2) | 1. Query GET /products?sort=price,asc to read two real product prices (minP, maxP). 2. Query GET /products?between=price,<minP>,<maxP>. | HTTP 200 OK; all returned items satisfy minP <= price <= maxP, and products priced exactly at minP and maxP are included. | The brief (Req 2) + API documentation + Assumption A5 | API | Yes |
| TC-05 | Price slider zero-range boundary 0–0 and max boundary 200–200 (Boundary - Risk 2) | 1. Drag both price slider handles to 0 (0 - 0). 2. Drag both handles to 200 (200 - 200). | UI handles both boundaries without crashing or throwing console errors; displays either matching items at exact price or There are no products found.. | The brief (Req 2, 4) + Assumptions A5, A6 | UI | No (slider drag flaky in automation) |
| TC-06 | Invalid price range parameter in API (min > max or non-numeric) (Negative - Risk 2) | 1. Send GET /products?between=price,100,10. 2. Send GET /products?between=price,abc,xyz. | API responds cleanly without HTTP 500 server error (returns 422/400 validation error or 200 OK with empty data - []). | API documentation + The brief (Req 4) | API | Yes |
| TC-07 | Sort by price Low–High and High–Low across pagination (Positive  and Boundary - Risk 3) | 1. Select Price (Low - High) on Page 1 and record all prices. 2. Click Page 2 and record prices. 3. Repeat for Price (High - Low). | Numeric prices strictly ascend (price[i] <= price[i+1]) across Page 1 and into Page 2 for Low–High, and strictly descend (>=) for High–Low. | The brief (Req 3) + Assumption A7 | UI | Yes |
| TC-08 | Sort by name A–Z and Z–A via API (Positive - Risk 3) | 1. Send GET /products?sort=name,asc. 2. Send GET /products?sort=name,desc. | HTTP 200 OK; product name values in data are ordered alphabetically A–Z for name,asc and Z–A for name,desc. | The brief (Req 3) + API documentation + Assumption A7 | API | Yes |
| TC-09 | Parent category auto-selects children and uses OR logic (Positive - Risk 4) | 1. In UI, check parent category Power Tools. 2. Verify child checkboxes (Grinder, Sander, Saw, Drill) and displayed cards. | All child checkboxes become checked; total displayed items equal the sum of products across those subcategories (total > 0). | The brief (Req 2) + Assumption A4 | UI | No (covered via API + manual check) |
| TC-10 | Filter by multiple sibling categories via API (OR logic) (Positive - Risk 4) | 1. Fetch two sibling category IDs (id1, id2) from GET /categories/tree. 2. Send GET /products?by_category=<id1>,<id2>. | HTTP 200 OK; returned products belong to either id1 or id2 (not empty AND intersection). | API documentation + Assumption A4 | API | Yes |
| TC-11 | Case-insensitive, partial, and whitespace-padded search (Positive  and Boundary - Risk 5) | 1. Search "pliers", "PLIERS", and " Pliers " in UI, resetting with X between runs. 2. Call GET /products/search?q=pliers and ?q=PLIERS. | All runs return identical matching product names containing "pliers" (case-insensitive); clicking X restores the full unfiltered catalogue. | The brief (Req 1) + API documentation + Assumptions A1, A2 | UI  and API | Yes |
| TC-12 | Zero-result search and special characters (Negative - Risk 5) | 1. Search "xyz123" in UI and GET /products/search?q=xyz123. 2. Query GET /products/search?q=%22%25%26. | UI shows 0 products found for 'xyz123' and There are no products found.. API returns HTTP 200 OK with data - [] and no 500 error on symbols. | The brief (Reqs 1, 4) + API documentation + Assumption A6 | UI  and API | Yes |
| TC-13 | Search API missing required q parameter (Negative - Risk 5) | 1. Send GET /products/search with no q query parameter. | API returns a client validation error (422 or 400) with JSON body, never HTTP 500. | API documentation (q marked required) | API | Yes |
| TC-14 | Response time threshold for search and combined filter queries (Performance - Risk 6) | 1. Measure duration of GET /products/search?q=pliers. 2. Measure duration of GET /products?by_category=<id> andbetween=price,1,100 andsort=price,asc. | Both requests return HTTP 200 OK in under 2,000 ms. | The brief (Req 4 - "quick") + Assumption A8 | API | Yes |

#### 6. Test data and environment
1. Application Under Test (AUT) 
    - UI Base URL - https://practicesoftwaretesting.com/
    - API Base URL - https://api.practicesoftwaretesting.com/products (configurable via TOOLSHOP_API_URL in .env)
    - Environment Caveat - Because no dedicated Release 2.4 staging environment exists, tests run against the live Toolshop site standing in for Release 2.4.
2. Test data strategy - (dynamic - no hard-coded IDs or counts)
    - Catalogue volatility - The Toolshop sandbox resets periodically and product counts/ULIDs change during the week. Automated tests must never assert exact total product counts or hard-code category/product ULIDs.
    - Dynamic discovery - API tests will fetch live category IDs from GET /categories/tree and real product names/prices from GET /products at runtime before building filter/sort assertions.
    - Static test inputs
        - Valid search terms - "Pliers", "pliers", "PLIERS", " Pliers "
        - Zero-result search term - "xyz123"
        - Special character input - "\"% and"
        - Price boundaries: 0-0, 1-100, 200-200, and invalid 100-10 / abc–xyz

#### 7. Release criteria

##### SHIP - recommend release

- 100% of High-risk scenarios (TC-01 through TC-08) pass across both UI and API.
- Zero critical or high severity defects remain open e.g., broken search, wrong filter results, broken pagination sorting, or HTTP 500 errors.
- All Product Owner answers received tomorrow morning align with our implemented behavior, or any discrepancies are confirmed intentional by the PO.
- API search/filter/sort responses consistently complete under 2,000 ms.

##### SHIP WITH KNOWN RISKS - conditional recommendation

- All core search, category/price filtering, and name/price sorting flows work accurately (TC-01, TC-03, TC-04, TC-07, TC-08, TC-11 pass).
- Only low or medium cosmetic/UX issues remain open such as the search box clearing text on submit, missing "clear filters" button, blank default sort dropdown, or ambiguous combined zero-result copy, and each is documented with a clear workaround for shoppers.

##### HOLD - block release

- Any Critical or High severity defect is present, including:
    - Search returns unrelated products or fails to find existing in-stock products.
    - Category or price range filters exclude valid items inside the chosen bounds or return items outside the bounds.
    - Sorting by name or price fails to order items accurately e.g., string-based price sorting or resetting order on Page 2.
    - Combining search + filter + sort crashes the UI or returns HTTP 500 errors.
    - The live environment diverges materially from Release 2.4 specifications once Product Owner answers are reviewed.

