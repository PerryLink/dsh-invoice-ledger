# Changelog

## [Unreleased]

## [0.1.22] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.21] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.20] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.19] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.18] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.17] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.16] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.15] - 2026-12-15

### Fixed

- Audit follow-ups and release metadata refresh; DSH 0.3.x compatibility documentation alignment.

## [0.1.14] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `invoice_ledger` output on the shipped five-row ledger (`samples/quickstart/input/invoices.csv`, check day 2026-10-15): 3 errors — INV-002 future invoice date, INV-003 total/amount+tax mismatch of 74.00, INV-005 duplicate registration — with 12 executed / 14 not executed rules. `capture.json` and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.1.14 (the Spanish / Portuguese / Hindi READMEs gain their missing current-version line). Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.1.13] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.12] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.11] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.10] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.9] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.8] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.7] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## Unreleased

### Fixed

- `${profile.company.name}` / `${profile.company.taxId}` were not resolved: the lookup table did not contain them and the template pattern rejected dotted paths, so the literal text reached INV-009. The company's own tax id was reported as "not this company", with `${profile.company.taxId}` printed as the expected value. Both paths now resolve from `profile.company`.
- `${profile.companyStartDate}` was mapped to an empty string, and the date-window check never read `minDate` — so INV-002's lower bound could not run. The date is now loaded from the profile, and an issue date earlier than it is reported at `beforeMinDateSeverity` (warn for the shipped pack). The lower bound is inclusive.
- INV-010 compared `sellerName` / `sellerTaxId` with our own company master data, so every ledger that names its sellers reported `sellerName 不是本公司` (and would have reported the seller tax id too). Seller-side matching no longer compares the counterparty with the company; it only checks that the seller name is filled when the pack sets `requireName` and the ledger carries the column. Format and checksum validation stay with the rule pack.
- Adds 5 regression tests (27 total).

## 0.1.1

- Require `dsh-table-ingest` `^0.2.1`, which adds the ZIP entry-count, per-entry and cumulative output budgets requested in the dshopen review. No rule or report change.

## 0.1.0

First release. Implements 8 of the pack's check kinds; the rest are reported as
not executed, by name.

- `invoiceKey`, `moneyEquation`, `uniqueInvoice`, `duplicateAcross`,
  `dateWindow`, `partyMatch`, `partyCompare`, `placeholderScan`.
- **Duplicates are keyed on code + number, never on the amount**, so an amount
  typo still surfaces as a duplicate. The 20-digit number is kept as a string:
  it exceeds the safe integer range and converting loses the last digits.
- A difference explained by a recognised special case (差额征税, 通行费,
  成品油) is downgraded to a warning, not hidden.
- The report lists unexecuted rules before findings, and says explicitly that
  "not executed" is not "passed".
- Fixes a defect in the shipped rule pack: the placeholder patterns included an
  unanchored `00000000`, which matches the sequential part of nearly every
  数电票 number, so every invoice would have been flagged as a template
  placeholder. Patterns are now anchored and a test covers it.
- 22 tests.
