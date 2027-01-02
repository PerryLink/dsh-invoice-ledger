# dsh-invoice-ledger Screenshot Storyboard

- **Target surface**: DeepSeek Harness Web UI (`1440x900`, light theme, sanitized synthetic data from `samples/quickstart/input/invoices.csv`).
- **Existing assets**:
  - `docs/assets/dsh-invoice-ledger-tool-card-2026-12-13.png` — real tool result card in DSH Web UI.
  - `docs/assets/quickstart.png` — quickstart terminal output preview.
  - `docs/assets/dsh-invoice-ledger-flow-v5-light.svg` — 12-rule local audit workflow diagram.
  - `docs/social-preview.png` — repository social preview card.

## Shot List

1. **Shot 1 — Ledger Audit Summary**: Run the quickstart prompt on `samples/quickstart/input/invoices.csv`, capturing the `invoice_ledger` tool card showing findings by severity across the 8 deterministic checkers.
2. **Shot 2 — Unexecuted Rule Disclosure**: Highlight the explicit listing of the 14 unexecuted rules (`unexecuted != pass`) so reviewers can see what still requires external tax verification.
3. **Shot 3 — 3-Sheet Anomaly Workbook**: Show the exported `invoice-anomalies.xlsx` (`汇总`, `异常清单`, `未执行规则`) path confirmation (or `workbookBase64` fallback) with zero outbound network access.
