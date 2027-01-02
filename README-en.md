# dsh-invoice-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Local files only, no network calls, no model calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,672** (2026-10-23 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-23:2026-12-21/dsh-invoice-ledger); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

![dsh-invoice-ledger tool result card screenshot](docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png)

## Overview

`dsh-invoice-ledger` is a local invoice ledger auditing plugin for DeepSeek Harness. It reads `.xlsx`, `.xlsm`, or `.csv` invoice ledgers via `dsh-table-ingest`, executes 12 deterministic local rules (duplicate reimbursement, amount-tax reconciliation, buyer/seller header checks, date windows, and template placeholder scans), explicitly discloses 14 unexecuted rules requiring external tax verification (`unexecuted != pass`), and outputs both a Markdown report and a 3-sheet Excel anomaly workbook.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
# e.g., dsh plugin --profile web add dsh-invoice-ledger
```

### Try this first after install

> 用自带样例核对一遍发票台账，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/invoices.csv`)*


2. Minimal configuration (`cordis.patch.yml`, defaults work out of the box):

```yaml
- insert:
    - id: dsh-invoice-ledger
      name: dsh-invoice-ledger
```

3. Verify with the bundled sample:

```sh
node samples/quickstart/run.mjs --check
```

Uninstall with `dsh plugin --profile web remove dsh-invoice-ledger`.

**First-run chat prompt:** *"Audit my invoice ledger CSV with `dsh-invoice-ledger` for 20-digit e-invoice key formatting, subtotal + tax = total consistency, and duplicate invoices."*

## Core Capabilities

- **8 Deterministic Checkers**: Covers `invoiceKey` (20-digit e-invoice numbers preserved as strings), `moneyEquation` (subtotal + tax = total within `0.02` tolerance), `uniqueInvoice`, `duplicateAcross` (batch mode), `dateWindow`, `partyMatch`, `partyCompare`, and `placeholderScan`.
- **Explicit Disclosure of Unexecuted Rules**: Out of 26 rules in the pack, 12 run deterministically offline and 14 requiring external tax authority verification or physical documents are listed explicitly so unchecked items are never treated as passed.
- **Dual Output Format**: Returns a structured Markdown audit report alongside a 3-sheet Excel workbook (`汇总`, `异常清单`, `未执行规则`), falling back to `workbookBase64` if the output path is not writable.
- **Offline & Read-Only Input**: Depends only on `dsh-table-ingest`, makes zero network or LLM calls, and never mutates the source ledger.

## How It Works

![dsh-invoice-ledger workflow diagram](docs/assets/dsh-invoice-ledger-flow-v5-light.svg)

`invoice_ledger` ingests the spreadsheet via `dsh-table-ingest` while preserving 20-digit e-invoice numbers as strings, runs the 12 active rules from `rules/invoice-ledger.yaml` across 8 checker kinds, collects the 14 unexecuted rules, and emits a Markdown summary plus a 3-sheet anomaly workbook.

![dsh-invoice-ledger quickstart terminal output](docs/assets/quickstart.png)

## Commands, Tools & UI

This is a host-only tool plugin with no slash commands, web routes, or client UI slots. It registers 1 tool:

| Tool | Risk Level | Description |
|---|---|---|
| `invoice_ledger` | R1 local write | Audits `.xlsx`/`.xlsm`/`.csv` invoice ledgers and exports a 3-sheet anomaly workbook |

See [docs/configuration.md](docs/configuration.md) for full parameters and workbook schema.

## Configuration

Configure `rulePackFile` (default `rules/invoice-ledger.yaml`), `timeoutMs` (default `120000`), and `workbook` (default `invoice-anomalies.xlsx`) via `cordis.yml` or `cordis.patch.yml`. See [docs/configuration.md](docs/configuration.md) for the complete reference and per-call overrides.

## Security Boundaries, Permissions & Known Limitations

- **Data & Network Boundary**: Fully local execution with no network or model calls; source files remain read-only and writes target only the configured workbook path.
- **Audit Scope**: Does not connect to tax verification APIs or ERP systems; the 14 rules requiring external checks remain unexecuted and explicitly reported. Output supports human review and is not a formal tax or audit opinion.
- **Format Notes**: 20-digit e-invoice numbers must remain strings; `duplicateAcross` runs only in batch mode.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Runtime Dependencies | `dsh-table-ingest ^0.2.1` |
| Platform | Any environment running DSH (pure ESM) |

## Extensions & Advanced Usage

- **Custom Rule Packs**: Copy `rules/invoice-ledger.yaml` to tune `usccNamePattern` (default `[\u4e00-\u9fff]`) or date-window thresholds, then point `rulePackFile` to your custom YAML.
- **Per-Call Overrides**: Pass `today`, `rulePackFile`, and `outFile` to `invoice_ledger` for historical period back-testing without changing profile defaults.

## FAQ

**Do the 14 unexecuted rules mean those checks passed?**  
No. Rules requiring external tax verification or source document comparison are explicitly marked unexecuted in both the Markdown report and the `未执行规则` sheet.

**Why are 20-digit e-invoice numbers kept as strings?**  
Standard spreadsheet numeric parsing loses precision on 20-digit integers, which can cause false duplicate matches. Preserving them as strings guarantees exact deduplication.

**What happens if the workbook output path is read-only?**  
The tool automatically falls back to returning the workbook in `workbookBase64` so no audit output is lost.

## Ecosystem & Interoperability

- Builds on [dsh-table-ingest](https://github.com/PerryLink/dsh-table-ingest) and pairs cleanly with [dsh-einvoice](https://github.com/PerryLink/dsh-einvoice), [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way), and [dsh-finclose-workbench](https://github.com/PerryLink/dsh-finclose-workbench).
- See [docs/family.md](docs/family.md) for the full 99-plugin PerryLink DSH catalog.

## Development & License

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` runs `typecheck`, `vitest`, citation checks, README sync checks, self-contained verification, and lockfile checks. Licensed under [Apache License 2.0](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
