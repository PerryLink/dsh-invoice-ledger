# dsh-invoice-ledger Marketplace Overview

Local invoice ledger auditing plugin for DeepSeek Harness. It reads `.xlsx`, `.xlsm`, or `.csv` invoice ledgers via `dsh-table-ingest`, executes 12 deterministic offline rules (duplicate reimbursement, amount-tax reconciliation, buyer/seller header checks, date windows, and template placeholder scans), explicitly discloses 14 unexecuted rules requiring external tax verification (`unexecuted != pass`), and outputs both a Markdown report and a 3-sheet Excel anomaly workbook.

## Highlights

- **8 deterministic checkers**: Covers `invoiceKey` (20-digit e-invoice numbers preserved as strings), `moneyEquation` (subtotal + tax = total within `0.02`), `uniqueInvoice`, `duplicateAcross` (batch mode), `dateWindow`, `partyMatch`, `partyCompare`, and `placeholderScan`.
- **Transparent unexecuted rules**: 12 of 26 rules run offline while 14 rules requiring external tax verification or source documents are listed explicitly in both Markdown and Excel output.
- **Dual output with read-only fallback**: Produces a Markdown audit summary and a 3-sheet Excel workbook (`汇总`, `异常清单`, `未执行规则`), falling back to `workbookBase64` when the output path is not writable.
- **Local-only execution**: Depends solely on `dsh-table-ingest`, makes zero network or LLM calls, and never modifies source files.

## Tools

| Tool | Risk Level | Description |
|---|---|---|
| `invoice_ledger` | R1 local write | Audits `.xlsx`/`.xlsm`/`.csv` invoice ledgers and exports a 3-sheet anomaly workbook |

## Quick Start

```sh
dsh plugin --profile <name> add dsh-invoice-ledger
```

Sample prompt (using `samples/quickstart/input/invoices.csv`):

> Audit my invoice ledger CSV with `dsh-invoice-ledger` for 20-digit e-invoice key formatting, subtotal + tax = total consistency, and duplicate invoices.

## Security & Scope

- Pure local execution with zero network or model calls; source ledgers stay read-only and writes target only the configured workbook path.
- Does not connect to tax verification APIs or ERP systems; output supports human review and is not a formal tax or audit opinion.
