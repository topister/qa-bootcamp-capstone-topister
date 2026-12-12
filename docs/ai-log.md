# AI Usage Log - Toolshop Release 2.4 Capstone

**Summary:** I used AI as a debugging assistant in the 3-day Capstone, verifying every suggestion against the live Toolshop UI/API, Product Owner answers, and Playwright execution results before committing.

## Specific AI suggestions reviewed, accepted and changed

| Area / File | AI suggestion | Decision | What I checked or changed and why |
| :--- | :--- | :--- | :--- |
| **`docs/test-plan.md` (Risks, Test Cases and Scenarios Tables)** | After I provided my UI/API exploration notes, requirement details, and risk observations, AI helped organize them into structured Markdown tables (ranked Risks, Scope, Exclusions, and Scenarios with IDs, steps, expected results, and sources). | **Accepted with Review** | I reviewed every row against my actual exploration and updated the **Source** column on Day 2 to cite `The product owner's answers` where settled, while marking unrun cases as `Skipped` on Day 3 so no unverified claims remained. |
| **`tests/tc-01-ui-combined-search-filter-sort.spec.ts` (`test.fail()`)** | When `TC-01` failed on its first run (`$14.15` before `$12.01`), AI suggested marking `TC-01` with `test.fail(true, 'DEF-01: ...')` as a suspected backend sort defect. | **Rejected** | Running `TC-01` with `test.fail()` produced `Expected to fail, but passed`, proving the product actually sorted correctly and the failure was a test timing race condition on the slider. I removed `test.fail()` so we did not report a false product defect. |

## What I learned about working with AI on QA tasks
* Use AI for structure, own the substance. AI is fast at turning raw exploration notes and risk observations into clean Markdown tables, but every source, verdict, and status must be checked against real execution.
* Never trust a `test.fail()` without verifying. AI can jump quickly to blaming the product when a timing race occurs; checking the Trace Viewer and seeing `Expected to fail, but passed` prevented a false bug report.
* Verify claims against real execution. Reviewing every line against actual terminal runs, fresh clones, and CI logs kept the repository honest and reproducible.
